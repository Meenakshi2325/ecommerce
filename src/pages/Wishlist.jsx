import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useWishlistStore } from '../store/wishlistStore'
import { useCartStore } from '../store/cartStore'
import StarRating from '../components/ui/StarRating'
import EmptyState from '../components/ui/EmptyState'

export default function Wishlist() {
  const items = useWishlistStore((s) => s.items)
  const removeItem = useWishlistStore((s) => s.removeItem)
  const addToCart = useCartStore((s) => s.addItem)

  const handleMoveToCart = (product) => {
    addToCart(product)
    removeItem(product.id)
    toast.success('Moved to cart!', { icon: '🛒' })
  }

  if (!items.length) {
    return (
      <EmptyState
        icon="❤️"
        title="Your wishlist is empty"
        description="Save items you love and come back to them anytime."
        action={{ to: '/shop', label: 'Discover Products' }}
      />
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">
          My Wishlist <span className="text-gray-400 font-normal text-lg">({items.length})</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((product) => (
          <div key={product.id} className="card overflow-hidden group hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            {/* Image */}
            <div className="relative bg-gray-50 dark:bg-gray-800 h-52 overflow-hidden">
              <Link to={`/product/${product.id}`}>
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <button
                onClick={() => { removeItem(product.id); toast('Removed from wishlist', { icon: '💔' }) }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                aria-label="Remove from wishlist"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4.318 6.318a4.5 4.5 0 0 1 6.364 0L12 7.636l1.318-1.318a4.5 4.5 0 1 1 6.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 0 1 0-6.364z" />
                </svg>
              </button>
            </div>

            {/* Info */}
            <div className="p-4">
              <p className="text-xs text-primary-600 dark:text-primary-400 font-medium uppercase tracking-wide mb-1 capitalize">
                {product.category}
              </p>
              <Link to={`/product/${product.id}`}>
                <h3 className="text-sm font-semibold line-clamp-2 mb-2 hover:text-primary-600 transition-colors">
                  {product.title}
                </h3>
              </Link>
              <StarRating rating={product.rating} size="sm" />
              <div className="flex items-center justify-between mt-3">
                <span className="font-bold text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
                <button
                  onClick={() => handleMoveToCart(product)}
                  disabled={product.stock === 0}
                  className="text-xs bg-primary-600 hover:bg-primary-700 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Move to Cart
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
