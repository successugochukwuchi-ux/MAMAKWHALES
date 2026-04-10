import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useCart } from '../CartContext';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile, isAdmin, login, logout } = useAuth();
  const { items } = useCart();
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <img 
                src="https://picsum.photos/seed/kitchenwhales-logo/100/100" 
                alt="KitchenWhales Logo" 
                className="w-10 h-10 rounded-lg object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="text-2xl font-black tracking-tighter text-accent">Kitchen<span className="text-primary">Whales</span></span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/marketplace" className="text-gray-600 hover:text-primary font-medium">Marketplace</Link>
            {isAdmin && (
              <Link to="/admin" className="text-gray-600 hover:text-primary font-medium flex items-center gap-1">
                <LayoutDashboard size={18} /> Admin
              </Link>
            )}
            <Link to="/cart" className="text-gray-600 hover:text-primary font-medium relative">
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/profile" className="flex items-center gap-2 text-gray-600 hover:text-primary group">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                    <User size={18} />
                  </div>
                  <span className="text-sm font-bold">Me</span>
                </Link>
                <button onClick={logout} className="text-gray-600 hover:text-primary">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-opacity-90 transition-colors">
                Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-gray-200 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Home</Link>
              <Link to="/marketplace" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Marketplace</Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Admin Panel</Link>
              )}
              {user && (
                <Link to="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">My Profile</Link>
              )}
              <Link to="/cart" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-gray-600 font-medium">Cart ({cartCount})</Link>
              {user ? (
                <button onClick={() => { logout(); setIsOpen(false); }} className="block w-full text-left px-3 py-2 text-gray-600 font-medium">Logout</button>
              ) : (
                <Link to="/login" onClick={() => setIsOpen(false)} className="block w-full text-left px-3 py-2 text-primary font-medium">Login</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
