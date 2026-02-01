import { Router } from 'express';
import authRoutes from './auth.route.js';
import portfolioRoutes from './portfolio.route.js';
import adminPortfolioRoutes from './admin.portfolio.route.js';

const router = Router();

// Auth routes
router.use('/auth', authRoutes);

// Public portfolio routes
router.use('/portfolios', portfolioRoutes);

// Admin portfolio routes
router.use('/admin/portfolios', adminPortfolioRoutes);

export default router;
