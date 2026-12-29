import { getImageUrl, PLACEHOLDER_IMAGE } from './imageUtils';

export const parseImages = (product) => {
  let images = product?.imagePaths;
  if (typeof images === 'string') {
    try {
      images = JSON.parse(images);
    } catch {
      images = [];
    }
  }
  images = Array.isArray(images) ? images.filter(Boolean) : [];
  return images.length > 0 ? images : [product?.imagePath].filter(Boolean);
};

// The API sends `stock`; some older responses used `quantity`.
export const getStock = (product) => {
  const value = product?.stock ?? product?.quantity;
  return value === undefined || value === null ? null : Number(value) || 0;
};

const NEW_FOR_MS = 30 * 24 * 60 * 60 * 1000; // products wear the "New" label for 30 days

// Shape shared by product cards, quick view, wishlist, compare and cart.
export const toCardProduct = (product) => {
  const images = parseImages(product);
  return {
    id: product.id,
    name: product.productName || product.name || 'Product',
    productName: product.productName || product.name || 'Product',
    category: product.childCategory?.childCategoryName || product.category?.categoryName || '',
    categoryId: product.categoryId || product.category?.id || null,
    price: Math.round(parseFloat(product.price) || 0),
    image: getImageUrl(images[0]) || PLACEHOLDER_IMAGE,
    images,
    imagePath: images[0] || null,
    imagePaths: product.imagePaths,
    description: product.description,
    brand: product.brand?.brandName || product.brand?.name || '',
    sku: product.sku,
    unit: product.unit,
    stock: getStock(product),
    isNew: Date.now() - new Date(product.createdOn || 0) < NEW_FOR_MS,
  };
};
