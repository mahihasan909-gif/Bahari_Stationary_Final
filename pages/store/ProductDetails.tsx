import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { ProductAPI } from '../../services/api';
import { Product } from '../../types';
import { Button, RatingStars, Badge } from '../../components/UIComponents';
import { ShoppingCart, ArrowLeft, Truck, ShieldCheck, RefreshCw, Share2 } from 'lucide-react';

export const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, user } = useStore();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      const data = await ProductAPI.getById(id);
      setProduct(data || null);
      setLoading(false);
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Loading product details...</p>
      </div>
  );

  if (!product) return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Product Not Found</h2>
          <p className="text-slate-500 mb-6">The product you are looking for might have been removed.</p>
          <Button onClick={() => navigate('/')} variant="outline">Back to Store</Button>
      </div>
  );

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button onClick={() => navigate(-1)} className="group flex items-center text-slate-500 hover:text-indigo-600 mb-8 transition-colors font-medium">
         <div className="p-2 bg-white border border-slate-200 rounded-full mr-3 group-hover:border-indigo-200 group-hover:bg-indigo-50 transition-all">
             <ArrowLeft className="w-4 h-4" />
         </div>
         Back to store
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
         {/* Gallery Section */}
         <div className="space-y-6">
            <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 relative group p-8 flex items-center justify-center">
                <img 
                 src={product.image} 
                 alt={product.name} 
                 className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" 
               />
               <button className="absolute top-4 right-4 p-3 bg-white/90 backdrop-blur-md rounded-full text-slate-500 hover:text-indigo-600 shadow-sm opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                   <Share2 size={20} />
               </button>
            </div>
            {/* Thumbnails (Simulated) */}
            <div className="grid grid-cols-4 gap-4">
                {[product.image, product.image, product.image].map((img, idx) => (
                    <div key={idx} className={`aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all bg-white p-2 ${idx === activeImage ? 'border-indigo-600 ring-2 ring-indigo-100' : 'border-transparent opacity-60 hover:opacity-100'}`} onClick={() => setActiveImage(idx)}>
                        <img src={img} className="w-full h-full object-contain" />
                    </div>
                ))}
            </div>
         </div>

         {/* Info Section */}
         <div className="flex flex-col">
            <div className="mb-6">
               <div className="flex items-center gap-3 mb-4">
                  <Badge color="indigo" className="text-sm py-1 px-3 uppercase tracking-wider">{product.category}</Badge>
                  {product.stock > 0 && product.stock < 10 && <Badge color="yellow" className="text-sm py-1 px-3">Low Stock</Badge>}
               </div>
               <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">{product.name}</h1>
               
               <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                      <RatingStars rating={product.rating} size={18} />
                      <span className="font-bold text-amber-700">{product.rating.toFixed(1)}</span>
                  </div>
                  <a href="#reviews" className="text-sm font-medium text-slate-500 hover:text-indigo-600 underline decoration-slate-300 underline-offset-4">
                      Read {product.reviews.length} reviews
                  </a>
               </div>
            </div>

            <div className="prose prose-slate prose-lg text-slate-600 mb-8 leading-relaxed">
               <p>{product.description}</p>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 space-y-4">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Price</p>
                        <div className="flex items-baseline gap-2">
                           <span className="text-4xl font-bold text-slate-900">৳{product.price}</span>
                           <span className="text-lg text-slate-400 line-through">৳{Math.round(product.price * 1.2)}</span>
                        </div>
                    </div>
                    <div className="text-right">
                         <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                         </div>
                    </div>
                </div>
                
                <Button 
                    size="xl" 
                    className="w-full shadow-xl shadow-indigo-500/20"
                    disabled={product.stock === 0}
                    onClick={() => { addToCart(product); }}
                >
                    <ShoppingCart className="mr-2 h-6 w-6" /> 
                    {product.stock > 0 ? 'Add to Cart' : 'Notify Me'}
                </Button>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 flex flex-col items-center text-center gap-2">
                    <div className="p-2 bg-white rounded-full shadow-sm text-indigo-600"><Truck size={20} /></div>
                    <span className="text-xs font-bold text-indigo-900">Fast Delivery</span>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center text-center gap-2">
                    <div className="p-2 bg-white rounded-full shadow-sm text-emerald-600"><ShieldCheck size={20} /></div>
                    <span className="text-xs font-bold text-emerald-900">Authentic</span>
                </div>
                <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex flex-col items-center text-center gap-2">
                    <div className="p-2 bg-white rounded-full shadow-sm text-blue-600"><RefreshCw size={20} /></div>
                    <span className="text-xs font-bold text-blue-900">Easy Return</span>
                </div>
            </div>
         </div>
      </div>

      {/* Reviews Section */}
      <div id="reviews" className="mt-24 border-t border-slate-200 pt-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Customer Reviews</h2>
            <Button variant="outline" size="sm">Write a Review</Button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
              {product.reviews.length === 0 ? (
                  <div className="col-span-2 text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                      <p className="text-slate-500 font-medium">No reviews yet. Be the first to share your thoughts!</p>
                  </div>
              ) : (
                  product.reviews.map((review, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                          <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                      {review.userName.charAt(0)}
                                  </div>
                                  <div>
                                      <p className="font-bold text-slate-900 text-sm">{review.userName}</p>
                                      <p className="text-xs text-slate-400">{new Date(review.date).toLocaleDateString()}</p>
                                  </div>
                              </div>
                              <RatingStars rating={review.rating} size={14} />
                          </div>
                          <p className="text-slate-600 leading-relaxed text-sm">{review.comment}</p>
                      </div>
                  ))
              )}
          </div>
      </div>
    </div>
  );
};