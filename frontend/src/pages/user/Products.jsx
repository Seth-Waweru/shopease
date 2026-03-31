import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AdjustmentsHorizontalIcon, XMarkIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import ProductCard from '../../components/common/ProductCard';
import { formatKES } from '../../utils/format';

const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest First' },
  { value: 'popular:desc', label: 'Most Popular' },
  { value: 'price:asc', label: 'Price: Low to High' },
  { value: 'price:desc', label: 'Price: High to Low' },
  { value: 'rating:desc', label: 'Top Rated' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    sort: searchParams.get('sort') || 'created_at',
    order: searchParams.get('order') || 'desc',
    page: parseInt(searchParams.get('page')) || 1,
    featured: searchParams.get('featured') || '',
  });

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data.data || []));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
      params.set('limit', '20');
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data || []);
      setPagination(data.pagination || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  const clearFilters = () => setFilters({
    search: '', category: '', brand: '', min_price: '', max_price: '',
    sort: 'created_at', order: 'desc', page: 1, featured: ''
  });

  const activeFiltersCount = [filters.category, filters.brand, filters.min_price, filters.max_price, filters.featured]
    .filter(Boolean).length;

  const Filters = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="font-bold text-dark-900 text-sm mb-3">Category</h3>
        <div className="space-y-1">
          <button
            onClick={() => setFilter('category', '')}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!filters.category ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-dark-600 hover:bg-dark-50'}`}
          >
            All Categories
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter('category', cat.slug)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${filters.category === cat.slug ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-dark-600 hover:bg-dark-50'}`}
            >
              {cat.name}
              <span className="text-xs text-dark-400">{cat.product_count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-bold text-dark-900 text-sm mb-3">Price Range (KES)</h3>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" placeholder="Min" value={filters.min_price}
            onChange={e => setFilter('min_price', e.target.value)}
            className="input text-sm py-2" />
          <input type="number" placeholder="Max" value={filters.max_price}
            onChange={e => setFilter('max_price', e.target.value)}
            className="input text-sm py-2" />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-2">
          {[[0, 3000], [3000, 8000], [8000, 20000], [20000, '']].map(([min, max]) => (
            <button
              key={`${min}-${max}`}
              onClick={() => { setFilter('min_price', min || ''); setFilter('max_price', max || ''); }}
              className="text-xs px-2 py-1.5 rounded-lg border border-dark-200 hover:border-primary-500 hover:text-primary-600 transition-colors text-dark-600"
            >
              {min === 0 ? 'Under' : `${formatKES(min)}`}
              {max ? ` – ${formatKES(max)}` : '+'}
            </button>
          ))}
        </div>
      </div>

      {/* Featured */}
      <div>
        <label className="flex items-center gap-3 cursor-pointer group">
          <div
            onClick={() => setFilter('featured', filters.featured ? '' : 'true')}
            className={`w-10 h-6 rounded-full transition-colors relative ${filters.featured ? 'bg-primary-500' : 'bg-dark-200'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${filters.featured ? 'translate-x-5' : 'translate-x-1'}`} />
          </div>
          <span className="text-sm font-medium text-dark-700">Featured Only</span>
        </label>
      </div>

      {activeFiltersCount > 0 && (
        <button onClick={clearFilters} className="w-full py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors font-medium">
          Clear all filters ({activeFiltersCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-dark-900">
            {filters.search ? `"${filters.search}"` : filters.category ?
              categories.find(c => c.slug === filters.category)?.name || 'Products' : 'All Products'}
          </h1>
          {pagination.total !== undefined && (
            <p className="text-dark-400 text-sm mt-1">{pagination.total} products found</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <select
            value={`${filters.sort}:${filters.order}`}
            onChange={e => {
              const [sort, order] = e.target.value.split(':');
              setFilters(f => ({ ...f, sort, order, page: 1 }));
            }}
            className="input text-sm py-2 pl-3 pr-8 w-auto"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden flex items-center gap-2 btn-outline text-sm py-2"
          >
            <FunnelIcon className="w-4 h-4" />
            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <div className="sticky top-24 card p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-dark-900">Filters</h2>
              {activeFiltersCount > 0 && (
                <span className="badge badge-warning">{activeFiltersCount} active</span>
              )}
            </div>
            <Filters />
          </div>
        </aside>

        {/* Mobile Filters Drawer */}
        <AnimatePresence>
          {filtersOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setFiltersOpen(false)} />
              <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
                className="fixed left-0 top-0 h-full w-80 bg-white z-50 overflow-y-auto p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-bold text-dark-900 text-lg">Filters</h2>
                  <button onClick={() => setFiltersOpen(false)}><XMarkIcon className="w-5 h-5" /></button>
                </div>
                <Filters />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <div className="aspect-square skeleton" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 skeleton rounded w-2/3" />
                    <div className="h-4 skeleton rounded" />
                    <div className="h-4 skeleton rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-dark-400">
              <span className="text-6xl mb-4">🔍</span>
              <p className="font-semibold text-dark-700 text-lg mb-2">No products found</p>
              <p className="text-sm mb-6">Try adjusting your filters or search term</p>
              <button onClick={clearFilters} className="btn-primary text-sm">Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  {[...Array(pagination.pages)].map((_, i) => i + 1).filter(p =>
                    p === 1 || p === pagination.pages || Math.abs(p - filters.page) <= 2
                  ).reduce((acc, p, i, arr) => {
                    if (i > 0 && arr[i - 1] < p - 1) acc.push('...');
                    acc.push(p); return acc;
                  }, []).map((p, i) => p === '...' ? (
                    <span key={`dot-${i}`} className="text-dark-400 px-2">...</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setFilters(f => ({ ...f, page: p }))}
                      className={`w-10 h-10 rounded-xl font-semibold text-sm transition-all ${p === filters.page ? 'bg-primary-500 text-white' : 'bg-white text-dark-600 hover:bg-dark-100 border border-dark-200'}`}
                    >{p}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
