import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatDate, getOrderStatusColor } from '../../utils/format';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(r => setOrder(r.data.data))
      .catch(() => { toast.error('Order not found'); navigate('/orders'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      await api.post(`/orders/${id}/cancel`, { reason: 'Customer requested cancellation' });
      toast.success('Order cancelled successfully');
      setOrder(o => ({ ...o, status: 'cancelled' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return (
    <div className="page-container py-10 space-y-4">
      <div className="h-8 skeleton rounded w-48" />
      <div className="h-64 skeleton rounded-2xl" />
      <div className="h-48 skeleton rounded-2xl" />
    </div>
  );

  if (!order) return null;

  const currentStep = STATUS_STEPS.indexOf(order.status);
  const isCancelled = ['cancelled', 'refunded'].includes(order.status);
  const addr = order.shipping_address || {};

  return (
    <div className="page-container py-10 max-w-3xl mx-auto">
      {/* Back */}
      <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-dark-500 hover:text-dark-900 mb-8 transition-colors">
        <ArrowLeftIcon className="w-4 h-4" /> Back to Orders
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">{order.order_number}</h1>
          <p className="text-dark-400 text-sm mt-1">Placed on {formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={getOrderStatusColor(order.status)}>{order.status}</span>
          {['pending', 'confirmed'].includes(order.status) && (
            <button onClick={handleCancel} disabled={cancelling}
              className="text-sm text-red-500 hover:text-red-600 font-medium border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50">
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* Progress Tracker */}
      {!isCancelled && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6 mb-6">
          <h3 className="font-bold text-dark-900 mb-6">Order Progress</h3>
          <div className="relative">
            {/* Track line */}
            <div className="absolute top-4 left-4 right-4 h-0.5 bg-dark-100">
              <div
                className="h-full bg-primary-500 transition-all duration-700"
                style={{ width: currentStep >= 0 ? `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%` : '0%' }}
              />
            </div>
            <div className="relative flex justify-between">
              {STATUS_STEPS.map((step, i) => {
                const done = i <= currentStep;
                const active = i === currentStep;
                return (
                  <div key={step} className="flex flex-col items-center gap-2">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                      done ? 'border-primary-500 bg-primary-500' : 'border-dark-200 bg-white'
                    } ${active ? 'ring-4 ring-primary-100' : ''}`}>
                      {done
                        ? <CheckCircleIcon className="w-5 h-5 text-white" />
                        : <div className={`w-2 h-2 rounded-full ${done ? 'bg-white' : 'bg-dark-300'}`} />
                      }
                    </div>
                    <p className={`text-xs font-semibold capitalize whitespace-nowrap ${done ? 'text-primary-600' : 'text-dark-400'}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* Items */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6 mb-6">
        <h3 className="font-bold text-dark-900 mb-5">Items Ordered</h3>
        <div className="divide-y divide-dark-50">
          {(order.items || []).filter(Boolean).map((item, i) => (
            <div key={i} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
              <div className="w-14 h-14 rounded-xl bg-dark-100 shrink-0 overflow-hidden">
                <img
                  src={`https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=56&h=56&fit=crop`}
                  alt={item.product_name} className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-dark-900 truncate">{item.product_name}</p>
                <p className="text-sm text-dark-400 mt-0.5">Qty: {item.quantity} × {formatKES(item.unit_price)}</p>
              </div>
              <p className="font-bold text-dark-900 shrink-0">{formatKES(item.total_price)}</p>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-dark-100 mt-4 pt-4 space-y-2 text-sm">
          <div className="flex justify-between text-dark-600"><span>Subtotal</span><span>{formatKES(order.subtotal)}</span></div>
          {order.discount_amount > 0 && (
            <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatKES(order.discount_amount)}</span></div>
          )}
          <div className="flex justify-between text-dark-600">
            <span>Shipping</span>
            <span>{order.shipping_amount > 0 ? formatKES(order.shipping_amount) : 'Free'}</span>
          </div>
          <div className="flex justify-between font-bold text-dark-900 text-base pt-2 border-t border-dark-100">
            <span>Total</span><span>{formatKES(order.total_amount)}</span>
          </div>
        </div>
      </motion.div>

      {/* Delivery Address */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-6 mb-6">
        <h3 className="font-bold text-dark-900 mb-4">Delivery Address</h3>
        <div className="text-sm text-dark-600 space-y-1">
          <p className="font-semibold text-dark-900">{addr.name || '—'}</p>
          <p>{addr.address || '—'}</p>
          <p>{addr.city}{addr.postal_code ? `, ${addr.postal_code}` : ''}</p>
          <p>{addr.country || 'Kenya'}</p>
          {addr.phone && <p className="font-medium text-dark-700">{addr.phone}</p>}
        </div>
      </motion.div>

      {/* Notes */}
      {order.notes && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="card p-6">
          <h3 className="font-bold text-dark-900 mb-2">Order Notes</h3>
          <p className="text-sm text-dark-600">{order.notes}</p>
        </motion.div>
      )}

      <div className="flex gap-3 mt-8">
        <Link to="/products" className="btn-primary flex-1 justify-center">Continue Shopping</Link>
        <Link to="/orders" className="btn-outline flex-1 justify-center">All Orders</Link>
      </div>
    </div>
  );
}
