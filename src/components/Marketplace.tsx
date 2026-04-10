import React from 'react';
import { Link } from 'react-router-dom';
import { useProducts, useCategories } from '../hooks';
import { useCart } from '../CartContext';
import { formatPrice } from '../lib/utils';
import { ShoppingCart, ChevronRight, Star, Search, List, Filter } from 'lucide-react';
import { motion } from 'motion/react';

export default function Marketplace() {
  const { products, loading: productsLoading } = useProducts();
  const { categories } = useCategories();
  const { addItem } = useCart();
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (productsLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Search & Filter Header */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search kitchenware..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border border-gray-100 focus:bg-white focus:ring-2 focus:ring-primary outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-gray-500">
            <Filter size={16} />
            <span>{filteredProducts.length} Products Found</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Categories */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm sticky top-40">
              <h2 className="text-lg font-bold text-accent mb-6 flex items-center gap-2">
                <List size={20} /> Categories
              </h2>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-between group ${
                    selectedCategory === 'All' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  All Products
                  <ChevronRight size={16} className={selectedCategory === 'All' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} />
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-between group ${
                      selectedCategory === cat.name ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {cat.name}
                    <ChevronRight size={16} className={selectedCategory === cat.name ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} />
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-grow">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} addItem={addItem} />
              ))}
            </div>
            {filteredProducts.length === 0 && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, addItem }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 group flex flex-col h-full"
    >
      <Link to={`/product/${product.id}`} className="aspect-square overflow-hidden relative block">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        {product.discountPrice && (
          <div className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-1 shadow-lg">
            -{Math.round((1 - product.discountPrice / product.price) * 100)}% OFF
          </div>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-grow">
        <div className="text-[10px] text-primary font-black uppercase tracking-widest mb-1">{product.category}</div>
        <Link to={`/product/${product.id}`}>
          <h3 className="text-sm font-bold text-accent mb-2 line-clamp-2 h-10 group-hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        
        <div className="mt-auto pt-4 flex items-center justify-between mb-4">
          <div className="flex flex-col">
            {product.discountPrice ? (
              <>
                <span className="text-lg font-black text-accent">{formatPrice(product.discountPrice)}</span>
                <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="text-lg font-black text-accent">{formatPrice(product.price)}</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-yellow-400">
            <Star size={12} fill="currentColor" />
            <span className="text-xs text-gray-500 font-bold">4.8</span>
          </div>
        </div>

        <button 
          onClick={(e) => {
            e.preventDefault();
            addItem(product);
          }}
          className="w-full bg-gray-50 text-accent py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all group/btn border border-gray-100"
        >
          <ShoppingCart size={16} className="group-hover/btn:scale-110 transition-transform" />
          Add to Cart
        </button>
      </div>
    </motion.div>
  );
}
