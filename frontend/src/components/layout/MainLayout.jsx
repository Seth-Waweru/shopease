import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, TrashIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useAuthStore, useCartStore } from '../../store';
import { formatKES } from '../../utils/format';

function CartDrawer() {
  const { isOpen, closeCart, items, itemCount, subtotal, shipping, total, updateItem, removeItem } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-dark-900/60 backdrop-blur-sm z-[70]"
            onClick={closeCart}
          />
          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[80] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-5 border-b border-dark-100">
              <div className="flex items-center gap-2">
                <ShoppingBagIcon className="w-5 h-5 text-primary-500" />
                <h2 className="font-display text-xl font-bold">Your Cart</h2>
                {itemCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary-500 text-white text-xs flex items-center justify-center font-bold">{itemCount}</span>
                )}
              </div>
              <button onClick={closeCart} className="btn-ghost p-2"><XMarkIcon className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-dark-400 p-8">
                  <ShoppingBagIcon className="w-16 h-16 text-dark-200" />
                  <div className="text-center">
                    <p className="font-semibold text-dark-700 mb-1">Your cart is empty</p>
                    <p className="text-sm">Add some items to get started!</p>
                  </div>
                  <Link to="/products" onClick={closeCart} className="btn-primary text-sm">Browse Products</Link>
                </div>
              ) : (
                <div className="divide-y divide-dark-100">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-5">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-dark-100 shrink-0">
                        <img
                          src={item.images?.[0]?.url || `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=80&h=80&fit=crop`}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-dark-900 text-sm truncate">{item.name}</p>
                        <p className="text-xs text-dark-400 mt-0.5">{item.brand}</p>
                        {item.variant_name && <p className="text-xs text-dark-500 mt-0.5">{item.variant_name}</p>}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-dark-200 rounded-lg overflow-hidden">
                            <button
                              onClick={() => updateItem(item.id, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-dark-100 text-dark-600 font-bold text-lg"
                            >−</button>
                            <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                            <button
                              onClick={() => updateItem(item.id, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-dark-100 text-dark-600 font-bold text-lg"
                            >+</button>
                          </div>
                          <p className="font-bold text-dark-900 text-sm">{formatKES(item.price * item.quantity)}</p>
                        </div>
                      </div>
                      <button onClick={() => removeItem(item.id)} className="text-dark-300 hover:text-red-500 transition-colors self-start mt-0.5">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-dark-100 p-5 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-dark-600">
                    <span>Subtotal</span><span>{formatKES(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-dark-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'Free' : formatKES(shipping)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-dark-900 text-base pt-1.5 border-t border-dark-100">
                    <span>Total</span><span>{formatKES(total)}</span>
                  </div>
                </div>
                <Link to="/checkout" onClick={closeCart} className="btn-primary w-full justify-center">
                  Proceed to Checkout
                </Link>
                <Link to="/cart" onClick={closeCart} className="btn-ghost w-full justify-center text-sm">
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function MainLayout() {
  const { isLoggedIn } = useAuthStore();
  const { fetchCart } = useCartStore();
  const location = useLocation();

  useEffect(() => {
    if (isLoggedIn()) fetchCart();
  }, [isLoggedIn()]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <CartDrawer />
      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
