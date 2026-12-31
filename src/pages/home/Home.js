import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts, getCategoriesHierarchical } from '../../utils/api';
import { useWebContent } from '../../context/WebContentContext';
import { getImageUrl, handleImageError, PLACEHOLDER_IMAGE } from '../../utils/imageUtils';
import { toCardProduct } from '../../utils/product';
import STORE, { whatsappLink } from '../../config/store';
import ProductCard from '../../components/ui/ProductCard';
import Carousel from '../../components/common/Carousel';
import './Home.css';

const FEATURED_SHOWN = 10;
const ARRIVALS_SHOWN = 15;
const ARRIVALS_MIN = 5; // fewer than this looks like a mistake, so the section waits
const SECTION_MIN = 3; // products a category needs to get its own section
const SECTIONS_SHOWN = 6;
const USED_SHOWN = 10;
const SLIDE_MS = 5000;

// Store banners. They name no category or product, because those come from the API.
const STORE_SLIDES = [
  { id: 'store-1', kicker: `${STORE.name}, Khairpur Tamewali`, title: 'Technology for work, study and gaming', text: 'Tell us what you do and what you want to spend. We will help you pick.', image: '/assets/brand/slide-laptop-2.webp', small: '/assets/brand/slide-laptop-sm-2.webp', link: '/shop', button: 'Shop Now' },
  { id: 'store-2', kicker: 'Need advice?', title: 'Not sure? Ask before you buy', text: `Call or message us on ${STORE.phoneDisplay}.`, image: '/assets/brand/slide-phone-2.webp', small: '/assets/brand/slide-phone-sm-2.webp', link: '/contact', button: 'Contact Us' },
  { id: 'store-3', dark: true, kicker: 'Order online', title: 'Build the setup you keep talking about', text: 'See what is in stock and pay when it arrives.', image: '/assets/brand/hero-laptops.webp', small: '/assets/brand/hero-laptops-sm.webp', link: '/shop', button: 'See Products' },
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
    <section className="dt-hero" aria-label="Featured">
      {slides.map((slide, i) => (
        <div key={slide.id} className={`dt-hero-slide ${slide.dark ? 'is-dark' : ''} ${i === current ? 'is-active' : ''} ${i === current && leaving !== null ? 'is-entering' : ''} ${i === leaving ? 'is-leaving' : ''}`} aria-hidden={i !== current}>
          {(i === 0 || ready) && (
            <picture>
              {slide.small && <source media="(max-width: 767px)" srcSet={slide.small} />}
              <img
                src={slide.image}
                alt=""
                width="1848"
                height="1016"
                decoding="async"
                {...(i === 0 ? { fetchpriority: 'high' } : {})}
                onLoad={i === 0 ? () => setReady(true) : undefined}
                onError={i === 0 ? () => setReady(true) : undefined}
              />
            </picture>
          )}
          <div className="dt-hero-inner">
            <div className="dt-hero-copy">
              {slide.kicker && <span>{slide.kicker}</span>}
              {i === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
              {slide.text && <p>{slide.text}</p>}
              <SmartLink to={slide.link} className="dt-btn" tabIndex={i === current ? 0 : -1}>{slide.button}</SmartLink>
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
  );
};

// Takes one product from each category in turn, so the section shows the whole range.
const mixCategories = (products, limit) => {
  const groups = Object.values(products.reduce((all, p) => {
    (all[p.categoryId] = all[p.categoryId] || []).push(p);
    return all;
  }, {}));
  const mixed = [];
  for (let i = 0; mixed.length < Math.min(limit, products.length); i += 1) {
    groups.forEach((g) => g[i] && mixed.push(g[i]));
  }
  return mixed.slice(0, limit);
};

const SectionHead = ({ title, text, to }) => (
  <div className="dt-section-head">
    <div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
    {to && <Link className="dt-btn dt-btn-yellow" to={to} aria-label={`View all ${title}`}>View All</Link>}
  </div>
);

// Category sections take turns between three layouts: carousel, poster with grid, tinted carousel.
const CategorySection = ({ category, products, layout }) => {
  const name = category.categoryName;
  const to = `/shop?categoryId=${category.id}`;
  const head = <SectionHead title={name} text={`Shop ${name} at ${STORE.name}`} to={to} />;

  if (layout === 1) {
    return (
      <section className="container dt-section">
        {head}
        <div className="dt-poster-row">
          <Link to={to} className="dt-poster">
            <strong>{name}</strong>
            <span>{products.length} products to choose from</span>
            <img src={products[0].image} alt="" loading="lazy" decoding="async" onError={handleImageError} />
            <em className="dt-btn">Shop Collection</em>
          </Link>
          <div className="dt-grid">{products.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      </section>
    );
  }
  if (layout === 2) {
    return (
      <section className="dt-tinted">
        <div className="container dt-section">
          {head}
          <Carousel label={name} arrows className="dt-simple-cards">
            {products.slice(0, 12).map((p) => (
              <Link key={p.id} to={`/shop-product-right?id=${p.id}`}>
                <img src={p.image} alt="" loading="lazy" decoding="async" onError={handleImageError} />
                <span>{p.name}</span>
              </Link>
            ))}
          </Carousel>
        </div>
      </section>
    );
  }
  return (
    <section className="container dt-section">
      {head}
      <Carousel label={name} arrows>{products.slice(0, 12).map((p) => <ProductCard key={p.id} product={p} />)}</Carousel>
    </section>
  );
};

const Home = () => {
  const { slider } = useWebContent();
  const [catalogue, setCatalogue] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  // Categories decide what is pre-owned, so products wait for both.
  const loading = productsLoading || categoriesLoading;

  useEffect(() => {
    let mounted = true;
    getProducts().then((data) => {
      if (!mounted) return;
      setCatalogue([...(data || [])].sort((a, b) => new Date(b.createdOn || 0) - new Date(a.createdOn || 0)));
      setProductsLoading(false);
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
      button: s.buttonText || 'Shop Now',
      dark: true,
    })),
  ], [slider]);

  const products = useMemo(() => catalogue.map((p) => toCardProduct(p, categories)), [catalogue, categories]);
  const brandNew = products.filter((p) => !p.isUsed);
  const used = products.filter((p) => p.isUsed);

  // Categories have no photo of their own, so each circle borrows its newest product's.
  const groups = categories.map((category) => {
    const own = products.filter((p) => String(p.categoryId) === String(category.id));
    return { category, products: own, image: own.find((p) => p.imagePath)?.image || PLACEHOLDER_IMAGE };
  });
  const featured = mixCategories(brandNew, FEATURED_SHOWN);
  const arrivals = brandNew.filter((p) => !featured.includes(p)).slice(0, ARRIVALS_SHOWN);
  const sections = groups.map((g) => ({ ...g, products: g.products.filter((p) => !p.isUsed) })).filter((g) => g.products.length >= SECTION_MIN).slice(0, SECTIONS_SHOWN);

  return (
    <div className="dt-home">
      <div className="container dt-hero-row">
        <Hero slides={slides} />
        <a className="dt-side is-dark" href={STORE.mapUrl} target="_blank" rel="noopener noreferrer" style={{ backgroundImage: 'url(/assets/brand/side-pc-2.webp)' }}>
          <span>Come and see it first</span>
          <strong>Visit Our Shop</strong>
          <em>Get directions</em>
        </a>
        <Link className="dt-side" to="/shop" style={{ backgroundImage: 'url(/assets/brand/side-headphones-2.webp)' }}>
          <span>Everything in one place</span>
          <strong>All Products</strong>
          <em>See what is in stock</em>
        </Link>
      </div>

      {(categoriesLoading || groups.length > 0) && (
        <section className="container dt-circles">
          <Carousel label="Categories" dots>
            {categoriesLoading
              ? Array.from({ length: 8 }, (_, i) => <div key={i} className="dt-circle"><i /></div>)
              : groups.map(({ category, image }) => (
                <Link key={category.id} className="dt-circle" to={`/shop?categoryId=${category.id}`}>
                  <i>{!loading && <img src={image} alt="" loading="lazy" decoding="async" onError={handleImageError} />}</i>
                  <span>{category.categoryName}</span>
                </Link>
              ))}
          </Carousel>
        </section>
      )}

      <section className="container dt-section">
        <SectionHead title="Featured Products" text="Brand new products" />
        <div className="dt-grid">
          {loading
            ? Array.from({ length: 5 }, (_, i) => <div key={i} className="dt-card-skeleton" />)
            : featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {!loading && brandNew.length === 0 && (
          <p className="dt-empty">
            There are no brand new products to show right now. For stock and prices, call us on <a href={STORE.phoneHref}>{STORE.phoneDisplay}</a>.
          </p>
        )}
      </section>

      <section className="dt-used" aria-labelledby="used-title">
        <div className="container">
          <div className="dt-used-head">
            <div>
              <h2 id="used-title">{STORE.name} <span><b>Pre-Owned</b> Marketplace</span></h2>
              <p>Second-hand products, kept separate from our brand new stock.</p>
            </div>
            {used.length > 0 && <Link className="dt-btn dt-btn-yellow" to="/shop?condition=used" aria-label="View all pre-owned products">View All</Link>}
          </div>
          {!loading && used.length === 0 ? (
            <div className="dt-used-empty">
              <p>No pre-owned products are listed right now. Tell us what you are looking for and we will check.</p>
              <a className="dt-btn dt-btn-yellow" href={whatsappLink(`Hello ${STORE.name}, I am looking for a pre-owned product: `)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
            </div>
          ) : (
            <Carousel label="Pre-owned products" arrows className="dt-used-cards">
              {loading
                ? Array.from({ length: 5 }, (_, i) => <div key={i} className="dt-card-skeleton" />)
                : used.slice(0, USED_SHOWN).map((p) => <ProductCard key={p.id} product={p} />)}
            </Carousel>
          )}
        </div>
      </section>

      <section className="container dt-promos">
        <Link to="/shop" style={{ backgroundImage: 'url(/assets/brand/promo-keyboard-2.webp)' }}>
          <strong>Cash on Delivery</strong>
          <span>Order online and pay when your order arrives.</span>
        </Link>
        <a className="is-dark" href={whatsappLink(`Hello ${STORE.name}, please help me choose a product. My budget is: `)} target="_blank" rel="noopener noreferrer" style={{ backgroundImage: 'url(/assets/brand/promo-setup-2.webp)' }}>
          <strong>What fits your budget?</strong>
          <span>Ask us on WhatsApp and we will suggest something that suits.</span>
        </a>
      </section>

      {arrivals.length >= ARRIVALS_MIN && (
        <section className="container dt-section">
          <SectionHead title="New Arrivals" />
          <div className="dt-grid">{arrivals.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      {sections.map((s, i) => <CategorySection key={s.category.id} category={s.category} products={s.products} layout={i % 3} />)}
    </div>
  );
};

export default Home;
