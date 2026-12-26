'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/cartContext';
import { createOrderAction } from '@/actions/orderActions';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer';
import { PAKISTAN_PROVINCES } from '@/types';
import { ShieldCheck, Truck, Lock, AlertCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart } = useCart();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState<string>(PAKISTAN_PROVINCES[0]);
  const [postalCode, setPostalCode] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'CARD' | 'BANK_TRANSFER'>('COD');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const freeShippingThreshold = 999999999;
  const shippingFee = cartSubtotal >= freeShippingThreshold ? 0 : 200;
  const totalAmount = Math.max(0, cartSubtotal - discountAmount + shippingFee);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponMsg(null);
    setCouponError(null);
    setValidatingCoupon(true);

    const { validateDiscountCodeAction } = await import('@/actions/discountActions');
    const res = await validateDiscountCodeAction(discountCode, cartSubtotal);

    setValidatingCoupon(false);
    if (res?.success) {
      setDiscountAmount(res.discountAmount || 0);
      setAppliedCode(res.code || discountCode.toUpperCase());
      setCouponMsg(res.message || 'Coupon applied successfully!');
    } else {
      setDiscountAmount(0);
      setAppliedCode(null);
      setCouponError(res?.error || 'Invalid code');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (cart.length === 0) {
      setError('Your shopping bag is empty.');
      setLoading(false);
      return;
    }

    const formData = {
      fullName,
      phone,
      email,
      address,
      area,
      city,
      province: province as any,
      postalCode,
      orderNotes,
      paymentMethod,
    };

    // Get or generate checkout session ID
    let sessionId = localStorage.getItem('hayah_checkout_session');
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('hayah_checkout_session', sessionId);
    }

    // Sync checkout session state to abandoned cart manager
    const { syncCheckoutSessionAction, markAbandonedCartConvertedAction } = await import('@/actions/abandonedCartActions');
    await syncCheckoutSessionAction(sessionId, cart, fullName, email, phone);

    const res = await createOrderAction(formData, cart, appliedCode || undefined);

    if (res?.success && res.orderNumber && res.orderId) {
      await markAbandonedCartConvertedAction(sessionId, res.orderId);
      localStorage.removeItem('hayah_checkout_session');
      clearCart();
      router.push(`/order-confirmation?orderNumber=${res.orderNumber}`);
    } else {
      setError(res?.error || 'Failed to place order. Please try again.');
      setLoading(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold">Your cart is empty</h1>
          <p className="text-sm text-[#5C5245]">Add items to your cart before proceeding to checkout.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FCFBF7] text-[#1A1918]">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full space-y-8">
        <div className="border-b border-[#EFECE6] pb-6">
          <h1 className="font-serif text-3xl font-bold text-[#1A1918]">Checkout</h1>
          <p className="text-xs uppercase tracking-widest text-[#8C8275] mt-1">Cash on Delivery across Pakistan</p>
        </div>

        {error && (
          <div className="p-4 bg-red-950/10 border border-red-800 text-red-800 rounded-sm text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          {/* Form Fields (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Section 1: Customer Contact Info */}
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] space-y-4 shadow-xs">
              <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3">
                1. Customer & Contact Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ayesha Khan"
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    Pakistani Phone Number (WhatsApp / Mobile) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03001234567"
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                  Email Address (For Order Receipts) *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@example.com"
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                />
              </div>
            </div>

            {/* Section 2: Delivery Address */}
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] space-y-4 shadow-xs">
              <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3">
                2. Shipping / Delivery Address (Pakistan)
              </h2>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                  Complete Street Address (House/Flat No., Street/Road) *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House # 12, Street 4, Sector F-7/2"
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    Area / Town / Sector *
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Gulberg III / Clifton / F-7"
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Lahore / Karachi / Islamabad"
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    Province / Territory *
                  </label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none font-medium"
                  >
                    {PAKISTAN_PROVINCES.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                    Postal Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g. 54000"
                    className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918] mb-1">
                  Order Delivery Instructions / Notes
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="e.g. Please call before delivery or deliver after 2 PM."
                  className="w-full px-3 py-2.5 bg-[#F7F4EE] border border-[#EFECE6] text-sm text-[#1A1918] focus:outline-none"
                />
              </div>
            </div>

            {/* Section 3: Payment Method */}
            <div className="bg-white p-6 rounded-sm border border-[#EFECE6] space-y-4 shadow-xs">
              <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3">
                3. Payment Option
              </h2>

              <div className="space-y-3">
                <label className="p-4 bg-[#F7F4EE] border-2 border-[#1A1918] rounded-sm flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                      className="w-4 h-4 text-[#1A1918]"
                    />
                    <div>
                      <p className="font-bold text-sm text-[#1A1918]">Cash on Delivery (COD)</p>
                      <p className="text-xs text-[#5C5245]">Pay cash to rider upon receiving your order parcel at door.</p>
                    </div>
                  </div>
                  <Truck className="w-5 h-5 text-[#1A1918]" />
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & Confirm Button (1 Col) */}
          <div className="bg-[#F7F4EE] p-6 rounded-sm border border-[#EFECE6] space-y-6 sticky top-24">
            <h2 className="font-serif font-bold text-lg text-[#1A1918] border-b border-[#EFECE6] pb-3">
              Order Summary ({cart.length} Items)
            </h2>

            <div className="divide-y divide-[#EFECE6] max-h-60 overflow-y-auto pr-1 space-y-3">
              {cart.map((item) => (
                <div key={item.variantId} className="pt-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#1A1918]">{item.productName}</p>
                    <p className="text-[#8C8275]">
                      {item.color} ({item.fabric}) x {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#1A1918]">
                    Rs. {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code Coupon Input Box */}
            <div className="space-y-2 pt-2 border-t border-[#EFECE6]">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1A1918]">
                Promo / Discount Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="e.g. HAYAH10"
                  className="flex-1 px-3 py-2 bg-white border border-[#EFECE6] text-xs font-mono text-[#1A1918]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon || !discountCode.trim()}
                  className="px-4 py-2 bg-[#1A1918] text-[#FCFBF7] text-xs font-semibold uppercase hover:bg-[#5C5245] disabled:opacity-50"
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>

              {couponMsg && <p className="text-xs text-emerald-700 font-semibold">{couponMsg}</p>}
              {couponError && <p className="text-xs text-red-700 font-semibold">{couponError}</p>}
            </div>

            <div className="border-t border-[#EFECE6] pt-4 space-y-2 text-sm text-[#5C5245]">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-bold text-[#1A1918]">Rs. {cartSubtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount ({appliedCode})</span>
                  <span>- Rs. {discountAmount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="font-bold text-[#1A1918]">
                  {shippingFee === 0 ? 'FREE' : `Rs. ${shippingFee}`}
                </span>
              </div>
              <div className="border-t border-[#EFECE6] pt-3 flex justify-between font-serif font-bold text-xl text-[#1A1918]">
                <span>Total Payable</span>
                <span>Rs. {totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#1A1918] text-[#FCFBF7] font-semibold text-xs uppercase tracking-widest hover:bg-[#5C5245] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span>{loading ? 'Processing Order...' : 'CONFIRM ORDER (COD)'}</span>
            </button>

            <div className="text-[11px] text-[#8C8275] text-center space-y-1">
              <p>🔒 256-bit Encrypted Server Transaction</p>
              <p>Stock holds strictly verified before order creation.</p>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
