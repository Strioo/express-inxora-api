import { Request } from 'express';
import { AdminPayload } from './index.js';

declare global {
  namespace Express {
    interface Request {
      admin?: AdminPayload;
    }
  }
}

export interface AuthenticatedRequest extends Request {
  admin: AdminPayload;
}

export interface MulterRequest extends Request {
  file?: Express.Multer.File;
  files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
}

export interface PortfolioUploadRequest extends AuthenticatedRequest {
  file?: Express.Multer.File;
  files?: {
    thumbnail?: Express.Multer.File[];
    portfolioImages?: Express.Multer.File[];
  };
}
