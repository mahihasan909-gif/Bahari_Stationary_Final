import { db } from './mockDatabase';
import { User, Product, Order, Coupon, UserRole, OrderStatus, CartItem } from '../types';

// CONFIGURATION
// Set this to true to use the Node.js backend running at localhost:5000
// Set this to false to use the built-in browser-based Mock Database (Default for Preview)
const USE_REAL_BACKEND = false; 
const API_URL = 'http://localhost:5000/api';

// Helper to switch strategies
const apiFetch = async (endpoint: string, options: any = {}) => {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error('API Request Failed');
  return res.json();
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// --- Auth Service ---
export const AuthAPI = {
  login: async (email: string, pass: string): Promise<User | null> => {
    if (USE_REAL_BACKEND) {
        try {
            return await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password: pass }) });
        } catch(e) { return null; }
    }
    
    await delay(500);
    // Hardcoded initial admin
    if (email === 'admin@bahari.com' && pass === 'password') {
       let admin = await db.getUser(email);
       if (!admin) {
         admin = { id: 'admin1', name: 'System Admin', email, role: UserRole.ADMIN, points: 0, password: 'password' };
         await db.createUser(admin);
       }
       return admin;
    }
    const user = await db.getUser(email);
    if (user && user.password === pass) return user;
    return null;
  },

  register: async (name: string, email: string, pass: string): Promise<User | null> => {
    if (USE_REAL_BACKEND) {
         return await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password: pass }) });
    }

    await delay(500);
    const existing = await db.getUser(email);
    if (existing) throw new Error('User already exists');
    const newUser: User = { id: `usr-${Date.now()}`, name, email, role: UserRole.CUSTOMER, points: 50, password: pass };
    return db.createUser(newUser);
  },

  registerAdmin: async (name: string, email: string, pass: string, secret: string): Promise<User | null> => {
      // Mock Secret Check
      if (secret !== 'BAHARI2024') throw new Error('Invalid System Secret');
      
      const existing = await db.getUser(email);
      if (existing) throw new Error('User already exists');
      
      const newAdmin: User = {
          id: `admin-${Date.now()}`,
          name,
          email,
          role: UserRole.ADMIN,
          points: 0,
          password: pass
      };
      return db.createUser(newAdmin);
  },
  
  updateProfile: async (user: User): Promise<User> => {
     if (USE_REAL_BACKEND) {
         return await apiFetch(`/users/${user.id}`, { method: 'PUT', body: JSON.stringify(user) });
     }
     await delay(300);
     return db.updateUser(user);
  }
};

// --- User Service (Admin) ---
export const UserAPI = {
    getAll: async (): Promise<User[]> => {
        if(USE_REAL_BACKEND) return await apiFetch('/users');
        await delay(300);
        return db.getUsers();
    }
};

// --- Product Service ---
export const ProductAPI = {
  getAll: async (): Promise<Product[]> => {
    if (USE_REAL_BACKEND) return await apiFetch('/products');
    await delay(300);
    return db.getProducts();
  },

  getById: async (id: string): Promise<Product | undefined> => {
    if (USE_REAL_BACKEND) return await apiFetch(`/products/${id}`);
    await delay(200);
    const products = await db.getProducts();
    return products.find(p => p.id === id);
  },

  create: async (product: Product): Promise<void> => {
    if (USE_REAL_BACKEND) return await apiFetch('/products', { method: 'POST', body: JSON.stringify(product) });
    await delay(300);
    await db.addProduct(product);
  },

  update: async (product: Product): Promise<void> => {
    if (USE_REAL_BACKEND) return await apiFetch(`/products/${product.id}`, { method: 'PUT', body: JSON.stringify(product) });
    await delay(300);
    await db.updateProduct(product);
  },

  delete: async (id: string): Promise<void> => {
    if (USE_REAL_BACKEND) return await apiFetch(`/products/${id}`, { method: 'DELETE' });
    await delay(300);
    await db.deleteProduct(id);
  },

  reload: async (): Promise<void> => {
    if (!USE_REAL_BACKEND) db.reload();
  },
  
  addReview: async (productId: string, review: any): Promise<void> => {
      if (USE_REAL_BACKEND) return await apiFetch(`/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(review) });
      await delay(300);
      const products = await db.getProducts();
      const product = products.find(p => p.id === productId);
      if(product) {
          if (!product.reviews) product.reviews = [];
          product.reviews.push(review);
          product.rating = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
          await db.updateProduct(product);
      }
  }
};

// --- Order Service ---
export const OrderAPI = {
  getAll: async (): Promise<Order[]> => {
    if (USE_REAL_BACKEND) return await apiFetch('/orders');
    await delay(300);
    return db.getOrders();
  },

  create: async (userId: string, items: CartItem[], total: number, discount: number, finalTotal: number, payment: string, address: string, deliveryMethod: 'delivery' | 'pickup' = 'delivery'): Promise<Order> => {
    if (USE_REAL_BACKEND) {
        return await apiFetch('/orders', { 
            method: 'POST', 
            body: JSON.stringify({ userId, items, total, discount, finalTotal, paymentMethod: payment, shippingAddress: address, deliveryMethod }) 
        });
    }

    await delay(800);
    // Transactional Inventory Check (Mock)
    const allProducts = await db.getProducts();
    for (const item of items) {
        const product = allProducts.find(p => p.id === item.id);
        if (!product) throw new Error(`Product ${item.name} no longer available`);
        if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${item.name}. Available: ${product.stock}`);
    }
    // Deduct Inventory
    for (const item of items) {
        const product = allProducts.find(p => p.id === item.id)!;
        product.stock -= item.quantity;
        await db.updateProduct(product);
    }
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      userId, items, total, discount, finalTotal, status: OrderStatus.PROCESSING, date: new Date().toISOString(), paymentMethod: payment, shippingAddress: address, deliveryMethod
    };
    return db.createOrder(newOrder);
  },

  updateStatus: async (orderId: string, status: OrderStatus): Promise<Order | null> => {
    if (USE_REAL_BACKEND) {
        return await apiFetch(`/orders/${orderId}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
    }
    await delay(300);
    const orders = await db.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      return db.updateOrder(order);
    }
    return null;
  }
};

// --- Coupon Service ---
export const CouponAPI = {
    getAll: async (): Promise<Coupon[]> => {
        if (USE_REAL_BACKEND) return await apiFetch('/coupons');
        return db.getCoupons();
    },
    create: async (coupon: Coupon): Promise<void> => {
        if (USE_REAL_BACKEND) return await apiFetch('/coupons', { method: 'POST', body: JSON.stringify(coupon) });
        await db.addCoupon(coupon);
    },
    delete: async (code: string): Promise<void> => {
        if (USE_REAL_BACKEND) return await apiFetch(`/coupons/${code}`, { method: 'DELETE' });
        await db.deleteCoupon(code);
    }
}