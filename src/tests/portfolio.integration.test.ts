import request from 'supertest';
import app from '../app.js';

// Mock Prisma
const mockPrisma = {
  portfolio: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  portfolioImage: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
  admin: {
    findUnique: jest.fn(),
  },
};

jest.mock('../config/database', () => ({
  default: mockPrisma,
  prisma: mockPrisma,
}));

// Mock image processing
jest.mock('../services/image.service', () => ({
  processThumbnail: jest.fn().mockResolvedValue('uploads/thumbnails/processed.webp'),
  processPortfolioImages: jest
    .fn()
    .mockResolvedValue(['uploads/portfolio/image1.webp', 'uploads/portfolio/image2.webp']),
}));

// Mock file helper
jest.mock('../utils/fileHelper', () => ({
  ensureUploadDirs: jest.fn(),
  deleteFile: jest.fn(),
  deleteFiles: jest.fn(),
}));

// Mock JWT for authentication
import jwt from 'jsonwebtoken';

describe('Portfolio API Integration', () => {
  const mockAdmin = {
    id: 'admin-uuid-123',
    email: 'admin@studio.com',
  };

  const validToken = jwt.sign(mockAdmin, process.env.JWT_SECRET || 'test-jwt-secret');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/portfolios', () => {
    it('should return a list of portfolios', async () => {
      const mockPortfolios = [
        {
          id: 'portfolio-1',
          title: 'Test Portfolio',
          slug: 'test-portfolio',
          shortDescription: 'Short description',
          longDescription: 'Long description',
          thumbnailPath: 'uploads/thumbnails/thumb.webp',
          portfolioUrl: 'https://example.com',
          images: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrisma.portfolio.findMany.mockResolvedValue(mockPortfolios);
      mockPrisma.portfolio.count.mockResolvedValue(1);

      const response = await request(app)
        .get('/api/portfolios')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Test Portfolio');
    });

    it('should support pagination', async () => {
      mockPrisma.portfolio.findMany.mockResolvedValue([]);
      mockPrisma.portfolio.count.mockResolvedValue(0);

      const response = await request(app).get('/api/portfolios?page=1&limit=5').expect(200);

      expect(response.body.meta).toBeDefined();
      expect(response.body.meta.page).toBe(1);
      expect(response.body.meta.limit).toBe(5);
    });
  });

  describe('GET /api/portfolios/:id', () => {
    it('should return a portfolio by ID', async () => {
      const mockPortfolio = {
        id: 'portfolio-uuid-123',
        title: 'Test Portfolio',
        slug: 'test-portfolio',
        shortDescription: 'Short',
        longDescription: 'Long',
        thumbnailPath: 'uploads/thumbnails/thumb.webp',
        portfolioUrl: 'https://example.com',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.portfolio.findUnique.mockResolvedValue(mockPortfolio);

      const response = await request(app).get('/api/portfolios/portfolio-uuid-123').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe('portfolio-uuid-123');
    });

    it('should return 404 for non-existent portfolio', async () => {
      mockPrisma.portfolio.findUnique.mockResolvedValue(null);

      const response = await request(app).get('/api/portfolios/non-existent-uuid').expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/portfolios/slug/:slug', () => {
    it('should return a portfolio by slug', async () => {
      const mockPortfolio = {
        id: 'portfolio-uuid-123',
        title: 'Test Portfolio',
        slug: 'test-portfolio',
        shortDescription: 'Short',
        longDescription: 'Long',
        thumbnailPath: 'uploads/thumbnails/thumb.webp',
        portfolioUrl: 'https://example.com',
        images: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrisma.portfolio.findUnique.mockResolvedValue(mockPortfolio);

      const response = await request(app).get('/api/portfolios/slug/test-portfolio').expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBe('test-portfolio');
    });
  });

  describe('POST /api/admin/portfolios', () => {
    it('should require authentication', async () => {
      const response = await request(app).post('/api/admin/portfolios').expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should require thumbnail file', async () => {
      const response = await request(app)
        .post('/api/admin/portfolios')
        .set('Authorization', `Bearer ${validToken}`)
        .field('title', 'New Portfolio')
        .field('slug', 'new-portfolio')
        .field('shortDescription', 'Short description')
        .field('longDescription', 'Long description')
        .field('portfolioUrl', 'https://example.com')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Thumbnail');
    });
  });

  describe('DELETE /api/admin/portfolios/:id', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .delete('/api/admin/portfolios/portfolio-uuid-123')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should delete portfolio with valid token', async () => {
      const mockPortfolio = {
        id: 'portfolio-uuid-123',
        title: 'Test Portfolio',
        thumbnailPath: 'uploads/thumbnails/thumb.webp',
        images: [{ imagePath: 'uploads/portfolio/img1.webp' }],
      };

      mockPrisma.portfolio.findUnique.mockResolvedValue(mockPortfolio);
      mockPrisma.portfolio.delete.mockResolvedValue(mockPortfolio);

      await request(app)
        .delete('/api/admin/portfolios/portfolio-uuid-123')
        .set('Authorization', `Bearer ${validToken}`)
        .expect(204);

      expect(mockPrisma.portfolio.delete).toHaveBeenCalledWith({
        where: { id: 'portfolio-uuid-123' },
      });
    });
  });
});
