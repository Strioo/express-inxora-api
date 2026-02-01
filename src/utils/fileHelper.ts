import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/index.js';

/**
 * Ensures upload directories exist
 */
export const ensureUploadDirs = async (): Promise<void> => {
  const thumbnailDir = path.join(config.upload.dir, config.upload.thumbnailDir);
  const portfolioDir = path.join(config.upload.dir, config.upload.portfolioDir);

  await fs.mkdir(thumbnailDir, { recursive: true });
  await fs.mkdir(portfolioDir, { recursive: true });
};

/**
 * Deletes a file if it exists
 */
export const deleteFile = async (filePath: string): Promise<void> => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // File doesn't exist, ignore error
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error;
    }
  }
};

/**
 * Deletes multiple files
 */
export const deleteFiles = async (filePaths: string[]): Promise<void> => {
  await Promise.all(filePaths.map((filePath) => deleteFile(filePath)));
};

/**
 * Gets the full path for a file
 */
export const getFullPath = (relativePath: string): string => {
  return path.resolve(relativePath);
};

/**
 * Checks if a file exists
 */
export const fileExists = async (filePath: string): Promise<boolean> => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};
