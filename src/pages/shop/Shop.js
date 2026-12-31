import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProducts, getProductsByCategory, getCategoriesHierarchical, getProductsBySubCategory, getProductsBySubCategory1 } from '../../utils/api';
import { isUsedProduct, toCardProduct } from '../../utils/product';
import STORE from '../../config/store';
import ProductCard from '../../components/ui/ProductCard';
import NoProductsFound from '../../components/common/NoProductsFound';
import './Shop.css';
import './ShopPage.css';

const PAGE_SIZE = 24;
const same = (a, b) => a !== null && a !== undefined && String(a) === String(b);
const subName = (s) => s?.subCategoryName || s?.childCategoryName || s?.name;

const CONDITIONS = [[null, 'All'], ['new', 'Brand New'], ['used', 'Pre-Owned']];

const SORTS = {
  featured: { label: 'Featured' },
  newest: { label: 'Newest first', compare: (a, b) => new Date(b.createdOn || 0) - new Date(a.createdOn || 0) },
  'price-low': { label: 'Price: low to high', compare: (a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0) },
  'price-high': { label: 'Price: high to low', compare: (a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0) },
  name: { label: 'Name', compare: (a, b) => (a.productName || '').localeCompare(b.productName || '') },
};

// The full catalogue is cached, so filter that first (instant) and only call the
// category endpoints when it has nothing for the selection.
const loadProducts = async ({ categoryId, subCategoryId, subCategory1Id }) => {
  const all = await getProducts();
  let local = all;
  let fetchRemote = null;
  if (subCategory1Id) {
    local = all.filter((p) => same(p.childCategoryId, subCategory1Id));
    fetchRemote = () => getProductsBySubCategory1(subCategory1Id);
  } else if (subCategoryId) {
    local = all.filter((p) => same(p.subCategoryId, subCategoryId));
    fetchRemote = () => getProductsBySubCategory(subCategoryId);
  } else if (categoryId) {
    local = all.filter((p) => same(p.categoryId, categoryId) || same(p.category?.id, categoryId));
    fetchRemote = () => getProductsByCategory(categoryId);
  }
  return local.length === 0 && fetchRemote ? fetchRemote() : local;
};

const Shop = () => {
  // The URL is the only source of truth for filters, so header links, the sidebar
  // and the back button always agree.
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get('categoryId');
  const subCategoryId = searchParams.get('subCategoryId');
  const subCategory1Id = searchParams.get('subCategory1Id');
  const searchTerm = searchParams.get('search') || '';
  const condition = ['new', 'used'].includes(searchParams.get('condition')) ? searchParams.get('condition') : null;

  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [productsLoading, setLoading] = useState(true);
  const loading = productsLoading || categoriesLoading; // categories decide what is pre-owned
  const [sortBy, setSortBy] = useState('featured');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    getCategoriesHierarchical().then((data) => {
      setCategories((data || []).filter((c) => c.isActive));
      setCategoriesLoading(false);
    });
    getProducts().then((data) => setAllProducts(data || []));
  }, []);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setMinPrice('');
    setMaxPrice('');
    loadProducts({ categoryId, subCategoryId, subCategory1Id }).then((data) => {
      if (!current) return;
      setProducts(data || []);
      setLoading(false);
    });
    return () => { current = false; };
  }, [categoryId, subCategoryId, subCategory1Id, searchTerm]);

  // Any change to what is listed starts again from page 1.
  useEffect(() => {
    setPage(1);
  }, [categoryId, subCategoryId, subCategory1Id, searchTerm, condition, sortBy, minPrice, maxPrice]);

  const visible = useMemo(() => {
    const words = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
    const min = minPrice === '' ? -Infinity : Number(minPrice);
    const max = maxPrice === '' ? Infinity : Number(maxPrice);
    const list = products.filter((p) => {
      const used = isUsedProduct(p, categories);
      if (condition && used !== (condition === 'used')) return false;
      const price = parseFloat(p.price) || 0;
      if (price < min || price > max) return false;
      if (words.length === 0) return true;
      const text = [p.productName, p.description, p.sku, p.brand?.brandName, p.brand?.name, p.category?.categoryName, used && 'used pre-owned second-hand']
        .filter(Boolean).join(' ').toLowerCase();
      return words.every((w) => text.includes(w));
    });
    const { compare } = SORTS[sortBy];
    return compare ? list.sort(compare) : list;
  }, [products, categories, condition, searchTerm, minPrice, maxPrice, sortBy]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const pageItems = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const category = categories.find((c) => same(c.id, categoryId));
  const subCategory = category?.subCategories?.find((s) => same(s.id, subCategoryId));
  const child = [...(subCategory?.subCategory1s || []), ...(category?.subCategory1s || [])].find((s) => same(s.id, subCategory1Id));
  const title = searchTerm
    ? `Results for “${searchTerm}”`
    : subName(child) || subName(subCategory) || category?.categoryName
      || { used: `${STORE.name} Pre-Owned Marketplace`, new: 'Brand New products' }[condition] || 'All products';

  // Links keep the chosen condition, so browsing categories stays within brand new or pre-owned.
  const shopLink = (params, keep = condition) => {
    const query = new URLSearchParams({ ...params, ...(keep && { condition: keep }) }).toString();
    return `/shop${query ? `?${query}` : ''}`;
  };
  const currentFilters = Object.fromEntries([...searchParams].filter(([key]) => key !== 'condition'));
  const listed = allProducts.filter((p) => !condition || isUsedProduct(p, categories) === (condition === 'used'));
  const hasUsed = condition || allProducts.some((p) => isUsedProduct(p, categories));

  const countFor = (id) => listed.filter((p) => same(p.categoryId, id) || same(p.category?.id, id)).length;

  const goToPage = (next) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSearchParams({});
  };

  return (
    <div className="container dt-shop">
      <nav className="dt-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span>
        {category ? <><Link to="/shop">Shop</Link><span>/</span>{category.categoryName}</> : 'Shop'}
      </nav>

      <div className="dt-shop-layout">
        <aside className="dt-filters">
          <h2>Categories</h2>
          <ul>
            <li>
              <Link to={shopLink({})} className={!categoryId && !searchTerm ? 'is-active' : ''}>All products<span>{listed.length}</span></Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={shopLink({ categoryId: c.id })} className={same(c.id, categoryId) ? 'is-active' : ''}>{c.categoryName}<span>{countFor(c.id)}</span></Link>
                {same(c.id, categoryId) && (c.subCategories || []).length > 0 && (
                  <ul>
                    {c.subCategories.map((s) => (
                      <li key={s.id}>
                        <Link to={shopLink({ categoryId: c.id, subCategoryId: s.id })} className={same(s.id, subCategoryId) ? 'is-active' : ''}>{subName(s)}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <h2>Price (Rs.)</h2>
          <div className="dt-price">
            <input type="number" min="0" inputMode="numeric" aria-label="Lowest price" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            <span>to</span>
            <input type="number" min="0" inputMode="numeric" aria-label="Highest price" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
          </div>
        </aside>

        <div>
          <div className="dt-shop-head">
            <h1>{title}</h1>
            <p>{loading ? 'Loading products' : `${visible.length} ${visible.length === 1 ? 'product' : 'products'}`}</p>
            <label>
              Sort by
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {Object.entries(SORTS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </div>

          {hasUsed && (
            <nav className="dt-conditions" aria-label="Condition">
              {CONDITIONS.map(([value, label]) => (
                <Link key={label} to={shopLink(currentFilters, value)} aria-current={condition === value ? 'page' : undefined}>{label}</Link>
              ))}
            </nav>
          )}

          {!loading && visible.length === 0 ? (
            <NoProductsFound
              hasFilters={Boolean(categoryId || condition || searchTerm || minPrice || maxPrice)}
              message={searchTerm ? `Nothing matches “${searchTerm}” yet. Call or message us and we will check for you.` : condition === 'used' ? 'No pre-owned products are listed here right now. Call or message us and we will check for you.' : 'No products here yet.'}
              onClearFilters={clearFilters}
            />
          ) : (
            <div className="dt-grid dt-grid-shop">
              {loading
                ? Array.from({ length: 8 }, (_, i) => <div key={i} className="dt-card-skeleton" />)
                : pageItems.map((p, i) => <ProductCard key={p.id} product={toCardProduct(p, categories)} eager={i < 4} />)}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="dt-pages" aria-label="Pages">
              <button type="button" disabled={page === 1} onClick={() => goToPage(page - 1)}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page === totalPages} onClick={() => goToPage(page + 1)}>Next</button>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
