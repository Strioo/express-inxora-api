import { Request, Response } from 'express';
import { authService } from '../services/auth.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/response.js';
import { UnauthorizedError } from '../utils/errors.js';

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Admin login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  return successResponse(res, result, 'Login successful');
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current admin profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin profile
 *       401:
 *         description: Unauthorized
 */
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) {
    throw new UnauthorizedError('Not authenticated');
  }

  const admin = await authService.getProfile(req.admin.id);

  if (!admin) {
    throw new UnauthorizedError('Admin not found');
  }

  return successResponse(res, admin, 'Profile retrieved successfully');
});

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: New token generated
 *       401:
 *         description: Unauthorized
 */
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  if (!req.admin) {
    throw new UnauthorizedError('Not authenticated');
  }

  const token = await authService.refreshToken(req.admin.id);

  return successResponse(res, { token }, 'Token refreshed successfully');
});
