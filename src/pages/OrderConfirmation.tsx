import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { motion } from 'motion/react';
import { CheckCircle, ArrowRight, Mail, Lock } from 'lucide-react';
import { toast } from 'sonner';

export default function OrderConfirmation({ orderId, navigate }: { orderId: string, navigate: (v: any) => void }) {
  const [order, setOrder] = useState<any>(null);
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);
  const [accountCreated, setAccountCreated] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      const docSnap = await getDoc(doc(db, 'orders', orderId));
      if (docSnap.exists()) setOrder(docSnap.data());
    };
    fetchOrder();
  }, [orderId]);

  const handleCreateAccount = async () => {
    if (!password || password.length < 6) return toast.error('Password must be at least 6 characters');
    setCreating(true);
    try {
      await createUserWithEmailAndPassword(auth, order.customerDetails.email, password);
      toast.success('Account created successfully!');
      setAccountCreated(true);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  if (!order) return <div className="text-center py-24">Loading order...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mb-12"
      >
        <div className="inline-flex items-center justify-center w-24 h-24 bg-green-500/20 text-green-500 rounded-full mb-6">
          <CheckCircle size={48} />
        </div>
        <h1 className="text-5xl font-bold tracking-tighter mb-4">ORDER CONFIRMED</h1>
        <p className="text-gray-400 text-lg">Thank you for your purchase, {order.customerDetails.name}. <br /> Your order ID is <span className="text-white font-mono">#{orderId.slice(-6).toUpperCase()}</span></p>
      </motion.div>

      {!accountCreated ? (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 p-10 rounded-3xl border border-white/10 text-left"
        >
          <h2 className="text-2xl font-bold mb-2">COMPLETE YOUR PROFILE</h2>
          <p className="text-gray-400 mb-8">Set a password to create your account and track your order.</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email Address</label>
              <div className="flex items-center gap-3 bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-gray-400">
                <Mail size={18} />
                <span>{order.customerDetails.email}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Create Password</label>
              <div className="flex items-center gap-3 bg-black border border-white/10 rounded-lg px-4 py-3 focus-within:border-orange-500 transition-colors">
                <Lock size={18} className="text-gray-500" />
                <input 
                  type="password" 
                  placeholder="At least 6 characters"
                  className="bg-transparent flex-1 focus:outline-none"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <button 
              onClick={handleCreateAccount}
              disabled={creating}
              className="w-full bg-white text-black py-4 rounded-xl font-bold hover:bg-orange-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {creating ? 'CREATING...' : <><ArrowRight size={20} /> CREATE ACCOUNT</>}
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-zinc-900 p-10 rounded-3xl border border-white/10"
        >
          <h2 className="text-2xl font-bold mb-4">WELCOME TO MEN4MEN</h2>
          <p className="text-gray-400 mb-8">Your account is ready. You can now track your orders and manage your profile.</p>
          <button 
            onClick={() => navigate('home')}
            className="bg-orange-500 text-black px-12 py-4 rounded-xl font-bold hover:bg-orange-400 transition-colors"
          >
            CONTINUE SHOPPING
          </button>
        </motion.div>
      )}

      <button onClick={() => navigate('home')} className="mt-12 text-gray-500 hover:text-white transition-colors text-sm font-bold tracking-widest uppercase">
        Back to Home
      </button>
    </div>
  );
}
