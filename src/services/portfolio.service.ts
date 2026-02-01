import prisma from '../config/database.js';
import { NotFoundError, ConflictError, BadRequestError } from '../utils/errors.js';
import { deleteFile, deleteFiles } from '../utils/fileHelper.js';
import { processThumbnail, processPortfolioImages } from './image.service.js';
import {
  CreatePortfolioInput,
  UpdatePortfolioInput,
  PortfolioWithImages,
  PaginatedResult,
  PaginationParams,
} from '../types/index.js';

interface ImageWithPath {
  imagePath: string;
}

export class PortfolioService {
  /**
   * Get all portfolios with pagination
   */
  async findAll(params: PaginationParams): Promise<PaginatedResult<PortfolioWithImages>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const [portfolios, total] = await Promise.all([
      prisma.portfolio.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: {
            orderBy: { order: 'asc' },
          },
        },
      }),
      prisma.portfolio.count(),
    ]);

    return {
      data: portfolios,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get portfolio by ID
   */
  async findById(id: string): Promise<PortfolioWithImages> {
    const portfolio = await prisma.portfolio.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!portfolio) {
      throw new NotFoundError('Portfolio not found');
    }

    return portfolio;
  }

  /**
   * Get portfolio by slug
   */
  async findBySlug(slug: string): Promise<PortfolioWithImages> {
    const portfolio = await prisma.portfolio.findUnique({
      where: { slug },
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!portfolio) {
      throw new NotFoundError('Portfolio not found');
    }

    return portfolio;
  }

  /**
   * Create a new portfolio with images
   */
  async create(
    input: CreatePortfolioInput,
    thumbnailFile: Express.Multer.File,
    portfolioImageFiles: Express.Multer.File[]
  ): Promise<PortfolioWithImages> {
    // Check if slug already exists
    const existingPortfolio = await prisma.portfolio.findUnique({
      where: { slug: input.slug },
    });

    if (existingPortfolio) {
      // Clean up uploaded files
      await deleteFile(thumbnailFile.path);
      await deleteFiles(portfolioImageFiles.map((f) => f.path));
      throw new ConflictError('A portfolio with this slug already exists');
    }

    // Validate minimum images
    if (portfolioImageFiles.length < 1) {
      await deleteFile(thumbnailFile.path);
      throw new BadRequestError('At least 1 portfolio image is required');
    }

    // Process images
    const processedThumbnail = await processThumbnail(thumbnailFile.path);
    const processedImages = await processPortfolioImages(portfolioImageFiles.map((f) => f.path));

    // Create portfolio with images
    const portfolio = await prisma.portfolio.create({
      data: {
        title: input.title,
        slug: input.slug,
        shortDescription: input.shortDescription,
        longDescription: input.longDescription,
        thumbnailPath: processedThumbnail,
        portfolioUrl: input.portfolioUrl,
        images: {
          create: processedImages.map((imagePath, index) => ({
            imagePath,
            order: index,
          })),
        },
      },
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return portfolio;
  }

  /**
   * Update portfolio
   */
  async update(
    id: string,
    input: UpdatePortfolioInput,
    thumbnailFile?: Express.Multer.File,
    portfolioImageFiles?: Express.Multer.File[]
  ): Promise<PortfolioWithImages> {
    // Check if portfolio exists
    const existingPortfolio = await prisma.portfolio.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!existingPortfolio) {
      // Clean up uploaded files if any
      if (thumbnailFile) await deleteFile(thumbnailFile.path);
      if (portfolioImageFiles) await deleteFiles(portfolioImageFiles.map((f) => f.path));
      throw new NotFoundError('Portfolio not found');
    }

    // Check if new slug conflicts with existing portfolio
    if (input.slug && input.slug !== existingPortfolio.slug) {
      const slugConflict = await prisma.portfolio.findUnique({
        where: { slug: input.slug },
      });

      if (slugConflict) {
        if (thumbnailFile) await deleteFile(thumbnailFile.path);
        if (portfolioImageFiles) await deleteFiles(portfolioImageFiles.map((f) => f.path));
        throw new ConflictError('A portfolio with this slug already exists');
      }
    }

    // Prepare update data
    const updateData: {
      title?: string;
      slug?: string;
      shortDescription?: string;
      longDescription?: string;
      portfolioUrl?: string;
      thumbnailPath?: string;
    } = {};

    if (input.title) updateData.title = input.title;
    if (input.slug) updateData.slug = input.slug;
    if (input.shortDescription) updateData.shortDescription = input.shortDescription;
    if (input.longDescription) updateData.longDescription = input.longDescription;
    if (input.portfolioUrl) updateData.portfolioUrl = input.portfolioUrl;

    // Process new thumbnail if provided
    if (thumbnailFile) {
      const oldThumbnailPath = existingPortfolio.thumbnailPath;
      const processedThumbnail = await processThumbnail(thumbnailFile.path);
      updateData.thumbnailPath = processedThumbnail;

      // Delete old thumbnail
      await deleteFile(oldThumbnailPath);
    }

    // Process new portfolio images if provided
    if (portfolioImageFiles && portfolioImageFiles.length > 0) {
      const processedImages = await processPortfolioImages(portfolioImageFiles.map((f) => f.path));

      // Delete old images from filesystem
      await deleteFiles(existingPortfolio.images.map((img: ImageWithPath) => img.imagePath));

      // Delete old images from database and create new ones
      await prisma.portfolioImage.deleteMany({
        where: { portfolioId: id },
      });

      await prisma.portfolioImage.createMany({
        data: processedImages.map((imagePath, index) => ({
          portfolioId: id,
          imagePath,
          order: index,
        })),
      });
    }

    // Update portfolio
    const portfolio = await prisma.portfolio.update({
      where: { id },
      data: updateData,
      include: {
        images: {
          orderBy: { order: 'asc' },
        },
      },
    });

    return portfolio;
  }

  /**
   * Delete portfolio and associated images
   */
  async delete(id: string): Promise<void> {
    // Check if portfolio exists
    const portfolio = await prisma.portfolio.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!portfolio) {
      throw new NotFoundError('Portfolio not found');
    }

    // Collect all file paths to delete
    const filesToDelete = [
      portfolio.thumbnailPath,
      ...portfolio.images.map((img: ImageWithPath) => img.imagePath),
    ];

    // Delete portfolio (cascade will delete images from DB)
    await prisma.portfolio.delete({
      where: { id },
    });

    // Delete files from filesystem
    await deleteFiles(filesToDelete);
  }
}

export const portfolioService = new PortfolioService();
