
export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
}

export enum OrderStatus {
  PROCESSING = 'Processing',
  READY = 'Ready',
  SHIPPED = 'Shipped',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  points: number;
  password?: string; // In a real app, never store plain text
  address?: string;
  phone?: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  reviews: Review[];
  rating: number; // Average rating
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Coupon {
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  value: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  discount: number;
  finalTotal: number;
  status: OrderStatus;
  date: string;
  paymentMethod: string;
  shippingAddress: string;
  deliveryMethod?: 'delivery' | 'pickup';
}

export interface StoreContextType {
  user: User | null;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  coupons: Coupon[];
  favorites: string[];
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, pass: string) => Promise<boolean>;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  placeOrder: (details: { address: string; payment: string; couponCode?: string }) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addReview: (productId: string, rating: number, comment: string) => void;
  createCoupon: (coupon: Coupon) => void;
  deleteCoupon: (code: string) => void;
  toggleFavorite: (productId: string) => void;
}
