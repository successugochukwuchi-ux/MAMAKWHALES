import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { Zap, Star, ShieldCheck, Truck, Clock, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Shop() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleShopNow = () => {
    if (user) {
      navigate('/marketplace');
    } else {
      navigate('/login', { state: { from: { pathname: '/marketplace' } } });
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <div className="bg-accent relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 flex flex-col md:flex-row items-center relative z-10">
          <div className="md:w-1/2 text-white space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-1 rounded-full text-sm font-bold"
            >
              <Zap size={14} /> Flash Sale is Live!
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-black leading-tight"
            >
              Upgrade Your Kitchen <br />
              <span className="text-primary">With Premium Tools</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-gray-300 text-lg max-w-lg"
            >
              Discover the best kitchenware in Nigeria. Quality, durability, and style delivered to your doorstep.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex gap-4"
            >
              <button 
                onClick={handleShopNow}
                className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition-transform shadow-lg shadow-primary/20 flex items-center gap-2"
              >
                Shop Now <ChevronRight size={20} />
              </button>
              <button 
                onClick={handleShopNow}
                className="bg-white/10 text-white border border-white/20 px-8 py-4 rounded-xl font-bold hover:bg-white/20 transition-all"
              >
                View Deals
              </button>
            </motion.div>
          </div>
          <div className="md:w-1/2 mt-12 md:mt-0 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="relative z-10"
            >
              <img 
                src="https://picsum.photos/seed/kitchen-hero/800/600" 
                alt="Kitchen Hero" 
                className="rounded-3xl shadow-2xl border-4 border-white/10"
                referrerPolicy="no-referrer"
              />
            </motion.div>
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl"></div>
          </div>
        </div>
      </div>

      {/* Features Bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-gray-50 border border-gray-100">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary"><Truck size={32} /></div>
            <div>
              <p className="font-bold text-lg text-accent">Free Delivery</p>
              <p className="text-sm text-gray-500">On orders over ₦50k nationwide</p>
            </div>
          </div>
          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-gray-50 border border-gray-100">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary"><ShieldCheck size={32} /></div>
            <div>
              <p className="font-bold text-lg text-accent">Secure Payment</p>
              <p className="text-sm text-gray-500">100% Secure OPay Checkout</p>
            </div>
          </div>
          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-gray-50 border border-gray-100">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary"><Clock size={32} /></div>
            <div>
              <p className="font-bold text-lg text-accent">Fast Shipping</p>
              <p className="text-sm text-gray-500">Delivery within 2-4 business days</p>
            </div>
          </div>
          <div className="flex flex-col items-center text-center gap-4 p-6 rounded-3xl bg-gray-50 border border-gray-100">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary"><Star size={32} /></div>
            <div>
              <p className="font-bold text-lg text-accent">Top Quality</p>
              <p className="text-sm text-gray-500">Premium Kitchenware Selection</p>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Section */}
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-8">
        <h2 className="text-3xl md:text-5xl font-black text-accent">Why Choose KitchenWhales?</h2>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg">
          We provide the highest quality kitchen tools for professional chefs and home cooks alike. 
          Our products are tested for durability and performance.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
          <div className="relative group overflow-hidden rounded-3xl aspect-[4/5]">
            <img src="https://picsum.photos/seed/k1/600/800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-accent/80 to-transparent flex flex-col justify-end p-8 text-left">
              <h3 className="text-white text-2xl font-bold">Cookware</h3>
              <p className="text-white/70">Professional grade pots and pans</p>
            </div>
          </div>
          <div className="relative group overflow-hidden rounded-3xl aspect-[4/5]">
            <img src="https://picsum.photos/seed/k2/600/800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-accent/80 to-transparent flex flex-col justify-end p-8 text-left">
              <h3 className="text-white text-2xl font-bold">Cutlery</h3>
              <p className="text-white/70">Precision knives for every task</p>
            </div>
          </div>
          <div className="relative group overflow-hidden rounded-3xl aspect-[4/5]">
            <img src="https://picsum.photos/seed/k3/600/800" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-accent/80 to-transparent flex flex-col justify-end p-8 text-left">
              <h3 className="text-white text-2xl font-bold">Appliances</h3>
              <p className="text-white/70">Modern tools for modern kitchens</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
