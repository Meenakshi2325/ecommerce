import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  const orders = useAuthStore((s) => s.orders)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const [selectedOrder, setSelectedOrder] = useState(null)

  if (!user) {
    return (
      <EmptyState
        icon="👤"
        title="You're not signed in"
        description="Sign in to view your profile and order history."
        action={{ to: '/login', label: 'Sign In' }}
      />
    )
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile sidebar */}
        <div className="space-y-4">
          <div className="card p-6 text-center">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-20 h-20 rounded-full mx-auto mb-4 bg-primary-100"
            />
            <h2 className="font-bold text-lg">{user.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Orders</span>
                <span className="font-semibold">{orders.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Member since</span>
                <span className="font-semibold">2026</span>
              </div>
            </div>
          </div>

          <div className="card p-4 space-y-1">
            {[
              { icon: '📦', label: 'My Orders', count: orders.length },
              { icon: '❤️', label: 'Wishlist', to: '/wishlist' },
              { icon: '🛒', label: 'Cart', to: '/cart' },
            ].map(({ icon, label, count, to }) => (
              <Link
                key={label}
                to={to || '#'}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span>{icon}</span>
                  <span className="text-sm font-medium">{label}</span>
                </div>
                {count !== undefined && (
                  <span className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-600 px-2 py-0.5 rounded-full font-semibold">
                    {count}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <button
            onClick={handleLogout}
            className="w-full btn-secondary text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            Sign Out
          </button>
        </div>

        {/* Orders */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-6">Order History</h2>

          {orders.length === 0 ? (
            <EmptyState
              icon="📦"
              title="No orders yet"
              description="Your order history will appear here once you make a purchase."
              action={{ to: '/shop', label: 'Start Shopping' }}
            />
          ) : selectedOrder ? (
            <OrderDetail order={selectedOrder} onBack={() => setSelectedOrder(null)} />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-primary-600">{order.id}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{order.date}</p>
                    </div>
                    <Badge variant={order.status === 'Delivered' ? 'success' : 'warning'}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex gap-2 mb-3">
                    {order.items.slice(0, 4).map((item) => (
                      <img
                        key={item.key}
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-12 h-12 object-cover rounded-lg bg-gray-50 dark:bg-gray-800"
                      />
                    ))}
                    {order.items.length > 4 && (
                      <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs font-semibold text-gray-500">
                        +{order.items.length - 4}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold">${order.total.toFixed(2)}</span>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-sm text-primary-600 hover:underline font-medium"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function OrderDetail({ order, onBack }) {
  return (
    <div className="animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-primary-600 hover:underline mb-6">
        ← Back to orders
      </button>
      <div className="card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Order</p>
            <p className="font-bold text-lg text-primary-600">{order.id}</p>
          </div>
          <Badge variant={order.status === 'Delivered' ? 'success' : 'warning'}>{order.status}</Badge>
        </div>

        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.key} className="flex gap-3 items-center">
              <img src={item.thumbnail} alt={item.title} className="w-14 h-14 object-cover rounded-xl bg-gray-50 dark:bg-gray-800" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity} · ${item.price.toFixed(2)} each</p>
              </div>
              <span className="font-semibold text-sm">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Shipped To</p>
            <p className="font-medium">{order.shipping?.firstName} {order.shipping?.lastName}</p>
            <p className="text-gray-500">{order.shipping?.address}</p>
            <p className="text-gray-500">{order.shipping?.city}, {order.shipping?.state}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Est. Delivery</p>
            <p className="font-medium text-green-600">{order.estimatedDelivery}</p>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex justify-between font-bold">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
