import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HeartIcon, ShoppingBagIcon, EyeIcon, StarIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useCartStore, useAuthStore } from '../../store';
import { formatKES } from '../../utils/format';
import toast from 'react-hot-toast';
import api from '../../utils/api';

const SHOE_IMAGES = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1584735175315-9d5df23be5e2?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&h=400&fit=crop',
];

const CLOTHING_IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1594938298603-c8148c4b4571?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=400&h=400&fit=crop',
];

export const getProductImage = (product, index = 0) => {
  const fallbackPool = product?.name?.toLowerCase().includes('shoe') ||
    product?.category_slug?.includes('shoe') ||
    product?.category_name?.toLowerCase().includes('shoe') ||
    product?.category_slug?.includes('sneaker')
    ? SHOE_IMAGES
    : CLOTHING_IMAGES;

  return product?.images?.[index]?.url ||
    fallbackPool[Math.abs(hashCode(product?.id || product?.name || '')) % fallbackPool.length];
};

function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export default function ProductCard({ product, index = 0 }) {
  const [wishlisted, setWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const { addItem } = useCartStore();
  const { isLoggedIn } = useAuthStore();

  const discount = product.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : null;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn()) { toast.error('Please sign in to add to cart'); return; }
    setAddingToCart(true);
    try {
      await addItem(product.id, 1);
      toast.success(`${product.name} added to cart`);
    } catch { toast.error('Failed to add to cart'); }
    finally { setAddingToCart(false); }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn()) { toast.error('Please sign in'); return; }
    setWishlisted(!wishlisted);
    toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link to={`/products/${product.slug || product.id}`} className="product-card block">
        <div className="product-card-image aspect-square">
          <img
            src={getProductImage(product)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount && discount > 5 && (
              <span className="badge bg-red-500 text-white text-[10px] px-2 py-0.5">-{discount}%</span>
            )}
            {product.is_featured && (
              <span className="badge bg-primary-500 text-white text-[10px] px-2 py-0.5">Featured</span>
            )}
            {product.stock_quantity < 10 && product.stock_quantity > 0 && (
              <span className="badge bg-amber-500 text-white text-[10px] px-2 py-0.5">Low Stock</span>
            )}
          </div>

          {/* Hover Actions */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
            <button
              onClick={handleWishlist}
              className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-primary-50 transition-colors"
            >
              {wishlisted
                ? <HeartSolid className="w-4 h-4 text-red-500" />
                : <HeartIcon className="w-4 h-4 text-dark-600" />}
            </button>
            <button className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center hover:bg-primary-50 transition-colors">
              <EyeIcon className="w-4 h-4 text-dark-600" />
            </button>
          </div>

          {/* Add to Cart */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.stock_quantity === 0}
              className="w-full py-2.5 bg-dark-900 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBagIcon className="w-4 h-4" />
              {addingToCart ? 'Adding...' : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>

        <div className="p-4">
          <p className="text-xs text-dark-400 font-medium uppercase tracking-wide mb-1">{product.brand}</p>
          <h3 className="font-semibold text-dark-900 text-sm leading-tight line-clamp-2 mb-2">{product.name}</h3>

          {product.rating_avg > 0 && (
            <div className="flex items-center gap-1.5 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <StarIcon
                    key={i}
                    className={`w-3 h-3 ${i < Math.round(product.rating_avg) ? 'fill-amber-400 text-amber-400' : 'text-dark-200'}`}
                  />
                ))}
              </div>
              <span className="text-xs text-dark-400">({product.rating_count})</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="font-bold text-dark-900">{formatKES(product.price)}</span>
            {product.compare_price && (
              <span className="text-sm text-dark-400 line-through">{formatKES(product.compare_price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
