import { EyeIcon, EyeSlashIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import api from '../../utils/api';

const AUTH_IMAGES = [
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=800&h=1000&fit=crop',
];

export function SignIn() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signin', form);
      setAuth(data.data.user, data.data.token, data.data.refreshToken);
      toast.success(`Welcome back, ${data.data.user.first_name}!`);
      navigate(data.data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Image */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img src={AUTH_IMAGES[0]} alt="Fashion" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-900/70 to-dark-900/30 flex flex-col justify-end p-12">
          <Link to="/" className="flex items-center gap-2 mb-auto">
            <div className="w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center">
              <ShoppingBagIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-2xl font-bold text-white">Shop<span className="text-primary-400">Ease</span></span>
          </Link>
          <div>
            <h2 className="font-display text-4xl font-bold text-white mb-3">Premium Fashion,<br/>Delivered to You</h2>
            <p className="text-dark-300">Shop the latest trends from 100+ top brands, right here in Kenya.</p>
          </div>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <ShoppingBagIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold">Shop<span className="text-primary-500">Ease</span></span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-dark-900 mb-2">Welcome back</h1>
          <p className="text-dark-400 mb-8">Sign in to your account to continue shopping</p>

          {/* Demo Credentials */}
          <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 mb-6">
        
            <div className="text-sm space-y-0.5 font-mono">
              
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com" className="input" required />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="label mb-0">Password</label>
                <a href="#" className="text-xs text-primary-500 hover:text-primary-600 font-medium">Forgot password?</a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="••••••••" className="input pr-12" required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-600">
                  {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 text-base">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-dark-500 mt-6">
            Don't have an account?{' '}
            <Link to="/auth/signup" className="text-primary-500 font-semibold hover:text-primary-600">Create one free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default SignIn;
