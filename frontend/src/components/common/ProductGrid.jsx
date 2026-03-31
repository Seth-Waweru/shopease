import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import ProductCard from './ProductCard';
import { SkeletonCard } from './Skeletons';

// ── ProductGrid ───────────────────────────────────────────────
export function ProductGrid({ products = [], loading = false, skeletonCount = 10, columns = '5' }) {
  const colClass = {
    '2': 'grid-cols-2',
    '3': 'grid-cols-2 md:grid-cols-3',
    '4': 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    '5': 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  }[columns] || 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

  if (loading) {
    return (
      <div className={`grid ${colClass} gap-5`}>
        {Array.from({ length: skeletonCount }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <div className={`grid ${colClass} gap-5`}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} index={i} />
      ))}
    </div>
  );
}

// ── FeaturedSection ───────────────────────────────────────────
export function FeaturedSection({ title, subtitle, href, endpoint = '/products/featured', limit = 10, columns = '5' }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(endpoint)
      .then(r => setProducts((r.data.data || []).slice(0, limit)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [endpoint, limit]);

  return (
    <section className="py-16">
      <div className="page-container">
        <div className="flex items-end justify-between mb-10">
          <div>
            {subtitle && (
              <p className="text-primary-500 text-sm font-bold uppercase tracking-widest mb-2">{subtitle}</p>
            )}
            <h2 className="section-heading">{title}</h2>
          </div>
          {href && (
            <Link
              to={href}
              className="hidden sm:flex items-center gap-2 text-sm font-semibold text-dark-600 hover:text-primary-500 transition-colors"
            >
              See All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          )}
        </div>
        <ProductGrid products={products} loading={loading} columns={columns} />
        {href && (
          <div className="text-center mt-8 sm:hidden">
            <Link to={href} className="btn-outline text-sm">View All Products</Link>
          </div>
        )}
      </div>
    </section>
  );
}

// ── HorizontalScroll product strip ───────────────────────────
export function ProductStrip({ title, products = [], loading = false }) {
  return (
    <div>
      {title && <h3 className="font-bold text-dark-900 text-lg mb-4">{title}</h3>}
      <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-44 shrink-0">
                <div className="aspect-square skeleton rounded-xl mb-2" />
                <div className="h-3 skeleton rounded w-3/4 mb-1" />
                <div className="h-4 skeleton rounded w-1/2" />
              </div>
            ))
          : products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="w-44 shrink-0"
              >
                <Link to={`/products/${product.slug || product.id}`}>
                  <div className="aspect-square rounded-xl overflow-hidden bg-dark-100 mb-2 group">
                    <img
                      src={product.images?.[0]?.url || `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=176&h=176&fit=crop`}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <p className="text-xs text-dark-400 truncate">{product.brand}</p>
                  <p className="text-sm font-semibold text-dark-900 truncate">{product.name}</p>
                  <p className="text-sm font-bold text-primary-600">
                    {new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0 }).format(product.price)}
                  </p>
                </Link>
              </motion.div>
            ))
        }
      </div>
    </div>
  );
}
