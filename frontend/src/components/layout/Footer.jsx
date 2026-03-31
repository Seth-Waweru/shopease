import { Link } from 'react-router-dom';
import { ShoppingBagIcon } from '@heroicons/react/24/solid';
import { EnvelopeIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline';

const FOOTER_LINKS = {
  'Shop': [
    { label: "Men's Shoes", href: '/products?category=mens-shoes' },
    { label: "Women's Shoes", href: '/products?category=womens-shoes' },
    { label: 'Sneakers', href: '/products?category=sneakers' },
    { label: "Men's Clothing", href: '/products?category=mens-clothing' },
    { label: "Women's Clothing", href: '/products?category=womens-clothing' },
    { label: 'Accessories', href: '/products?category=accessories' },
    { label: 'Sportswear', href: '/products?category=sportswear' },
    { label: 'Kids', href: '/products?category=kids' },
  ],
  'Customer Service': [
    { label: 'My Account', href: '/profile' },
    { label: 'My Orders', href: '/orders' },
    { label: 'Wishlist', href: '/wishlist' },
    { label: 'Shopping Cart', href: '/cart' },
    { label: 'Size Guide', href: '#' },
    { label: 'Returns & Exchanges', href: '#' },
    { label: 'Shipping Info', href: '#' },
    { label: 'FAQ', href: '#' },
  ],
  'Company': [
    { label: 'About Us', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press', href: '#' },
    { label: 'Sustainability', href: '#' },
    { label: 'Store Locator', href: '#' },
    { label: 'Affiliate Program', href: '#' },
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
  ],
};

const SOCIAL_LINKS = [
  { label: 'Facebook', href: '#', icon: 'f' },
  { label: 'Instagram', href: '#', icon: '◎' },
  { label: 'Twitter / X', href: '#', icon: '✕' },
  { label: 'TikTok', href: '#', icon: '♪' },
  { label: 'YouTube', href: '#', icon: '▶' },
];

export default function Footer() {
  return (
    <footer className="bg-dark-950 text-dark-300">
      {/* Newsletter Banner */}
      <div className="bg-primary-500">
        <div className="page-container py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-white">Join the ShopEase Club</h3>
              <p className="text-primary-100 mt-1">Get exclusive deals, new arrivals, and style inspiration straight to your inbox.</p>
            </div>
            <form className="flex gap-3 w-full md:w-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 md:w-72 px-4 py-3 rounded-xl bg-white/20 text-white placeholder:text-primary-200 border border-white/30 focus:outline-none focus:border-white text-sm font-medium"
              />
              <button className="px-5 py-3 bg-white text-primary-600 rounded-xl font-bold text-sm hover:bg-primary-50 transition-colors shrink-0">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="page-container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-5">
              <div className="w-9 h-9 bg-primary-500 rounded-lg flex items-center justify-center">
                <ShoppingBagIcon className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-2xl font-bold text-white">
                Shop<span className="text-primary-400">Ease</span>
              </span>
            </Link>
            <p className="text-sm text-dark-400 leading-relaxed mb-6 max-w-sm">
              Your premier destination for premium footwear and fashion in Kenya. 
              We curate the finest international brands with authentic quality guaranteed.
            </p>

            {/* Contact */}
            <div className="space-y-3">
              <a href="mailto:hello@shopease.co.ke" className="flex items-center gap-3 text-sm hover:text-primary-400 transition-colors">
                <EnvelopeIcon className="w-4 h-4 text-primary-500 shrink-0" />
                hello@shopease.co.ke
              </a>
              <a href="tel:+254700000000" className="flex items-center gap-3 text-sm hover:text-primary-400 transition-colors">
                <PhoneIcon className="w-4 h-4 text-primary-500 shrink-0" />
                +254 700 000 000
              </a>
              <div className="flex items-start gap-3 text-sm">
                <MapPinIcon className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                <span>Upper Hill, Nairobi, Kenya<br />P.O. Box 12345-00100</span>
              </div>
            </div>

            {/* Social */}
            <div className="flex items-center gap-3 mt-6">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-dark-700 flex items-center justify-center text-sm text-dark-400 hover:border-primary-500 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-bold text-white text-sm uppercase tracking-widest mb-5">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-dark-400 hover:text-primary-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-dark-800">
        <div className="page-container py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-dark-500">
          <p>© {new Date().getFullYear()} ShopEase Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Payments secured by</span>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded border border-dark-700 text-dark-400 font-bold text-[10px] tracking-wider">MPESA</span>
              <span className="px-3 py-1 rounded border border-dark-700 text-dark-400 font-bold text-[10px] tracking-wider">VISA</span>
              <span className="px-3 py-1 rounded border border-dark-700 text-dark-400 font-bold text-[10px] tracking-wider">MASTERCARD</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
