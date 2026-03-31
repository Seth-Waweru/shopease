import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ClipboardDocumentListIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatDate, getOrderStatusColor } from '../../utils/format';
import toast from 'react-hot-toast';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    api.get(`/orders?page=${page}&limit=10`)
      .then(r => { setOrders(r.data.data || []); setPagination(r.data.pagination || {}); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const cancelOrder = async (id) => {
    if (!confirm('Cancel this order?')) return;
    try {
      await api.post(`/orders/${id}/cancel`, { reason: 'Customer requested cancellation' });
      toast.success('Order cancelled');
      setOrders(orders.map(o => o.id === id ? { ...o, status: 'cancelled' } : o));
    } catch { toast.error('Cannot cancel this order'); }
  };

  if (loading) return <div className="page-container py-10 space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 skeleton rounded-2xl" />)}</div>;

  return (
    <div className="page-container py-10">
      <h1 className="font-display text-3xl font-bold text-dark-900 mb-8">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-24 flex flex-col items-center">
          <ClipboardDocumentListIcon className="w-16 h-16 text-dark-200 mb-5" />
          <h2 className="font-display text-2xl font-bold text-dark-900 mb-3">No orders yet</h2>
          <p className="text-dark-400 mb-8">When you place orders, they'll appear here.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => (
            <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <p className="font-mono font-bold text-dark-900 text-sm">{order.order_number}</p>
                  <p className="text-xs text-dark-400 mt-0.5">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={getOrderStatusColor(order.status)}>{order.status}</span>
                  <span className="font-bold text-dark-900">{formatKES(order.total_amount)}</span>
                </div>
              </div>
              {order.items?.filter(Boolean).slice(0, 3).map((item, j) => (
                <div key={j} className="flex items-center gap-3 py-2 border-t border-dark-50">
                  <div className="w-10 h-10 rounded-lg bg-dark-100 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-900 truncate">{item.product_name}</p>
                    <p className="text-xs text-dark-400">Qty: {item.quantity} · {formatKES(item.unit_price)}</p>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-dark-100">
                <div className="flex gap-2">
                  {['pending', 'confirmed'].includes(order.status) && (
                    <button onClick={() => cancelOrder(order.id)} className="text-sm text-red-500 hover:text-red-600 font-medium">Cancel Order</button>
                  )}
                </div>
                <Link to={`/orders/${order.id}`} className="flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700">
                  View Details <ChevronRightIcon className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-ghost text-sm py-2 px-4 disabled:opacity-40">← Prev</button>
              <span className="px-4 py-2 text-sm font-medium">{page} / {pagination.pages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page === pagination.pages} className="btn-ghost text-sm py-2 px-4 disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
