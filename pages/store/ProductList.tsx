
import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { Button, RatingStars, Badge } from '../../components/UIComponents';
import { ShoppingCart, Heart, Filter, ArrowRight, Eye, ImageOff } from 'lucide-react';

export const ProductList = () => {
  const { products, addToCart, favorites, toggleFavorite } = useStore();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCat = searchParams.get('cat') || 'All';
  
  const [categoryFilter, setCategoryFilter] = useState(initialCat);
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | 'none'>('none');

  const categories = ['All', ...Array.from(new Set(products.map((p: any) => p.category)))];

  const filteredProducts = useMemo(() => {
    let result = products;
    
    // Search
    if (initialSearch) {
      result = result.filter((p: any) => 
        p.name.toLowerCase().includes(initialSearch.toLowerCase()) || 
        p.description.toLowerCase().includes(initialSearch.toLowerCase())
      );
    }

    // Category
    if (categoryFilter !== 'All') {
      result = result.filter((p: any) => p.category === categoryFilter);
    }

    // Sort
    if (priceSort === 'asc') {
      result = [...result].sort((a: any, b: any) => a.price - b.price);
    } else if (priceSort === 'desc') {
      result = [...result].sort((a: any, b: any) => b.price - a.price);
    }

    return result;
  }, [products, initialSearch, categoryFilter, priceSort]);

  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(id);
  };

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent bubbling just in case
    addToCart(product);
  };

  const scrollToGrid = () => {
    const grid = document.getElementById('product-grid');
    if (grid) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Hero Section */}
      {!initialSearch && categoryFilter === 'All' && (
        <div className="relative rounded-3xl overflow-hidden bg-slate-900 shadow-2xl min-h-[450px] flex items-center group">
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105">
             <img 
               src="https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=2000&auto=format&fit=crop" 
               alt="Student Desk Background" 
               className="w-full h-full object-cover opacity-50 mix-blend-overlay"
             />
             <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
          </div>
          
          <div className="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 w-full">
            <div className="max-w-2xl space-y-6">
              <Badge color="indigo" className="bg-indigo-500/20 text-indigo-100 border-indigo-400/30 backdrop-blur-md px-4 py-1.5 text-sm uppercase tracking-widest font-bold">Back to School Sale</Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight drop-shadow-xl">
                Gear Up for <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-indigo-400">Success.</span>
              </h1>
              <p className="text-lg text-slate-200 font-medium leading-relaxed max-w-lg shadow-black drop-shadow-md">
                From geometric backpacks to precision math sets. Discover the premium stationary collection designed for achievers.
              </p>
              <div className="flex gap-4 pt-4">
                <Button 
                    size="lg" 
                    variant="secondary" 
                    onClick={scrollToGrid}
                    className="bg-white !text-slate-900 hover:bg-indigo-50 shadow-xl border-0 font-bold px-8"
                >
                    Shop Now
                </Button>
                <Button 
                    size="lg" 
                    variant="outline" 
                    onClick={scrollToGrid}
                    className="text-white border-white hover:bg-white/10 backdrop-blur-sm"
                >
                    View Catalog
                </Button>
              </div>
            </div>
            {/* Right side floating image */}
            <div className="hidden md:block relative animate-in slide-in-from-right duration-1000">
                <div className="absolute -inset-4 bg-gradient-to-tr from-teal-400 to-indigo-500 rounded-full blur-3xl opacity-20"></div>
                <img 
                  src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop" 
                  alt="Premium Backpack" 
                  className="relative w-72 h-72 object-cover rounded-3xl shadow-2xl -rotate-6 group-hover:rotate-0 transition-transform duration-700 ring-4 ring-white/10" 
                />
            </div>
          </div>
        </div>
      )}

      {/* Control Bar */}
      <div id="product-grid" className="sticky top-20 z-30 bg-white/80 backdrop-blur-lg border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 scroll-mt-24">
        <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 hide-scrollbar">
          {categories.map((cat: any) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${categoryFilter === cat ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100 hover:border-slate-200'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
           <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
             <Filter size={16} className="text-slate-400" />
             <select 
              className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer"
              value={priceSort}
              onChange={(e) => setPriceSort(e.target.value as any)}
             >
               <option value="none">Recommended</option>
               <option value="asc">Price: Low to High</option>
               <option value="desc">Price: High to Low</option>
             </select>
           </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
         <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
           <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
             <Filter className="text-slate-400" />
           </div>
           <h3 className="text-xl font-bold text-slate-900">No products found</h3>
           <p className="text-slate-500 mt-2">Try adjusting your search or filters</p>
           <button onClick={() => { setCategoryFilter('All'); setPriceSort('none'); }} className="mt-6 text-indigo-600 font-semibold hover:underline">Clear all filters</button>
         </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {filteredProducts.map((product: any) => (
            <div key={product.id} className="group bg-white rounded-3xl p-3 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full relative overflow-hidden">
              
              {/* Image Container */}
              <Link to={`/product/${product.id}`} className="relative aspect-square rounded-2xl overflow-hidden bg-white mb-4 block p-0 flex items-center justify-center border border-slate-100">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  onError={(e) => {
                      // Fallback if image fails - Use a nice static Unsplash image instead of a text placeholder
                      (e.target as HTMLImageElement).onerror = null; 
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80';
                  }}
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-2">
                  {product.stock === 0 && <Badge color="red" className="shadow-sm">Out of Stock</Badge>}
                  {product.stock < 10 && product.stock > 0 && <Badge color="yellow" className="shadow-sm">Low Stock</Badge>}
                  {product.rating >= 4.8 && <Badge color="purple" className="shadow-sm">Best Seller</Badge>}
                </div>

                {/* Favorite Button */}
                <button 
                  onClick={(e) => handleToggleFavorite(product.id, e)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-slate-400 hover:text-rose-500 hover:bg-white shadow-sm transition-colors z-20"
                >
                  <Heart size={18} className={`transition-all ${favorites.includes(product.id) ? 'fill-rose-500 text-rose-500 scale-110' : ''}`} />
                </button>
              </Link>
              
              <div className="px-2 flex-grow flex flex-col">
                <div className="mb-2">
                  <p className="text-xs font-semibold text-indigo-600 mb-1 uppercase tracking-wider">{product.category}</p>
                  <Link to={`/product/${product.id}`}>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 text-lg leading-tight">
                      {product.name}
                    </h3>
                  </Link>
                </div>
                
                <div className="mb-4">
                   <div className="flex items-center gap-2 mb-2">
                      <RatingStars rating={product.rating} size={14} />
                      <span className="text-xs text-slate-400 font-medium">({product.reviews.length})</span>
                   </div>
                   <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{product.description}</p>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-50 flex flex-col gap-3">
                  <div>
                     <span className="text-2xl font-bold text-slate-900 tracking-tight">৳{product.price}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                      <Link to={`/product/${product.id}`} className="w-full">
                        <Button 
                            variant="secondary" 
                            size="sm"
                            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-indigo-600 hover:border-indigo-200"
                        >
                            <Eye size={16} className="mr-2" /> View
                        </Button>
                      </Link>
                      <Button 
                        variant="primary" 
                        size="sm"
                        className="w-full shadow-lg shadow-indigo-500/20"
                        disabled={product.stock === 0}
                        onClick={(e) => handleAddToCart(e, product)}
                      >
                        <ShoppingCart size={16} className="mr-2" /> Add
                      </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
