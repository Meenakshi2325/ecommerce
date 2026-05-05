import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useCartStore } from '../store/cartStore'
import EmptyState from '../components/ui/EmptyState'

const TAX_RATE = 0.08
const PROMO_CODES = { WELCOME10: 0.10, SAVE20: 0.20, SUMMER15: 0.15 }

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const clearCart = useCartStore((s) => s.clearCart)
  const navigate = useNavigate()

  const [promoCode, setPromoCode] = useState('')
  const [appliedPromo, setAppliedPromo] = useState(null)

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const discount = appliedPromo ? subtotal * PROMO_CODES[appliedPromo] : 0
  const taxable = subtotal - discount
  const tax = taxable * TAX_RATE
  const total = taxable + tax
  const shipping = subtotal >= 50 ? 0 : 5.99

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase()
    if (PROMO_CODES[code]) {
      setAppliedPromo(code)
      toast.success(`Promo code applied! ${Math.round(PROMO_CODES[code] * 100)}% off`)
    } else {
      toast.error('Invalid promo code')
    }
  }

  if (!items.length) {
    return (
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        description="Looks like you haven't added anything yet. Start shopping to fill it up!"
        action={{ to: '/shop', label: 'Start Shopping' }}
      />
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Shopping Cart <span className="text-gray-400 font-normal text-lg">({items.length} items)</span></h1>
        <button onClick={() => { clearCart(); toast('Cart cleared') }} className="text-sm text-red-500 hover:underline">
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.key} className="card p-4 flex gap-4 animate-fade-in">
              <Link to={`/product/${item.id}`} className="flex-shrink-0">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-24 h-24 object-cover rounded-xl bg-gray-50 dark:bg-gray-800"
                />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link to={`/product/${item.id}`} className="font-semibold text-sm hover:text-primary-600 transition-colors line-clamp-2">
                      {item.title}
                    </Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 capitalize">{item.category}</p>
                    {(item.variant?.size || item.variant?.color) && (
                      <div className="flex items-center gap-2 mt-1">
                        {item.variant.size && <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">{item.variant.size}</span>}
                        {item.variant.color && (
                          <span className="w-4 h-4 rounded-full border border-gray-200" style={{ backgroundColor: item.variant.color }} />
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => { removeItem(item.key); toast('Item removed', { icon: '🗑️' }) }}
                    className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                    aria-label="Remove item"
                  >
                    <TrashIcon />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-bold"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-bold"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-bold text-gray-900 dark:text-white">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-6 space-y-4">
            <h2 className="font-bold text-lg">Order Summary</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {appliedPromo && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({appliedPromo})</span>
                  <span>−${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">Free</span> : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Est. Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between font-bold text-base">
                <span>Total</span>
                <span>${(total + shipping).toFixed(2)}</span>
              </div>
            </div>

            {/* Promo code */}
            <div>
              <p className="text-sm font-medium mb-2">Promo Code</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Enter code"
                  className="input py-2 text-sm flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && applyPromo()}
                />
                <button onClick={applyPromo} className="btn-secondary text-sm px-4 py-2">
                  Apply
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Try: WELCOME10, SAVE20, SUMMER15</p>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3 text-base"
            >
              Proceed to Checkout →
            </button>

            <Link to="/shop" className="block text-center text-sm text-primary-600 hover:underline">
              ← Continue Shopping
            </Link>
          </div>

          {/* Trust */}
          <div className="card p-4 space-y-2">
            {[
              { icon: '🔒', text: 'Secure SSL checkout' },
              { icon: '↩️', text: '30-day free returns' },
              { icon: '🚚', text: 'Free shipping over $50' },
            ].map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>{icon}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0 1 16.138 21H7.862a2 2 0 0 1-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v3M4 7h16" />
  </svg>
)
