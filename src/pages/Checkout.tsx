import React, { useState } from 'react';
import { useCart } from '../App';
import { motion } from 'motion/react';
import { Trash2, CreditCard, ShieldCheck, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function Checkout({ navigate }: { navigate: (v: any, id?: string) => void }) {
  const { cart, total, removeFromCart, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    phone: ''
  });

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error('Cart is empty');
    if (!form.name || !form.email || !form.address) return toast.error('Please fill all fields');

    setLoading(true);
    try {
      // 1. Create Razorpay Order
      const res = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: total }),
      });
      const orderData = await res.json();

      // 2. Open Razorpay Checkout
      const options = {
        key: 'YOUR_RAZORPAY_KEY_ID', // This should ideally come from env or config
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Men4Men',
        description: 'Premium Essentials Order',
        order_id: orderData.id,
        handler: async (response: any) => {
          // 3. Save Order to Firestore
          const orderRef = await addDoc(collection(db, 'orders'), {
            customerDetails: form,
            items: cart,
            totalAmount: total,
            status: 'paid',
            razorpayOrderId: orderData.id,
            razorpayPaymentId: response.razorpay_payment_id,
            createdAt: new Date().toISOString(),
          });
          
          toast.success('Payment Successful!');
          clearCart();
          navigate('confirmation', orderRef.id);
        },
        prefill: {
          name: form.name,
          email: form.email,
          contact: form.phone
        },
        theme: {
          color: '#F27D26'
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast.error('Checkout failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-bold tracking-tighter mb-12">CHECKOUT</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Cart Items */}
        <div className="space-y-8">
          <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6">Your Selection</h2>
          {cart.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl">
              <p className="text-gray-500">Your bag is empty.</p>
              <button onClick={() => navigate('home')} className="mt-4 text-orange-500 font-bold text-sm">CONTINUE SHOPPING</button>
            </div>
          ) : (
            <div className="space-y-6">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-6 items-center bg-zinc-900/30 p-4 rounded-2xl border border-white/5">
                  <div className="w-20 h-24 bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0">
                    <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-orange-500 font-mono">₹{item.price.toLocaleString()} x {item.quantity}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-500 transition-colors">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
              <div className="pt-6 border-t border-white/10 flex justify-between items-end">
                <span className="text-gray-400 font-medium">TOTAL AMOUNT</span>
                <span className="text-3xl font-bold tracking-tighter">₹{total.toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>

        {/* Guest Checkout Form */}
        <div className="bg-zinc-900 p-8 rounded-3xl border border-white/10">
          <div className="flex items-center gap-2 text-orange-500 mb-8">
            <Lock size={16} />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Secure Guest Checkout</span>
          </div>
          
          <form onSubmit={handleCheckout} className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Full Name</label>
              <input 
                required
                type="text" 
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email Address</label>
              <input 
                required
                type="email" 
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
              />
              <p className="mt-2 text-[10px] text-gray-500">Account will be created automatically using this email.</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Shipping Address</label>
              <textarea 
                required
                rows={3}
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                value={form.address}
                onChange={(e) => setForm({...form, address: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Phone Number</label>
              <input 
                required
                type="tel" 
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                value={form.phone}
                onChange={(e) => setForm({...form, phone: e.target.value})}
              />
            </div>

            <button 
              type="submit"
              disabled={loading || cart.length === 0}
              className="w-full bg-orange-500 text-black py-5 rounded-2xl font-bold text-lg hover:bg-orange-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-3"
            >
              {loading ? 'PROCESSING...' : <><CreditCard size={20} /> PAY NOW</>}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-center gap-6 opacity-50">
            <ShieldCheck size={24} />
            <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted Payment</span>
          </div>
        </div>
      </div>
    </div>
  );
}
