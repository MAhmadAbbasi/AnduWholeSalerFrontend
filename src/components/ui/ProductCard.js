import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { handleImageError } from '../../utils/imageUtils';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useCart } from '../../context/CartContext';
import { useQuickView } from '../../context/QuickViewContext';
import { formatPrice } from '../../config/store';
import './ProductCard.css';

// `product` is the shape returned by toCardProduct(). Set `eager` for cards above the fold.
const ProductCard = memo(({ product, eager = false }) => {
  const { addToWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare } = useCompare();
  const { addToCart } = useCart();
  const { showQuickView } = useQuickView();
  const { id, name, price, image, stock, isUsed } = product;
  const url = `/shop-product-right?id=${id}`;
  const soldOut = stock === 0;

  return (
    <article className="dt-card">
      <div className="dt-card-media">
        <Link to={url} tabIndex={-1} aria-hidden="true">
          <img src={image} alt="" width="320" height="320" loading={eager ? 'eager' : 'lazy'} decoding="async" onError={handleImageError} />
        </Link>
        <span className={`dt-card-flag ${isUsed ? 'is-used' : ''}`}>{isUsed ? 'Pre-Owned' : 'Brand New'}</span>
        <div className="dt-card-tools">
          <button type="button" aria-label="Add to wishlist" className={isInWishlist(id) ? 'is-on' : ''} onClick={() => addToWishlist(product)}><i className="fi-rs-heart"></i></button>
          <button type="button" aria-label="Compare" className={isInCompare(id) ? 'is-on' : ''} onClick={() => addToCompare(product)}><i className="fi-rs-shuffle"></i></button>
          <button type="button" aria-label="Quick view" data-bs-toggle="modal" data-bs-target="#quickViewModal" onClick={() => showQuickView(product)}><i className="fi-rs-eye"></i></button>
        </div>
      </div>
      <div className="dt-card-body">
        <h3><Link to={url}>{name}</Link></h3>
        {/* The API has no reviews yet, so the stars stay empty */}
        <div className="dt-card-stars" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => <svg key={n} viewBox="0 0 24 24"><path d="m12 2.6 2.900 6 6.500.9-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.9z" /></svg>)}
        </div>
        <strong>{formatPrice(price)}</strong>
        <button type="button" className="dt-btn dt-card-add" disabled={soldOut} aria-label={soldOut ? `${name} is out of stock` : `Add ${name} to cart`} onClick={() => addToCart(product)}>
          {soldOut ? 'Out Of Stock' : 'Add To Cart'}
        </button>
      </div>
    </article>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
