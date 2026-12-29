import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoriesHierarchical } from '../../utils/api';
import STORE, { whatsappLink } from '../../config/store';
import './Footer.css';

const ACCOUNT_LINKS = [
  ['/register', 'Sign Up'],
  ['/account', 'My Account'],
  ['/shop-cart', 'Shopping Cart'],
  ['/account?tab=orders', 'Order History'],
];
const CORPORATE_LINKS = [
  ['/about', 'About'],
  ['/contact', 'Contact'],
  ['/terms', 'Terms & Returns'],
  ['/privacy-policy', 'Privacy Policy'],
];
const NOTICES = [
  'Cash on delivery available',
  `Visit us: ${STORE.addressLine1}, District Bahawalpur`,
  `Call or WhatsApp ${STORE.phoneDisplay} for stock and prices`,
];

const LinkColumn = ({ title, links }) => (
  <nav aria-label={title}>
    <h4>{title}</h4>
    <ul>{links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
  </nav>
);

const Footer = () => {
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    getCategoriesHierarchical().then((data) => setCategories((data || []).filter((c) => c.isActive)));
    const onScroll = () => setScrolled(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // There is no mailing-list service behind the site, so the request goes to the shop's WhatsApp.
  const handleSubscribe = (e) => {
    e.preventDefault();
    window.open(whatsappLink(`Hello ${STORE.name}, please send me news and offers. My email is ${email.trim()}`), '_blank', 'noopener');
    setEmail('');
  };

  const shopLinks = [
    ...categories.slice(0, 6).map((c) => [`/shop?categoryId=${c.id}`, c.categoryName]),
    ['/shop', 'All Products'],
  ];

  return (
    <footer className="dt-footer">
      <div className="dt-ticker">
        <div className="dt-ticker-track">
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0}>{NOTICES.map((n) => <li key={n}>{n}</li>)}</ul>
          ))}
        </div>
      </div>

      <section className="dt-newsletter">
        <h2>Subscribe to our newsletter</h2>
        <form onSubmit={handleSubscribe}>
          <input type="email" required aria-label="Email address" placeholder="Enter Your Email Address..." value={email} onChange={(e) => setEmail(e.target.value)} />
          <button type="submit" className="dt-btn dt-btn-yellow">Subscribe</button>
        </form>
        <p>Subscribe opens WhatsApp with your request ready to send to us. We use your email only for news and offers, as described in our <Link to="/privacy-policy">privacy policy</Link>.</p>
      </section>

      <div className="container dt-footer-main">
        <div className="dt-footer-about">
          <p>Welcome to {STORE.name}, your technology shop in Khairpur Tamewali. Order online or visit us in person.</p>
          <ul>
            <li><i className="fi-rs-marker"></i><a href={STORE.mapUrl} target="_blank" rel="noopener noreferrer">{STORE.addressLine1}, {STORE.addressLine2}</a></li>
            <li><i className="fi-rs-headset"></i><a href={STORE.phoneHref}>{STORE.phoneDisplay}</a></li>
          </ul>
          <a className="dt-footer-social" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.9a8.1 8.1 0 1 1-4.3 15l-.3-.2-2.800.7.8-2.700-.2-.3A8.100 8.100 0 0 1 12 3.900ZM8.700 7.300c-.2 0-.5.1-.7.300-.3.300-1 1-1 2.400s1 2.800 1.200 3c.1.200 2 3.100 4.900 4.300 2.400 1 2.900.8 3.400.700.500 0 1.700-.7 1.900-1.300.2-.700.2-1.200.2-1.300-.1-.2-.300-.2-.6-.4l-1.700-.8c-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100-.3-.1-1.100-.4-2-1.300-.8-.7-1.300-1.500-1.400-1.800-.2-.2 0-.4.1-.500l.4-.500.300-.4v-.500l-.8-1.900c-.2-.500-.400-.4-.6-.4h-.500Z" /></svg>
          </a>
        </div>
        <LinkColumn title="Products" links={shopLinks} />
        <LinkColumn title="Account" links={ACCOUNT_LINKS} />
        <LinkColumn title="Corporate" links={CORPORATE_LINKS} />
      </div>

      <div className="dt-footer-bottom">
        <div className="container"><span>&copy; {new Date().getFullYear()} {STORE.name}. All Rights Reserved</span></div>
      </div>

      {scrolled && (
        <button type="button" className="dt-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <i className="fi-rs-angle-up"></i>
        </button>
      )}
    </footer>
  );
};

export default Footer;
