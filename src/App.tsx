/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { CartProvider } from './CartContext';
import Navbar from './components/Navbar';
import Shop from './components/Shop';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import AdminPanel from './components/AdminPanel';
import OrderSuccess from './components/OrderSuccess';
import ProductDetail from './components/ProductDetail';
import Profile from './components/Profile';
import Marketplace from './components/Marketplace';
import LoginPage from './components/LoginPage';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Shop />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/admin" element={<AdminPanel />} />
                <Route path="/order-success" element={<OrderSuccess />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/marketplace" element={<Marketplace />} />
                <Route path="/login" element={<LoginPage />} />
              </Routes>
            </main>
            <footer className="bg-accent text-white py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <p className="text-2xl font-bold mb-4">KitchenWhales</p>
                <p className="text-gray-400">Premium kitchenware for the modern chef.</p>
                <div className="mt-8 pt-8 border-t border-white/10 text-sm text-gray-500">
                  © {new Date().getFullYear()} KitchenWhales. All rights reserved.
                </div>
              </div>
            </footer>
          </div>
          <Toaster position="top-center" richColors />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

