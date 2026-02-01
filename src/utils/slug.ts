/**
 * Converts a string to kebab-case
 */
export const toKebabCase = (str: string): string => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

/**
 * Validates if a string is in kebab-case format
 */
export const isKebabCase = (str: string): boolean => {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(str);
};

/**
 * Generates a unique slug from a string
 */
export const generateSlug = (str: string, suffix?: string): string => {
  let slug = toKebabCase(str);
  if (suffix) {
    slug = `${slug}-${suffix}`;
  }
  return slug;
};
