import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useCart } from '../CartContext';
import { formatPrice } from '../lib/utils';
import { ShoppingCart, Star, ShieldCheck, Truck, Clock, ChevronLeft, Play, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState<number>(0);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          toast.error('Product not found');
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!product) return null;

  const media = [
    { type: 'image', url: product.imageUrl },
    ...(product.additionalImages || []).map((url: string) => ({ type: 'image', url })),
    ...(product.videoUrl ? [{ type: 'video', url: product.videoUrl }] : [])
  ];

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors mb-8 font-medium"
        >
          <ChevronLeft size={20} /> Back to Shop
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Media Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-3xl overflow-hidden bg-gray-100 border border-gray-100 relative group">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMedia}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  {media[activeMedia]?.type === 'video' ? (
                    <video 
                      src={media[activeMedia].url} 
                      controls 
                      className="w-full h-full object-contain"
                      autoPlay
                    />
                  ) : (
                    <img 
                      src={media[activeMedia]?.url} 
                      alt={product.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {media.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {media.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveMedia(index)}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activeMedia === index ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    {item.type === 'video' ? (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center text-white">
                        <Play size={20} fill="currentColor" />
                      </div>
                    ) : (
                      <img src={item.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-8">
            <div>
              <div className="text-sm text-primary font-black uppercase tracking-widest mb-2">{product.category}</div>
              <h1 className="text-3xl md:text-4xl font-black text-accent leading-tight mb-4">{product.name}</h1>
              
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-1 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill={i < 4 ? "currentColor" : "none"} />
                  ))}
                  <span className="ml-2 text-sm text-gray-500 font-bold">4.8 (120 reviews)</span>
                </div>
                <div className="h-4 w-px bg-gray-200"></div>
                <div className="flex items-center gap-2 text-green-600 text-sm font-bold">
                  <ShieldCheck size={18} /> In Stock
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100">
              <div className="flex items-baseline gap-4 mb-2">
                {product.discountPrice ? (
                  <>
                    <span className="text-4xl font-black text-accent">{formatPrice(product.discountPrice)}</span>
                    <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
                    <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-black">
                      SAVE {Math.round((1 - product.discountPrice / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-4xl font-black text-accent">{formatPrice(product.price)}</span>
                )}
              </div>
              <p className="text-sm text-gray-500">Includes all taxes and delivery fees</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => addItem(product)}
                className="w-full bg-primary text-white py-5 rounded-2xl font-black text-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
              >
                <ShoppingCart size={24} /> Add to Cart
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-gray-100">
                <div className="p-2 bg-primary/10 rounded-lg text-primary"><Truck size={20} /></div>
                <div>
                  <p className="text-xs font-bold text-accent">Free Delivery</p>
                  <p className="text-[10px] text-gray-500">On orders over ₦50k</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-gray-100">
                <div className="p-2 bg-primary/10 rounded-lg text-primary"><Clock size={20} /></div>
                <div>
                  <p className="text-xs font-bold text-accent">Fast Shipping</p>
                  <p className="text-[10px] text-gray-500">2-4 Business Days</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h3 className="text-lg font-bold text-accent mb-4">Product Description</h3>
              <div className="prose prose-slate max-w-none text-gray-600 leading-relaxed">
                {product.description}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
