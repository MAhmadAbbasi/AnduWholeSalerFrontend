import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getCategoriesHierarchical } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { showConfirm, showSuccess } from '../../utils/swal';
import { getImageUrl, handleImageError } from '../../utils/imageUtils';
import STORE, { formatPrice } from '../../config/store';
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
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [fitting, setFitting] = useState(99); // how many menu items fit on one line
  const menuRef = useRef(null);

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
    setIsMobileOpen(false);
    // Lets a menu opened by keyboard or tap close after choosing a link.
    if (menuRef.current?.contains(document.activeElement)) document.activeElement.blur();
  }, [location]);

  // Items that wrap onto a second line are hidden. They stay reachable under Products.
  useLayoutEffect(() => {
    const measure = () => {
      const items = [...(menuRef.current?.children || [])];
      if (items.length) setFitting(items.filter((el) => el.offsetTop === items[0].offsetTop).length);
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener('resize', measure);
  }, [categories]);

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
    const query = params.toString();
    navigate(`/shop${query ? `?${query}` : ''}`);
  };

  const categoryLinks = (
    <ul className="dt-cat-list">
      <li><Link to="/shop"><i className="fi-rs-apps"></i>All products</Link></li>
      <li><Link to="/shop?condition=used">Pre-Owned Marketplace</Link></li>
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
      <input
        type="search"
        aria-label="Search products"
        placeholder="What are you looking for?"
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
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
          <Link to="/privacy-policy">Policies</Link>
          <Link to="/account?tab=track-orders">Order tracking</Link>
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
          <Link to="/" className="dt-logo-link" aria-label={`${STORE.name} home`}><Logo light /></Link>
          {searchForm}
          <div className="dt-actions">
            <div className="dt-action-wrap dt-hide-sm">
              <Link to="/account" className="dt-action" aria-label="Account"><i className="fi-rs-user"></i></Link>
              <div className="dt-pop dt-pop-account">
                <Link to="/account">My account</Link>
                <Link to="/account?tab=orders">Orders</Link>
                <Link to="/shop-compare">Compare list</Link>
                {isAuthenticated
                  ? <button type="button" onClick={handleLogout}>Sign out</button>
                  : <Link to="/login">Sign in</Link>}
              </div>
            </div>
            <Link to="/shop-wishlist" className="dt-action" aria-label={`Wishlist, ${wishlistCount || 0} items`}>
              <i className="fi-rs-heart"></i><b>{wishlistCount || 0}</b>
            </Link>
            <div className="dt-action-wrap">
              <Link to="/shop-cart" className="dt-action" aria-label={`Cart, ${cartTotals.itemCount} items`}>
                <i className="fi-rs-shopping-cart"></i><b>{cartTotals.itemCount}</b>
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
            <span className="dt-currency dt-hide-sm">
              <svg viewBox="0 0 26 26" aria-hidden="true">
                <circle cx="13" cy="13" r="13" fill="#0b6b3a" />
                <path d="M8 1A13 13 0 0 0 8 25z" fill="#fff" />
                <circle cx="16" cy="13" r="5" fill="#fff" /><circle cx="17.6" cy="11.8" r="4.4" fill="#0b6b3a" />
              </svg>
              PKR
            </span>
          </div>
        </div>
      </div>

      <nav className="dt-nav" aria-label="Main">
        <div className="container">
          <ul className="dt-menu" ref={menuRef}>
            <li><Link to="/">Home</Link></li>
            <li>
              <Link to="/shop">Products{categories.length > 0 && <i className="fi-rs-angle-small-down"></i>}</Link>
              {categories.length > 0 && <div className="dt-menu-panel dt-menu-all">{categoryLinks}</div>}
            </li>
            <li><Link to="/shop?condition=used" className="dt-menu-used">Pre-Owned</Link></li>
            {categories.map((cat, i) => (
              <li key={cat.id} className={i + 3 >= fitting ? 'is-hidden' : ''}>
                <Link to={`/shop?categoryId=${cat.id}`}>
                  {cat.categoryName}{(cat.subCategories || []).length > 0 && <i className="fi-rs-angle-small-down"></i>}
                </Link>
                {(cat.subCategories || []).length > 0 && (
                  <ul className="dt-menu-panel">
                    {cat.subCategories.map((sub) => (
                      <li key={sub.id}><Link to={`/shop?categoryId=${cat.id}&subCategoryId=${sub.id}`}>{subName(sub)}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {isMobileOpen && (
        <div className="dt-mobile-panel">
          <div className="container">
            {categoryLinks}
            <ul className="dt-cat-list">
              <li><Link to="/account">My account</Link></li>
              <li><Link to="/shop-wishlist">Wishlist</Link></li>
              <li><Link to="/account?tab=track-orders">Order tracking</Link></li>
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
