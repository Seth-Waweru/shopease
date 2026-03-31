import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Bars3Icon, XMarkIcon, ArrowLeftOnRectangleIcon, BellIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store';
import toast from 'react-hot-toast';

const SIDEBAR_LINKS = [
  { label: 'Dashboard',   href: '/admin',             icon: '◈', exact: true },
  { label: 'Products',    href: '/admin/products',    icon: '◉' },
  { label: 'Categories',  href: '/admin/categories',  icon: '◫' },
  { label: 'Orders',      href: '/admin/orders',      icon: '◷' },
  { label: 'Users',       href: '/admin/users',       icon: '◎' },
  { label: 'Reports',     href: '/admin/reports',     icon: '◬' },
];

function SidebarContent({ onLinkClick }) {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (href, exact = false) =>
    exact ? location.pathname === href : location.pathname.startsWith(href);

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/auth/signin');
  };

  return (
    <div className="flex flex-col h-full bg-dark-950">
      {/* Logo */}
      <div className="p-6 border-b border-dark-800">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <ShoppingBagIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-bold text-white">ShopEase</span>
            <p className="text-[10px] text-primary-400 font-bold uppercase tracking-widest leading-none">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] text-dark-600 font-bold uppercase tracking-widest px-4 mb-3 mt-2">Main Menu</p>
        {SIDEBAR_LINKS.map((link) => (
          <Link
            key={link.href}
            to={link.href}
            onClick={onLinkClick}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
              ${isActive(link.href, link.exact)
                ? 'bg-primary-500/15 text-primary-400 border-l-2 border-primary-500 pl-[14px]'
                : 'text-dark-400 hover:bg-white/5 hover:text-white'}`}
          >
            <span className="text-base w-5 text-center">{link.icon}</span>
            <span>{link.label}</span>
            {isActive(link.href, link.exact) && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-400" />
            )}
          </Link>
        ))}
      </nav>

      {/* Bottom: user + actions */}
      <div className="border-t border-dark-800 p-4 space-y-1">
        <Link
          to="/"
          onClick={onLinkClick}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-dark-400 hover:bg-white/5 hover:text-white transition-all"
        >
          <span className="text-base">🏪</span>
          <span>View Store</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5" />
          <span>Sign Out</span>
        </button>

        {/* User chip */}
        <div className="flex items-center gap-3 px-4 py-3 mt-2 bg-dark-900 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-primary-400 font-bold text-xs shrink-0">
            {user?.first_name?.[0]}{user?.last_name?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate leading-tight">{user?.first_name} {user?.last_name}</p>
            <p className="text-dark-500 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user } = useAuthStore();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentPage = SIDEBAR_LINKS.find(l =>
    l.exact ? location.pathname === l.href : location.pathname.startsWith(l.href)
  );

  return (
    <div className="flex h-screen bg-dark-50 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:shrink-0 overflow-hidden">
        <div className="w-full overflow-y-auto">
          <SidebarContent />
        </div>
      </div>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 h-full w-64 z-50 lg:hidden shadow-2xl overflow-hidden"
            >
              <SidebarContent onLinkClick={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-dark-200 px-4 sm:px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden btn-ghost p-2 -ml-1"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-dark-900">
                {currentPage?.label || 'Admin'}
              </h1>
              <p className="text-xs text-dark-400 hidden sm:block">
                ShopEase Management Console
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost p-2 relative">
              <BellIcon className="w-5 h-5 text-dark-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-xs">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
