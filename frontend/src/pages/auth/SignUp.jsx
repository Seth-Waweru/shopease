import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EyeIcon, EyeSlashIcon, ShoppingBagIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function SignUp() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', password: '', confirm_password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const getStrength = (pwd) => {
    let s = 0;
    if (pwd.length >= 8) s++;
    if (/[A-Z]/.test(pwd)) s++;
    if (/[0-9]/.test(pwd)) s++;
    if (/[^A-Za-z0-9]/.test(pwd)) s++;
    return s;
  };
  const strength = getStrength(form.password);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-green-500'][strength];
  const strengthText = ['', 'text-red-500', 'text-amber-500', 'text-blue-500', 'text-green-600'][strength];

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/signup', {
        first_name: form.first_name, last_name: form.last_name,
        email: form.email, phone: form.phone, password: form.password,
      });
      setAuth(data.data.user, data.data.token, data.data.refreshToken);
      toast.success('Welcome to ShopEase! 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign up failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&h=1200&fit=crop" alt="Fashion" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark-950/80 to-dark-900/30 flex flex-col p-12">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center">
              <ShoppingBagIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-2xl font-bold text-white">Shop<span className="text-primary-400">Ease</span></span>
          </Link>
          <div className="mt-auto">
            <h2 className="font-display text-4xl font-bold text-white mb-6">Join the ShopEase Family</h2>
            <div className="space-y-4">
              {['Access exclusive deals & early sales', 'Track your orders in real-time', 'Save your wishlist & preferences', 'Pay seamlessly with M-Pesa'].map(b => (
                <div key={b} className="flex items-center gap-3">
                  <CheckCircleIcon className="w-5 h-5 text-primary-400 shrink-0" />
                  <p className="text-dark-200 text-sm font-medium">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md py-8">
          <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <ShoppingBagIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-bold">Shop<span className="text-primary-500">Ease</span></span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-dark-900 mb-2">Create your account</h1>
          <p className="text-dark-400 mb-8">Join thousands of shoppers on ShopEase</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">First Name</label>
                <input value={form.first_name} onChange={e => setField('first_name', e.target.value)} placeholder="John" className="input" required />
              </div>
              <div>
                <label className="label">Last Name</label>
                <input value={form.last_name} onChange={e => setField('last_name', e.target.value)} placeholder="Doe" className="input" required />
              </div>
            </div>

            <div>
              <label className="label">Email Address</label>
              <input type="email" value={form.email} onChange={e => setField('email', e.target.value)} placeholder="you@example.com" className="input" required />
            </div>

            <div>
              <label className="label">Phone <span className="text-dark-400 font-normal">(optional)</span></label>
              <input type="tel" value={form.phone} onChange={e => setField('phone', e.target.value)} placeholder="+254 712 345 678" className="input" />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} value={form.password}
                  onChange={e => setField('password', e.target.value)}
                  placeholder="At least 8 characters" className="input pr-12" required minLength={8} />
                <button type="button" onClick={() => setShowPassword(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-dark-700">
                  {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= strength ? strengthColor : 'bg-dark-200'}`} />
                    ))}
                  </div>
                  <p className={`text-xs font-semibold ${strengthText}`}>{strengthLabel}</p>
                </div>
              )}
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <input type="password" value={form.confirm_password}
                onChange={e => setField('confirm_password', e.target.value)}
                placeholder="Re-enter password"
                className={`input ${form.confirm_password && form.confirm_password !== form.password ? 'border-red-400 ring-2 ring-red-400/20' : ''}`}
                required />
              {form.confirm_password && form.confirm_password !== form.password && (
                <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
              )}
            </div>

            <div className="flex items-start gap-3">
              <input type="checkbox" id="terms" required className="mt-1 accent-primary-500" />
              <label htmlFor="terms" className="text-sm text-dark-500 cursor-pointer leading-relaxed">
                I agree to the <a href="#" className="text-primary-500 hover:underline">Terms of Service</a> and <a href="#" className="text-primary-500 hover:underline">Privacy Policy</a>
              </label>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5 text-base mt-2">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-dark-500 mt-6">
            Already have an account?{' '}
            <Link to="/auth/signin" className="text-primary-500 font-semibold hover:text-primary-600">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
