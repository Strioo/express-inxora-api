import { Request, Response } from 'express';
import { portfolioService } from '../services/portfolio.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse, createdResponse, noContentResponse } from '../utils/response.js';
import { BadRequestError } from '../utils/errors.js';
import { PortfolioUploadRequest } from '../types/express.js';

/**
 * @swagger
 * /api/portfolios:
 *   get:
 *     summary: Get all portfolios (public)
 *     tags: [Portfolio]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of portfolios
 */
export const getAllPortfolios = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await portfolioService.findAll({ page, limit });

  return successResponse(res, result.data, 'Portfolios retrieved successfully', 200, result.meta);
});

/**
 * @swagger
 * /api/portfolios/{id}:
 *   get:
 *     summary: Get portfolio by ID (public)
 *     tags: [Portfolio]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Portfolio details
 *       404:
 *         description: Portfolio not found
 */
export const getPortfolioById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const portfolio = await portfolioService.findById(id);

  return successResponse(res, portfolio, 'Portfolio retrieved successfully');
});

/**
 * @swagger
 * /api/portfolios/slug/{slug}:
 *   get:
 *     summary: Get portfolio by slug (public)
 *     tags: [Portfolio]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Portfolio details
 *       404:
 *         description: Portfolio not found
 */
export const getPortfolioBySlug = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;

  const portfolio = await portfolioService.findBySlug(slug);

  return successResponse(res, portfolio, 'Portfolio retrieved successfully');
});

/**
 * @swagger
 * /api/admin/portfolios:
 *   post:
 *     summary: Create a new portfolio (admin only)
 *     tags: [Admin Portfolio]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - slug
 *               - shortDescription
 *               - longDescription
 *               - portfolioUrl
 *               - thumbnail
 *               - portfolioImages
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *               slug:
 *                 type: string
 *                 description: Kebab-case slug
 *               shortDescription:
 *                 type: string
 *               longDescription:
 *                 type: string
 *               portfolioUrl:
 *                 type: string
 *                 format: uri
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               portfolioImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Portfolio created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
export const createPortfolio = asyncHandler(async (req: Request, res: Response) => {
  const uploadReq = req as PortfolioUploadRequest;
  const files = uploadReq.files as
    | { thumbnail?: Express.Multer.File[]; portfolioImages?: Express.Multer.File[] }
    | undefined;

  // Validate thumbnail
  if (!files?.thumbnail || files.thumbnail.length === 0) {
    throw new BadRequestError('Thumbnail is required');
  }

  // Validate portfolio images
  if (!files?.portfolioImages || files.portfolioImages.length === 0) {
    throw new BadRequestError('At least 1 portfolio image is required');
  }

  const { title, slug, shortDescription, longDescription, portfolioUrl } = req.body;

  const portfolio = await portfolioService.create(
    { title, slug, shortDescription, longDescription, portfolioUrl },
    files.thumbnail[0],
    files.portfolioImages
  );

  return createdResponse(res, portfolio, 'Portfolio created successfully');
});

/**
 * @swagger
 * /api/admin/portfolios/{id}:
 *   put:
 *     summary: Update a portfolio (admin only)
 *     tags: [Admin Portfolio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               slug:
 *                 type: string
 *               shortDescription:
 *                 type: string
 *               longDescription:
 *                 type: string
 *               portfolioUrl:
 *                 type: string
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               portfolioImages:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Portfolio updated
 *       404:
 *         description: Portfolio not found
 *       401:
 *         description: Unauthorized
 */
export const updatePortfolio = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const uploadReq = req as PortfolioUploadRequest;
  const files = uploadReq.files as
    | { thumbnail?: Express.Multer.File[]; portfolioImages?: Express.Multer.File[] }
    | undefined;

  const { title, slug, shortDescription, longDescription, portfolioUrl } = req.body;

  const portfolio = await portfolioService.update(
    id,
    { title, slug, shortDescription, longDescription, portfolioUrl },
    files?.thumbnail?.[0],
    files?.portfolioImages
  );

  return successResponse(res, portfolio, 'Portfolio updated successfully');
});

/**
 * @swagger
 * /api/admin/portfolios/{id}:
 *   delete:
 *     summary: Delete a portfolio (admin only)
 *     tags: [Admin Portfolio]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Portfolio deleted
 *       404:
 *         description: Portfolio not found
 *       401:
 *         description: Unauthorized
 */
export const deletePortfolio = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  await portfolioService.delete(id);

  return noContentResponse(res);
});
