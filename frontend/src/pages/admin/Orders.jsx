import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MagnifyingGlassIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatDate, formatRelative, getOrderStatusColor } from '../../utils/format';
import toast from 'react-hot-toast';

const ORDER_STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/admin/orders?${params}`);
      setOrders(data.data || []);
      setPagination(data.pagination || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/orders/${id}/status`, { status });
      toast.success(`Order updated to ${status}`);
      fetchOrders();
    } catch { toast.error('Failed to update order'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-dark-900">Orders</h1>
        <p className="text-dark-400 text-sm">{pagination.total || 0} total orders</p>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap gap-4 mb-5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search order number or email..." className="input pl-10 text-sm py-2" />
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input text-sm py-2 w-auto">
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-100">
                  {['Order', 'Customer', 'Status', 'Total', 'Date', 'Update Status'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-bold text-dark-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-50">
                {orders.map(order => (
                  <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-dark-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-mono font-semibold text-dark-900 text-xs">{order.order_number}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-dark-900">{order.first_name} {order.last_name}</p>
                      <p className="text-xs text-dark-400">{order.email}</p>
                    </td>
                    <td className="py-3 px-4"><span className={getOrderStatusColor(order.status)}>{order.status}</span></td>
                    <td className="py-3 px-4 font-bold text-dark-900">{formatKES(order.total_amount)}</td>
                    <td className="py-3 px-4 text-dark-400 text-xs">{formatRelative(order.created_at)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={order.status}
                        onChange={e => updateStatus(order.id, e.target.value)}
                        className="text-xs border border-dark-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-primary-500 bg-white"
                      >
                        {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="text-center py-16 text-dark-400">
                <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-3 text-dark-200" />
                <p className="font-medium">No orders found</p>
              </div>
            )}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-dark-100">
            <p className="text-sm text-dark-400">Page {page} of {pagination.pages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-40">← Prev</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page === pagination.pages} className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
