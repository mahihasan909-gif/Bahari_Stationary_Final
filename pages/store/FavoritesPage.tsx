
import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Button, Badge, RatingStars } from '../../components/UIComponents';
import { Trash2, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';

export const FavoritesPage = () => {
  const { favorites, products, toggleFavorite, addToCart } = useStore();

  const favoriteProducts = products.filter((p: Product) => favorites.includes(p.id));

  const handleAddAll = () => {
    favoriteProducts.forEach((p: Product) => {
        if (p.stock > 0) {
            addToCart(p);
        }
    });
  };

  if (favoriteProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center">
            <Heart size={48} className="text-rose-300" />
        </div>
        <div>
            <h2 className="text-3xl font-bold text-slate-900">Your favorites list is empty</h2>
            <p className="text-slate-500 mt-2 max-w-md mx-auto">
                Save items you love here to buy them later. Keep track of stationary you want to restock.
            </p>
        </div>
        <Link to="/">
            <Button size="lg" className="px-8">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-end border-b border-slate-200 pb-6 gap-4">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                    My Favorites
                    <span className="bg-rose-100 text-rose-600 text-sm font-bold px-3 py-1 rounded-full">{favoriteProducts.length}</span>
                </h1>
                <p className="text-slate-500 mt-1">Manage your saved items and quick-buy your essentials.</p>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
                 <Button 
                    variant="primary" 
                    onClick={handleAddAll}
                    className="w-full sm:w-auto"
                 >
                    <ShoppingCart size={18} className="mr-2" /> Add All to Cart
                 </Button>
            </div>
        </div>

        {/* List View */}
        <div className="space-y-4">
            {favoriteProducts.map((product: Product) => (
                <div key={product.id} className="group bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-lg hover:border-indigo-100 transition-all duration-300 flex flex-col sm:flex-row gap-6 items-center">
                    {/* Image */}
                    <Link to={`/product/${product.id}`} className="shrink-0 w-full sm:w-40 aspect-square bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                        <img 
                            src={product.image} 
                            alt={product.name} 
                            className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" 
                        />
                    </Link>

                    {/* Content */}
                    <div className="flex-grow text-center sm:text-left w-full">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                             <div>
                                <Link to={`/product/${product.id}`}>
                                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{product.name}</h3>
                                </Link>
                                <p className="text-sm font-medium text-indigo-500 uppercase tracking-wide mt-0.5">{product.category}</p>
                             </div>
                             <div className="flex flex-col items-end hidden sm:flex">
                                 <span className="text-xl font-bold text-slate-900">৳{product.price}</span>
                                 {product.stock < 10 && product.stock > 0 && <span className="text-xs font-bold text-amber-600">Only {product.stock} left</span>}
                             </div>
                        </div>

                        <div className="flex items-center justify-center sm:justify-start gap-2 mb-4">
                            <RatingStars rating={product.rating} size={14} />
                            <span className="text-xs text-slate-400">({product.reviews.length} reviews)</span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
                            <div className="flex items-center gap-2">
                                {product.stock > 0 ? (
                                    <Badge color="green" className="bg-emerald-100 text-emerald-700 border-emerald-200 px-3">In Stock</Badge>
                                ) : (
                                    <Badge color="red" className="bg-rose-100 text-rose-700 border-rose-200 px-3">Out of Stock</Badge>
                                )}
                            </div>
                            
                            {/* Mobile Price View */}
                            <div className="sm:hidden font-bold text-xl text-slate-900">৳{product.price}</div>

                            <div className="flex items-center gap-3 w-full sm:w-auto">
                                <button 
                                    onClick={() => toggleFavorite(product.id)}
                                    className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                                    title="Remove from favorites"
                                >
                                    <Trash2 size={18} />
                                </button>
                                <Button 
                                    className="flex-grow sm:flex-grow-0 min-w-[160px]" 
                                    disabled={product.stock === 0}
                                    onClick={() => addToCart(product)}
                                >
                                    {product.stock > 0 ? (
                                        <>Quick Add <ShoppingCart size={16} className="ml-2" /></>
                                    ) : (
                                        'Unavailable'
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    </div>
  );
};
