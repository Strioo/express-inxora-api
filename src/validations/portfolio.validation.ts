import { z } from 'zod';

// Kebab-case regex pattern
const kebabCaseRegex = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Base portfolio schema (without files)
const portfolioBaseSchema = {
  title: z.string().min(3, 'Title must be at least 3 characters'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(kebabCaseRegex, 'Slug must be in kebab-case format (e.g., my-portfolio-item)'),
  shortDescription: z.string().min(1, 'Short description is required'),
  longDescription: z.string().min(1, 'Long description is required'),
  portfolioUrl: z.string().url('Portfolio URL must be a valid URL'),
};

// Create portfolio validation (all fields required)
export const createPortfolioSchema = z.object({
  body: z.object(portfolioBaseSchema),
});

// Update portfolio validation (all fields optional)
export const updatePortfolioSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').optional(),
    slug: z.string().regex(kebabCaseRegex, 'Slug must be in kebab-case format').optional(),
    shortDescription: z.string().min(1, 'Short description is required').optional(),
    longDescription: z.string().min(1, 'Long description is required').optional(),
    portfolioUrl: z.string().url('Portfolio URL must be a valid URL').optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid portfolio ID'),
  }),
});

// Get portfolio by ID validation
export const getPortfolioByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid portfolio ID'),
  }),
});

// Get portfolio by slug validation
export const getPortfolioBySlugSchema = z.object({
  params: z.object({
    slug: z.string().regex(kebabCaseRegex, 'Invalid slug format'),
  }),
});

// Delete portfolio validation
export const deletePortfolioSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid portfolio ID'),
  }),
});

// Pagination query validation
export const paginationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 1))
      .refine((val) => val > 0, 'Page must be greater than 0'),
    limit: z
      .string()
      .optional()
      .transform((val) => (val ? parseInt(val, 10) : 10))
      .refine((val) => val > 0 && val <= 100, 'Limit must be between 1 and 100'),
  }),
});

export type CreatePortfolioSchema = z.infer<typeof createPortfolioSchema>;
export type UpdatePortfolioSchema = z.infer<typeof updatePortfolioSchema>;
export type GetPortfolioByIdSchema = z.infer<typeof getPortfolioByIdSchema>;
export type GetPortfolioBySlugSchema = z.infer<typeof getPortfolioBySlugSchema>;
export type DeletePortfolioSchema = z.infer<typeof deletePortfolioSchema>;
export type PaginationSchema = z.infer<typeof paginationSchema>;
