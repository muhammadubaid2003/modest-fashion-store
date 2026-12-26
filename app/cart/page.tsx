'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cartContext';
import Header from '@/components/store/Header';
import Footer from '@/components/store/Footer'; import { LoyaltyDots } from '@/components/store/LaunchSections';
import { Trash2, ArrowRight, ShoppingBag, Truck, Heart } from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartSubtotal } = useCart();

  const freeShippingThreshold = 999999999;
  const standardShippingFee = 250;
  const isFreeShipping = cartSubtotal >= freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF4F1] text-[#3F292E] font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 w-full">
        <div className="text-center space-y-2 border-b border-[#E8D3CE] pb-6">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#973C4D]">Your Bag ♡</h1>
          <p className="text-xs text-[#806B6E] uppercase tracking-widest">{cart.length} unique items in your bag</p>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-20 space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#E8C8C5]/40 text-[#973C4D] flex items-center justify-center mx-auto border border-[#E8D3CE]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-serif font-bold text-2xl text-[#973C4D]">Your bag is waiting ♡</h2>
            <p className="text-sm text-[#806B6E] max-w-md mx-auto">
              Discover something beautiful from our modest fashion collection of hijabs, niqabs, and accessories.
            </p>
            <Link
              href="/collections/all"
              className="inline-block px-8 py-3.5 bg-[#973C4D] text-[#FBF4F1] font-bold text-xs uppercase tracking-widest hover:bg-[#7E313F] transition-colors rounded-sm shadow-sm"
            >
              CONTINUE SHOPPING ♡
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Free Shipping Progress Bar */}
              <div className="p-4 bg-[#E8C8C5]/30 border border-[#E8D3CE] rounded-md space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#973C4D]">
                  <Truck className="w-4 h-4 text-[#973C4D]" />
                  <span>
                    {isFreeShipping
                      ? 'WhatsApp: 0330 4099218'
                      : 'WhatsApp: 0330 4099218 · Instagram: @hijab_un_nisa678'}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#FBF4F1] rounded-full overflow-hidden border border-[#E8D3CE]">
                  <div
                    className="h-full bg-[#973C4D] transition-all duration-500"
                    style={{ width: `${Math.min(100, (cartSubtotal / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="divide-y divide-[#E8D3CE] border-t border-b border-[#E8D3CE]">
                {cart.map((item) => (
                  <div key={item.variantId} className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-20 aspect-[4/5] bg-[#FBF4F1] rounded-md overflow-hidden border border-[#E8D3CE] flex-shrink-0">
                        <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <Link href={`/products/${item.productSlug}`} className="font-serif font-bold text-base text-[#973C4D] hover:underline">
                          {item.productName}
                        </Link>
                        <p className="text-xs text-[#806B6E]">
                          Color: <span className="font-semibold text-[#3F292E]">{item.color}</span> | Fabric: {item.fabric}
                        </p>
                        <p className="text-xs font-mono text-[#806B6E]">SKU: {item.sku}</p>
                        <p className="text-sm font-bold text-[#973C4D] sm:hidden">Rs. {item.price.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-[#E8D3CE] bg-[#FBF4F1] rounded-sm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-3 py-1 text-sm font-bold text-[#973C4D] hover:bg-[#E8C8C5]/50"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          className="px-3 py-1 text-sm font-bold text-[#973C4D] hover:bg-[#E8C8C5]/50"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-[#973C4D]">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                        <p className="text-[10px] text-[#806B6E]">Rs. {item.price.toLocaleString()} each</p>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.variantId)}
                        className="p-1.5 text-[#806B6E] hover:text-[#973C4D] transition-colors"
                        title="Remove Item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="bg-[#E8C8C5]/20 p-6 rounded-md border border-[#E8D3CE] space-y-6">
              <h2 className="font-serif font-bold text-lg text-[#973C4D] border-b border-[#E8D3CE] pb-3">Order Summary</h2>

              <div className="space-y-3 text-sm text-[#806B6E]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#3F292E]">Rs. {cartSubtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nationwide Delivery</span>
                  <span className="font-bold text-[#3F292E]">
                    {isFreeShipping ? 'FREE' : `Rs. ${standardShippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#806B6E]">
                  <span>Payment Method</span>
                  <span>Cash on Delivery (COD)</span>
                </div>
                <div className="border-t border-[#E8D3CE] pt-3 flex justify-between font-serif font-bold text-lg text-[#973C4D]">
                  <span>Total Amount</span>
                  <span>Rs. {(cartSubtotal + (isFreeShipping ? 0 : standardShippingFee)).toLocaleString()}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full py-4 bg-[#973C4D] text-[#FBF4F1] font-bold text-xs uppercase tracking-widest hover:bg-[#7E313F] transition-colors flex items-center justify-center gap-2 rounded-sm shadow-sm"
              >
                <span>PROCEED TO CHECKOUT ♡</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <LoyaltyDots /><Footer />
    </div>
  );
}
