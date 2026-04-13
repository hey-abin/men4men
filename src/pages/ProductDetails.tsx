import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { ShoppingBag, Star, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../App';
import { toast } from 'sonner';

export default function ProductDetails({ id, navigate }: { id: string, navigate: (v: any) => void }) {
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      const docRef = doc(db, 'products', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProduct({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="flex justify-center items-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-orange-500"></div></div>;
  if (!product) return <div className="text-center py-24">Product not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <button onClick={() => navigate('home')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors">
        <ChevronLeft size={20} /> BACK TO SHOP
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[3/4] bg-zinc-900 rounded-3xl overflow-hidden relative group">
            <img 
              src={product.images?.[activeImage] || 'https://picsum.photos/seed/product/800/1200'} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {product.images?.length > 1 && (
              <>
                <button 
                  onClick={() => setActiveImage(prev => prev === 0 ? product.images.length - 1 : prev - 1)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={() => setActiveImage(prev => prev === product.images.length - 1 ? 0 : prev + 1)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {product.images?.map((img: string, idx: number) => (
              <button 
                key={idx} 
                onClick={() => setActiveImage(idx)}
                className={`w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${activeImage === idx ? 'border-orange-500 scale-105' : 'border-transparent opacity-50'}`}
              >
                <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-8">
            <div className="flex items-center gap-2 text-orange-500 mb-4">
              <ShieldCheck size={16} />
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Premium Selection</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">{product.title}</h1>
            <p className="text-3xl font-mono text-orange-500">₹{product.price.toLocaleString()}</p>
          </div>

          <div className="space-y-8 mb-12">
            <div>
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Description</h3>
              <p className="text-gray-400 leading-relaxed">{product.description || 'No description available.'}</p>
            </div>

            <button 
              onClick={() => {
                addToCart({
                  id: product.id,
                  title: product.title,
                  price: product.price,
                  image: product.images?.[0],
                  quantity: 1
                });
                toast.success('Added to cart');
              }}
              className="w-full bg-white text-black py-5 rounded-2xl font-bold text-lg hover:bg-orange-500 transition-colors flex items-center justify-center gap-3"
            >
              <ShoppingBag size={20} /> ADD TO BAG
            </button>
          </div>

          {/* Reviews */}
          <div className="pt-12 border-t border-white/10">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-6">Verified Reviews</h3>
            <div className="space-y-6">
              {product.reviews?.length > 0 ? product.reviews.map((review: any, idx: number) => (
                <div key={idx} className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-sm">{review.author}</span>
                    <div className="flex gap-1 text-orange-500">
                      {[...Array(review.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm italic">"{review.comment}"</p>
                </div>
              )) : (
                <p className="text-gray-500 text-sm italic">No reviews yet for this product.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
