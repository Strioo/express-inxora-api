import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import { config } from '../config/index.js';
import { BadRequestError } from '../utils/errors.js';

// Allowed mime types
const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'] as const;
type AllowedMimeType = (typeof allowedMimeTypes)[number];

// File filter for images
const imageFileFilter = (
  _req: Request,
  file: Express.Multer.File,
  callback: FileFilterCallback
): void => {
  if (allowedMimeTypes.includes(file.mimetype as AllowedMimeType)) {
    callback(null, true);
  } else {
    callback(
      new BadRequestError(
        `Invalid file type. Allowed types: ${config.upload.allowedMimeTypes.join(', ')}`
      )
    );
  }
};

// Storage configuration for thumbnails
const thumbnailStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(config.upload.dir, config.upload.thumbnailDir));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Storage configuration for portfolio images
const portfolioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(config.upload.dir, config.upload.portfolioDir));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  },
});

// Multer instance for portfolio creation (both thumbnail and images)
export const portfolioUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      if (file.fieldname === 'thumbnail') {
        cb(null, path.join(config.upload.dir, config.upload.thumbnailDir));
      } else {
        cb(null, path.join(config.upload.dir, config.upload.portfolioDir));
      }
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      const filename = `${uuidv4()}${ext}`;
      cb(null, filename);
    },
  }),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: config.upload.maxPortfolioImageSize, // Use larger limit, validate separately
  },
});

// Multer instance for thumbnail only
export const thumbnailUpload = multer({
  storage: thumbnailStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: config.upload.maxThumbnailSize,
  },
});

// Multer instance for portfolio images only
export const portfolioImagesUpload = multer({
  storage: portfolioStorage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: config.upload.maxPortfolioImageSize,
  },
});

// Combined upload fields for portfolio create/update
export const portfolioFields = portfolioUpload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'portfolioImages', maxCount: 20 },
]);
