import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, addDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../App';
import { motion } from 'motion/react';
import { Search, Plus, Save, Trash2, ExternalLink, Image as ImageIcon, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard({ navigate }: { navigate: (v: any) => void }) {
  const { role } = useAuth();
  const [url, setUrl] = useState('');
  const [scraping, setScraping] = useState(false);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  useEffect(() => {
    if (role !== 'admin') return;
    const q = collection(db, 'products');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setDrafts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [role]);

  const handleScrape = async () => {
    if (!url) return toast.error('Please enter a URL');
    setScraping(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Save as draft
      await addDoc(collection(db, 'products'), {
        ...data,
        status: 'draft',
        createdAt: new Date().toISOString(),
      });
      toast.success('Product scraped and saved as draft');
      setUrl('');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setScraping(false);
    }
  };

  const handleSave = async () => {
    if (!editingProduct) return;
    try {
      const { id, ...data } = editingProduct;
      await updateDoc(doc(db, 'products', id), data);
      toast.success('Product updated');
      setEditingProduct(null);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (role !== 'admin') return <div className="text-center py-24">Access Denied</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter mb-2">ADMIN PANEL</h1>
          <p className="text-gray-400">Manage your high-end catalog and scraping engine.</p>
        </div>
      </div>

      {/* Scraper Input */}
      <div className="bg-zinc-900 p-8 rounded-2xl mb-12 border border-white/5">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Search size={20} className="text-orange-500" /> SCRAPE NEW PRODUCT
        </h2>
        <div className="flex gap-4">
          <input 
            type="text" 
            placeholder="Paste Amazon, Flipkart, or Meesho URL..." 
            className="flex-1 bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button 
            onClick={handleScrape}
            disabled={scraping}
            className="bg-orange-500 text-black px-8 py-3 rounded-lg font-bold hover:bg-orange-400 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {scraping ? 'SCRAPING...' : <><Plus size={20} /> SCRAPE</>}
          </button>
        </div>
        <p className="mt-4 text-xs text-gray-500">Supported: Amazon.in, Flipkart.com</p>
      </div>

      {/* Product List */}
      <div className="grid grid-cols-1 gap-6">
        {drafts.map((product) => (
          <div key={product.id} className="bg-zinc-900 p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-6">
            <div className="w-full md:w-32 h-32 bg-black rounded-lg overflow-hidden flex-shrink-0">
              <img src={product.images?.[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-bold">{product.title}</h3>
                  <p className="text-orange-500 font-mono">₹{product.price}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${product.status === 'published' ? 'bg-green-500/20 text-green-500' : 'bg-orange-500/20 text-orange-500'}`}>
                    {product.status}
                  </span>
                </div>
              </div>
              <div className="flex gap-4 mt-4">
                <button onClick={() => setEditingProduct(product)} className="text-sm text-gray-400 hover:text-white flex items-center gap-1">
                  <Save size={14} /> Edit
                </button>
                <button onClick={() => handleDelete(product.id)} className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1">
                  <Trash2 size={14} /> Delete
                </button>
                <a href={product.sourceUrl} target="_blank" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  <ExternalLink size={14} /> Source
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-zinc-900 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 p-8"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold tracking-tighter">EDIT PRODUCT</h2>
              <button onClick={() => setEditingProduct(null)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Title</label>
                <input 
                  type="text" 
                  className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                  value={editingProduct.title}
                  onChange={(e) => setEditingProduct({...editingProduct, title: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Price (INR)</label>
                  <input 
                    type="number" 
                    className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({...editingProduct, price: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Status</label>
                  <select 
                    className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                    value={editingProduct.status}
                    onChange={(e) => setEditingProduct({...editingProduct, status: e.target.value})}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Description</label>
                <textarea 
                  rows={4}
                  className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-orange-500"
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({...editingProduct, description: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Images (URLs)</label>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {editingProduct.images?.map((img: string, idx: number) => (
                    <div key={idx} className="relative aspect-square bg-black rounded-lg overflow-hidden border border-white/5">
                      <img src={img} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <button 
                        onClick={() => {
                          const newImages = [...editingProduct.images];
                          newImages.splice(idx, 1);
                          setEditingProduct({...editingProduct, images: newImages});
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    id="new-img"
                    placeholder="Add image URL..." 
                    className="flex-1 bg-black border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-orange-500"
                  />
                  <button 
                    onClick={() => {
                      const input = document.getElementById('new-img') as HTMLInputElement;
                      if (input.value) {
                        setEditingProduct({...editingProduct, images: [...(editingProduct.images || []), input.value]});
                        input.value = '';
                      }
                    }}
                    className="bg-white text-black px-4 py-2 rounded-lg font-bold text-xs"
                  >
                    ADD
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <button 
                  onClick={handleSave}
                  className="w-full bg-orange-500 text-black py-4 rounded-xl font-bold hover:bg-orange-400 transition-colors"
                >
                  SAVE CHANGES
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

const X = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
