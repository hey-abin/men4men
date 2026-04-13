import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Toaster } from 'sonner';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';

// Auth Context
interface AuthContextType {
  user: User | null;
  role: 'admin' | 'customer' | null;
  loading: boolean;
}
const AuthContext = createContext<AuthContextType>({ user: null, role: null, loading: true });
export const useAuth = () => useContext(AuthContext);

// Cart Context
interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}
interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  total: number;
}
const CartContext = createContext<CartContextType>({ cart: [], addToCart: () => {}, removeFromCart: () => {}, clearCart: () => {}, total: 0 });
export const useCart = () => useContext(CartContext);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'customer' | null>(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [view, setView] = useState<'home' | 'product' | 'admin' | 'checkout' | 'confirmation'>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const userDoc = await getDoc(doc(db, 'users', u.uid));
        if (userDoc.exists()) {
          setRole(userDoc.data().role);
        } else {
          // Default role for new users
          const newRole = u.email === 'abinkich132@gmail.com' ? 'admin' : 'customer';
          await setDoc(doc(db, 'users', u.uid), {
            email: u.email,
            role: newRole,
            createdAt: new Date().toISOString()
          });
          setRole(newRole);
        }
      } else {
        setRole(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const navigate = (v: any, id?: string) => {
    setView(v);
    if (id) {
      if (v === 'product') setSelectedProductId(id);
      if (v === 'confirmation') setLastOrderId(id);
    }
    window.scrollTo(0, 0);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total }}>
        <div className="min-h-screen bg-black text-white font-sans selection:bg-orange-500 selection:text-black">
          <Navbar navigate={navigate} currentView={view} />
          <main className="pt-20 pb-12">
            {view === 'home' && <Home navigate={navigate} />}
            {view === 'product' && selectedProductId && <ProductDetails id={selectedProductId} navigate={navigate} />}
            {view === 'admin' && <AdminDashboard navigate={navigate} />}
            {view === 'checkout' && <Checkout navigate={navigate} />}
            {view === 'confirmation' && lastOrderId && <OrderConfirmation orderId={lastOrderId} navigate={navigate} />}
          </main>
          <Toaster position="bottom-right" theme="dark" />
        </div>
      </CartContext.Provider>
    </AuthContext.Provider>
  );
}
