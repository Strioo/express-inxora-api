import sharp from 'sharp';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config/index.js';
import { deleteFile } from '../utils/fileHelper.js';

export interface ProcessedImageResult {
  originalPath: string;
  processedPath: string;
  filename: string;
}

/**
 * Processes an image: resize, compress, and convert to webp
 */
export const processImage = async (
  inputPath: string,
  outputDir: string,
  maxWidth: number = config.image.maxWidth,
  quality: number = config.image.quality
): Promise<ProcessedImageResult> => {
  const filename = `${uuidv4()}.webp`;
  const outputPath = path.join(outputDir, filename);

  await sharp(inputPath)
    .resize(maxWidth, null, {
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({ quality })
    .toFile(outputPath);

  // Delete original file after processing
  await deleteFile(inputPath);

  return {
    originalPath: inputPath,
    processedPath: outputPath,
    filename,
  };
};

/**
 * Processes a thumbnail image
 */
export const processThumbnail = async (inputPath: string): Promise<string> => {
  const outputDir = path.join(config.upload.dir, config.upload.thumbnailDir);
  const result = await processImage(inputPath, outputDir, 800, 85);
  return path.join(config.upload.dir, config.upload.thumbnailDir, result.filename);
};

/**
 * Processes portfolio images
 */
export const processPortfolioImages = async (inputPaths: string[]): Promise<string[]> => {
  const outputDir = path.join(config.upload.dir, config.upload.portfolioDir);

  const results = await Promise.all(
    inputPaths.map((inputPath) => processImage(inputPath, outputDir))
  );

  return results.map((result) =>
    path.join(config.upload.dir, config.upload.portfolioDir, result.filename)
  );
};
