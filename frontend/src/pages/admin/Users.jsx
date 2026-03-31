import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MagnifyingGlassIcon, PlusIcon, UserCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatDate, formatKES } from '../../utils/format';
import toast from 'react-hot-toast';

const STATUS_COLORS = { active: 'badge-success', pending: 'badge-warning', suspended: 'badge-error', banned: 'badge-neutral' };

function CreateUserModal({ onClose, onSave }) {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/admin/users', form);
      toast.success('User created successfully');
      onSave();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create user'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-dark-100">
          <h2 className="font-display text-xl font-bold">Create User</h2>
          <button onClick={onClose} className="btn-ghost p-2"><XMarkIcon className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">First Name</label><input value={form.first_name} onChange={e => set('first_name', e.target.value)} className="input" required /></div>
            <div><label className="label">Last Name</label><input value={form.last_name} onChange={e => set('last_name', e.target.value)} className="input" required /></div>
          </div>
          <div><label className="label">Email</label><input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input" required /></div>
          <div><label className="label">Phone</label><input value={form.phone} onChange={e => set('phone', e.target.value)} className="input" /></div>
          <div><label className="label">Password</label><input type="password" value={form.password} onChange={e => set('password', e.target.value)} className="input" required minLength={8} /></div>
          <div><label className="label">Role</label>
            <select value={form.role} onChange={e => set('role', e.target.value)} className="input">
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2 border-t border-dark-100">
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">{loading ? 'Creating...' : 'Create User'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.data || []);
      setPagination(data.pagination || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const updateStatus = async (id, status, name) => {
    if (!confirm(`${status === 'banned' ? 'Remove' : 'Update'} user "${name}"?`)) return;
    try {
      await api.patch(`/admin/users/${id}/status`, { status });
      toast.success(`User status updated to ${status}`);
      fetchUsers();
    } catch { toast.error('Failed to update status'); }
  };

  const deleteUser = async (id, name) => {
    if (!confirm(`Permanently remove user "${name}"? They will be banned.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success('User removed');
      fetchUsers();
    } catch { toast.error('Failed to remove user'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold text-dark-900">Users</h1><p className="text-dark-400 text-sm">{pagination.total || 0} total users</p></div>
        <button onClick={() => setShowCreateModal(true)} className="btn-primary text-sm"><PlusIcon className="w-4 h-4" /> Add User</button>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap gap-4 mb-5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email..." className="input pl-10 text-sm py-2" />
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input text-sm py-2 w-auto">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-100">
                  {['User', 'Contact', 'Status', 'Orders', 'Spent', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-bold text-dark-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-50">
                {users.map(user => (
                  <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-dark-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700 text-sm shrink-0">
                          {user.first_name?.[0]}{user.last_name?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-dark-900">{user.first_name} {user.last_name}</p>
                          <span className={`badge text-[10px] ${user.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'badge-neutral'}`}>{user.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-dark-700">{user.email}</p>
                      <p className="text-xs text-dark-400">{user.phone || 'No phone'}</p>
                    </td>
                    <td className="py-3 px-4"><span className={`badge ${STATUS_COLORS[user.status]}`}>{user.status}</span></td>
                    <td className="py-3 px-4 font-semibold text-dark-700">{user.order_count || 0}</td>
                    <td className="py-3 px-4 font-semibold text-dark-700">{formatKES(user.total_spent || 0)}</td>
                    <td className="py-3 px-4 text-dark-400 text-xs">{formatDate(user.created_at)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        {user.role !== 'admin' && (
                          <>
                            {user.status !== 'active' && (
                              <button onClick={() => updateStatus(user.id, 'active', `${user.first_name} ${user.last_name}`)}
                                className="text-xs px-2 py-1 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium transition-colors">Activate</button>
                            )}
                            {user.status !== 'suspended' && (
                              <button onClick={() => updateStatus(user.id, 'suspended', `${user.first_name} ${user.last_name}`)}
                                className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 font-medium transition-colors">Suspend</button>
                            )}
                            <button onClick={() => deleteUser(user.id, `${user.first_name} ${user.last_name}`)}
                              className="text-xs px-2 py-1 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 font-medium transition-colors">Remove</button>
                          </>
                        )}
                        {user.role === 'admin' && <span className="text-xs text-dark-400">Protected</span>}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="text-center py-16 text-dark-400">
                <UserCircleIcon className="w-12 h-12 mx-auto mb-3 text-dark-200" />
                <p className="font-medium">No users found</p>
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

      {showCreateModal && <CreateUserModal onClose={() => setShowCreateModal(false)} onSave={() => { setShowCreateModal(false); fetchUsers(); }} />}
    </div>
  );
}
