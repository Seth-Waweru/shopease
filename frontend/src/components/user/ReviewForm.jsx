import { useState } from 'react';
import { motion } from 'framer-motion';
import { StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { useAuthStore } from '../../store';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ReviewForm({ productId, onSubmitted }) {
  const { isLoggedIn } = useAuthStore();
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ rating: 0, title: '', body: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isLoggedIn()) {
    return (
      <div className="bg-dark-50 rounded-2xl p-6 text-center">
        <p className="text-dark-600 font-medium mb-3">Sign in to write a review</p>
        <a href="/auth/signin" className="btn-primary text-sm">Sign In</a>
      </div>
    );
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center"
      >
        <div className="text-4xl mb-3">🌟</div>
        <h3 className="font-bold text-green-800 mb-1">Review Submitted!</h3>
        <p className="text-green-600 text-sm">Thank you for your feedback. It helps other shoppers.</p>
      </motion.div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.rating === 0) { toast.error('Please select a rating'); return; }
    setLoading(true);
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: form.rating,
        title: form.title,
        body: form.body,
      });
      setSubmitted(true);
      toast.success('Review submitted!');
      onSubmitted?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6">
      <h3 className="font-bold text-dark-900 text-lg mb-5">Write a Review</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div>
          <label className="label mb-2">Your Rating *</label>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setForm(f => ({ ...f, rating: star }))}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="transition-transform hover:scale-110"
              >
                {star <= (hover || form.rating)
                  ? <StarSolid className="w-8 h-8 text-amber-400" />
                  : <StarIcon className="w-8 h-8 text-dark-300" />
                }
              </button>
            ))}
            <span className="ml-2 text-sm text-dark-500 font-medium">
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][hover || form.rating]}
            </span>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="label">Review Title</label>
          <input
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Sum up your experience in one line"
            className="input"
            maxLength={100}
          />
        </div>

        {/* Body */}
        <div>
          <label className="label">Your Review</label>
          <textarea
            value={form.body}
            onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
            placeholder="What did you like or dislike? Would you recommend this product?"
            className="input resize-none h-28"
            maxLength={1000}
          />
          <p className="text-xs text-dark-400 mt-1 text-right">{form.body.length}/1000</p>
        </div>

        <button
          type="submit"
          disabled={loading || form.rating === 0}
          className="btn-primary disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}
