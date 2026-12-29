import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { showSuccess, showError } from '../utils/swal';
import { getProducts } from '../utils/api';
import { toCardProduct } from '../utils/product';

const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

// The backend has no wishlist endpoint, so each customer's list is kept in this browser.
const readList = (key) => {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list.filter((item) => item?.productId && item.product) : [];
  } catch {
    return [];
  }
};

const snapshot = ({ id, name, productName, price, image, imagePath, category, categoryId, sku, unit, stock }) =>
  ({ id, name, productName, price, image, imagePath, category, categoryId, sku, unit, stock });

// Saved products can be out of date: take price, photo and stock from the live catalogue.
const withLiveDetails = (list, catalogue) => {
  if (!catalogue?.length) return list;
  const live = new Map(catalogue.map((p) => [String(p.id), p]));
  return list.map((item) => {
    const match = live.get(String(item.productId));
    return { ...item, product: match ? snapshot(toCardProduct(match)) : { ...item.product, stock: 0 } };
  });
};

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const owner = isAuthenticated ? user.id || user.customerEmail || user.email : null;
  const storageKey = owner ? `wishlistItems:${owner}` : null;
  const [wishlistItems, setWishlistItems] = useState([]);

  useEffect(() => {
    if (!storageKey) {
      setWishlistItems([]);
      return undefined;
    }
    let current = true;
    const refresh = () => setWishlistItems(readList(storageKey));
    refresh();
    if (readList(storageKey).length > 0) {
      getProducts().then((catalogue) => {
        if (current) setWishlistItems(withLiveDetails(readList(storageKey), catalogue));
      });
    }
    // Keep other open tabs in step.
    const onStorage = (e) => {
      if (e.key === storageKey) refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      current = false;
      window.removeEventListener('storage', onStorage);
    };
  }, [storageKey]);

  // Saves first, so a success message is only shown when the list was really stored.
  const save = useCallback((list) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
      setWishlistItems(list);
      return true;
    } catch {
      showError('Error', 'Your browser could not save the wishlist');
      return false;
    }
  }, [storageKey]);

  const addToWishlist = async (product) => {
    if (!storageKey) {
      showError('Authentication Required', 'Please login to add items to your wishlist');
      return false;
    }
    const list = readList(storageKey);
    if (list.some((item) => String(item.productId) === String(product.id))) {
      showError('Already in Wishlist', 'This product is already in your wishlist');
      return false;
    }
    if (!save([...list, { id: product.id, productId: product.id, product: snapshot(product) }])) return false;
    showSuccess('Added to Wishlist!', `${product.productName || product.name} has been added to your wishlist`, 2000);
    return true;
  };

  const removeFromWishlist = async (productId, productName = '') => {
    if (!storageKey) return false;
    if (!save(readList(storageKey).filter((item) => String(item.productId) !== String(productId)))) return false;
    showSuccess('Removed from Wishlist', `${productName || 'Item'} has been removed from your wishlist`, 2000);
    return true;
  };

  const clearWishlist = async () => {
    if (!storageKey || !save([])) return false;
    showSuccess('Wishlist Cleared', 'All items have been removed from your wishlist', 2000);
    return true;
  };

  const isInWishlist = (productId) => wishlistItems.some((item) => String(item.productId) === String(productId));

  const value = {
    wishlistItems,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    isInWishlist,
    wishlistCount: wishlistItems.length,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};
