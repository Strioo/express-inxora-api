import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/errors.js';
import { errorResponse } from '../utils/response.js';
import { config } from '../config/index.js';

interface PrismaError extends Error {
  code: string;
  meta?: { target?: string[] };
}

interface MulterError extends Error {
  code: string;
  field?: string;
}

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  // Log error in development
  if (!config.isProduction) {
    // eslint-disable-next-line no-console
    console.error('Error:', error);
  }

  // Handle validation errors
  if (error instanceof ValidationError) {
    return errorResponse(res, error.message, error.statusCode, error.code, error.errors);
  }

  // Handle operational errors
  if (error instanceof AppError) {
    return errorResponse(res, error.message, error.statusCode, error.code);
  }

  // Handle Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as unknown as PrismaError;

    if (prismaError.code === 'P2002') {
      const target = prismaError.meta?.target?.[0] || 'field';
      return errorResponse(res, `A record with this ${target} already exists`, 409, 'CONFLICT');
    }

    if (prismaError.code === 'P2025') {
      return errorResponse(res, 'Record not found', 404, 'NOT_FOUND');
    }
  }

  // Handle Multer errors
  if (error.name === 'MulterError') {
    const multerError = error as unknown as MulterError;

    if (multerError.code === 'LIMIT_FILE_SIZE') {
      return errorResponse(
        res,
        `File too large for field: ${multerError.field}`,
        400,
        'FILE_TOO_LARGE'
      );
    }

    if (multerError.code === 'LIMIT_UNEXPECTED_FILE') {
      return errorResponse(res, `Unexpected field: ${multerError.field}`, 400, 'UNEXPECTED_FIELD');
    }

    return errorResponse(res, 'File upload error', 400, 'UPLOAD_ERROR');
  }

  // Default error
  return errorResponse(
    res,
    config.isProduction ? 'Internal server error' : error.message,
    500,
    'INTERNAL_SERVER_ERROR'
  );
};

export const notFoundHandler = (_req: Request, res: Response): Response => {
  return errorResponse(res, 'Route not found', 404, 'NOT_FOUND');
};
