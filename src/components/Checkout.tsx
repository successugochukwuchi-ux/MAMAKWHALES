import React, { useState, useEffect } from 'react';
import { useCart } from '../CartContext';
import { useAuth } from '../AuthContext';
import { formatPrice } from '../lib/utils';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CreditCard, Truck, ShieldCheck, Wallet } from 'lucide-react';

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user, profile, login, updateAddress } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState(profile?.address || '');

  useEffect(() => {
    if (profile?.address && !address) {
      setAddress(profile.address);
    }
  }, [profile]);
  const [paymentMethod, setPaymentMethod] = useState<'opay' | 'pod'>('opay');

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to place an order');
      login();
      return;
    }

    if (!address.trim()) {
      toast.error('Please provide a shipping address');
      return;
    }

    setLoading(true);
    try {
      // Save address if it's different from saved one
      if (address !== profile?.address) {
        await updateAddress(address);
      }

      const reference = `KW-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      const orderData = {
        userId: user.uid,
        customerName: profile?.displayName || user.displayName || 'Customer',
        customerEmail: user.email,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        totalAmount: total,
        status: 'pending',
        shippingAddress: address,
        paymentMethod: paymentMethod,
        reference: reference,
        createdAt: serverTimestamp(),
      };

      // If OPay is selected, initialize payment first
      if (paymentMethod === 'opay') {
        const response = await fetch('/api/checkout/opay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: total,
            reference: reference,
            customerName: orderData.customerName,
            customerEmail: orderData.customerEmail,
            items: orderData.items
          })
        });

        const data = await response.json();

        if (data.checkoutUrl) {
          // Save order to Firestore before redirecting
          await addDoc(collection(db, 'orders'), orderData);
          clearCart();
          window.location.href = data.checkoutUrl;
          return;
        } else {
          throw new Error(data.error || 'Failed to initialize OPay');
        }
      }

      // For Pay on Delivery
      await addDoc(collection(db, 'orders'), orderData);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'An error occurred during checkout');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <h2 className="text-2xl font-bold text-accent mb-8">Shipping Information</h2>
          <form onSubmit={handlePlaceOrder} className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                <input 
                  type="text" 
                  disabled 
                  value={profile?.displayName || user?.displayName || ''} 
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                <input 
                  type="email" 
                  disabled 
                  value={user?.email || ''} 
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Shipping Address</label>
                <textarea 
                  required
                  rows={4}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your full delivery address"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
              <h3 className="font-bold text-accent mb-6 flex items-center gap-2">
                <CreditCard size={20} /> Payment Method
              </h3>
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('opay')}
                  className={`w-full p-4 border-2 rounded-2xl flex items-center justify-between transition-all ${
                    paymentMethod === 'opay' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Wallet className={paymentMethod === 'opay' ? 'text-primary' : 'text-gray-400'} />
                    <div className="text-left">
                      <p className="font-bold text-accent">Pay with OPay</p>
                      <p className="text-xs text-gray-500">Fast and secure online payment</p>
                    </div>
                  </div>
                  {paymentMethod === 'opay' && <ShieldCheck className="text-primary" />}
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('pod')}
                  className={`w-full p-4 border-2 rounded-2xl flex items-center justify-between transition-all ${
                    paymentMethod === 'pod' ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className={paymentMethod === 'pod' ? 'text-primary' : 'text-gray-400'} />
                    <div className="text-left">
                      <p className="font-bold text-accent">Pay on Delivery</p>
                      <p className="text-xs text-gray-500">Cash or card at your doorstep</p>
                    </div>
                  </div>
                  {paymentMethod === 'pod' && <ShieldCheck className="text-primary" />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {loading ? 'Processing...' : `Pay Now - ${formatPrice(total)}`}
            </button>
          </form>
        </div>

        <div className="lg:pl-12">
          <div className="bg-gray-50 p-8 rounded-3xl border border-gray-200 sticky top-24">
            <h2 className="text-xl font-bold text-accent mb-6">Order Review</h2>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mb-6">
              {items.map(item => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-gray-200">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-bold text-accent text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-accent text-sm">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 pt-6 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="text-green-600 font-medium">Free</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-accent pt-2">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
            <div className="mt-8 flex items-center gap-3 text-gray-500 text-sm">
              <Truck size={18} />
              <span>Estimated delivery: 2-4 business days</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
