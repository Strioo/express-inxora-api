import { Router } from 'express';
import { login, getProfile, refreshToken } from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { loginSchema } from '../validations/auth.validation.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Admin authentication
 */

// Public routes
router.post('/login', validate(loginSchema), login);

// Protected routes
router.get('/me', authenticate, getProfile);
router.post('/refresh', authenticate, refreshToken);

export default router;
