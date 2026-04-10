import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useProducts, useCategories } from '../hooks';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Plus, Edit2, Trash2, Package, List, ShoppingBag, X } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminPanel() {
  const { isAdmin } = useAuth();
  const { products } = useProducts();
  const { categories } = useCategories();
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'orders'>('products');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [newCategory, setNewCategory] = useState('');

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
    additionalImages: '', // Comma separated
    videoUrl: '',
    stock: '',
    discountPrice: ''
  });

  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [isAdmin]);

  if (!isAdmin) {
    return <div className="p-20 text-center text-red-500 font-bold">Access Denied</div>;
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
        additionalImages: formData.additionalImages.split(',').map(s => s.trim()).filter(s => s),
        createdAt: editingItem ? editingItem.createdAt : serverTimestamp()
      };

      if (editingItem) {
        await updateDoc(doc(db, 'products', editingItem.id), data);
        toast.success('Product updated');
      } else {
        await addDoc(collection(db, 'products'), data);
        toast.success('Product added');
      }
      setShowModal(false);
      setEditingItem(null);
      setFormData({ 
        name: '', 
        description: '', 
        price: '', 
        category: '', 
        imageUrl: '', 
        additionalImages: '', 
        videoUrl: '', 
        stock: '', 
        discountPrice: '' 
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Product deleted');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products');
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
      toast.success('Order status updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'orders');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 space-y-2">
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'products' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <Package size={20} /> Products
          </button>
          <button 
            onClick={() => setActiveTab('categories')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'categories' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <List size={20} /> Categories
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeTab === 'orders' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
          >
            <ShoppingBag size={20} /> Orders
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-grow">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-xl font-bold text-accent capitalize">{activeTab} Management</h2>
              {activeTab === 'products' && (
                <button 
                  onClick={() => { setEditingItem(null); setShowModal(true); }}
                  className="bg-accent text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-opacity-90 transition-all"
                >
                  <Plus size={18} /> Add Product
                </button>
              )}
            </div>

            <div className="p-6">
              {activeTab === 'products' && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-gray-400 text-sm uppercase tracking-wider">
                        <th className="pb-4 font-bold">Product</th>
                        <th className="pb-4 font-bold">Category</th>
                        <th className="pb-4 font-bold">Price</th>
                        <th className="pb-4 font-bold">Stock</th>
                        <th className="pb-4 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {products.map(p => (
                        <tr key={p.id} className="group">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <img src={p.imageUrl} className="w-10 h-10 rounded-lg object-cover" />
                              <span className="font-bold text-accent">{p.name}</span>
                            </div>
                          </td>
                          <td className="py-4 text-gray-600">{p.category}</td>
                          <td className="py-4 font-bold text-accent">{formatPrice(p.price)}</td>
                          <td className="py-4 text-gray-600">{p.stock}</td>
                          <td className="py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => { 
                                  setEditingItem(p); 
                                  setFormData({
                                    ...p,
                                    additionalImages: (p.additionalImages || []).join(', '),
                                    videoUrl: p.videoUrl || ''
                                  }); 
                                  setShowModal(true); 
                                }}
                                className="p-2 text-gray-400 hover:text-primary transition-colors"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(p.id)}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'categories' && (
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <input 
                      type="text" 
                      placeholder="New Category Name"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="flex-grow px-4 py-2 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button 
                      onClick={async () => {
                        if (!newCategory.trim()) return;
                        try {
                          await addDoc(collection(db, 'categories'), { 
                            name: newCategory, 
                            slug: newCategory.toLowerCase().replace(/\s+/g, '-') 
                          });
                          setNewCategory('');
                          toast.success('Category added');
                        } catch (e) {
                          handleFirestoreError(e, OperationType.CREATE, 'categories');
                        }
                      }}
                      className="bg-accent text-white px-6 py-2 rounded-xl font-bold hover:bg-opacity-90 transition-all"
                    >
                      Add
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {categories.map(cat => (
                      <div key={cat.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="font-bold text-accent">{cat.name}</span>
                        <button 
                          onClick={async () => {
                            if (!confirm('Delete category?')) return;
                            try {
                              await deleteDoc(doc(db, 'categories', cat.id));
                              toast.success('Category deleted');
                            } catch (e) {
                              handleFirestoreError(e, OperationType.DELETE, 'categories');
                            }
                          }}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-6">
                  {orders.map(order => (
                    <div key={order.id} className="border border-gray-100 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase">Order ID: {order.id.slice(0, 8)}</p>
                          <h3 className="font-bold text-accent">{order.customerName}</h3>
                          <p className="text-sm text-gray-500">{order.customerEmail}</p>
                        </div>
                        <select 
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 text-sm font-bold text-accent outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <p className="text-xs font-bold text-gray-400 mb-2 uppercase">Items</p>
                        {order.items.map((item: any, i: number) => (
                          <div key={i} className="flex justify-between text-sm">
                            <span>{item.name} x {item.quantity}</span>
                            <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                        <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-bold text-accent">
                          <span>Total</span>
                          <span>{formatPrice(order.totalAmount)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600"><span className="font-bold">Address:</span> {order.shippingAddress}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-accent">{editingItem ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-accent"><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Product Name</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                <textarea 
                  required
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Price (₦)</label>
                <input 
                  required
                  type="number" 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Stock Quantity</label>
                <input 
                  required
                  type="number" 
                  value={formData.stock}
                  onChange={e => setFormData({...formData, stock: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                <select 
                  required
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Discount Price (Optional)</label>
                <input 
                  type="number" 
                  value={formData.discountPrice}
                  onChange={e => setFormData({...formData, discountPrice: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Main Image URL</label>
                <input 
                  required
                  type="url" 
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Additional Image URLs (comma separated)</label>
                <input 
                  type="text" 
                  value={formData.additionalImages}
                  onChange={e => setFormData({...formData, additionalImages: e.target.value})}
                  placeholder="https://example.com/img1.jpg, https://example.com/img2.jpg"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-bold text-gray-700 mb-2">Video URL (Direct link to .mp4)</label>
                <input 
                  type="url" 
                  value={formData.videoUrl}
                  onChange={e => setFormData({...formData, videoUrl: e.target.value})}
                  placeholder="https://example.com/video.mp4"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
              <div className="md:col-span-2 pt-4">
                <button type="submit" className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg hover:bg-opacity-90 transition-all">
                  {editingItem ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
