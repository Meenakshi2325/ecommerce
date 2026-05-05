import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'

const STEPS = ['Shipping', 'Payment', 'Review']

const TAX_RATE = 0.08

export default function Checkout() {
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const clearCart = useCartStore((s) => s.clearCart)
  const addOrder = useAuthStore((s) => s.addOrder)

  const [step, setStep] = useState(0)
  const [placing, setPlacing] = useState(false)

  const [shipping, setShipping] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', state: '', zip: '', country: 'US',
  })
  const [payment, setPayment] = useState({
    cardName: '', cardNumber: '', expiry: '', cvv: '',
  })
  const [errors, setErrors] = useState({})

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const tax = subtotal * TAX_RATE
  const shippingCost = subtotal >= 50 ? 0 : 5.99
  const total = subtotal + tax + shippingCost

  const validateShipping = () => {
    const e = {}
    if (!shipping.firstName.trim()) e.firstName = 'Required'
    if (!shipping.lastName.trim()) e.lastName = 'Required'
    if (!shipping.email.trim() || !/\S+@\S+\.\S+/.test(shipping.email)) e.email = 'Valid email required'
    if (!shipping.address.trim()) e.address = 'Required'
    if (!shipping.city.trim()) e.city = 'Required'
    if (!shipping.zip.trim()) e.zip = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validatePayment = () => {
    const e = {}
    if (!payment.cardName.trim()) e.cardName = 'Required'
    if (!payment.cardNumber.trim() || payment.cardNumber.replace(/\s/g, '').length < 16) e.cardNumber = 'Valid card number required'
    if (!payment.expiry.trim() || !/^\d{2}\/\d{2}$/.test(payment.expiry)) e.expiry = 'MM/YY format'
    if (!payment.cvv.trim() || payment.cvv.length < 3) e.cvv = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNext = () => {
    if (step === 0 && !validateShipping()) return
    if (step === 1 && !validatePayment()) return
    setErrors({})
    setStep((s) => s + 1)
  }

  const handlePlaceOrder = () => {
    setPlacing(true)
    setTimeout(() => {
      const order = {
        id: `SL-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        items: [...items],
        total,
        shipping,
        status: 'Processing',
        estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      }
      addOrder(order)
      clearCart()
      navigate('/order-confirmation', { state: { order } })
    }, 2000)
  }

  const formatCard = (val) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  }

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4)
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`
    return digits
  }

  if (!items.length && !placing) {
    navigate('/cart')
    return null
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      {/* Step indicator */}
      <div className="flex items-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-primary-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${
                i < step ? 'bg-primary-600 border-primary-600 text-white'
                : i === step ? 'border-primary-600 text-primary-600'
                : 'border-gray-300 dark:border-gray-700'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          {/* Step 0: Shipping */}
          {step === 0 && (
            <div className="card p-6 space-y-5 animate-fade-in">
              <h2 className="font-bold text-lg">Shipping Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="First Name" error={errors.firstName}>
                  <input className="input" value={shipping.firstName} onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })} placeholder="John" />
                </Field>
                <Field label="Last Name" error={errors.lastName}>
                  <input className="input" value={shipping.lastName} onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })} placeholder="Doe" />
                </Field>
                <Field label="Email" error={errors.email} className="sm:col-span-2">
                  <input className="input" type="email" value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} placeholder="john@example.com" />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <input className="input" type="tel" value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} placeholder="+1 (555) 000-0000" />
                </Field>
                <Field label="Country" error={errors.country}>
                  <select className="input" value={shipping.country} onChange={(e) => setShipping({ ...shipping, country: e.target.value })}>
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                  </select>
                </Field>
                <Field label="Street Address" error={errors.address} className="sm:col-span-2">
                  <input className="input" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} placeholder="123 Main St" />
                </Field>
                <Field label="City" error={errors.city}>
                  <input className="input" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="New York" />
                </Field>
                <Field label="State" error={errors.state}>
                  <input className="input" value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} placeholder="NY" />
                </Field>
                <Field label="ZIP Code" error={errors.zip}>
                  <input className="input" value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} placeholder="10001" />
                </Field>
              </div>
            </div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <div className="card p-6 space-y-5 animate-fade-in">
              <h2 className="font-bold text-lg">Payment Details</h2>
              <div className="flex gap-3 mb-2">
                {['💳 Visa', '💳 Mastercard', '💳 Amex'].map((c) => (
                  <span key={c} className="text-xs bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg font-medium">{c}</span>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Name on Card" error={errors.cardName} className="sm:col-span-2">
                  <input className="input" value={payment.cardName} onChange={(e) => setPayment({ ...payment, cardName: e.target.value })} placeholder="John Doe" />
                </Field>
                <Field label="Card Number" error={errors.cardNumber} className="sm:col-span-2">
                  <input
                    className="input font-mono"
                    value={payment.cardNumber}
                    onChange={(e) => setPayment({ ...payment, cardNumber: formatCard(e.target.value) })}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                  />
                </Field>
                <Field label="Expiry Date" error={errors.expiry}>
                  <input
                    className="input"
                    value={payment.expiry}
                    onChange={(e) => setPayment({ ...payment, expiry: formatExpiry(e.target.value) })}
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </Field>
                <Field label="CVV" error={errors.cvv}>
                  <input
                    className="input"
                    value={payment.cvv}
                    onChange={(e) => setPayment({ ...payment, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    placeholder="123"
                    maxLength={4}
                  />
                </Field>
              </div>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                🔒 Your payment info is encrypted and secure. This is a demo — no real charges.
              </p>
            </div>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <div className="card p-6 space-y-5 animate-fade-in">
              <h2 className="font-bold text-lg">Review Your Order</h2>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.key} className="flex gap-3 items-center">
                    <img src={item.thumbnail} alt={item.title} className="w-14 h-14 object-cover rounded-xl bg-gray-50 dark:bg-gray-800" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.title}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-sm">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-1 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Ship to</span>
                  <span>{shipping.firstName} {shipping.lastName}, {shipping.city}, {shipping.state}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Card</span>
                  <span>•••• {payment.cardNumber.slice(-4)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            {step > 0 ? (
              <button onClick={() => setStep((s) => s - 1)} className="btn-secondary">
                ← Back
              </button>
            ) : (
              <div />
            )}
            {step < 2 ? (
              <button onClick={handleNext} className="btn-primary">
                Continue →
              </button>
            ) : (
              <button
                onClick={handlePlaceOrder}
                disabled={placing}
                className="btn-primary px-8 py-3 flex items-center gap-2"
              >
                {placing ? (
                  <>
                    <Spinner /> Processing...
                  </>
                ) : (
                  'Place Order'
                )}
              </button>
            )}
          </div>
        </div>

        {/* Order summary sidebar */}
        <div className="card p-6 h-fit space-y-4">
          <h3 className="font-bold">Order Summary</h3>
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {items.map((item) => (
              <div key={item.key} className="flex gap-2 items-center text-sm">
                <img src={item.thumbnail} alt="" className="w-10 h-10 object-cover rounded-lg bg-gray-50 dark:bg-gray-800 flex-shrink-0" />
                <span className="flex-1 line-clamp-1 text-gray-700 dark:text-gray-300">{item.title}</span>
                <span className="font-medium flex-shrink-0">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? <span className="text-green-600">Free</span> : `$${shippingCost.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Tax</span><span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-1 border-t border-gray-100 dark:border-gray-800">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, error, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  )
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  )
}
