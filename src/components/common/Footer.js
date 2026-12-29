import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoriesHierarchical } from '../../utils/api';
import STORE, { whatsappLink } from '../../config/store';
import Logo from './Logo';
import './Footer.css';

const ACCOUNT_LINKS = [
  ['/account', 'My account'],
  ['/account?tab=orders', 'Your orders'],
  ['/shop-cart', 'Cart'],
  ['/shop-wishlist', 'Wishlist'],
  ['/shop-compare', 'Compare products'],
];
const HELP_LINKS = [
  ['/contact', 'Contact us'],
  ['/about', 'About us'],
  ['/terms', 'Terms & returns'],
  ['/privacy-policy', 'Privacy policy'],
];

const LinkColumn = ({ title, links }) => (
  <nav aria-label={title}>
    <h4>{title}</h4>
    <ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
  </nav>
);

const Footer = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    getCategoriesHierarchical().then((data) => setCategories((data || []).filter((c) => c.isActive)));
  }, []);

  const shopLinks = [
    ['/shop', 'All products'],
    ...categories.slice(0, 6).map((c) => [`/shop?categoryId=${c.id}`, c.categoryName]),
  ];

  return (
    <footer className="dt-footer">
      <div className="container dt-footer-main">
        <div className="dt-footer-about">
          <Link to="/" aria-label={`${STORE.name} home`}><Logo /></Link>
          <p>Your technology shop in Khairpur Tamewali. Order online or visit us in person.</p>
          <ul className="dt-footer-contact">
            <li>
              <i className="fi-rs-marker"></i>
              <a href={STORE.mapUrl} target="_blank" rel="noopener noreferrer">{STORE.addressLine1}, {STORE.addressLine2}</a>
            </li>
            <li>
              <i className="fi-rs-headset"></i>
              <a href={STORE.phoneHref}>{STORE.phoneDisplay}</a>
            </li>
            <li>
              <i className="fi-rs-comment"></i>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </li>
          </ul>
        </div>
        <LinkColumn title="Shop" links={shopLinks} />
        <LinkColumn title="Account" links={ACCOUNT_LINKS} />
        <LinkColumn title="Help" links={HELP_LINKS} />
      </div>
      <div className="dt-footer-bottom">
        <div className="container">
          <span>&copy; {new Date().getFullYear()} {STORE.name}. All rights reserved.</span>
          <span><i className="fi-rs-money"></i>Cash on delivery available</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
