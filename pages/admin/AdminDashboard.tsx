
import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import { Button, Input, Modal, Badge } from '../../components/UIComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, ShoppingBag, Users, Trash2, Edit, CheckCircle, Wand2, Ticket, TrendingUp, DollarSign, LayoutGrid, Image as ImageIcon, RotateCcw } from 'lucide-react';
import { generateProductDescription, generateProductImage } from '../../services/geminiService';
import { Product, OrderStatus, Coupon, User } from '../../types';
import { Link, useNavigate } from 'react-router-dom';
import { UserAPI } from '../../services/api';

export const AdminDashboard = () => {
  const { products, orders, coupons, user, updateOrderStatus, addProduct, deleteProduct, updateProduct, createCoupon, deleteCoupon } = useStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'coupons' | 'users'>('overview');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product>>({});
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [isGeneratingImg, setIsGeneratingImg] = useState(false);
  const [userList, setUserList] = useState<User[]>([]);
  
  // Coupon State
  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({ discountType: 'PERCENT' });
  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/admin/login');
    }
    // Fetch Users if admin
    if(user?.role === 'ADMIN') {
        UserAPI.getAll().then(setUserList);
    }
  }, [user, navigate, activeTab]);

  // Chart Data Preparation
  const revenueData = orders.reduce((acc: any[], order) => {
     const date = new Date(order.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
     const existing = acc.find(a => a.name === date);
     if (existing) existing.amount += order.finalTotal;
     else acc.push({ name: date, amount: order.finalTotal });
     return acc;
  }, []).slice(-7); // Last 7 entries

  // Stats
  const totalRevenue = orders.reduce((sum, o) => sum + o.finalTotal, 0);
  const totalOrders = orders.length;

  // Product Handlers
  const handleSaveProduct = () => {
    if (!editingProduct.name || !editingProduct.price) return;
    
    // IF image is an empty string, set to undefined so backend generates it
    const imageToSave = (editingProduct.image && editingProduct.image.trim() !== '') 
        ? editingProduct.image 
        : undefined;

    const productData = {
        ...editingProduct,
        id: editingProduct.id || '', 
        price: Number(editingProduct.price),
        stock: Number(editingProduct.stock || 0),
        image: imageToSave, 
    } as Product;

    if (editingProduct.id) {
      updateProduct(productData);
    } else {
      addProduct(productData);
    }
    setIsProductModalOpen(false);
    setEditingProduct({});
  };

  const handleGenerateDescription = async () => {
    if (!editingProduct.name || !editingProduct.category) {
      alert("Please enter Name and Category first");
      return;
    }
    setIsGeneratingDesc(true);
    const desc = await generateProductDescription(editingProduct.name, editingProduct.category, "High quality, durable, best value");
    setEditingProduct({ ...editingProduct, description: desc });
    setIsGeneratingDesc(false);
  };

  const handleGenerateImage = async () => {
    if (!editingProduct.name || !editingProduct.category) {
        alert("Please enter Name and Category first");
        return;
    }
    setIsGeneratingImg(true);
    const imgData = await generateProductImage(editingProduct.name, editingProduct.category);
    if (imgData) {
        setEditingProduct({ ...editingProduct, image: imgData });
    } else {
        alert("Failed to generate image. Please check API key configuration.");
    }
    setIsGeneratingImg(false);
  };

  const handleCreateCoupon = () => {
     if(newCoupon.code && newCoupon.value) {
         createCoupon(newCoupon as Coupon);
         setNewCoupon({ discountType: 'PERCENT', code: '', value: 0 });
     }
  };

  const SidebarItem = ({ id, icon: Icon, label }: any) => (
      <button 
        onClick={() => setActiveTab(id)} 
        className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
      >
        <Icon className={`w-5 h-5 mr-3 transition-colors ${activeTab === id ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} /> 
        <span className="font-medium">{label}</span>
     </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col border-r border-slate-800 shadow-2xl z-20">
        <div className="p-8 pb-4">
           <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
               <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
                   <LayoutGrid size={18} />
               </div>
               Bahari<span className="text-indigo-400">Admin</span>
           </h1>
           <p className="text-slate-500 text-xs mt-2 pl-10">Management Console</p>
        </div>
        <div className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
           <SidebarItem id="overview" icon={TrendingUp} label="Overview" />
           <SidebarItem id="products" icon={Package} label="Products" />
           <SidebarItem id="orders" icon={ShoppingBag} label="Orders" />
           <SidebarItem id="users" icon={Users} label="Users" />
           <SidebarItem id="coupons" icon={Ticket} label="Coupons" />
        </div>
        <div className="p-4 border-t border-slate-800">
             <Link to="/" className="w-full flex items-center justify-center p-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
              Back to Store
           </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8 lg:p-12 relative">
        <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                <header className="flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">Dashboard Overview</h2>
                        <p className="text-slate-500 mt-1">Welcome back, here's what's happening with your store today.</p>
                    </div>
                    <Button variant="outline" size="sm">Download Report</Button>
                </header>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
                            <DollarSign size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Total Revenue</p>
                            <p className="text-3xl font-bold text-slate-900">৳{totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
                            <ShoppingBag size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Total Orders</p>
                            <p className="text-3xl font-bold text-slate-900">{totalOrders}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <div className="p-4 bg-purple-50 text-purple-600 rounded-xl">
                            <Package size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Products</p>
                            <p className="text-3xl font-bold text-slate-900">{products.length}</p>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                        <div className="p-4 bg-amber-50 text-amber-600 rounded-xl">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm font-medium">Total Users</p>
                            <p className="text-3xl font-bold text-slate-900">{userList.length}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-96">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Revenue Analytics</h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueData} margin={{ top: 0, right: 0, left: 0, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                        <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            )}

            {activeTab === 'products' && (
            <div className="animate-in fade-in">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">Product Management</h2>
                        <p className="text-slate-500 mt-1">Manage inventory, prices and descriptions.</p>
                    </div>
                    <Button onClick={() => { setEditingProduct({}); setIsProductModalOpen(true); }}>
                        <span className="mr-2 text-lg">+</span> Add Product
                    </Button>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock</th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                        {products.map(product => (
                            <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-slate-100 overflow-hidden">
                                            <img className="h-full w-full object-cover" src={product.image} alt="" />
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-semibold text-slate-900">{product.name}</div>
                                            <div className="text-xs text-slate-400">ID: {product.id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-50 text-indigo-700">
                                    {product.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">৳{product.price.toFixed(2)}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className={`text-sm font-medium ${product.stock < 10 ? 'text-rose-600' : 'text-slate-600'}`}>
                                        {product.stock} units
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                                    <button onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }} className="text-indigo-600 hover:text-indigo-900 transition-colors"><Edit size={18} /></button>
                                    <button onClick={() => deleteProduct(product.id)} className="text-rose-400 hover:text-rose-600 transition-colors"><Trash2 size={18} /></button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
            )}

            {activeTab === 'orders' && (
            <div className="animate-in fade-in">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">Order Management</h2>
                <p className="text-slate-500 mb-8">Track and update customer orders.</p>
                <div className="space-y-4">
                    {orders.map(order => (
                        <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-100 transition-all">
                            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-bold text-lg text-slate-900">{order.id}</h3>
                                        <span className="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded">
                                            {new Date(order.date).toLocaleString()}
                                        </span>
                                        {order.deliveryMethod === 'pickup' ? (
                                            <Badge color="purple" className="text-xs">Store Pickup</Badge>
                                        ) : (
                                            <Badge color="blue" className="text-xs">Delivery</Badge>
                                        )}
                                    </div>
                                    <p className="text-slate-500 text-sm">Customer: <span className="font-medium text-slate-700">{order.userId}</span></p>
                                    <p className="text-slate-500 text-sm mt-1">
                                        {order.items.length} items • Total: <span className="font-bold text-indigo-600">৳{order.finalTotal.toFixed(2)}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-xl">
                                    <select 
                                        value={order.status} 
                                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                                        className="bg-white border-0 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 shadow-sm cursor-pointer"
                                    >
                                        {Object.values(OrderStatus).map(status => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                    <Badge color={order.status === 'Delivered' ? 'green' : 'blue'} className="px-3 py-1.5 text-sm">{order.status}</Badge>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            )}

            {activeTab === 'users' && (
            <div className="animate-in fade-in">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">User Management</h2>
                <p className="text-slate-500 mb-8">View registered users and their details.</p>
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/50">
                        <tr>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Points</th>
                            <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-50">
                        {userList.map(u => (
                            <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                            {u.name.charAt(0)}
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-semibold text-slate-900">{u.name}</div>
                                            <div className="text-xs text-slate-400">{u.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <Badge color={u.role === 'ADMIN' ? 'purple' : 'gray'}>{u.role}</Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">{u.points}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400 font-mono">{u.id}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
            )}
            
            {activeTab === 'coupons' && (
                <div className="animate-in fade-in">
                    <h2 className="text-3xl font-bold text-slate-900 mb-8">Coupons & Promotions</h2>
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 sticky top-8">
                                <h3 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                                    <Ticket className="text-indigo-500" /> Create Coupon
                                </h3>
                                <div className="space-y-4">
                                    <Input label="Coupon Code" value={newCoupon.code || ''} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} placeholder="e.g. SALE2024" className="mb-0" />
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-2">Discount Type</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button 
                                                onClick={() => setNewCoupon({...newCoupon, discountType: 'PERCENT'})}
                                                className={`py-2 text-sm font-medium rounded-lg border ${newCoupon.discountType === 'PERCENT' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-slate-200 text-slate-600'}`}
                                            >
                                                Percentage (%)
                                            </button>
                                            <button 
                                                onClick={() => setNewCoupon({...newCoupon, discountType: 'FIXED'})}
                                                className={`py-2 text-sm font-medium rounded-lg border ${newCoupon.discountType === 'FIXED' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'border-slate-200 text-slate-600'}`}
                                            >
                                                Fixed Amount
                                            </button>
                                        </div>
                                    </div>
                                    <Input label="Value" type="number" value={newCoupon.value || ''} onChange={e => setNewCoupon({...newCoupon, value: Number(e.target.value)})} className="mb-0" />
                                    <Button onClick={handleCreateCoupon} className="w-full mt-2">Create Coupon</Button>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
                            {coupons.map(coupon => (
                                <div key={coupon.code} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-indigo-200 transition-colors">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">{coupon.discountType === 'PERCENT' ? 'Percentage Discount' : 'Flat Discount'}</p>
                                            <p className="font-mono text-xl font-bold text-slate-900 bg-slate-100 inline-block px-2 py-1 rounded">{coupon.code}</p>
                                        </div>
                                        <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                                            <Ticket size={20} />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end border-t border-slate-50 pt-4">
                                        <p className="text-3xl font-bold text-slate-800">
                                            {coupon.discountType === 'PERCENT' ? `${coupon.value}%` : `৳${coupon.value}`}
                                            <span className="text-sm font-medium text-slate-400 ml-1">OFF</span>
                                        </p>
                                        <button onClick={() => deleteCoupon(coupon.code)} className="text-rose-300 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-full transition-colors">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>

      {/* Product Modal */}
      <Modal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} title={editingProduct.id ? "Edit Product" : "Add Product"}>
         <div className="space-y-5">
            <Input label="Product Name" value={editingProduct.name || ''} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} placeholder="e.g. Premium Sketchbook" />
            
            <div className="grid grid-cols-2 gap-5">
               <Input label="Category" value={editingProduct.category || ''} onChange={e => setEditingProduct({...editingProduct, category: e.target.value})} placeholder="e.g. Notebooks" />
               <Input label="Price (৳)" type="number" value={editingProduct.price || ''} onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})} />
            </div>
            
            <Input label="Stock Quantity" type="number" value={editingProduct.stock || ''} onChange={e => setEditingProduct({...editingProduct, stock: parseInt(e.target.value)})} />
            
            <div>
               <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
               <div className="relative">
                 <textarea 
                   className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-colors h-32" 
                   value={editingProduct.description || ''} 
                   onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                   placeholder="Enter product description..."
                 />
                 <button 
                    onClick={handleGenerateDescription}
                    disabled={isGeneratingDesc}
                    className="absolute bottom-3 right-3 text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg flex items-center hover:bg-indigo-200 font-medium transition-colors"
                 >
                    <Wand2 size={12} className="mr-1" /> {isGeneratingDesc ? 'Magic...' : 'AI Generate'}
                 </button>
               </div>
            </div>
            
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Product Image</label>
                <div className="relative">
                    <input
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 focus:bg-white transition-all duration-300 pr-32"
                        value={editingProduct.image || ''}
                        onChange={e => setEditingProduct({...editingProduct, image: e.target.value})}
                        placeholder="Image URL or leave empty to auto-match"
                    />
                    <div className="absolute right-2 top-2 bottom-2 flex gap-1">
                        {editingProduct.image && (
                           <button 
                             onClick={() => setEditingProduct({...editingProduct, image: ''})}
                             title="Clear Image to Auto-Match"
                             className="bg-slate-100 text-slate-600 px-2 rounded-lg hover:bg-slate-200"
                           >
                             <RotateCcw size={14} />
                           </button>
                        )}
                        <button 
                            onClick={handleGenerateImage}
                            disabled={isGeneratingImg}
                            className="bg-indigo-600 text-white px-3 rounded-lg flex items-center hover:bg-indigo-700 font-medium transition-colors text-xs"
                        >
                            <ImageIcon size={14} className="mr-1.5" /> {isGeneratingImg ? 'Gen...' : 'AI'}
                        </button>
                    </div>
                </div>
                {editingProduct.image && (
                    <div className="mt-3 relative h-32 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                        <img src={editingProduct.image} alt="Preview" className="w-full h-full object-contain" />
                    </div>
                )}
                <p className="text-xs text-slate-400 mt-2">Tip: Clear the field and save to auto-select an image based on the product name.</p>
            </div>
            
            <div className="pt-6 flex justify-end space-x-3 border-t border-slate-100 mt-4">
               <Button variant="secondary" onClick={() => setIsProductModalOpen(false)}>Cancel</Button>
               <Button onClick={handleSaveProduct}>{editingProduct.id ? 'Update Product' : 'Create Product'}</Button>
            </div>
         </div>
      </Modal>

    </div>
  );
};
