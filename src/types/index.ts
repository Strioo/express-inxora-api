import { Admin, Portfolio, PortfolioImage } from '@prisma/client';

// Admin Types
export interface AdminPayload {
  id: string;
  email: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  admin: Omit<Admin, 'password'>;
  token: string;
}

// Portfolio Types
export interface CreatePortfolioInput {
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string;
  portfolioUrl: string;
}

export interface UpdatePortfolioInput {
  title?: string;
  slug?: string;
  shortDescription?: string;
  longDescription?: string;
  portfolioUrl?: string;
}

export interface PortfolioWithImages extends Portfolio {
  images: PortfolioImage[];
}

// Pagination Types
export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// File Upload Types
export interface ProcessedImage {
  originalName: string;
  filename: string;
  path: string;
  mimeType: string;
  size: number;
}
