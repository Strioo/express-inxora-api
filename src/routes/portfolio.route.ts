import { Router } from 'express';
import {
  getAllPortfolios,
  getPortfolioById,
  getPortfolioBySlug,
} from '../controllers/portfolio.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  getPortfolioByIdSchema,
  getPortfolioBySlugSchema,
  paginationSchema,
} from '../validations/portfolio.validation.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Portfolio
 *   description: Public portfolio endpoints
 */

// Public routes
router.get('/', validate(paginationSchema), getAllPortfolios);
router.get('/:id', validate(getPortfolioByIdSchema), getPortfolioById);
router.get('/slug/:slug', validate(getPortfolioBySlugSchema), getPortfolioBySlug);

export default router;
