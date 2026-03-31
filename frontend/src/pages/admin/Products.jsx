import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, PencilIcon, TrashIcon, MagnifyingGlassIcon, XMarkIcon, PhotoIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import { formatKES, formatDate } from '../../utils/format';
import toast from 'react-hot-toast';

const EMPTY_PRODUCT = {
  name: '', description: '', short_description: '', sku: '',
  category_id: '', brand: '', price: '', compare_price: '', cost_price: '',
  stock_quantity: '', weight: '', tags: '', is_active: true, is_featured: false,
  images: [],
};

function ProductModal({ product, categories, onClose, onSave }) {
  const [form, setForm] = useState(product || EMPTY_PRODUCT);
  const [loading, setLoading] = useState(false);
  const isEdit = !!product?.id;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        compare_price: form.compare_price ? parseFloat(form.compare_price) : null,
        cost_price: form.cost_price ? parseFloat(form.cost_price) : null,
        stock_quantity: parseInt(form.stock_quantity) || 0,
        tags: typeof form.tags === 'string' ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : form.tags,
      };
      if (isEdit) {
        await api.put(`/products/${product.id}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between p-6 border-b border-dark-100">
          <h2 className="font-display text-xl font-bold">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="btn-ghost p-2"><XMarkIcon className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name *</label>
              <input value={form.name} onChange={e => set('name', e.target.value)} className="input" required placeholder="Nike Air Max 270" />
            </div>
            <div>
              <label className="label">SKU</label>
              <input value={form.sku} onChange={e => set('sku', e.target.value)} className="input" placeholder="NK-AM270-001" />
            </div>
            <div>
              <label className="label">Brand</label>
              <input value={form.brand} onChange={e => set('brand', e.target.value)} className="input" placeholder="Nike" />
            </div>
            <div>
              <label className="label">Category</label>
              <select value={form.category_id} onChange={e => set('category_id', e.target.value)} className="input">
                <option value="">Select category</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Price (KES) *</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} className="input" required min="0" step="0.01" placeholder="15000" />
            </div>
            <div>
              <label className="label">Compare Price (KES)</label>
              <input type="number" value={form.compare_price} onChange={e => set('compare_price', e.target.value)} className="input" min="0" step="0.01" placeholder="20000" />
            </div>
            <div>
              <label className="label">Cost Price (KES)</label>
              <input type="number" value={form.cost_price} onChange={e => set('cost_price', e.target.value)} className="input" min="0" step="0.01" placeholder="8000" />
            </div>
            <div>
              <label className="label">Stock Quantity *</label>
              <input type="number" value={form.stock_quantity} onChange={e => set('stock_quantity', e.target.value)} className="input" required min="0" placeholder="50" />
            </div>
            <div className="col-span-2">
              <label className="label">Short Description</label>
              <input value={form.short_description} onChange={e => set('short_description', e.target.value)} className="input" placeholder="Brief product summary (max 500 chars)" maxLength={500} />
            </div>
            <div className="col-span-2">
              <label className="label">Full Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} className="input resize-none h-24" placeholder="Detailed product description..." />
            </div>
            <div className="col-span-2">
              <label className="label">Tags <span className="text-dark-400 font-normal">(comma-separated)</span></label>
              <input
                value={Array.isArray(form.tags) ? form.tags.join(', ') : form.tags}
                onChange={e => set('tags', e.target.value)}
                className="input" placeholder="nike, shoes, running, air max" />
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => set('is_active', !form.is_active)} className={`w-10 h-6 rounded-full relative transition-colors ${form.is_active ? 'bg-primary-500' : 'bg-dark-200'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-medium text-dark-700">Active</span>
              </label>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => set('is_featured', !form.is_featured)} className={`w-10 h-6 rounded-full relative transition-colors ${form.is_featured ? 'bg-primary-500' : 'bg-dark-200'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-medium text-dark-700">Featured</span>
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-2 border-t border-dark-100">
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null); // null | 'create' | product-object
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    api.get('/products/categories').then(r => setCategories(r.data.data || []));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (search) params.set('search', search);
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data || []);
      setPagination(data.pagination || {});
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    setDeleting(id);
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(null); }
  };

  const handleSave = () => { setModal(null); fetchProducts(); };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="font-display text-2xl font-bold text-dark-900">Products</h1><p className="text-dark-400 text-sm">{pagination.total || 0} total products</p></div>
        <button onClick={() => setModal('create')} className="btn-primary text-sm">
          <PlusIcon className="w-4 h-4" /> Add Product
        </button>
      </div>

      <div className="card p-5">
        <div className="flex gap-4 mb-5">
          <div className="relative flex-1 max-w-sm">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products..." className="input pl-10 text-sm py-2" />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-100">
                  {['Product', 'Category', 'Price', 'Stock', 'Status', 'Created', 'Actions'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-bold text-dark-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-50">
                {products.map(product => (
                  <motion.tr key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hover:bg-dark-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-dark-100 overflow-hidden shrink-0">
                          <img
                            src={product.images?.[0]?.url || `https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=40&h=40&fit=crop`}
                            alt={product.name} className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-dark-900 line-clamp-1">{product.name}</p>
                          <p className="text-xs text-dark-400">{product.brand} · {product.sku || 'No SKU'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-dark-600">{product.category_name || '—'}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-dark-900">{formatKES(product.price)}</p>
                      {product.compare_price && <p className="text-xs text-dark-400 line-through">{formatKES(product.compare_price)}</p>}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`font-semibold ${product.stock_quantity < 10 ? 'text-red-600' : product.stock_quantity < 30 ? 'text-amber-600' : 'text-green-600'}`}>
                        {product.stock_quantity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <span className={`badge text-[10px] ${product.is_active ? 'badge-success' : 'badge-neutral'}`}>{product.is_active ? 'Active' : 'Inactive'}</span>
                        {product.is_featured && <span className="badge badge-warning text-[10px]">Featured</span>}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-dark-400 text-xs">{formatDate(product.created_at)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setModal(product)} className="btn-ghost p-2 text-dark-500 hover:text-primary-600"><PencilIcon className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(product.id, product.name)} disabled={deleting === product.id} className="btn-ghost p-2 text-dark-500 hover:text-red-600">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && (
              <div className="text-center py-16 text-dark-400">
                <PhotoIcon className="w-12 h-12 mx-auto mb-3 text-dark-200" />
                <p className="font-medium">No products found</p>
              </div>
            )}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-dark-100">
            <p className="text-sm text-dark-400">Showing {((page - 1) * 15) + 1}–{Math.min(page * 15, pagination.total)} of {pagination.total}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-40">← Prev</button>
              <span className="px-3 py-1.5 text-sm font-medium">{page} / {pagination.pages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page === pagination.pages} className="btn-ghost text-sm py-1.5 px-3 disabled:opacity-40">Next →</button>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {modal && (
          <ProductModal
            product={modal === 'create' ? null : modal}
            categories={categories}
            onClose={() => setModal(null)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
