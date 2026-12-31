import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getCategoriesHierarchical, getProductById, getProducts } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { getImageUrl, PLACEHOLDER_IMAGE } from '../../utils/imageUtils';
import { getSafeHtml } from '../../utils/sanitizeHtml';
import { isUsedProduct, parseImages, toCardProduct } from '../../utils/product';
import STORE, { formatPrice, whatsappLink } from '../../config/store';
import VideoImage from '../../components/common/VideoImage';
import ProductCard from '../../components/ui/ProductCard';
import './ShopProductRight.css';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' });

const ShopProductRight = () => {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('id');
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare } = useCompare();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState(null);
  const [productLoading, setLoading] = useState(true);
  const loading = productLoading || !categories; // categories decide what is pre-owned
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    let current = true;
    setProduct(null);
    setQuantity(1);
    setImageIndex(0);
    setZoom(null);
    if (!productId) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);

    // Show the cached catalogue copy straight away; the full record replaces it when it arrives.
    let hasFullRecord = false;
    const cached = getProducts().then((list) => {
      if (!current) return null;
      setAllProducts(list || []);
      const match = (list || []).find((p) => String(p.id) === productId) || null;
      if (match && !hasFullRecord) {
        setProduct(match);
        setLoading(false);
      }
      return match;
    });
    getProductById(productId).then(async (full) => {
      if (full) hasFullRecord = true;
      const result = full || (await cached);
      if (!current) return;
      setProduct(result);
      setLoading(false);
    });
    return () => { current = false; };
  }, [productId]);

  useEffect(() => {
    getCategoriesHierarchical().then((data) => setCategories(data || []));
  }, []);

  const related = useMemo(() => {
    if (!product || !categories) return [];
    // Brand new products suggest brand new ones, and pre-owned suggest pre-owned.
    const used = isUsedProduct(product, categories);
    const others = allProducts.filter((p) => String(p.id) !== String(product.id) && isUsedProduct(p, categories) === used);
    const sameCategory = others.filter((p) => String(p.categoryId) === String(product.categoryId));
    return (sameCategory.length > 0 ? sameCategory : others).slice(0, 5).map((p) => toCardProduct(p, categories));
  }, [allProducts, product, categories]);

  if (loading) {
    return (
      <div className="container dt-product" aria-busy="true">
        <div className="dt-product-main">
          <div className="dt-card-skeleton dt-product-skeleton" />
          <div className="dt-card-skeleton" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container dt-product dt-product-missing">
        <h1>We could not find that product</h1>
        <p>It may have been removed. Call {STORE.phoneDisplay} and we will check for you.</p>
        <Link to="/shop" className="dt-btn">See all products</Link>
      </div>
    );
  }

  const card = toCardProduct(product, categories);
  const images = parseImages(product).map((path) => getImageUrl(path));
  const image = images[imageIndex] || PLACEHOLDER_IMAGE;
  const soldOut = card.stock === 0;
  const maxQuantity = card.stock || 999;

  const details = [
    ['Condition', card.isUsed ? 'Pre-Owned (second-hand)' : 'Brand New'],
    ['Brand', card.brand],
    ['SKU', product.sku],
    ['Barcode', product.barcode],
    ['Unit', product.unit],
    ['Manufactured', product.manufacturedDate && formatDate(product.manufacturedDate)],
    ['Expires', product.expiryDate && formatDate(product.expiryDate)],
  ].filter(([, value]) => value);

  const handleZoom = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  return (
    <div className="container dt-product">
      <nav className="dt-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span>
        <Link to={product.category ? `/shop?categoryId=${card.categoryId}` : '/shop'}>{card.category || 'Shop'}</Link><span>/</span>
        {card.name}
      </nav>

      <div className="dt-product-main">
        <div className="dt-gallery">
          <div
            className={`dt-gallery-main ${zoom ? 'is-zoomed' : ''}`}
            style={zoom ? { '--zoom-at': zoom } : undefined}
            onMouseMove={handleZoom}
            onMouseLeave={() => setZoom(null)}
          >
            <VideoImage key={image} src={image} alt={card.name} fallback={image.endsWith('.mp4') ? undefined : PLACEHOLDER_IMAGE} />
          </div>
          {images.length > 1 && (
            <div className="dt-gallery-thumbs">
              {images.map((src, i) => (
                <button key={src} type="button" aria-label={`Show image ${i + 1}`} aria-pressed={i === imageIndex} onClick={() => setImageIndex(i)}>
                  <VideoImage src={src} alt="" fallback={src.endsWith('.mp4') ? undefined : PLACEHOLDER_IMAGE} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="dt-product-info">
          <span className={`dt-condition ${card.isUsed ? 'is-used' : ''}`}>{card.isUsed ? 'Pre-Owned' : 'Brand New'}</span>
          <h1>{card.name}</h1>
          <p className="dt-product-price">{formatPrice(card.price)}</p>
          {card.stock !== null && (
            <p className={`dt-stock ${soldOut ? 'is-out' : ''}`}>{soldOut ? 'Out of stock' : `In stock, ${card.stock} available`}</p>
          )}

          <div className="dt-buy">
            <div className="dt-qty">
              <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
              <output aria-label="Quantity">{quantity}</output>
              <button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button type="button" className="dt-btn" disabled={soldOut} onClick={() => addToCart(card, quantity)}>
              <i className="fi-rs-shopping-cart"></i>Add to cart
            </button>
          </div>
          <div className="dt-product-links">
            <button type="button" onClick={() => addToWishlist(card)}><i className="fi-rs-heart"></i>{isInWishlist(card.id) ? 'In your wishlist' : 'Add to wishlist'}</button>
            <button type="button" onClick={() => addToCompare(card)}><i className="fi-rs-shuffle"></i>{isInCompare(card.id) ? 'In your compare list' : 'Compare'}</button>
            <a href={whatsappLink(`Hello ${STORE.name}, I am asking about: ${card.name}`)} target="_blank" rel="noopener noreferrer"><i className="fi-rs-comment"></i>Ask about this product</a>
          </div>

          {product.description?.trim() && (
            <div className="dt-product-text">
              <h2>About this product</h2>
              <div dangerouslySetInnerHTML={getSafeHtml(product.description)} />
            </div>
          )}
          {details.length > 0 && (
            <table className="dt-specs">
              <tbody>
                {details.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="dt-section">
          <div className="dt-section-head"><h2>You may also like</h2></div>
          <div className="dt-grid">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
};

export default ShopProductRight;
