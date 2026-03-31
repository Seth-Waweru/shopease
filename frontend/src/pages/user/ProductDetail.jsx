import {
  ArrowPathIcon,
  ChevronLeftIcon, ChevronRightIcon,
  HeartIcon,
  ShareIcon,
  ShieldCheckIcon,
  ShoppingBagIcon, TruckIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProductImage } from '../../components/common/ProductCard';
import { FeaturedSection } from '../../components/common/ProductGrid';
import { RatingStars } from '../../components/common/UI';
import ReviewForm from '../../components/user/ReviewForm';
import { useAuthStore, useCartStore } from '../../store';
import api from '../../utils/api';
import { formatDate, formatKES } from '../../utils/format';

const TABS = ['Description', 'Reviews', 'Details'];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [activeTab, setActiveTab] = useState('Description');
  const { addItem } = useCartStore();
  const { isLoggedIn } = useAuthStore();

  const fetchProduct = () => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(r => { setProduct(r.data.data); })
      .catch(() => { toast.error('Product not found'); navigate('/products'); })
      .finally(() => setLoading(false));
  };

  const fetchReviews = () => {
    api.get(`/products/${id}/reviews?limit=20`)
      .then(r => {
        setReviews(r.data.data || []);
        setReviewSummary(r.data.summary);
      })
      .catch(console.error);
  };

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    window.scrollTo(0, 0);
  }, [id]);

  // Check wishlist status
  useEffect(() => {
    if (!isLoggedIn() || !product) return;
    api.get(`/wishlist/${product.id}/check`)
      .then(r => setWishlisted(r.data.data?.wishlisted || false))
      .catch(() => {});
  }, [product, isLoggedIn()]);

  const handleAddToCart = async () => {
    if (!isLoggedIn()) { toast.error('Please sign in to add to cart'); return; }
    setAddingToCart(true);
    try {
      await addItem(product.id, quantity, selectedVariant);
      toast.success(`${product.name} added to cart! 🛍️`);
    } catch { toast.error('Failed to add to cart'); }
    finally { setAddingToCart(false); }
  };

  const handleBuyNow = async () => {
    if (!isLoggedIn()) { navigate('/auth/signin'); return; }
    await handleAddToCart();
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    if (!isLoggedIn()) { toast.error('Please sign in'); return; }
    try {
      if (wishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await api.post('/wishlist', { product_id: product.id });
        setWishlisted(true);
        toast.success('Added to wishlist ❤️');
      }
    } catch { toast.error('Action failed'); }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  const discount = product?.compare_price
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : null;

  if (loading) {
    return (
      <div className="page-container py-10 grid lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="aspect-square skeleton rounded-3xl" />
          <div className="flex gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="w-20 h-20 skeleton rounded-xl" />)}
          </div>
        </div>
        <div className="space-y-5">
          <div className="h-4 skeleton rounded w-24" />
          <div className="h-10 skeleton rounded" />
          <div className="h-4 skeleton rounded w-40" />
          <div className="h-8 skeleton rounded w-32" />
          <div className="h-28 skeleton rounded" />
          <div className="h-14 skeleton rounded-xl" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  const images = product.images?.length
    ? product.images
    : [{ url: getProductImage(product), alt: product.name }];

  const ratingDistribution = reviewSummary
    ? [5, 4, 3, 2, 1].map(star => ({
        star,
        count: parseInt(reviewSummary[`${['', 'one', 'two', 'three', 'four', 'five'][star]}_star`]) || 0,
        pct: reviewSummary.total > 0
          ? Math.round((parseInt(reviewSummary[`${['', 'one', 'two', 'three', 'four', 'five'][star]}_star`]) || 0) / reviewSummary.total * 100)
          : 0
      }))
    : [];

  return (
    <div>
      <div className="page-container py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-dark-400 mb-8 overflow-x-auto scrollbar-hide whitespace-nowrap">
          <Link to="/" className="hover:text-dark-700 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-dark-700 transition-colors">Products</Link>
          {product.category_name && (
            <>
              <span>/</span>
              <Link to={`/products?category=${product.category_slug}`} className="hover:text-dark-700 transition-colors">{product.category_name}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-dark-700 font-medium truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-10 xl:gap-16">
          {/* ── Image Gallery ── */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-dark-50 group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImg}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  src={images[activeImg]?.url || getProductImage(product)}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              {/* Nav arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                  >
                    <ChevronLeftIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveImg(i => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
                  >
                    <ChevronRightIcon className="w-5 h-5" />
                  </button>
                </>
              )}

              {/* Discount badge */}
              {discount && discount > 5 && (
                <div className="absolute top-4 left-4">
                  <span className="badge bg-red-500 text-white text-sm px-3 py-1 font-bold">
                    -{discount}% OFF
                  </span>
                </div>
              )}

              {/* Featured badge */}
              {product.is_featured && (
                <div className="absolute top-4 right-4">
                  <span className="badge bg-primary-500 text-white text-sm px-3 py-1">⭐ Featured</span>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImg === i ? 'border-primary-500 shadow-orange-glow' : 'border-dark-200 hover:border-dark-400'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Product Info ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5"
          >
            {/* Brand + title */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-primary-500 text-sm font-bold uppercase tracking-widest">{product.brand}</span>
                {product.sku && (
                  <span className="text-dark-400 text-xs font-mono bg-dark-100 px-2 py-0.5 rounded">SKU: {product.sku}</span>
                )}
              </div>
              <h1 className="font-display text-3xl xl:text-4xl font-bold text-dark-900 leading-tight">{product.name}</h1>
            </div>

            {/* Rating */}
            {product.rating_count > 0 && (
              <div className="flex items-center gap-3">
                <RatingStars rating={product.rating_avg} count={product.rating_count} size="md" />
                <button
                  onClick={() => setActiveTab('Reviews')}
                  className="text-sm text-primary-500 hover:text-primary-600 font-medium underline underline-offset-2"
                >
                  Read {product.rating_count} review{product.rating_count !== 1 ? 's' : ''}
                </button>
              </div>
            )}

            {/* Price */}
            <div className="flex items-end gap-4">
              <div>
                <span className="font-display text-4xl font-black text-dark-900">{formatKES(product.price)}</span>
                {product.compare_price && (
                  <p className="text-dark-400 line-through text-lg mt-0.5">{formatKES(product.compare_price)}</p>
                )}
              </div>
              {discount && discount > 5 && (
                <div className="mb-1">
                  <span className="text-green-600 font-bold text-sm bg-green-50 border border-green-200 px-3 py-1 rounded-full">
                    You save {formatKES(product.compare_price - product.price)}
                  </span>
                </div>
              )}
            </div>

            {/* Short description */}
            {product.short_description && (
              <p className="text-dark-600 leading-relaxed">{product.short_description}</p>
            )}

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div>
                <p className="label mb-2.5">Select Option</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map(v => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(selectedVariant === v.id ? null : v.id)}
                      disabled={v.stock_quantity === 0}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedVariant === v.id
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-dark-200 text-dark-700 hover:border-primary-300'
                      }`}
                    >
                      {v.name}
                      {v.price && v.price !== product.price && (
                        <span className="ml-1 text-xs text-dark-400">
                          (+{formatKES(v.price - product.price)})
                        </span>
                      )}
                      {v.stock_quantity === 0 && (
                        <span className="ml-1 text-xs text-dark-400">(sold out)</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-5">
              <div>
                <p className="label mb-2">Quantity</p>
                <div className="flex items-center border-2 border-dark-200 rounded-xl overflow-hidden w-fit">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-11 h-11 flex items-center justify-center hover:bg-dark-100 font-bold text-xl text-dark-700 transition-colors"
                  >−</button>
                  <span className="w-12 text-center font-bold text-dark-900 text-lg">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock_quantity || 99, q + 1))}
                    disabled={quantity >= (product.stock_quantity || 99)}
                    className="w-11 h-11 flex items-center justify-center hover:bg-dark-100 font-bold text-xl text-dark-700 transition-colors disabled:opacity-30"
                  >+</button>
                </div>
              </div>
              <div className="flex-1 mt-5">
                {product.stock_quantity > 0 ? (
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${product.stock_quantity < 10 ? 'bg-amber-500' : 'bg-green-500'}`} />
                    <p className={`text-sm font-semibold ${product.stock_quantity < 10 ? 'text-amber-600' : 'text-green-600'}`}>
                      {product.stock_quantity < 10 ? `Only ${product.stock_quantity} left!` : 'In Stock'}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <p className="text-sm font-semibold text-red-600">Out of Stock</p>
                  </div>
                )}
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock_quantity === 0}
                className="btn-primary flex-1 justify-center py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBagIcon className="w-5 h-5" />
                {addingToCart ? 'Adding...' : product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock_quantity === 0}
                className="btn-secondary flex-1 justify-center py-4 text-base disabled:opacity-50"
              >
                Buy Now
              </button>
              <button
                onClick={handleWishlist}
                className={`p-4 rounded-xl border-2 transition-all ${
                  wishlisted
                    ? 'border-red-300 bg-red-50 text-red-500'
                    : 'border-dark-200 hover:border-red-300 text-dark-400 hover:text-red-500'
                }`}
                title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                {wishlisted ? <HeartSolid className="w-5 h-5" /> : <HeartIcon className="w-5 h-5" />}
              </button>
              <button
                onClick={handleShare}
                className="p-4 rounded-xl border-2 border-dark-200 hover:border-dark-400 text-dark-400 hover:text-dark-700 transition-all"
                title="Share product"
              >
                <ShareIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-dark-100">
              {[
                { icon: TruckIcon, title: 'Free Delivery', sub: 'Orders over KES 5,000' },
                { icon: ShieldCheckIcon, title: '100% Authentic', sub: 'Certified genuine' },
                { icon: ArrowPathIcon, title: '30-Day Returns', sub: 'Hassle-free' },
              ].map(({ icon: Icon, title, sub }) => (
                <div key={title} className="flex flex-col items-center text-center gap-1.5 p-3 bg-dark-50 rounded-xl">
                  <Icon className="w-5 h-5 text-primary-500" />
                  <p className="text-xs font-bold text-dark-800">{title}</p>
                  <p className="text-[10px] text-dark-400">{sub}</p>
                </div>
              ))}
            </div>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {product.tags.map(tag => (
                  <Link
                    key={tag}
                    to={`/products?search=${tag}`}
                    className="badge badge-neutral hover:bg-primary-50 hover:text-primary-700 transition-colors text-xs"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* ── Tabs Section ── */}
        <div className="mt-16">
          {/* Tab buttons */}
          <div className="border-b border-dark-200 flex gap-1 overflow-x-auto scrollbar-hide">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-semibold whitespace-nowrap transition-all border-b-2 -mb-px ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-dark-500 hover:text-dark-900'
                }`}
              >
                {tab}
                {tab === 'Reviews' && reviewSummary?.total > 0 && (
                  <span className="ml-1.5 badge badge-neutral text-[10px]">{reviewSummary.total}</span>
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-8"
            >
              {/* Description Tab */}
              {activeTab === 'Description' && (
                <div className="max-w-3xl">
                  <div className="prose prose-dark max-w-none">
                    <p className="text-dark-600 leading-relaxed text-base">
                      {product.description || product.short_description || 'No description available.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'Reviews' && (
                <div className="grid lg:grid-cols-3 gap-8">
                  {/* Summary */}
                  <div className="lg:col-span-1">
                    <div className="card p-6 text-center mb-6">
                      <p className="font-display text-6xl font-black text-dark-900 mb-1">
                        {parseFloat(reviewSummary?.avg_rating || 0).toFixed(1)}
                      </p>
                      <RatingStars rating={reviewSummary?.avg_rating || 0} count={reviewSummary?.total || 0} size="lg" />
                      <p className="text-dark-400 text-sm mt-2">{reviewSummary?.total || 0} reviews</p>
                    </div>

                    {/* Distribution bars */}
                    {ratingDistribution.length > 0 && (
                      <div className="card p-5 space-y-3">
                        {ratingDistribution.map(({ star, count, pct }) => (
                          <div key={star} className="flex items-center gap-3 text-sm">
                            <span className="w-3 text-dark-700 font-medium text-right">{star}</span>
                            <span className="text-amber-400">★</span>
                            <div className="flex-1 h-2 bg-dark-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-6 text-dark-400 text-xs text-right">{count}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Review list + form */}
                  <div className="lg:col-span-2 space-y-5">
                    <ReviewForm productId={product.id} onSubmitted={fetchReviews} />

                    {reviews.length > 0 ? (
                      <div className="space-y-4">
                        {reviews.map((review) => (
                          <div key={review.id} className="card p-5">
                            <div className="flex items-start gap-4 mb-3">
                              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-700 text-sm shrink-0">
                                {review.first_name?.[0]}{review.last_name?.[0]}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <p className="font-semibold text-dark-900 text-sm">
                                    {review.first_name} {review.last_name}
                                  </p>
                                  <div className="flex items-center gap-2">
                                    {review.is_verified_purchase && (
                                      <span className="badge badge-success text-[10px]">✓ Verified</span>
                                    )}
                                    <span className="text-xs text-dark-400">{formatDate(review.created_at)}</span>
                                  </div>
                                </div>
                                <RatingStars rating={review.rating} size="sm" />
                              </div>
                            </div>
                            {review.title && (
                              <p className="font-semibold text-dark-900 text-sm mb-1">{review.title}</p>
                            )}
                            {review.body && (
                              <p className="text-sm text-dark-600 leading-relaxed">{review.body}</p>
                            )}
                            {review.helpful_votes > 0 && (
                              <p className="text-xs text-dark-400 mt-3">{review.helpful_votes} people found this helpful</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="card p-8 text-center text-dark-400">
                        <p className="text-4xl mb-3">💬</p>
                        <p className="font-medium text-dark-700 mb-1">No reviews yet</p>
                        <p className="text-sm">Be the first to review this product!</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Details Tab */}
              {activeTab === 'Details' && (
                <div className="max-w-2xl">
                  <div className="card overflow-hidden">
                    {[
                      ['Brand', product.brand],
                      ['SKU', product.sku],
                      ['Category', product.category_name],
                      ['Weight', product.weight ? `${product.weight} kg` : null],
                      ['Total Sold', product.total_sold ? `${product.total_sold} units` : null],
                      ['In Stock', product.stock_quantity],
                    ].filter(([, v]) => v).map(([label, value], i) => (
                      <div key={label} className={`flex justify-between py-3.5 px-5 text-sm ${i % 2 === 0 ? 'bg-dark-50' : 'bg-white'}`}>
                        <span className="font-semibold text-dark-700">{label}</span>
                        <span className="text-dark-600">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Related Products */}
      <FeaturedSection
        title="You Might Also Like"
        subtitle="Related"
        href={`/products?category=${product.category_slug}`}
        endpoint={`/products?category_id=${product.category_id}&limit=10`}
        limit={10}
      />
    </div>
  );
}
