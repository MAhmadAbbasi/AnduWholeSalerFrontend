// Shown when a product has no image, or its image fails to load. Local, so it is instant.
export const PLACEHOLDER_IMAGE = '/assets/brand/product-placeholder.svg';

export const getProductImage = (imagePath) => imagePath || PLACEHOLDER_IMAGE;

// For <img onError>. Clearing the handler stops a loop if the placeholder fails too.
export const handleImageError = (e) => {
  e.target.onerror = null;
  if (!e.target.src.endsWith(PLACEHOLDER_IMAGE)) e.target.src = PLACEHOLDER_IMAGE;
};

/**
 * Get full image URL with base domain
 * @param {string} imagePath - Relative or absolute image path
 * @returns {string} Full image URL
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  // Keep data/blob URLs as-is
  if (imagePath.startsWith('data:') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  // Files shipped with this site, not uploads on the API server
  if (imagePath.startsWith('/assets/')) return imagePath;
  // If already absolute URL, return as-is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // Prepend correct base origin for relative paths.
  // Prefer REACT_APP_API_URL (strip `/api`), otherwise fall back to current origin.
  let origin = '';
  try {
    const apiBase = process.env.REACT_APP_API_URL;
    if (apiBase) {
      origin = new URL(apiBase).origin;
    } else if (typeof window !== 'undefined' && window.location?.origin) {
      origin = window.location.origin;
    }
  } catch {
    // ignore
  }

  const normalizedPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
};
