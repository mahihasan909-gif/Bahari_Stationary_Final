
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Product, CartItem, Order, Coupon, UserRole, OrderStatus, Review } from '../types';
import { AuthAPI, ProductAPI, OrderAPI, CouponAPI } from '../services/api';

const StoreContext = createContext<any>(null);

export const StoreProvider = ({ children }: { children?: ReactNode }) => {
  // State Initialization
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial Data Load
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      // Check auth
      const storedUser = localStorage.getItem('bahari_user');
      if (storedUser) setUser(JSON.parse(storedUser));

      // Load Favorites
      const storedFavs = localStorage.getItem('bahari_favorites');
      if (storedFavs) setFavorites(JSON.parse(storedFavs));

      // Load Data
      const [prods, ords, coups] = await Promise.all([
        ProductAPI.getAll(),
        OrderAPI.getAll(),
        CouponAPI.getAll()
      ]);
      
      setProducts(prods);
      setOrders(ords);
      setCoupons(coups);
      setLoading(false);
    };
    init();

    // Listen for storage changes (Cross-tab sync)
    const handleStorageChange = async (e: StorageEvent) => {
        if (e.key === 'bahari_db_products_v43') {
            await ProductAPI.reload();
            const newProds = await ProductAPI.getAll();
            setProducts(newProds);
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Real-time Order Updates Simulation (Polling)
  useEffect(() => {
    const interval = setInterval(() => {
        // Randomly update a processing order
        const processingOrders = orders.filter(o => o.status === OrderStatus.PROCESSING);
        if (processingOrders.length > 0) {
            const randomOrder = processingOrders[Math.floor(Math.random() * processingOrders.length)];
            
            // Determine next status based on delivery method
            const nextStatus = randomOrder.deliveryMethod === 'pickup' ? OrderStatus.READY : OrderStatus.SHIPPED;
            
            // Optimistic update locally
            const updatedOrder = { ...randomOrder, status: nextStatus };
            setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
            // Sync with backend
            OrderAPI.updateStatus(updatedOrder.id, nextStatus);
        }
    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, [orders]);

  // Auth Methods
  const login = async (email: string, pass: string): Promise<boolean> => {
    const loggedUser = await AuthAPI.login(email, pass);
    if (loggedUser) {
      setUser(loggedUser);
      localStorage.setItem('bahari_user', JSON.stringify(loggedUser));
      return true;
    }
    return false;
  };

  const register = async (name: string, email: string, pass: string): Promise<boolean> => {
    try {
        const newUser = await AuthAPI.register(name, email, pass);
        if (newUser) {
            setUser(newUser);
            localStorage.setItem('bahari_user', JSON.stringify(newUser));
            return true;
        }
    } catch(e) {
        console.error(e);
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bahari_user');
    setCart([]);
  };

  // Favorites Logic
  const toggleFavorite = (productId: string) => {
    setFavorites(prev => {
        let newFavs;
        if (prev.includes(productId)) {
            newFavs = prev.filter(id => id !== productId);
        } else {
            newFavs = [...prev, productId];
        }
        localStorage.setItem('bahari_favorites', JSON.stringify(newFavs));
        return newFavs;
    });
  };

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) return removeFromCart(productId);
    setCart(prev => prev.map(p => p.id === productId ? { ...p, quantity: qty } : p));
  };

  // Order Logic
  const placeOrder = async (details: { address: string; payment: string; couponCode?: string; deliveryMethod?: 'delivery' | 'pickup' }) => {
    if (!user) throw new Error('Must be logged in');

    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;

    if (details.couponCode) {
      const coupon = coupons.find(c => c.code === details.couponCode);
      if (coupon) {
        if (coupon.discountType === 'PERCENT') discount = total * (coupon.value / 100);
        else discount = coupon.value;
      }
    }

    const finalTotal = Math.max(0, total - discount);

    // Call API
    const newOrder = await OrderAPI.create(user.id, cart, total, discount, finalTotal, details.payment, details.address, details.deliveryMethod);

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    
    // Add rewards points (1 point per 100 Taka spent)
    const pointsEarned = Math.floor(finalTotal / 100);
    const updatedUser = { ...user, points: user.points + pointsEarned };
    
    // Update User
    await AuthAPI.updateProfile(updatedUser);
    setUser(updatedUser);
    localStorage.setItem('bahari_user', JSON.stringify(updatedUser));

    return newOrder;
  };

  // Admin Logic
  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await OrderAPI.updateStatus(orderId, status);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const addProduct = async (product: Product) => {
    const newProd = { ...product, id: `prod-${Date.now()}`, reviews: [], rating: 0 };
    await ProductAPI.create(newProd);
    setProducts(prev => [...prev, newProd]);
  };

  const updateProduct = async (product: Product) => {
    await ProductAPI.update(product);
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
  };

  const deleteProduct = async (id: string) => {
    await ProductAPI.delete(id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const createCoupon = async (coupon: Coupon) => {
    await CouponAPI.create(coupon);
    setCoupons(prev => [...prev, coupon]);
  };

  const deleteCoupon = async (code: string) => {
    await CouponAPI.delete(code);
    setCoupons(prev => prev.filter(c => c.code !== code));
  };

  const addReview = async (productId: string, rating: number, comment: string) => {
    if(!user) return;
    try {
        const review: Review = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        rating,
        comment,
        date: new Date().toISOString()
        };
        
        await ProductAPI.addReview(productId, review);
        
        // Refresh products to get updated rating
        const updatedProducts = await ProductAPI.getAll();
        setProducts(updatedProducts);
    } catch (error) {
        console.error("Failed to add review:", error);
        throw error;
    }
  };

  return (
    <StoreContext.Provider value={{
      user, products, cart, orders, coupons, favorites, loading,
      login, logout, register,
      addToCart, removeFromCart, updateCartQuantity,
      placeOrder, updateOrderStatus,
      addProduct, updateProduct, deleteProduct,
      createCoupon, deleteCoupon, addReview,
      toggleFavorite
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
