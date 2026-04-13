import React from 'react';
import { ShoppingBag, User, ShieldCheck, Menu, X } from 'lucide-react';
import { useAuth, useCart } from '../App';
import { motion } from 'motion/react';

export default function Navbar({ navigate, currentView }: { navigate: (v: any) => void, currentView: string }) {
  const { user, role } = useAuth();
  const { cart } = useCart();
  const [isOpen, setIsOpen] = React.useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center">
            <button 
              onClick={() => navigate('home')}
              className="text-2xl font-bold tracking-tighter text-white hover:text-orange-500 transition-colors"
            >
              MEN<span className="text-orange-500">4</span>MEN
            </button>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => navigate('home')} className={`text-sm font-medium uppercase tracking-widest ${currentView === 'home' ? 'text-orange-500' : 'text-gray-400 hover:text-white'}`}>Shop</button>
            {role === 'admin' && (
              <button onClick={() => navigate('admin')} className={`text-sm font-medium uppercase tracking-widest flex items-center gap-2 ${currentView === 'admin' ? 'text-orange-500' : 'text-gray-400 hover:text-white'}`}>
                <ShieldCheck size={16} /> Admin
              </button>
            )}
            <button onClick={() => navigate('checkout')} className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <ShoppingBag size={24} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-orange-500 text-black text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            <button className="p-2 text-gray-400 hover:text-white transition-colors">
              <User size={24} />
            </button>
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-black border-b border-white/10 px-4 py-6 space-y-4"
        >
          <button onClick={() => { navigate('home'); setIsOpen(false); }} className="block w-full text-left text-lg font-medium uppercase tracking-widest text-white">Shop</button>
          {role === 'admin' && (
            <button onClick={() => { navigate('admin'); setIsOpen(false); }} className="block w-full text-left text-lg font-medium uppercase tracking-widest text-orange-500">Admin Panel</button>
          )}
          <button onClick={() => { navigate('checkout'); setIsOpen(false); }} className="block w-full text-left text-lg font-medium uppercase tracking-widest text-white flex justify-between">
            Cart <span>({cartCount})</span>
          </button>
        </motion.div>
      )}
    </nav>
  );
}
