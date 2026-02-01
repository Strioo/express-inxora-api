import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret-change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // Admin credentials
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@studio.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@123456',
  },

  // Upload
  upload: {
    dir: process.env.UPLOAD_DIR || 'uploads',
    maxThumbnailSize: parseInt(process.env.MAX_THUMBNAIL_SIZE || '2097152', 10), // 2MB
    maxPortfolioImageSize: parseInt(process.env.MAX_PORTFOLIO_IMAGE_SIZE || '5242880', 10), // 5MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    thumbnailDir: 'thumbnails',
    portfolioDir: 'portfolio',
  },

  // Image processing
  image: {
    maxWidth: 1920,
    quality: 80,
  },
} as const;
