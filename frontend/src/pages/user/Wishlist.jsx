import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartIcon, ShoppingBagIcon, TrashIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES } from '../../utils/format';
import { useCartStore } from '../../store';
import { RatingStars } from '../../components/common/UI';
import { getProductImage } from '../../components/common/ProductCard';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();

  const fetchWishlist = () => {
    setLoading(true);
    api.get('/wishlist')
      .then(r => setItems(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (productId, name) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      setItems(items => items.filter(i => i.product_id !== productId));
      toast.success(`${name} removed from wishlist`);
    } catch { toast.error('Failed to remove'); }
  };

  const handleMoveToCart = async (productId, name) => {
    try {
      await api.post(`/wishlist/${productId}/move-to-cart`);
      setItems(items => items.filter(i => i.product_id !== productId));
      await addItem(productId, 1);
      toast.success(`${name} moved to cart`);
    } catch {
      // fallback: just add to cart
      try {
        await addItem(productId, 1);
        await handleRemove(productId, name);
      } catch { toast.error('Failed to move to cart'); }
    }
  };

  const handleAddAllToCart = async () => {
    let added = 0;
    for (const item of items) {
      try { await addItem(item.product_id, 1); added++; } catch {}
    }
    if (added > 0) toast.success(`${added} item${added > 1 ? 's' : ''} added to cart`);
  };

  if (loading) {
    return (
      <div className="page-container py-10">
        <div className="h-8 skeleton rounded w-48 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="aspect-square skeleton" />
              <div className="p-4 space-y-2">
                <div className="h-3 skeleton rounded w-1/2" />
                <div className="h-4 skeleton rounded" />
                <div className="h-5 skeleton rounded w-1/3 mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-container py-24 flex flex-col items-center text-center">
        <HeartIcon className="w-20 h-20 text-dark-200 mb-6" />
        <h2 className="font-display text-3xl font-bold text-dark-900 mb-3">Your wishlist is empty</h2>
        <p className="text-dark-400 mb-8 max-w-sm">
          Save products you love and come back to them later. Click the heart icon on any product to add it.
        </p>
        <Link to="/products" className="btn-primary">Discover Products</Link>
      </div>
    );
  }

  return (
    <div className="page-container py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-dark-900">My Wishlist</h1>
          <p className="text-dark-400 text-sm mt-1">{items.length} saved item{items.length !== 1 ? 's' : ''}</p>
        </div>
        {items.length > 0 && (
          <button onClick={handleAddAllToCart} className="btn-secondary text-sm hidden sm:flex">
            <ShoppingBagIcon className="w-4 h-4" /> Add All to Cart
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        <AnimatePresence>
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.04 }}
              className="card overflow-hidden group"
            >
              {/* Image */}
              <Link to={`/products/${item.slug || item.product_id}`} className="block relative aspect-square overflow-hidden bg-dark-50">
                <img
                  src={getProductImage({ ...item, id: item.product_id })}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {item.compare_price && (
                  <span className="absolute top-3 left-3 badge bg-red-500 text-white text-[10px]">
                    -{Math.round(((item.compare_price - item.price) / item.compare_price) * 100)}%
                  </span>
                )}
                <button
                  onClick={(e) => { e.preventDefault(); handleRemove(item.product_id, item.name); }}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                >
                  <TrashIcon className="w-4 h-4 text-red-500" />
                </button>
              </Link>

              {/* Info */}
              <div className="p-4">
                <p className="text-xs text-dark-400 font-medium uppercase tracking-wide mb-0.5">{item.brand}</p>
                <Link to={`/products/${item.slug || item.product_id}`}>
                  <h3 className="font-semibold text-dark-900 text-sm line-clamp-2 hover:text-primary-600 transition-colors">{item.name}</h3>
                </Link>

                {item.rating_avg > 0 && (
                  <div className="mt-1.5">
                    <RatingStars rating={item.rating_avg} count={item.rating_count} />
                  </div>
                )}

                <div className="flex items-center gap-2 mt-2">
                  <span className="font-bold text-dark-900">{formatKES(item.price)}</span>
                  {item.compare_price && (
                    <span className="text-xs text-dark-400 line-through">{formatKES(item.compare_price)}</span>
                  )}
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleMoveToCart(item.product_id, item.name)}
                    disabled={item.stock_quantity === 0}
                    className="flex-1 py-2 bg-dark-900 text-white text-xs font-semibold rounded-xl hover:bg-primary-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBagIcon className="w-3.5 h-3.5" />
                    {item.stock_quantity === 0 ? 'Sold Out' : 'Add to Cart'}
                  </button>
                </div>

                {item.stock_quantity > 0 && item.stock_quantity < 10 && (
                  <p className="text-xs text-amber-600 font-medium mt-1.5">Only {item.stock_quantity} left!</p>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Mobile add all */}
      {items.length > 1 && (
        <div className="mt-8 sm:hidden">
          <button onClick={handleAddAllToCart} className="btn-secondary w-full justify-center">
            <ShoppingBagIcon className="w-4 h-4" /> Add All {items.length} Items to Cart
          </button>
        </div>
      )}
    </div>
  );
}
