// Cart Page
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrashIcon, ShoppingBagIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '../../store';
import { formatKES } from '../../utils/format';
import { getProductImage } from '../../components/common/ProductCard';

export default function CartPage() {
  const { items, itemCount, subtotal, shipping, total, fetchCart, updateItem, removeItem, clearCart, isLoading } = useCartStore();

  useEffect(() => { fetchCart(); }, []);

  if (isLoading) return (
    <div className="page-container py-12 space-y-4">
      {[...Array(3)].map((_, i) => <div key={i} className="h-24 skeleton rounded-2xl" />)}
    </div>
  );

  if (items.length === 0) return (
    <div className="page-container py-24 flex flex-col items-center text-center">
      <ShoppingBagIcon className="w-20 h-20 text-dark-200 mb-6" />
      <h2 className="font-display text-3xl font-bold text-dark-900 mb-3">Your cart is empty</h2>
      <p className="text-dark-400 mb-8 max-w-sm">Looks like you haven't added anything to your cart yet. Explore our products and find something you love.</p>
      <Link to="/products" className="btn-primary">Start Shopping <ArrowRightIcon className="w-4 h-4" /></Link>
    </div>
  );

  return (
    <div className="page-container py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold text-dark-900">Shopping Cart <span className="text-primary-500">({itemCount})</span></h1>
        <button onClick={() => clearCart()} className="text-sm text-red-500 hover:text-red-600 font-medium">Clear Cart</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="card p-5 flex gap-5">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-dark-100 shrink-0">
                <img src={getProductImage(item)} alt={item.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-dark-400 font-medium uppercase">{item.brand}</p>
                    <h3 className="font-semibold text-dark-900 mt-0.5">{item.name}</h3>
                    {item.variant_name && <p className="text-sm text-dark-500 mt-0.5">{item.variant_name}</p>}
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-dark-300 hover:text-red-500 transition-colors ml-4">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center border border-dark-200 rounded-xl overflow-hidden">
                    <button onClick={() => updateItem(item.id, item.quantity - 1)} className="w-9 h-9 flex items-center justify-center hover:bg-dark-100 font-bold text-lg">−</button>
                    <span className="w-10 text-center font-semibold">{item.quantity}</span>
                    <button onClick={() => updateItem(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock_quantity}
                      className="w-9 h-9 flex items-center justify-center hover:bg-dark-100 font-bold text-lg disabled:opacity-40">+</button>
                  </div>
                  <p className="font-bold text-dark-900 text-lg">{formatKES(item.price * item.quantity)}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div>
          <div className="card p-6 sticky top-24">
            <h3 className="font-bold text-dark-900 text-lg mb-5">Order Summary</h3>
            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm"><span className="text-dark-600">Subtotal ({itemCount} items)</span><span className="font-semibold">{formatKES(subtotal)}</span></div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-600">Shipping</span>
                <span className={`font-semibold ${shipping === 0 ? 'text-green-600' : ''}`}>{shipping === 0 ? 'Free' : formatKES(shipping)}</span>
              </div>
              {shipping > 0 && <p className="text-xs text-dark-400">Free shipping on orders over KES 5,000</p>}
              <div className="border-t border-dark-100 pt-3 flex justify-between font-bold text-dark-900 text-lg">
                <span>Total</span><span>{formatKES(total)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn-primary w-full justify-center text-base py-3.5 mb-3">Checkout <ArrowRightIcon className="w-4 h-4" /></Link>
            <Link to="/products" className="btn-ghost w-full justify-center text-sm">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
