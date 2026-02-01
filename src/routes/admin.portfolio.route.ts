import { Router } from 'express';
import {
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
} from '../controllers/portfolio.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { portfolioFields } from '../middlewares/upload.middleware.js';
import {
  createPortfolioSchema,
  updatePortfolioSchema,
  deletePortfolioSchema,
} from '../validations/portfolio.validation.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Admin Portfolio
 *   description: Admin portfolio management (protected)
 */

// All routes are protected
router.use(authenticate);

// Portfolio CRUD operations
router.post('/', portfolioFields, validate(createPortfolioSchema), createPortfolio);

router.put('/:id', portfolioFields, validate(updatePortfolioSchema), updatePortfolio);

router.delete('/:id', validate(deletePortfolioSchema), deletePortfolio);

export default router;
