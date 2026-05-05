import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchProducts, fetchCategories } from '../api/products'
import ProductCard from '../components/products/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'

const HERO_SLIDES = [
  {
    title: 'New Season Arrivals',
    subtitle: 'Discover the latest trends in fashion, tech, and lifestyle.',
    cta: 'Shop Now',
    to: '/shop',
    bg: 'from-violet-600 to-purple-800',
    emoji: '✨',
  },
  {
    title: 'Electronics Sale',
    subtitle: 'Up to 40% off on top smartphones, laptops, and accessories.',
    cta: 'Shop Electronics',
    to: '/shop/smartphones',
    bg: 'from-blue-600 to-cyan-700',
    emoji: '📱',
  },
  {
    title: "Women's Collection",
    subtitle: 'Elegant styles for every occasion. Free shipping over $50.',
    cta: 'Explore',
    to: '/shop/womens-dresses',
    bg: 'from-rose-500 to-pink-700',
    emoji: '👗',
  },
]

const CATEGORY_HIGHLIGHTS = [
  { slug: 'smartphones', label: 'Smartphones', emoji: '📱', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600' },
  { slug: 'womens-dresses', label: "Women's Fashion", emoji: '👗', color: 'bg-pink-50 dark:bg-pink-900/20 text-pink-600' },
  { slug: 'mens-shirts', label: "Men's Fashion", emoji: '👔', color: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600' },
  { slug: 'beauty', label: 'Beauty', emoji: '💄', color: 'bg-rose-50 dark:bg-rose-900/20 text-rose-600' },
  { slug: 'home-decoration', label: 'Home Decor', emoji: '🏠', color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600' },
  { slug: 'laptops', label: 'Laptops', emoji: '💻', color: 'bg-gray-50 dark:bg-gray-800 text-gray-600' },
  { slug: 'fragrances', label: 'Fragrances', emoji: '🌸', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600' },
  { slug: 'sports-accessories', label: 'Sports', emoji: '⚽', color: 'bg-green-50 dark:bg-green-900/20 text-green-600' },
]

export default function Home() {
  const [slide, setSlide] = useState(0)
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchProducts({ limit: 8 }).then((data) => {
      setFeatured(data.products || [])
      setLoading(false)
    })
  }, [])

  // Auto-advance hero
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  const current = HERO_SLIDES[slide]

  return (
    <div className="animate-fade-in">
      {/* Promo strip */}
      <div className="bg-primary-600 text-white text-center text-sm py-2 px-4 font-medium">
        🎉 Free shipping on orders over $50 &nbsp;·&nbsp; Use code <strong>WELCOME10</strong> for 10% off your first order
      </div>

      {/* Hero */}
      <section className={`relative bg-gradient-to-br ${current.bg} text-white overflow-hidden transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 animate-slide-up">
            <p className="text-white/70 text-sm font-medium uppercase tracking-widest mb-3">ShopLux Collection</p>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
              {current.title}
            </h1>
            <p className="text-white/80 text-lg mb-8 max-w-md">{current.subtitle}</p>
            <div className="flex gap-4">
              <Link to={current.to} className="bg-white text-gray-900 font-bold px-8 py-3 rounded-xl hover:bg-gray-100 transition-colors">
                {current.cta}
              </Link>
              <Link to="/shop" className="border-2 border-white/50 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors">
                View All
              </Link>
            </div>
          </div>
          <div className="text-[120px] md:text-[180px] leading-none select-none animate-fade-in">
            {current.emoji}
          </div>
        </div>
        {/* Slide dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === slide ? 'bg-white w-6' : 'bg-white/40'}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Category highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold mb-8">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {CATEGORY_HIGHLIGHTS.map(({ slug, label, emoji, color }) => (
            <Link
              key={slug}
              to={`/shop/${slug}`}
              className={`${color} rounded-2xl p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform duration-200 text-center`}
            >
              <span className="text-3xl">{emoji}</span>
              <span className="text-xs font-semibold leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <Link to="/shop" className="text-primary-600 hover:text-primary-700 font-semibold text-sm flex items-center gap-1">
            View all <span>→</span>
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Promo banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl p-8 text-white flex items-center justify-between overflow-hidden relative">
            <div>
              <p className="text-sm font-medium opacity-80 mb-1">Limited Time</p>
              <h3 className="text-2xl font-extrabold mb-2">Summer Sale</h3>
              <p className="opacity-80 text-sm mb-4">Up to 50% off selected items</p>
              <Link to="/shop" className="bg-white text-orange-600 font-bold px-5 py-2 rounded-lg text-sm hover:bg-orange-50 transition-colors">
                Shop Sale
              </Link>
            </div>
            <span className="text-8xl opacity-30 absolute right-4 bottom-0">☀️</span>
          </div>
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white flex items-center justify-between overflow-hidden relative">
            <div>
              <p className="text-sm font-medium opacity-80 mb-1">New Arrivals</p>
              <h3 className="text-2xl font-extrabold mb-2">Tech Essentials</h3>
              <p className="opacity-80 text-sm mb-4">Latest gadgets & accessories</p>
              <Link to="/shop/smartphones" className="bg-white text-teal-600 font-bold px-5 py-2 rounded-lg text-sm hover:bg-teal-50 transition-colors">
                Explore
              </Link>
            </div>
            <span className="text-8xl opacity-30 absolute right-4 bottom-0">⚡</span>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $50' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
              { icon: '🔒', title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: '💬', title: '24/7 Support', desc: 'Always here to help' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex flex-col items-center gap-2">
                <span className="text-3xl">{icon}</span>
                <h4 className="font-semibold text-sm">{title}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
