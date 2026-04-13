import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export default function Home({ navigate }: { navigate: (v: any, id?: string) => void }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'products'), where('status', '==', 'published'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <div className="flex justify-center items-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-orange-500"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <header className="py-12 md:py-24">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-8xl font-bold tracking-tighter leading-none mb-6"
        >
          ESSENTIALS <br /> FOR THE <span className="text-orange-500">MODERN</span> MAN
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-400 text-lg max-w-xl"
        >
          Curated selection of high-end products scraped from global marketplaces, 
          refined for your lifestyle.
        </motion.p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product, idx) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group cursor-pointer"
            onClick={() => navigate('product', product.id)}
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 rounded-lg mb-4">
              <img 
                src={product.images?.[0] || 'https://picsum.photos/seed/product/800/1200'} 
                alt={product.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
              <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="bg-white text-black px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2">
                  VIEW DETAILS <ArrowRight size={16} />
                </button>
              </div>
            </div>
            <h3 className="text-xl font-bold mb-1 group-hover:text-orange-500 transition-colors">{product.title}</h3>
            <p className="text-orange-500 font-mono">₹{product.price.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-24 border border-dashed border-white/10 rounded-2xl">
          <p className="text-gray-500 text-lg">No products available yet. Check back soon.</p>
        </div>
      )}
    </div>
  );
}
