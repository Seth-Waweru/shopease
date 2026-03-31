import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useScrollLock } from '../../hooks';

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, size = 'md', footer }) {
  useScrollLock(isOpen);

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-6xl' };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-dark-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative bg-white rounded-2xl shadow-2xl w-full ${sizes[size]} my-4 z-10`}
          >
            {title && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-dark-100">
                <h2 className="font-display text-xl font-bold text-dark-900">{title}</h2>
                <button onClick={onClose} className="btn-ghost p-2 -mr-2">
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            )}
            {!title && (
              <button onClick={onClose} className="absolute top-4 right-4 btn-ghost p-2 z-10">
                <XMarkIcon className="w-5 h-5" />
              </button>
            )}
            <div className="overflow-y-auto max-h-[80vh]">{children}</div>
            {footer && <div className="px-6 py-4 border-t border-dark-100">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ── Pagination ────────────────────────────────────────────────
export function Pagination({ page, pages, total, limit, onPageChange }) {
  if (pages <= 1) return null;

  const getPages = () => {
    const arr = [];
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 2) {
        arr.push(i);
      } else if (arr[arr.length - 1] !== '...') {
        arr.push('...');
      }
    }
    return arr;
  };

  return (
    <div className="flex items-center justify-between mt-8">
      <p className="text-sm text-dark-400 hidden sm:block">
        Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}
      </p>
      <div className="flex items-center gap-1.5 mx-auto sm:mx-0">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="w-9 h-9 rounded-xl border border-dark-200 flex items-center justify-center hover:bg-dark-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        {getPages().map((p, i) =>
          p === '...' ? (
            <span key={`dot-${i}`} className="w-9 h-9 flex items-center justify-center text-dark-400 text-sm">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                p === page
                  ? 'bg-dark-900 text-white'
                  : 'border border-dark-200 text-dark-600 hover:bg-dark-50'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          className="w-9 h-9 rounded-xl border border-dark-200 flex items-center justify-center hover:bg-dark-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action, actionLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      {icon && <div className="text-6xl mb-5">{icon}</div>}
      <h3 className="font-display text-2xl font-bold text-dark-900 mb-2">{title}</h3>
      {description && <p className="text-dark-400 max-w-sm mb-6 leading-relaxed">{description}</p>}
      {action && (
        <button onClick={action} className="btn-primary">{actionLabel || 'Action'}</button>
      )}
    </motion.div>
  );
}

// ── Badge ─────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    active: { cls: 'badge-success', label: 'Active' },
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    processing: { cls: 'badge-info', label: 'Processing' },
    shipped: { cls: 'bg-purple-100 text-purple-700 badge', label: 'Shipped' },
    delivered: { cls: 'badge-success', label: 'Delivered' },
    cancelled: { cls: 'badge-error', label: 'Cancelled' },
    refunded: { cls: 'badge-neutral', label: 'Refunded' },
    suspended: { cls: 'badge-error', label: 'Suspended' },
    banned: { cls: 'badge-neutral', label: 'Banned' },
    inactive: { cls: 'badge-neutral', label: 'Inactive' },
  };
  const { cls, label } = map[status] || { cls: 'badge-neutral', label: status };
  return <span className={`badge ${cls} capitalize`}>{label}</span>;
}

// ── ConfirmDialog ─────────────────────────────────────────────
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false, loading = false }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="p-6">
        <h3 className="font-bold text-dark-900 text-lg mb-2">{title}</h3>
        <p className="text-dark-500 text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 justify-center ${danger ? 'bg-red-500 text-white hover:bg-red-600 btn-primary shadow-none' : 'btn-primary'}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ── Tooltip ───────────────────────────────────────────────────
export function Tooltip({ children, content, position = 'top' }) {
  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };
  return (
    <div className="relative group inline-block">
      {children}
      <div className={`absolute ${positions[position]} z-50 px-2.5 py-1.5 bg-dark-900 text-white text-xs font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`}>
        {content}
      </div>
    </div>
  );
}

// ── RatingStars ───────────────────────────────────────────────
export function RatingStars({ rating, count, size = 'sm' }) {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-4 h-4', lg: 'w-5 h-5' };
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} className={`${sizes[size]} ${star <= Math.round(rating) ? 'text-amber-400' : 'text-dark-200'}`}
            fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-dark-400 font-medium">({count})</span>
      )}
    </div>
  );
}
