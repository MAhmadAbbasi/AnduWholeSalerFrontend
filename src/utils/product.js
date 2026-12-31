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

// Pre-owned products come from the same catalogue as the rest, marked in the database.
// That mark decides: `isUsed` (true/false) or `condition` ("Used", "New").
// Until the API sends one, a product counts as pre-owned when its category or
// subcategory is named that way ("Used Laptops", "Second Hand"), or when its own name starts
// or ends with the word or has it in brackets ("Used HP 840", "HP 840 (Used)").
const USED = '(?:used|pre[\\s-]?owned|second[\\s-]?hand|2nd[\\s-]?hand|refurbished)';
const USED_WORD = new RegExp(`\\b${USED}\\b`, 'i');
const USED_NAME = new RegExp(`^\\W*${USED}\\b|[([]\\s*${USED}\\s*[)\\]]|[-–|,]\\s*${USED}\\W*$`, 'i');

// `categories` is the list from getCategoriesHierarchical(). Products carry only subcategory ids.
export const isUsedProduct = (product, categories = []) => {
  if (product.isUsed !== undefined && product.isUsed !== null) return /^(true|1|yes)$/i.test(String(product.isUsed));
  if (product.condition) return USED_WORD.test(product.condition);

  const category = categories.find((c) => String(c.id) === String(product.categoryId ?? product.category?.id));
  const sub = category?.subCategories?.find((s) => String(s.id) === String(product.subCategoryId));
  const child = [...(sub?.subCategory1s || []), ...(category?.subCategory1s || [])].find((s) => String(s.id) === String(product.childCategoryId));
  const groups = [category?.categoryName, product.category?.categoryName, product.childCategory?.childCategoryName,
    sub?.subCategoryName, child?.subCategoryName, child?.childCategoryName, child?.name];
  return groups.some((name) => name && USED_WORD.test(name)) || USED_NAME.test(product.productName || product.name || '');
};

// Shape shared by product cards, quick view, wishlist, compare and cart.
export const toCardProduct = (product, categories) => {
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
    isUsed: isUsedProduct(product, categories),
  };
};
