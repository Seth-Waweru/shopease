import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBagIcon, MagnifyingGlassIcon, UserIcon, HeartIcon,
  Bars3Icon, XMarkIcon, ChevronDownIcon, ArrowRightOnRectangleIcon,
  CogIcon, ClipboardDocumentListIcon, ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { ShoppingBagIcon as ShoppingBagSolid } from '@heroicons/react/24/solid';
import { useAuthStore, useCartStore, useUIStore } from '../../store';
import toast from 'react-hot-toast';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  {
    label: 'Shop',
    children: [
      { label: "Men's Shoes", href: '/products?category=mens-shoes', icon: '👟' },
      { label: "Women's Shoes", href: '/products?category=womens-shoes', icon: '👠' },
      { label: 'Sneakers', href: '/products?category=sneakers', icon: '👞' },
      { label: "Men's Clothing", href: '/products?category=mens-clothing', icon: '👔' },
      { label: "Women's Clothing", href: '/products?category=womens-clothing', icon: '👗' },
      { label: 'Accessories', href: '/products?category=accessories', icon: '👜' },
    ],
  },
  { label: 'New Arrivals', href: '/products?sort=created_at&order=desc' },
  { label: 'Sale', href: '/products?sort=price&order=asc' },
  { label: 'Brands', href: '/products?sort=popular' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchValue, setSearchValue] = useState('');
  const { user, logout, isAdmin } = useAuthStore();
  const { itemCount, toggleCart } = useCartStore();
  const { searchOpen, openSearch, closeSearch, mobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { closeMobileMenu(); }, [location.pathname]);
  useEffect(() => { if (searchOpen) searchRef.current?.focus(); }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchValue.trim())}`);
      closeSearch();
      setSearchValue('');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/');
  };

  return (
    <>
      {/* Top Banner */}
      <div className="bg-dark-900 text-white text-center py-2 text-sm font-medium tracking-wide">
        Free shipping on orders over KES 5,000 &nbsp;·&nbsp; Use code <span className="text-primary-400 font-bold">WELCOME10</span> for 10% off
      </div>

      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white'}`}>
        <nav className="page-container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <ShoppingBagSolid className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-2xl font-bold text-dark-900">
                Shop<span className="text-primary-500">Ease</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {link.children ? (
                    <button className="nav-link flex items-center gap-1 px-3 py-2 text-sm">
                      {link.label} <ChevronDownIcon className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Link to={link.href} className="nav-link px-3 py-2 text-sm block">
                      {link.label}
                    </Link>
                  )}

                  {/* Dropdown */}
                  <AnimatePresence>
                    {link.children && activeDropdown === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-1 w-56 bg-white rounded-2xl shadow-card-hover border border-dark-100 overflow-hidden z-50"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            to={child.href}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 hover:text-primary-600 transition-colors text-sm font-medium text-dark-700"
                          >
                            <span className="text-lg">{child.icon}</span>
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <button onClick={openSearch} className="btn-ghost p-2.5" aria-label="Search">
                <MagnifyingGlassIcon className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              {user && (
                <Link to="/wishlist" className="btn-ghost p-2.5 hidden sm:flex" aria-label="Wishlist">
                  <HeartIcon className="w-5 h-5" />
                </Link>
              )}

              {/* Cart */}
              <button onClick={toggleCart} className="btn-ghost p-2.5 relative" aria-label="Cart">
                <ShoppingBagIcon className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              {/* User Menu */}
              {user ? (
                <div className="relative group hidden sm:block">
                  <button className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-dark-100 transition-colors">
                    <div className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </div>
                    <span className="text-sm font-medium text-dark-700">{user.first_name}</span>
                    <ChevronDownIcon className="w-3.5 h-3.5 text-dark-400" />
                  </button>

                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-2xl shadow-card-hover border border-dark-100 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="px-4 py-3 border-b border-dark-100">
                      <p className="font-semibold text-dark-900 text-sm">{user.first_name} {user.last_name}</p>
                      <p className="text-xs text-dark-400 truncate">{user.email}</p>
                    </div>
                    {isAdmin() && (
                      <Link to="/admin" className="flex items-center gap-2 px-4 py-2.5 hover:bg-primary-50 text-sm font-medium text-primary-600 border-b border-dark-100">
                        <ShieldCheckIcon className="w-4 h-4" /> Admin Panel
                      </Link>
                    )}
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 hover:bg-dark-50 text-sm text-dark-700">
                      <CogIcon className="w-4 h-4" /> My Profile
                    </Link>
                    <Link to="/orders" className="flex items-center gap-2 px-4 py-2.5 hover:bg-dark-50 text-sm text-dark-700">
                      <ClipboardDocumentListIcon className="w-4 h-4" /> My Orders
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 text-sm text-red-600 border-t border-dark-100">
                      <ArrowRightOnRectangleIcon className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/auth/signin" className="btn-ghost text-sm px-4 py-2">Sign In</Link>
                  <Link to="/auth/signup" className="btn-primary text-sm px-4 py-2.5">Get Started</Link>
                </div>
              )}

              {/* Mobile menu toggle */}
              <button onClick={toggleMobileMenu} className="lg:hidden btn-ghost p-2.5">
                {mobileMenuOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden overflow-hidden border-t border-dark-100 bg-white"
            >
              <div className="page-container py-4 space-y-1">
                {NAV_LINKS.map((link) => (
                  <div key={link.label}>
                    {link.children ? (
                      <>
                        <p className="px-4 py-2 text-xs font-bold text-dark-400 uppercase tracking-widest">{link.label}</p>
                        {link.children.map((child) => (
                          <Link key={child.label} to={child.href} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-dark-50 text-sm font-medium text-dark-700">
                            <span>{child.icon}</span> {child.label}
                          </Link>
                        ))}
                      </>
                    ) : (
                      <Link to={link.href} className="block px-4 py-2.5 rounded-xl hover:bg-dark-50 text-sm font-medium text-dark-700">
                        {link.label}
                      </Link>
                    )}
                  </div>
                ))}
                <div className="pt-3 border-t border-dark-100 flex flex-col gap-2">
                  {user ? (
                    <>
                      <Link to="/profile" className="btn-ghost text-sm justify-start"><UserIcon className="w-4 h-4" /> Profile</Link>
                      <Link to="/orders" className="btn-ghost text-sm justify-start"><ClipboardDocumentListIcon className="w-4 h-4" /> Orders</Link>
                      {isAdmin() && <Link to="/admin" className="btn-primary text-sm justify-start"><ShieldCheckIcon className="w-4 h-4" /> Admin Panel</Link>}
                      <button onClick={handleLogout} className="btn-ghost text-sm justify-start text-red-600"><ArrowRightOnRectangleIcon className="w-4 h-4" /> Sign Out</button>
                    </>
                  ) : (
                    <>
                      <Link to="/auth/signin" className="btn-outline text-sm text-center">Sign In</Link>
                      <Link to="/auth/signup" className="btn-primary text-sm text-center">Get Started</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-dark-900/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ scale: 0.95, y: -20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: -20 }}
              className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="flex items-center gap-3 p-4">
                <MagnifyingGlassIcon className="w-5 h-5 text-dark-400 shrink-0" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search shoes, clothing, brands..."
                  className="flex-1 outline-none text-lg font-medium text-dark-900 placeholder:text-dark-300"
                />
                <button type="button" onClick={closeSearch}>
                  <XMarkIcon className="w-5 h-5 text-dark-400" />
                </button>
              </form>
              <div className="px-4 pb-4 border-t border-dark-100">
                <p className="text-xs text-dark-400 mt-3 mb-2 font-semibold uppercase tracking-widest">Popular Searches</p>
                <div className="flex flex-wrap gap-2">
                  {['Nike Air Max', 'Adidas Ultra Boost', 'Leather Boots', 'Slim Fit Jeans', 'Hoodies', 'Sneakers'].map(term => (
                    <button
                      key={term}
                      onClick={() => { setSearchValue(term); navigate(`/products?search=${encodeURIComponent(term)}`); closeSearch(); }}
                      className="px-3 py-1.5 bg-dark-100 hover:bg-primary-100 hover:text-primary-700 rounded-full text-sm font-medium text-dark-600 transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
