import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, PencilIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY = { name: '', slug: '', description: '', is_active: true, sort_order: 0 };

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function CategoryModal({ category, onClose, onSave }) {
  const isEdit = !!category?.id;
  const [form, setForm] = useState(category || EMPTY);
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/admin/categories/${category.id}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/admin/categories', form);
        toast.success('Category created');
      }
      onSave();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-dark-100">
          <h2 className="font-display text-xl font-bold">{isEdit ? 'Edit Category' : 'New Category'}</h2>
          <button onClick={onClose} className="btn-ghost p-2"><XMarkIcon className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Category Name *</label>
            <input value={form.name} onChange={e => { set('name', e.target.value); if (!isEdit) set('slug', slugify(e.target.value)); }}
              className="input" required placeholder="e.g. Men's Shoes" />
          </div>
          <div>
            <label className="label">Slug *</label>
            <input value={form.slug} onChange={e => set('slug', slugify(e.target.value))}
              className="input font-mono text-sm" required placeholder="mens-shoes" />
            <p className="text-xs text-dark-400 mt-1">URL-friendly identifier. Auto-generated from name.</p>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              className="input resize-none h-20" placeholder="Short description of this category" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Sort Order</label>
              <input type="number" value={form.sort_order} onChange={e => set('sort_order', parseInt(e.target.value) || 0)}
                className="input" min="0" />
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => set('is_active', !form.is_active)}
                  className={`w-10 h-6 rounded-full relative transition-colors ${form.is_active ? 'bg-primary-500' : 'bg-dark-200'}`}>
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-1'}`} />
                </div>
                <span className="text-sm font-medium text-dark-700">Active</span>
              </label>
            </div>
          </div>
          <div className="flex gap-3 pt-2 border-t border-dark-100">
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);

  const fetchCategories = () => {
    setLoading(true);
    api.get('/products/categories')
      .then(r => setCategories(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete category "${name}"? Products in this category will become uncategorized.`)) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category deleted');
      fetchCategories();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-dark-900">Categories</h1>
          <p className="text-dark-400 text-sm">{categories.length} categories</p>
        </div>
        <button onClick={() => setModal('create')} className="btn-primary text-sm">
          <PlusIcon className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="card p-5">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
        ) : (
          <div className="divide-y divide-dark-50">
            {categories.map((cat, i) => (
              <motion.div key={cat.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-xl">
                    {cat.name.includes('Shoe') ? '👟' : cat.name.includes('Women') ? '👗' : cat.name.includes('Men') ? '👔' : cat.name.includes('Sport') ? '⚽' : cat.name.includes('Kid') ? '🧒' : '🏷️'}
                  </div>
                  <div>
                    <p className="font-semibold text-dark-900">{cat.name}</p>
                    <p className="text-xs text-dark-400 font-mono">{cat.slug} · {cat.product_count || 0} products</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${cat.is_active ? 'badge-success' : 'badge-neutral'} text-[10px]`}>
                    {cat.is_active ? 'Active' : 'Hidden'}
                  </span>
                  <button onClick={() => setModal(cat)} className="btn-ghost p-2 text-dark-500 hover:text-primary-600">
                    <PencilIcon className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(cat.id, cat.name)} className="btn-ghost p-2 text-dark-500 hover:text-red-600">
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
            {categories.length === 0 && (
              <p className="text-center py-12 text-dark-400">No categories found. Create one to get started.</p>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {modal && (
          <CategoryModal
            category={modal === 'create' ? null : modal}
            onClose={() => setModal(null)}
            onSave={() => { setModal(null); fetchCategories(); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
