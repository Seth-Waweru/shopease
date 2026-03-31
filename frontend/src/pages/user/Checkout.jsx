import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircleIcon, PhoneIcon } from '@heroicons/react/24/outline';
import { useCartStore, useAuthStore } from '../../store';
import { formatKES } from '../../utils/format';
import { getProductImage } from '../../components/common/ProductCard';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STEPS = ['Shipping', 'Payment', 'Confirm'];

export default function Checkout() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const { items, subtotal, shipping, total, fetchCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [shipping_address, setShippingAddress] = useState({
    name: `${user?.first_name || ''} ${user?.last_name || ''}`.trim(),
    phone: user?.phone || '',
    address: '',
    city: 'Nairobi',
    country: 'Kenya',
    postal_code: '',
  });
  const [mpesaPhone, setMpesaPhone] = useState(user?.phone || '');
  const [couponCode, setCouponCode] = useState('');
  const [notes, setNotes] = useState('');

  const placeOrder = async () => {
    setLoading(true);
    try {
      const payload = {
        items: items.map(item => ({ product_id: item.product_id, quantity: item.quantity, variant_id: item.variant_id })),
        shipping_address,
        billing_address: shipping_address,
        coupon_code: couponCode || undefined,
        notes,
      };
      const { data } = await api.post('/orders', payload);
      setOrderId(data.data.id);
      setStep(1);
      toast.success('Order created! Please complete payment.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  const initiateMpesa = async () => {
    if (!mpesaPhone || mpesaPhone.length < 10) { toast.error('Enter a valid phone number'); return; }
    setLoading(true);
    try {
      await api.post('/payments/mpesa/stk-push', { order_id: orderId, phone: mpesaPhone });
      toast.success('STK push sent! Check your phone and enter your M-Pesa PIN.');
      setStep(2);
      // Poll for payment status
      const poll = setInterval(async () => {
        const { data } = await api.get(`/payments/status/${orderId}`);
        if (data.data.status === 'completed') {
          clearInterval(poll);
          setPaymentStatus('completed');
          toast.success('Payment confirmed! 🎉');
          fetchCart();
        } else if (data.data.status === 'failed') {
          clearInterval(poll);
          setPaymentStatus('failed');
          toast.error('Payment failed. Please try again.');
        }
      }, 3000);
      setTimeout(() => clearInterval(poll), 120000); // Stop after 2 minutes
    } catch (err) {
      toast.error(err.response?.data?.message || 'M-Pesa request failed');
    } finally { setLoading(false); }
  };

  const setAddr = (k, v) => setShippingAddress(a => ({ ...a, [k]: v }));

  if (items.length === 0) {
    navigate('/cart'); return null;
  }

  return (
    <div className="page-container py-10">
      <h1 className="font-display text-3xl font-bold text-dark-900 mb-8">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className={`flex items-center gap-2 ${i < step ? 'text-green-600' : i === step ? 'text-primary-600' : 'text-dark-300'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${i < step ? 'border-green-500 bg-green-500 text-white' : i === step ? 'border-primary-500 bg-primary-500 text-white' : 'border-dark-200'}`}>
                {i < step ? <CheckCircleIcon className="w-5 h-5" /> : i + 1}
              </div>
              <span className="font-semibold text-sm hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-4 ${i < step ? 'bg-green-400' : 'bg-dark-200'}`} style={{ width: '60px' }} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Panel */}
        <div className="lg:col-span-2">
          {/* Step 0: Shipping */}
          {step === 0 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card p-6 space-y-4">
              <h2 className="font-bold text-dark-900 text-lg">Shipping Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="label">Full Name</label><input value={shipping_address.name} onChange={e => setAddr('name', e.target.value)} className="input" required /></div>
                <div className="col-span-2"><label className="label">Phone Number</label><input value={shipping_address.phone} onChange={e => setAddr('phone', e.target.value)} className="input" required /></div>
                <div className="col-span-2"><label className="label">Street Address</label><input value={shipping_address.address} onChange={e => setAddr('address', e.target.value)} className="input" required placeholder="123 Main Street, Area" /></div>
                <div><label className="label">City</label><input value={shipping_address.city} onChange={e => setAddr('city', e.target.value)} className="input" required /></div>
                <div><label className="label">Postal Code</label><input value={shipping_address.postal_code} onChange={e => setAddr('postal_code', e.target.value)} className="input" /></div>
                <div className="col-span-2"><label className="label">Country</label><input value={shipping_address.country} readOnly className="input bg-dark-50" /></div>
                <div className="col-span-2"><label className="label">Coupon Code <span className="text-dark-400 font-normal">(optional)</span></label><input value={couponCode} onChange={e => setCouponCode(e.target.value)} className="input" placeholder="WELCOME10" /></div>
                <div className="col-span-2"><label className="label">Order Notes <span className="text-dark-400 font-normal">(optional)</span></label><textarea value={notes} onChange={e => setNotes(e.target.value)} className="input resize-none h-20" placeholder="Special instructions for your order..." /></div>
              </div>
              <button onClick={placeOrder} disabled={loading || !shipping_address.name || !shipping_address.address} className="btn-primary w-full justify-center py-3.5">
                {loading ? 'Placing Order...' : 'Continue to Payment'}
              </button>
            </motion.div>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card p-6 space-y-5">
              <h2 className="font-bold text-dark-900 text-lg">Payment — M-Pesa</h2>
              <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center text-white font-bold text-lg shrink-0">M</div>
                  <div>
                    <h3 className="font-bold text-dark-900">Lipa Na M-Pesa</h3>
                    <p className="text-sm text-dark-500 mt-1">Enter your phone number to receive an STK push prompt. Amount: <strong>{formatKES(total)}</strong></p>
                  </div>
                </div>
              </div>
              <div>
                <label className="label">M-Pesa Phone Number</label>
                <div className="relative">
                  <PhoneIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                  <input
                    type="tel" value={mpesaPhone} onChange={e => setMpesaPhone(e.target.value)}
                    placeholder="0712 345 678 or +254712345678"
                    className="input pl-12"
                  />
                </div>
                <p className="text-xs text-dark-400 mt-2">We'll send an STK push to this number. Enter your PIN to confirm.</p>
              </div>
              <div className="bg-dark-50 rounded-xl p-4 text-sm text-dark-600 space-y-1">
                <p className="font-semibold text-dark-800 mb-2">How to pay:</p>
                <p>1. Click "Pay with M-Pesa" below</p>
                <p>2. A prompt will appear on your phone</p>
                <p>3. Enter your M-Pesa PIN to confirm</p>
                <p>4. You'll receive a confirmation SMS</p>
              </div>
              <button onClick={initiateMpesa} disabled={loading} className="btn-primary w-full justify-center py-3.5 bg-green-500 hover:bg-green-600 shadow-none">
                {loading ? 'Sending prompt...' : `Pay ${formatKES(total)} via M-Pesa`}
              </button>
            </motion.div>
          )}

          {/* Step 2: Confirmation */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
              {paymentStatus === 'completed' ? (
                <>
                  <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                    <CheckCircleIcon className="w-12 h-12 text-green-500" />
                  </div>
                  <h2 className="font-display text-3xl font-bold text-dark-900 mb-3">Order Confirmed!</h2>
                  <p className="text-dark-500 mb-8">Your payment was successful. We'll start processing your order right away.</p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button onClick={() => navigate('/orders')} className="btn-primary">View My Orders</button>
                    <button onClick={() => navigate('/products')} className="btn-outline">Continue Shopping</button>
                  </div>
                </>
              ) : paymentStatus === 'failed' ? (
                <>
                  <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">✕</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-dark-900 mb-3">Payment Failed</h2>
                  <p className="text-dark-500 mb-6">Your payment was not completed. Please try again.</p>
                  <button onClick={() => setStep(1)} className="btn-primary">Try Again</button>
                </>
              ) : (
                <>
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <h2 className="font-display text-2xl font-bold text-dark-900">Awaiting Payment</h2>
                    <p className="text-dark-500 max-w-sm">Check your phone for the M-Pesa prompt and enter your PIN to complete the payment.</p>
                    <p className="text-sm text-dark-400">This page will update automatically...</p>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div>
          <div className="card p-5 sticky top-24">
            <h3 className="font-bold text-dark-900 mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {items.map(item => (
                <div key={item.id} className="flex gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-dark-100 shrink-0">
                    <img src={getProductImage(item)} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-dark-900 truncate">{item.name}</p>
                    <p className="text-xs text-dark-400">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold shrink-0">{formatKES(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-dark-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-dark-600">Subtotal</span><span>{formatKES(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-dark-600">Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'Free' : formatKES(shipping)}</span></div>
              <div className="flex justify-between font-bold text-dark-900 text-base pt-2 border-t border-dark-100">
                <span>Total</span><span>{formatKES(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
