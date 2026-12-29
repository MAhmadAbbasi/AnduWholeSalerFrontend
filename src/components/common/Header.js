import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getCategoriesHierarchical } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { showConfirm, showSuccess } from '../../utils/swal';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';
import STORE, { formatPrice, whatsappLink } from '../../config/store';
import Logo from './Logo';
import './Header.css';

const subName = (s) => s.subCategoryName || s.childCategoryName || s.name;

const Header = () => {
  const { cartItems, removeFromCart, getCartTotals } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [isBrowseOpen, setIsBrowseOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const browseRef = useRef(null);

  const cartTotals = getCartTotals();

  useEffect(() => {
    getCategoriesHierarchical().then((data) => {
      setCategories((data || []).filter((c) => c.isActive));
    });
  }, []);

  // Keep the box in step with the results page, and close menus after navigating.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(location.pathname === '/shop' ? params.get('search') || '' : '');
    setIsBrowseOpen(false);
    setIsMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (!isBrowseOpen) return undefined;
    const onPointer = (e) => {
      if (!browseRef.current?.contains(e.target)) setIsBrowseOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setIsBrowseOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isBrowseOpen]);

  const handleLogout = async () => {
    const result = await showConfirm('Logout', 'Are you sure you want to logout?', 'Yes, Logout', 'Cancel');
    if (result.isConfirmed) {
      logout();
      showSuccess('Logged Out', 'You have been successfully logged out', 1500).then(() => navigate('/login'));
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (searchCategory) params.set('categoryId', searchCategory);
    const query = params.toString();
    navigate(`/shop${query ? `?${query}` : ''}`);
  };

  const categoryLinks = (
    <ul className="dt-cat-list">
      <li><Link to="/shop"><i className="fi-rs-apps"></i>All products</Link></li>
      {categories.map((cat) => (
        <li key={cat.id}>
          <Link to={`/shop?categoryId=${cat.id}`}>{cat.categoryName}</Link>
          {(cat.subCategories || []).length > 0 && (
            <ul>
              {cat.subCategories.map((sub) => (
                <li key={sub.id}>
                  <Link to={`/shop?categoryId=${cat.id}&subCategoryId=${sub.id}`}>{subName(sub)}</Link>
                  {(sub.subCategory1s || []).length > 0 && (
                    <ul>
                      {sub.subCategory1s.map((child) => (
                        <li key={child.id}>
                          <Link to={`/shop?categoryId=${cat.id}&subCategoryId=${sub.id}&subCategory1Id=${child.id}`}>{subName(child)}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );

  const searchForm = (
    <form className="dt-search" role="search" onSubmit={handleSearch}>
      {categories.length > 0 && (
        <select aria-label="Search in category" value={searchCategory} onChange={(e) => setSearchCategory(e.target.value)}>
          <option value="">All</option>
          {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.categoryName}</option>)}
        </select>
      )}
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button type="submit" aria-label="Search"><i className="fi-rs-search"></i></button>
    </form>
  );

  return (
    <header className="dt-header">
      <div className="dt-topbar">
        <div className="container">
          <a href={STORE.mapUrl} target="_blank" rel="noopener noreferrer">
            <i className="fi-rs-marker"></i>{STORE.addressLine1}, District Bahawalpur
          </a>
          <div>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={STORE.phoneHref}><i className="fi-rs-headset"></i>{STORE.phoneDisplay}</a>
          </div>
        </div>
      </div>

      <div className="dt-mainbar">
        <div className="container">
          <button
            type="button"
            className="dt-burger"
            aria-label="Menu"
            aria-expanded={isMobileOpen}
            onClick={() => setIsMobileOpen(!isMobileOpen)}
          >
            <i className={isMobileOpen ? 'fi-rs-cross' : 'fi-rs-menu-burger'}></i>
          </button>
          <Link to="/" className="dt-logo-link" aria-label={`${STORE.name} home`}><Logo /></Link>
          {searchForm}
          <div className="dt-actions">
            <Link to="/shop-wishlist" className="dt-action dt-hide-sm">
              <i className="fi-rs-heart"></i><span>Wishlist</span>
              {wishlistCount > 0 && <b>{wishlistCount}</b>}
            </Link>
            <div className="dt-action-wrap dt-hide-sm">
              <Link to="/account" className="dt-action"><i className="fi-rs-user"></i><span>Account</span></Link>
              <div className="dt-pop dt-pop-account">
                <Link to="/account">My account</Link>
                <Link to="/account?tab=orders">Orders</Link>
                <Link to="/shop-compare">Compare list</Link>
                {isAuthenticated
                  ? <button type="button" onClick={handleLogout}>Sign out</button>
                  : <Link to="/login">Sign in</Link>}
              </div>
            </div>
            <div className="dt-action-wrap">
              <Link to="/shop-cart" className="dt-action">
                <i className="fi-rs-shopping-cart"></i><span>Cart</span>
                {cartTotals.itemCount > 0 && <b>{cartTotals.itemCount}</b>}
              </Link>
              <div className="dt-pop dt-pop-cart">
                {cartItems.length === 0 ? (
                  <p>Your cart is empty.</p>
                ) : (
                  <>
                    <ul>
                      {cartItems.slice(0, 3).map((item) => (
                        <li key={item.id}>
                          <img src={getImageUrl(item.image)} alt="" width="52" height="52" loading="lazy" onError={handleImageError} />
                          <div>
                            <Link to={`/shop-product-right?id=${item.id}`}>{item.productName}</Link>
                            <span>{item.quantity} × {formatPrice(item.price)}</span>
                          </div>
                          <button type="button" aria-label={`Remove ${item.productName}`} onClick={() => removeFromCart(item.id)}>
                            <i className="fi-rs-cross-small"></i>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {cartItems.length > 3 && <p>and {cartItems.length - 3} more</p>}
                    <div className="dt-pop-total"><span>Total</span><strong>{formatPrice(cartTotals.total)}</strong></div>
                    <div className="dt-pop-buttons">
                      <Link to="/shop-cart" className="dt-btn dt-btn-line">View cart</Link>
                      <Link to="/shop-checkout" className="dt-btn">Checkout</Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav className="dt-nav" aria-label="Main">
        <div className="container">
          <div className="dt-browse" ref={browseRef}>
            <button type="button" aria-expanded={isBrowseOpen} onClick={() => setIsBrowseOpen(!isBrowseOpen)}>
              <i className="fi-rs-apps"></i>All categories<i className="fi-rs-angle-small-down"></i>
            </button>
            {isBrowseOpen && <div className="dt-browse-panel">{categoryLinks}</div>}
          </div>
          <div className="dt-nav-links">
            <Link to="/shop">All products</Link>
            {categories.slice(0, 5).map((c) => <Link key={c.id} to={`/shop?categoryId=${c.id}`}>{c.categoryName}</Link>)}
          </div>
          <div className="dt-nav-links dt-nav-info">
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </div>
        </div>
      </nav>

      {isMobileOpen && (
        <div className="dt-mobile-panel">
          <div className="container">
            {categoryLinks}
            <ul className="dt-cat-list">
              <li><Link to="/account">My account</Link></li>
              <li><Link to="/shop-wishlist">Wishlist</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              {isAuthenticated && <li><button type="button" onClick={handleLogout}>Sign out</button></li>}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
