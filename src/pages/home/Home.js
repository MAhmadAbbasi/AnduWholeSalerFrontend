import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategoriesHierarchical } from '../../utils/api';
import { useWebContent } from '../../context/WebContentContext';
import { getImageUrl, handleImageError, PLACEHOLDER_IMAGE } from '../../utils/imageUtils';
import { toCardProduct } from '../../utils/product';
import STORE, { whatsappLink } from '../../config/store';
import ProductCard from '../../components/ui/ProductCard';
import './Home.css';

const PRODUCTS_SHOWN = 10;
const CATEGORIES_SHOWN = 10;
const SLIDE_MS = 5000;

// Store banners. They name no category or product, because those come from the API.
const STORE_SLIDES = [
  { id: 'store-1', title: 'Technology for work, study and everything after', text: 'Tell us what you do and what you want to spend. We will help you pick.', image: '/assets/brand/hero-laptops.webp', small: '/assets/brand/hero-laptops-sm.webp', link: '/shop', button: 'Shop now' },
  { id: 'store-2', title: 'Build the setup you keep talking about', text: 'See what is in stock and order online.', image: '/assets/brand/hero-gaming.webp', small: '/assets/brand/hero-gaming-sm.webp', link: '/shop', button: 'See products' },
  { id: 'store-3', title: 'Not sure? Ask before you buy', text: `Call or message us on ${STORE.phoneDisplay}.`, image: '/assets/brand/hero-mobiles.webp', small: '/assets/brand/hero-mobiles-sm.webp', link: '/contact', button: 'Contact us' },
];

const SmartLink = ({ to, children, ...rest }) =>
  /^https?:/.test(to)
    ? <a href={to} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
    : <Link to={to} {...rest}>{children}</Link>;

const Hero = ({ slides }) => {
  const [{ active, leaving }, setSlide] = useState({ active: 0, leaving: null });
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false); // later slides load only after the first one
  const count = slides.length;
  const current = active % count;

  const showSlide = (next) => {
    if (next !== current) setSlide({ active: next, leaving: current });
  };

  // Moves on by itself. Only the pause button stops it.
  useEffect(() => {
    if (paused || !ready || count < 2) return undefined;
    const id = setTimeout(() => showSlide((current + 1) % count), SLIDE_MS);
    return () => clearTimeout(id);
  }, [current, paused, ready, count]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="container">
    <section
      className="dt-hero"
      aria-label="Featured"
    >
      {slides.map((slide, i) => (
        <div key={slide.id} className={`dt-hero-slide ${i === current ? 'is-active' : ''} ${i === current && leaving !== null ? 'is-entering' : ''} ${i === leaving ? 'is-leaving' : ''}`} aria-hidden={i !== current}>
          {(i === 0 || ready) && (
            <picture>
              {slide.small && <source media="(max-width: 767px)" srcSet={slide.small} />}
              <img
                src={slide.image}
                alt=""
                width="1280"
                height="860"
                decoding="async"
                {...(i === 0 ? { fetchpriority: 'high' } : {})}
                onLoad={i === 0 ? () => setReady(true) : undefined}
                onError={i === 0 ? () => setReady(true) : undefined}
              />
            </picture>
          )}
          <div className="dt-hero-inner">
            <div className="dt-hero-copy">
              {i === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
              {slide.text && <p>{slide.text}</p>}
              <SmartLink to={slide.link} className="dt-btn dt-btn-accent" tabIndex={i === current ? 0 : -1}>{slide.button}</SmartLink>
            </div>
          </div>
        </div>
      ))}
      {count > 1 && (
        <div className="dt-hero-nav">
          <div>
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                className={i === current ? 'is-active' : ''}
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === current}
                onClick={() => showSlide(i)}
              />
            ))}
            <button type="button" className="dt-hero-pause" aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(!paused)}>
              <i className={paused ? 'fi-rs-play' : 'fi-rs-pause'}></i>
            </button>
          </div>
        </div>
      )}
    </section>
    </div>
  );
};

const Home = () => {
  const { slider } = useWebContent();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    let mounted = true;
    getProducts().then((data) => {
      if (!mounted) return;
      const newestFirst = [...(data || [])].sort((a, b) => new Date(b.createdOn || 0) - new Date(a.createdOn || 0));
      setProducts(newestFirst.map(toCardProduct));
      setLoading(false);
    });
    getCategoriesHierarchical().then((data) => {
      if (!mounted) return;
      setCategories((data || []).filter((c) => c.isActive));
      setCategoriesLoading(false);
    });
    return () => { mounted = false; };
  }, []);

  // Slides added in the admin portal come after ours, once they have an image.
  const slides = useMemo(() => [
    ...STORE_SLIDES,
    ...slider.filter((s) => s.imageUrl && s.title).slice(0, 4).map((s) => ({
      id: `portal-${s.id}`,
      title: s.title,
      text: s.subtitle || s.content,
      image: getImageUrl(s.imageUrl),
      link: s.linkUrl || '/shop',
      button: s.buttonText || 'Shop now',
    })),
  ], [slider]);

  // Categories have no photo of their own, so each tile borrows its newest product's.
  const tiles = categories.slice(0, CATEGORIES_SHOWN).map((c) => {
    const own = products.filter((p) => String(p.categoryId) === String(c.id));
    return { id: c.id, name: c.categoryName, count: own.length, image: own.find((p) => p.imagePath)?.image || PLACEHOLDER_IMAGE };
  });

  const tabs = categories.filter((c) => products.some((p) => String(p.categoryId) === String(c.id))).slice(0, 6);
  const shown = products
    .filter((p) => activeCategory === 'all' || String(p.categoryId) === String(activeCategory))
    .slice(0, PRODUCTS_SHOWN);

  return (
    <div className="dt-home">
      <Hero slides={slides} />

      <section className="container dt-facts">
        <div>
          <i className="fi-rs-money"></i>
          <h3>Cash on delivery</h3>
          <p>Order online and pay when your order arrives.</p>
        </div>
        <div>
          <i className="fi-rs-shop"></i>
          <h3>A shop you can visit</h3>
          <p>{STORE.addressLine1}, District Bahawalpur. <a href={STORE.mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a></p>
        </div>
        <div>
          <i className="fi-rs-headset"></i>
          <h3>Talk to a person</h3>
          <p>Call <a href={STORE.phoneHref}>{STORE.phoneDisplay}</a> about stock, prices or an order.</p>
        </div>
      </section>

      {(categoriesLoading || tiles.length > 0) && (
        <section className="container dt-departments" aria-label="Categories">
          {categoriesLoading
            ? Array.from({ length: 5 }, (_, i) => <div key={i} className="dt-tile-skeleton" />)
            : tiles.map((t) => (
              <Link key={t.id} to={`/shop?categoryId=${t.id}`}>
                {loading
                  ? <div className="dt-tile-photo" />
                  : <img src={t.image} alt="" width="480" height="360" loading="lazy" decoding="async" onError={handleImageError} />}
                <span><strong>{t.name}</strong>{loading ? '\u00a0' : `${t.count} ${t.count === 1 ? 'product' : 'products'}`}</span>
              </Link>
            ))}
        </section>
      )}

      <section className="container dt-section">
        <div className="dt-section-head">
          <h2>Latest products</h2>
          {tabs.length > 1 && (
            <div className="dt-tabs">
              <button type="button" aria-pressed={activeCategory === 'all'} onClick={() => setActiveCategory('all')}>All</button>
              {tabs.map((c) => (
                <button key={c.id} type="button" aria-pressed={activeCategory === c.id} onClick={() => setActiveCategory(c.id)}>{c.categoryName}</button>
              ))}
            </div>
          )}
          <Link className="dt-more" to="/shop">See everything<i className="fi-rs-arrow-small-right"></i></Link>
        </div>
        <div className="dt-grid">
          {loading
            ? Array.from({ length: PRODUCTS_SHOWN }, (_, i) => <div key={i} className="dt-card-skeleton" />)
            : shown.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {!loading && products.length === 0 && (
          <p className="dt-empty">
            There are no products to show right now. For stock and prices, call us on <a href={STORE.phoneHref}>{STORE.phoneDisplay}</a>.
          </p>
        )}
      </section>

      <section className="container">
        <div className="dt-promo">
          <div>
            <h2>Not sure what fits your budget?</h2>
            <p>Tell us what you need it for and what you want to spend. We will suggest something that suits.</p>
            <a className="dt-btn dt-btn-accent" href={whatsappLink('Hello Daud Tech, please help me choose a product. My budget is: ')} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
          <img src="/assets/brand/promo-gaming.webp" alt="" width="900" height="520" loading="lazy" decoding="async" onError={handleImageError} />
        </div>
      </section>
    </div>
  );
};

export default Home;
