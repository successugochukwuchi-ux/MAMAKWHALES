import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center justify-center w-24 h-24 bg-green-100 text-green-600 rounded-full mb-8"
      >
        <CheckCircle size={48} />
      </motion.div>
      <h1 className="text-4xl font-black text-accent mb-4">Order Successful!</h1>
      <p className="text-gray-500 text-lg mb-2">Thank you for shopping with KitchenWhales.</p>
      {ref && <p className="text-primary font-bold mb-8">Order Reference: {ref}</p>}
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link 
          to="/" 
          className="bg-accent text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-opacity-90 transition-all"
        >
          Continue Shopping <ArrowRight size={20} />
        </Link>
        <Link 
          to="/orders" 
          className="bg-white text-accent border border-gray-200 px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
        >
          View My Orders <ShoppingBag size={20} />
        </Link>
      </div>
    </div>
  );
}
