import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserCircleIcon, KeyIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useAuthStore } from '../../store';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, fetchMe } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', bio: '', city: '', country: 'Kenya', address_line1: '' });
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        phone: user.phone || '',
        bio: user.bio || '',
        city: user.city || '',
        country: user.country || 'Kenya',
        address_line1: user.address_line1 || '',
      });
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/auth/profile', form);
      await fetchMe();
      toast.success('Profile updated successfully');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update'); }
    finally { setLoading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.new_password !== pwForm.confirm_password) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await api.put('/auth/password', { current_password: pwForm.current_password, new_password: pwForm.new_password });
      toast.success('Password changed successfully');
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setPwLoading(false); }
  };

  const TABS = [
    { id: 'profile', label: 'Profile Info', icon: UserCircleIcon },
    { id: 'address', label: 'Address', icon: MapPinIcon },
    { id: 'security', label: 'Security', icon: KeyIcon },
  ];

  return (
    <div className="page-container py-10">
      <h1 className="font-display text-3xl font-bold text-dark-900 mb-8">My Profile</h1>
      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="card p-5">
          <div className="text-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-3 text-primary-700 font-bold font-display text-2xl">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <p className="font-bold text-dark-900">{user?.first_name} {user?.last_name}</p>
            <p className="text-sm text-dark-400">{user?.email}</p>
            <span className={`badge mt-2 ${user?.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'badge-neutral'}`}>{user?.role}</span>
          </div>
          <nav className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === id ? 'bg-primary-50 text-primary-600' : 'text-dark-600 hover:bg-dark-50'}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <motion.div key={tab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
            {/* Profile & Address Tab */}
            {(tab === 'profile' || tab === 'address') && (
              <form onSubmit={handleProfileSave} className="card p-6 space-y-5">
                <h2 className="font-bold text-dark-900 text-lg">{tab === 'profile' ? 'Personal Information' : 'Address Details'}</h2>
                {tab === 'profile' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="label">First Name</label><input value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} className="input" /></div>
                      <div><label className="label">Last Name</label><input value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} className="input" /></div>
                    </div>
                    <div><label className="label">Phone Number</label><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input" placeholder="+254 712 345 678" /></div>
                    <div><label className="label">Bio <span className="text-dark-400 font-normal">(optional)</span></label><textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} className="input resize-none h-24" placeholder="Tell us about yourself..." /></div>
                  </>
                )}
                {tab === 'address' && (
                  <>
                    <div><label className="label">Street Address</label><input value={form.address_line1} onChange={e => setForm(f => ({ ...f, address_line1: e.target.value }))} className="input" placeholder="123 Main Street" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="label">City</label><input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="input" /></div>
                      <div><label className="label">Country</label><input value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} className="input" /></div>
                    </div>
                  </>
                )}
                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            )}

            {/* Security Tab */}
            {tab === 'security' && (
              <form onSubmit={handlePasswordChange} className="card p-6 space-y-5">
                <h2 className="font-bold text-dark-900 text-lg">Change Password</h2>
                <div><label className="label">Current Password</label><input type="password" value={pwForm.current_password} onChange={e => setPwForm(f => ({ ...f, current_password: e.target.value }))} className="input" required /></div>
                <div><label className="label">New Password</label><input type="password" value={pwForm.new_password} onChange={e => setPwForm(f => ({ ...f, new_password: e.target.value }))} className="input" required minLength={8} /></div>
                <div>
                  <label className="label">Confirm New Password</label>
                  <input type="password" value={pwForm.confirm_password} onChange={e => setPwForm(f => ({ ...f, confirm_password: e.target.value }))}
                    className={`input ${pwForm.confirm_password && pwForm.confirm_password !== pwForm.new_password ? 'border-red-400' : ''}`} required />
                  {pwForm.confirm_password && pwForm.confirm_password !== pwForm.new_password && <p className="text-xs text-red-500 mt-1">Passwords don't match</p>}
                </div>
                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={pwLoading} className="btn-primary">{pwLoading ? 'Changing...' : 'Change Password'}</button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
