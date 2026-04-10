import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { User, Package, MapPin, Settings, LogOut, ChevronRight, Clock, CreditCard } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function Profile() {
  const { user, profile, logout, updateAddress } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'settings'>('orders');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(profile?.address || '');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('customerEmail', '==', user.email),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-accent mb-4">Please login to view your profile</h2>
        <button className="bg-primary text-white px-8 py-3 rounded-xl font-bold">Login Now</button>
      </div>
    );
  }

  const handleUpdateAddress = async () => {
    try {
      await updateAddress(newAddress);
      setIsEditingAddress(false);
      toast.success('Address updated successfully');
    } catch (error) {
      toast.error('Failed to update address');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-80 space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                <User size={48} />
              </div>
              <h2 className="text-xl font-bold text-accent">{profile?.displayName || 'User'}</h2>
              <p className="text-gray-500 text-sm mb-6">{user.email}</p>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => setActiveTab('orders')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'orders' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <Package size={20} /> My Orders
                </button>
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'settings' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  <Settings size={20} /> Settings
                </button>
                <button 
                  onClick={logout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-500 hover:bg-red-50 transition-all mt-4"
                >
                  <LogOut size={20} /> Logout
                </button>
              </div>
            </div>

            <div className="bg-accent text-white rounded-3xl p-8 shadow-xl relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-lg font-bold mb-2">Whale Rewards</h3>
                <p className="text-white/60 text-sm mb-4">You have 250 points</p>
                <button className="text-xs font-bold bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full transition-all">
                  Redeem Points
                </button>
              </div>
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <CreditCard size={120} />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-grow">
            <AnimatePresence mode="wait">
              {activeTab === 'orders' ? (
                <motion.div
                  key="orders"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold text-accent">Order History</h2>
                    <span className="text-sm text-gray-500 font-medium">{orders.length} Orders</span>
                  </div>

                  {loading ? (
                    <div className="flex justify-center py-20">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary"></div>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-200">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <Package size={32} />
                      </div>
                      <h3 className="text-lg font-bold text-accent mb-2">No orders yet</h3>
                      <p className="text-gray-500 mb-6">Start shopping to see your orders here!</p>
                      <button className="bg-primary text-white px-8 py-3 rounded-xl font-bold">Go to Shop</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order.id} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                          <div className="flex flex-col md:flex-row justify-between gap-4">
                            <div className="flex gap-4">
                              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-primary flex-shrink-0">
                                <Package size={24} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-xs font-bold text-primary uppercase tracking-wider">#{order.id.slice(0, 8)}</span>
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                    order.status === 'delivered' ? 'bg-green-100 text-green-600' :
                                    order.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                                    'bg-blue-100 text-blue-600'
                                  }`}>
                                    {order.status}
                                  </span>
                                </div>
                                <h4 className="font-bold text-accent">{order.items.length} Items</h4>
                                <p className="text-xs text-gray-400 flex items-center gap-1">
                                  <Clock size={12} /> {new Date(order.createdAt?.seconds * 1000).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col md:items-end justify-between">
                              <span className="text-xl font-black text-accent">{formatPrice(order.totalAmount)}</span>
                              <button className="text-primary text-sm font-bold flex items-center gap-1 group-hover:underline">
                                View Details <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  <h2 className="text-2xl font-bold text-accent">Account Settings</h2>
                  
                  <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-8">
                    {/* Profile Info */}
                    <section>
                      <h3 className="text-lg font-bold text-accent mb-6 flex items-center gap-2">
                        <User size={20} className="text-primary" /> Personal Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Full Name</label>
                          <div className="px-4 py-3 bg-gray-50 rounded-xl text-accent font-medium border border-gray-100">
                            {profile?.displayName}
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Email Address</label>
                          <div className="px-4 py-3 bg-gray-50 rounded-xl text-accent font-medium border border-gray-100">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Saved Address */}
                    <section className="pt-8 border-t border-gray-100">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-accent flex items-center gap-2">
                          <MapPin size={20} className="text-primary" /> Default Shipping Address
                        </h3>
                        {!isEditingAddress && (
                          <button 
                            onClick={() => {
                              setNewAddress(profile?.address || '');
                              setIsEditingAddress(true);
                            }}
                            className="text-primary text-sm font-bold hover:underline"
                          >
                            Edit Address
                          </button>
                        )}
                      </div>

                      {isEditingAddress ? (
                        <div className="space-y-4">
                          <textarea 
                            value={newAddress}
                            onChange={(e) => setNewAddress(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none min-h-[100px]"
                            placeholder="Enter your full shipping address..."
                          />
                          <div className="flex gap-3">
                            <button 
                              onClick={handleUpdateAddress}
                              className="bg-primary text-white px-6 py-2 rounded-xl font-bold text-sm"
                            >
                              Save Changes
                            </button>
                            <button 
                              onClick={() => setIsEditingAddress(false)}
                              className="bg-gray-100 text-gray-600 px-6 py-2 rounded-xl font-bold text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                          {profile?.address ? (
                            <p className="text-accent font-medium leading-relaxed">{profile.address}</p>
                          ) : (
                            <p className="text-gray-400 italic">No address saved yet. Add one during your next checkout!</p>
                          )}
                        </div>
                      )}
                    </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
