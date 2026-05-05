import { useLocation, Link } from 'react-router-dom'

export default function OrderConfirmation() {
  const { state } = useLocation()
  const order = state?.order

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">No order found.</p>
        <Link to="/" className="btn-primary mt-4 inline-block">Go Home</Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center animate-fade-in">
      {/* Success icon */}
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-extrabold mb-2">Order Confirmed!</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        Thank you for your purchase. We'll send a confirmation to <strong>{order.shipping?.email}</strong>.
      </p>

      {/* Order details card */}
      <div className="card p-6 text-left space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Order Number</p>
            <p className="font-bold text-lg text-primary-600">{order.id}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase tracking-wide">Order Date</p>
            <p className="font-semibold">{order.date}</p>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-3">Items Ordered</p>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.key} className="flex gap-3 items-center">
                <img src={item.thumbnail} alt={item.title} className="w-12 h-12 object-cover rounded-xl bg-gray-50 dark:bg-gray-800" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                  <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-sm">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Ship To</p>
            <p className="font-medium">{order.shipping?.firstName} {order.shipping?.lastName}</p>
            <p className="text-gray-500">{order.shipping?.address}</p>
            <p className="text-gray-500">{order.shipping?.city}, {order.shipping?.state} {order.shipping?.zip}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Estimated Delivery</p>
            <p className="font-medium text-green-600">{order.estimatedDelivery}</p>
            <p className="text-xs text-gray-400 mt-1">Standard shipping (3–5 business days)</p>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-4 flex justify-between font-bold">
          <span>Total Paid</span>
          <span className="text-primary-600">${order.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Status tracker */}
      <div className="card p-5 mb-8">
        <p className="text-sm font-semibold mb-4 text-left">Order Status</p>
        <div className="flex items-center justify-between">
          {['Order Placed', 'Processing', 'Shipped', 'Delivered'].map((s, i) => (
            <div key={s} className="flex flex-col items-center gap-1 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                i <= 1 ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}>
                {i <= 1 ? '✓' : i + 1}
              </div>
              <span className={`text-xs text-center leading-tight ${i <= 1 ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>{s}</span>
              {i < 3 && <div className={`absolute h-0.5 w-full ${i < 1 ? 'bg-primary-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/shop" className="btn-primary px-8 py-3">
          Continue Shopping
        </Link>
        <Link to="/profile" className="btn-secondary px-8 py-3">
          View My Orders
        </Link>
      </div>
    </div>
  )
}
