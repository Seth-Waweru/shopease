import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightIcon, TruckIcon, ShieldCheckIcon, ArrowPathIcon, StarIcon } from '@heroicons/react/24/outline';
import api from '../../utils/api';
import ProductCard from '../../components/common/ProductCard';
import { formatKES } from '../../utils/format';

const HERO_SLIDES = [
  {
    tag: 'New Season Drop',
    headline: 'Step Into\nYour Best\nLook Yet',
    sub: 'Discover premium footwear and fashion from the world\'s most coveted brands. Free shipping on orders over KES 5,000.',
    cta: 'Shop New Arrivals',
    href: '/products?sort=created_at&order=desc',
    bg: 'from-dark-950 via-dark-900 to-dark-800',
    accent: 'text-primary-400',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=900&fit=crop',
    badge: { text: '🔥 Trending Now', sub: 'Nike Air Max 270' },
  },
  {
    tag: 'Women\'s Collection',
    headline: 'Elegance\nIn Every\nStep',
    sub: 'Explore our curated women\'s fashion collection — from runway-inspired designs to everyday essentials.',
    cta: 'Explore Collection',
    href: '/products?category=womens-clothing',
    bg: 'from-dark-950 to-rose-950',
    accent: 'text-rose-400',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=900&fit=crop',
    badge: { text: '💫 Just In', sub: 'Summer Collection' },
  },
  {
    tag: 'Sport & Active',
    headline: 'Train Hard,\nLook\nSharper',
    sub: 'Performance sportswear engineered for athletes. Quality, comfort, and style — all in one.',
    cta: 'Shop Sportswear',
    href: '/products?category=sportswear',
    bg: 'from-dark-950 to-blue-950',
    accent: 'text-blue-400',
    image: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=800&h=900&fit=crop',
    badge: { text: '⚡ High Performance', sub: 'Pro Sportswear' },
  },
];

const CATEGORIES = [
  { name: "Men's Shoes", slug: 'mens-shoes', emoji: '👟', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop' },
  { name: "Women's Shoes", slug: 'womens-shoes', emoji: '👠', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=300&fit=crop' },
  { name: 'Sneakers', slug: 'sneakers', emoji: '👞', image: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=300&h=300&fit=crop' },
  { name: "Men's Clothing", slug: 'mens-clothing', emoji: '👔', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4571?w=300&h=300&fit=crop' },
  { name: "Women's Clothing", slug: 'womens-clothing', emoji: '👗', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=300&h=300&fit=crop' },
  { name: 'Accessories', slug: 'accessories', emoji: '👜', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=300&h=300&fit=crop' },
];

const FEATURES = [
  { icon: TruckIcon, title: 'Free Shipping', desc: 'On all orders above KES 5,000 nationwide' },
  { icon: ShieldCheckIcon, title: 'Authentic Products', desc: '100% genuine items — certified & guaranteed' },
  { icon: ArrowPathIcon, title: 'Easy Returns', desc: '30-day hassle-free return policy' },
  { icon: StarIcon, title: 'Best Prices', desc: 'Competitive pricing with regular flash deals' },
];

const BRANDS = ['Nike', 'Adidas', 'Puma', 'Gucci', 'Zara', 'Versace', 'Levi\'s', 'Jordan', 'H&M', 'Calvin Klein'];

export default function Home() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api.get('/products/featured')
      .then(r => setFeatured(r.data.data || []))
      .catch(console.error)
      .finally(() => setLoadingFeatured(false));
  }, []);

  const hero = HERO_SLIDES[slide];

  return (
    <div>
      {/* ── HERO ──────────────────────────────────────────────── */}
      <section className={`relative min-h-[90vh] bg-gradient-to-br ${hero.bg} overflow-hidden`}>
        <div className="absolute inset-0 bg-hero-pattern opacity-40" />

        <div className="relative page-container h-full min-h-[90vh] flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 items-center w-full py-16">
            {/* Text */}
            <motion.div
              key={slide + '-text'}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1"
            >
              <span className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] ${hero.accent} mb-4`}>
                <span className="w-8 h-px bg-current" /> {hero.tag}
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-black text-white leading-[1.05] mb-6 whitespace-pre-line">
                {hero.headline}
              </h1>
              <p className="text-dark-300 text-lg max-w-md leading-relaxed mb-8">{hero.sub}</p>
              <div className="flex items-center gap-4">
                <Link to={hero.href} className="btn-primary text-base px-8 py-4">
                  {hero.cta} <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <Link to="/products" className="text-dark-300 hover:text-white font-medium flex items-center gap-2 text-sm transition-colors">
                  Browse All <ArrowRightIcon className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 mt-12 pt-8 border-t border-dark-700">
                {[['50K+', 'Happy Customers'], ['2K+', 'Products'], ['100+', 'Brands']].map(([num, label]) => (
                  <div key={label}>
                    <p className="font-display text-2xl font-bold text-white">{num}</p>
                    <p className="text-xs text-dark-400 font-medium">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Image */}
            <motion.div
              key={slide + '-image'}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="order-1 lg:order-2 relative"
            >
              <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
                <div className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-dark-800">
                  <img src={hero.image} alt="Hero" className="w-full h-full object-cover" />
                </div>
                {/* Badge */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                  className="absolute -bottom-4 -left-4 bg-white rounded-2xl p-4 shadow-card-hover"
                >
                  <p className="text-xs font-bold text-dark-900">{hero.badge.text}</p>
                  <p className="text-[11px] text-dark-400 mt-0.5">{hero.badge.sub}</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === slide ? 'w-8 bg-primary-500' : 'w-1.5 bg-dark-600'}`}
            />
          ))}
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────── */}
      <section className="py-10 border-y border-dark-100">
        <div className="page-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-4">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary-500" />
                </div>
                <div>
                  <p className="font-bold text-dark-900 text-sm">{title}</p>
                  <p className="text-xs text-dark-400 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ────────────────────────────────────────── */}
      <section className="py-20">
        <div className="page-container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-primary-500 text-sm font-bold uppercase tracking-widest mb-2">Browse</p>
              <h2 className="section-heading">Shop by Category</h2>
            </div>
            <Link to="/products" className="hidden sm:flex items-center gap-2 text-sm font-semibold text-dark-600 hover:text-primary-500 transition-colors">
              View All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="group block text-center"
                >
                  <div className="aspect-square rounded-2xl overflow-hidden mb-3 bg-dark-100 relative">
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-900/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-white text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">{cat.emoji} Shop Now</span>
                  </div>
                  <p className="text-sm font-semibold text-dark-800 group-hover:text-primary-500 transition-colors">{cat.name}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ─────────────────────────────────── */}
      <section className="py-20 bg-dark-50">
        <div className="page-container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-primary-500 text-sm font-bold uppercase tracking-widest mb-2">Handpicked</p>
              <h2 className="section-heading">Featured Products</h2>
            </div>
            <Link to="/products?featured=true" className="hidden sm:flex items-center gap-2 text-sm font-semibold text-dark-600 hover:text-primary-500 transition-colors">
              See All <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <div className="aspect-square skeleton" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 skeleton rounded w-2/3" />
                    <div className="h-4 skeleton rounded" />
                    <div className="h-4 skeleton rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {(featured.length ? featured : Array(10).fill(null).map((_, i) => ({
                id: `mock-${i}`,
                name: `Premium ${i % 2 === 0 ? 'Sneaker' : 'Jacket'} ${i + 1}`,
                slug: `product-${i}`,
                brand: BRANDS[i % BRANDS.length],
                price: 3500 + i * 1200,
                compare_price: i % 3 === 0 ? 5000 + i * 1500 : null,
                rating_avg: 4.2,
                rating_count: 24 + i * 3,
                is_featured: true,
                stock_quantity: 20,
              }))).slice(0, 10).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── PROMO BANNER ──────────────────────────────────────── */}
      <section className="py-8">
        <div className="page-container">
          <div className="grid md:grid-cols-2 gap-5">
            <Link to="/products?category=mens-shoes" className="group relative rounded-3xl overflow-hidden h-72 bg-dark-900">
              <img src="https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&h=400&fit=crop" alt="Men's Shoes" className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-r from-dark-900/80 to-transparent flex items-end p-8">
                <div>
                  <p className="text-primary-400 text-xs font-bold uppercase tracking-widest mb-2">Men's Collection</p>
                  <h3 className="font-display text-3xl font-bold text-white mb-3">Built For the Streets</h3>
                  <span className="inline-flex items-center gap-1 text-white text-sm font-semibold group-hover:gap-3 transition-all">Shop Now <ArrowRightIcon className="w-4 h-4" /></span>
                </div>
              </div>
            </Link>
            <Link to="/products?category=womens-clothing" className="group relative rounded-3xl overflow-hidden h-72 bg-dark-900">
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&h=400&fit=crop" alt="Women's Clothing" className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-r from-dark-900/80 to-transparent flex items-end p-8">
                <div>
                  <p className="text-pink-400 text-xs font-bold uppercase tracking-widest mb-2">Women's Collection</p>
                  <h3 className="font-display text-3xl font-bold text-white mb-3">Effortlessly Chic</h3>
                  <span className="inline-flex items-center gap-1 text-white text-sm font-semibold group-hover:gap-3 transition-all">Explore <ArrowRightIcon className="w-4 h-4" /></span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── BRANDS ────────────────────────────────────────────── */}
      <section className="py-16 border-t border-dark-100 overflow-hidden">
        <div className="page-container mb-8">
          <p className="text-center text-dark-400 text-sm font-semibold uppercase tracking-widest">Trusted Brands We Carry</p>
        </div>
        <div className="flex gap-10 animate-[scroll_20s_linear_infinite] whitespace-nowrap">
          {[...BRANDS, ...BRANDS].map((brand, i) => (
            <span key={i} className="text-2xl font-display font-bold text-dark-200 hover:text-dark-600 transition-colors cursor-default">{brand}</span>
          ))}
        </div>
      </section>
    </div>
  );
}
