
import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User as UserIcon, LogOut, Menu, X, Search, LayoutDashboard, Package, ChevronDown, ArrowRight, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const StoreLayout = () => {
  const { user, cart, logout, products, favorites } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const shopCategories = [
    'Notebooks', 
    'Pens', 
    'Office Supplies', 
    'School Accessories', 
    'Art Supplies'
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
      if (searchQuery.length > 1) {
          const matched = products.filter((p: any) => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase())
          ).slice(0, 5);
          setSuggestions(matched);
      } else {
          setSuggestions([]);
      }
  }, [searchQuery, products]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSuggestions([]);
      navigate(`/?search=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  const handleSuggestionClick = (id: string) => {
      setSearchQuery('');
      setSuggestions([]);
      navigate(`/product/${id}`);
      setIsMenuOpen(false);
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${scrolled || isMenuOpen ? 'bg-white/90 backdrop-blur-md border-slate-200 shadow-sm' : 'bg-white/70 backdrop-blur-md border-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            {/* Logo & Main Nav */}
            <div className="flex items-center gap-8 shrink-0">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
                  <Package size={24} strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-bold text-slate-900 tracking-tight leading-none">Bahari</span>
                  <span className="text-xs font-medium text-indigo-600 tracking-wider">STATIONARY</span>
                </div>
              </Link>

              {/* Desktop Shop Dropdown */}
              <div className="hidden md:flex items-center relative group h-full">
                  <Link to="/" className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-indigo-600 transition-colors py-2 px-3 rounded-lg hover:bg-slate-100/50">
                      Shop
                      <ChevronDown size={16} className="mt-0.5 group-hover:rotate-180 transition-transform duration-300 text-slate-400 group-hover:text-indigo-600" />
                  </Link>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute top-full left-0 w-64 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 pointer-events-none group-hover:pointer-events-auto">
                      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden relative">
                           {/* Decorative arrow/notch */}
                          <div className="absolute top-0 left-8 w-4 h-4 bg-white border-t border-l border-slate-100 transform rotate-45 -translate-y-2"></div>
                          
                          <div className="relative z-10 py-2">
                            {shopCategories.map((cat) => (
                                <Link 
                                    key={cat} 
                                    to={`/?cat=${encodeURIComponent(cat)}`}
                                    className="flex items-center justify-between px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors group/item"
                                >
                                    {cat}
                                    <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all duration-300 text-indigo-400" />
                                </Link>
                            ))}
                            <div className="border-t border-slate-50 mt-1 pt-1">
                                <Link to="/" className="block px-6 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-50 transition-colors">
                                    Browse All Products
                                </Link>
                            </div>
                          </div>
                      </div>
                  </div>
              </div>
            </div>

            {/* Desktop Search */}
            <div className="hidden md:flex flex-1 items-center justify-end px-8 max-w-xl ml-auto relative z-40">
              <form onSubmit={handleSearch} className="w-full relative group">
                <input
                  type="text"
                  placeholder="Search notebooks, pens, art..."
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100/80 border border-slate-200/50 rounded-full focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all duration-300 focus:bg-white focus:shadow-md text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={() => setTimeout(() => setSuggestions([]), 200)}
                />
                <Search className="absolute left-3.5 top-2.5 h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                
                {/* Search Suggestions */}
                {suggestions.length > 0 && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-slate-100 rounded-2xl shadow-xl mt-3 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2">
                        {suggestions.map((p) => (
                            <div 
                                key={p.id} 
                                className="px-5 py-3 hover:bg-slate-50 cursor-pointer flex justify-between items-center group transition-colors"
                                onClick={() => handleSuggestionClick(p.id)}
                            >
                                <div className="flex items-center gap-3">
                                  <img src={p.image} alt="" className="w-8 h-8 rounded-md object-cover bg-slate-100" />
                                  <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-600">{p.name}</span>
                                </div>
                                <span className="text-xs font-semibold text-slate-400">৳{p.price}</span>
                            </div>
                        ))}
                    </div>
                )}
              </form>
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center gap-2 sm:gap-4 pl-4">
              {/* Favorites Link */}
              <Link to="/favorites" className="relative p-2.5 rounded-full text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors group" title="My Favorites">
                <Heart className="h-6 w-6 group-hover:fill-rose-100" />
                {favorites.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
                )}
              </Link>

              <Link to="/cart" className="relative p-2.5 rounded-full text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors group">
                <ShoppingCart className="h-6 w-6" />
                {cart.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 inline-flex items-center justify-center w-5 h-5 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-rose-500 rounded-full shadow-sm ring-2 ring-white">
                    {cart.reduce((a:number, b:any) => a + b.quantity, 0)}
                  </span>
                )}
              </Link>

              {user ? (
                <div className="relative group z-50">
                  <button className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 transition-colors">
                    <div className="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm ring-2 ring-transparent group-hover:ring-indigo-200 transition-all">
                      {user.name.charAt(0)}
                    </div>
                  </button>
                  {/* Dropdown */}
                  <div className="absolute right-0 w-64 mt-2 origin-top-right bg-white border border-slate-100 divide-y divide-slate-100 rounded-2xl shadow-xl outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
                    <div className="px-6 py-4 bg-slate-50/50 rounded-t-2xl">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <div className="p-2">
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">
                        <UserIcon size={16} className="text-slate-400" /> My Profile
                      </Link>
                      <Link to="/favorites" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">
                        <Heart size={16} className="text-slate-400" /> My Favorites
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link to="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors">
                          <LayoutDashboard size={16} /> Admin Dashboard
                        </Link>
                      )}
                    </div>
                    <div className="p-2">
                      <button onClick={logout} className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 rounded-xl hover:bg-rose-50 transition-colors">
                        <LogOut size={16} /> Sign out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-lg shadow-indigo-500/20 transition-all hover:shadow-indigo-500/40">
                  Login
                </Link>
              )}
              
              <button className="md:hidden p-2 text-slate-600" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                 {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 p-4 space-y-4 shadow-lg animate-in slide-in-from-top-5 max-h-[85vh] overflow-y-auto">
             <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
              </form>
              
              <div className="flex flex-col space-y-1">
                <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Shop By Category</div>
                {shopCategories.map(cat => (
                     <Link 
                        key={cat}
                        to={`/?cat=${encodeURIComponent(cat)}`} 
                        className="p-3 font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex justify-between items-center"
                        onClick={() => setIsMenuOpen(false)}
                     >
                        {cat}
                        <ChevronDown size={14} className="-rotate-90 text-slate-400" />
                     </Link>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-2 flex flex-col space-y-2">
                <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">Account</div>
                <Link to="/cart" className="p-3 font-medium text-slate-700 hover:bg-slate-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>Cart ({cart.length})</Link>
                <Link to="/favorites" className="p-3 font-medium text-slate-700 hover:bg-slate-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>My Favorites ({favorites.length})</Link>
                {user ? (
                   <>
                    <Link to="/profile" className="p-3 font-medium text-slate-700 hover:bg-slate-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                    {user.role === 'ADMIN' && <Link to="/admin" className="p-3 font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>Admin Dashboard</Link>}
                    <button onClick={() => { logout(); setIsMenuOpen(false); }} className="p-3 text-left font-medium text-rose-600 hover:bg-rose-50 rounded-lg">Sign Out</button>
                   </>
                ) : (
                    <Link to="/login" className="p-3 font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>Login / Register</Link>
                )}
                <Link to="/admin" className="p-3 font-medium text-slate-500 hover:bg-slate-50 rounded-lg" onClick={() => setIsMenuOpen(false)}>Admin Portal</Link>
              </div>
          </div>
        )}
      </nav>

      <main className="flex-grow pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto py-12 no-print">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
                 <Package size={20} />
              </div>
              <span className="text-xl font-bold text-slate-900">Bahari</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              Equipping the next generation of thinkers, creators, and learners with premium stationary and art supplies.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4">Shop</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/" className="hover:text-indigo-600 transition-colors">All Products</Link></li>
              <li><Link to="/?cat=Notebooks" className="hover:text-indigo-600 transition-colors">Notebooks</Link></li>
              <li><Link to="/?cat=Pens" className="hover:text-indigo-600 transition-colors">Pens</Link></li>
              <li><Link to="/?cat=Art+Supplies" className="hover:text-indigo-600 transition-colors">Art Supplies</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a></li>
              <li><Link to="/admin" className="hover:text-indigo-600 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-100 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} Bahari Stationary. Built for the future.
        </div>
      </footer>
    </div>
  );
};
