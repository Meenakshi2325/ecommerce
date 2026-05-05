import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { fetchProduct, fetchRelated } from '../api/products'
import { useCartStore } from '../store/cartStore'
import { useWishlistStore } from '../store/wishlistStore'
import StarRating from '../components/ui/StarRating'
import ProductCard from '../components/products/ProductCard'
import { ProductDetailSkeleton } from '../components/ui/Skeleton'
import Badge from '../components/ui/Badge'

const MOCK_REVIEWS = [
  { id: 1, author: 'Alex M.', rating: 5, date: 'Jan 2026', body: 'Absolutely love this product! Quality is top-notch and delivery was super fast.' },
  { id: 2, author: 'Sarah K.', rating: 4, date: 'Dec 2025', body: 'Great value for money. Looks exactly like the pictures. Would recommend.' },
  { id: 3, author: 'James T.', rating: 4, date: 'Nov 2025', body: 'Solid product. Packaging was excellent and arrived in perfect condition.' },
]

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const COLORS = ['#1a1a1a', '#4f46e5', '#dc2626', '#16a34a', '#d97706', '#db2777']

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState('M')
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [tab, setTab] = useState('description')

  const addItem = useCartStore((s) => s.addItem)
  const toggle = useWishlistStore((s) => s.toggle)
  const isWishlisted = useWishlistStore((s) => s.isWishlisted(Number(id)))

  useEffect(() => {
    setLoading(true)
    setActiveImage(0)
    setQuantity(1)
    window.scrollTo(0, 0)
    fetchProduct(id).then((data) => {
      setProduct(data)
      setLoading(false)
      fetchRelated(data.category, data.id).then(setRelated)
    })
  }, [id])

  if (loading) return <ProductDetailSkeleton />
  if (!product) return <div className="text-center py-20">Product not found.</div>

  const images = product.images?.length ? product.images : [product.thumbnail]
  const discount = product.discountPercentage ? Math.round(product.discountPercentage) : null
  const originalPrice = discount ? (product.price / (1 - discount / 100)).toFixed(2) : null

  const handleAddToCart = () => {
    addItem(product, quantity, { size: selectedSize, color: selectedColor })
    toast.success('Added to cart!', { icon: '🛒' })
  }

  const handleBuyNow = () => {
    addItem(product, quantity, { size: selectedSize, color: selectedColor })
    window.location.href = '/checkout'
  }

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-primary-600">Shop</Link>
          <span>/</span>
          <Link to={`/shop/${product.category}`} className="hover:text-primary-600 capitalize">{product.category}</Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-gray-100 truncate max-w-[200px]">{product.title}</span>
        </nav>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative bg-gray-50 dark:bg-gray-800 rounded-2xl overflow-hidden aspect-square">
            <img
              src={images[activeImage]}
              alt={product.title}
              className="w-full h-full object-contain p-4 transition-opacity duration-300"
            />
            {discount && (
              <div className="absolute top-4 left-4">
                <Badge variant="danger">-{discount}%</Badge>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === i ? 'border-primary-500' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="space-y-5">
          <div>
            <p className="text-sm text-primary-600 dark:text-primary-400 font-medium uppercase tracking-wide mb-1 capitalize">
              {product.category}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white leading-tight">
              {product.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} size="md" showCount count={product.reviews?.length || MOCK_REVIEWS.length} />
            <span className="text-sm text-gray-500">·</span>
            <span className={`text-sm font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
              {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
            {originalPrice && (
              <span className="text-lg text-gray-400 line-through">${originalPrice}</span>
            )}
            {discount && (
              <Badge variant="danger">Save {discount}%</Badge>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{product.description}</p>

          {/* Size selector */}
          <div>
            <p className="text-sm font-semibold mb-2">Size: <span className="font-normal text-gray-500">{selectedSize}</span></p>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`w-12 h-10 rounded-lg text-sm font-medium border-2 transition-all ${
                    selectedSize === s
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-600'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color selector */}
          <div>
            <p className="text-sm font-semibold mb-2">Color</p>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    selectedColor === c ? 'border-primary-500 scale-110' : 'border-transparent hover:scale-105'
                  }`}
                  aria-label={`Color ${c}`}
                />
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <p className="text-sm font-semibold mb-2">Quantity</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-lg font-bold"
                >
                  −
                </button>
                <span className="w-12 text-center font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-lg font-bold"
                >
                  +
                </button>
              </div>
              <span className="text-sm text-gray-500">{product.stock} available</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex-1 btn-primary py-3 text-base"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="flex-1 btn-outline py-3 text-base"
            >
              Buy Now
            </button>
            <button
              onClick={() => { toggle(product); toast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist', { icon: isWishlisted ? '💔' : '❤️' }) }}
              className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                isWishlisted ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-500' : 'border-gray-200 dark:border-gray-700 hover:border-red-400 text-gray-400 hover:text-red-500'
              }`}
              aria-label="Wishlist"
            >
              <svg className="w-5 h-5" fill={isWishlisted ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 0 1 6.364 0L12 7.636l1.318-1.318a4.5 4.5 0 1 1 6.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 0 1 0-6.364z" />
              </svg>
            </button>
          </div>

          {/* Meta */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-1 text-sm text-gray-500 dark:text-gray-400">
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Brand:</span> {product.brand || 'ShopLux'}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">SKU:</span> {product.sku || `SL-${product.id}`}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Shipping:</span> {product.shippingInformation || 'Ships in 2–5 business days'}</p>
            <p><span className="font-medium text-gray-700 dark:text-gray-300">Returns:</span> {product.returnPolicy || '30-day return policy'}</p>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Reviews */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="border-b border-gray-200 dark:border-gray-800 mb-8">
          <div className="flex gap-8">
            {['description', 'reviews'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`pb-3 text-sm font-semibold capitalize border-b-2 transition-colors ${
                  tab === t ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                {t} {t === 'reviews' && `(${MOCK_REVIEWS.length})`}
              </button>
            ))}
          </div>
        </div>

        {tab === 'description' && (
          <div className="prose dark:prose-invert max-w-none text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            <p>{product.description}</p>
            {product.warrantyInformation && <p className="mt-4"><strong>Warranty:</strong> {product.warrantyInformation}</p>}
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {product.tags.map((tag) => (
                  <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs">{tag}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="space-y-6 max-w-2xl">
            {(product.reviews?.length ? product.reviews : MOCK_REVIEWS).map((review, i) => (
              <div key={review.id || i} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{review.reviewerName || review.author}</p>
                    <p className="text-xs text-gray-400">{review.date}</p>
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">{review.comment || review.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="text-xl font-bold mb-6">You might also like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  )
}
