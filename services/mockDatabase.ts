
import { Product, User, Order, Coupon, UserRole, OrderStatus } from '../types';

// --- SMART IMAGE MAPPING SYSTEM (For New Products) ---
// Maps specific keywords in product names to local images.
const KEYWORD_IMAGE_MAP: Record<string, string> = {
    // --- Specific Notebook Types ---
    'matador spiral notebook': '/images/products/Notebooks/matador-spiral-notebook.png',
    'spiral notebook': '/images/products/Notebooks/matador-spiral-notebook.png', 
    'spiral binding': '/images/products/Notebooks/matador-spiral-notebook.png',
    'hard cover notebook': '/images/products/Notebooks/navana-hardcover-notebook.png',
    'hardcover': '/images/products/Notebooks/navana-hardcover-notebook.png',
    'math copy': '/images/products/Notebooks/matador-campus-notebook.png',
    'graph paper': '/images/products/Notebooks/matador-campus-notebook.png',
    'practical notebook': '/images/products/Notebooks/matador-campus-notebook.png',
    'daily planner': '/images/products/Notebooks/paper-source-daily-planner.png',
    'diary': '/images/products/Notebooks/paper-source-daily-planner.png',
    'journal': '/images/products/Notebooks/paper-source-daily-planner.png',
    'exercise book': '/images/products/Notebooks/matador-campus-notebook.png',
    'notepad': '/images/products/Notebooks/greeha-premium-notepad.png',
    'writing pad': '/images/products/Notebooks/greeha-premium-notepad.png',
    'sketchbook': '/images/products/Art supplies/sketch pad a3.png',
    'drawing book': '/images/products/Art supplies/sketch pad a3.png',
    
    // --- General Notebook (Fallback) ---
    'notebook': '/images/products/Notebooks/matador-spiral-notebook.png',
    'register': '/images/products/Notebooks/navana-hardcover-notebook.png',

    // --- Writing Instruments ---
    'achiever': '/images/products/Pens/add-gel-achiever-pen.png',
    'gel pen': '/images/products/Pens/matador-hi-school-gel-pen.png',
    'ball pen': '/images/products/Pens/matador-ball-pen-all-time.png',
    'ballpen': '/images/products/Pens/matador-ball-pen-all-time.png',
    'fountain pen': '/images/products/Pens/add-gel-achiever-pen.png',
    'calligraphy': '/images/products/Pens/add-gel-achiever-pen.png',
    'marker': '/images/products/Pens/matador-hi-school-gel-pen.png',
    'highlighter': '/images/products/Pens/matador-hi-school-gel-pen.png',
    'mechanical pencil': '/images/products/Pens/matador-ball-pen-all-time.png',
    'pencil': '/images/products/Art supplies/colored-pencil-set.png',
    'pen': '/images/products/Pens/matador-ball-pen-all-time.png',

    // --- Office & Desk ---
    // UPDATED: Correct paper bundle/ream image (Clear stack of paper)
    'paper rim': '/images/products/Office supplies/double-a-paper.png',
    'a4 paper': '/images/products/Office supplies/double-a-paper.png',
    'copier paper': '/images/products/Office supplies/double-a-paper.png',
    'stapler': '/images/products/Office supplies/kores-office-stapler.png',
    'staple': '/images/products/Office supplies/kores-office-stapler.png',
    'calculator': '/images/products/Office supplies/calculator scientific.png',
    'scissor': '/images/products/Office supplies/classic-steel-scissor.png',
    'tape': '/images/products/Office supplies/paper clip box.png',
    'paper clip': '/images/products/Office supplies/paper clip box.png',
    'binder clip': '/images/products/Office supplies/paper clip box.png',
    'glue stick': '/images/products/Office supplies/paper clip box.png',
    'adhesive': '/images/products/Office supplies/paper clip box.png',
    'file folder': '/images/products/Office supplies/navana-file-folder.png',
    'document holder': '/images/products/Office supplies/navana-file-folder.png',
    'desk organizer': '/images/products/School supplies/student desk organizer.png',
    'punch': '/images/products/Office supplies/paper-puncher.png',

    // --- School ---
    'geometry box': '/images/products/School supplies/matador-geometry-box.png',
    'math set': '/images/products/School supplies/matador-geometry-box.png',
    'compass': '/images/products/School supplies/matador-geometry-box.png',
    'school bag': '/images/products/School supplies/genius-school-backpack.png',
    'backpack': '/images/products/School supplies/genius-school-backpack.png',
    'lunch box': '/images/products/School supplies/schoolmate-lunch-box.png',
    'tiffin': '/images/products/School supplies/schoolmate-lunch-box.png',
    'water bottle': '/images/products/School supplies/water-bottle-bpa-free.png',
    'pencil box': '/images/products/School supplies/pencil-box-double-deck.png',
    'pencil case': '/images/products/School supplies/pencil-box-double-deck.png',
    'eraser': '/images/products/School supplies/eraser and sharpener set.png',
    'sharpener': '/images/products/School supplies/eraser and sharpener set.png',
    'id card': '/images/products/School supplies/student desk organizer.png',

    // --- Art ---
    'acrylic paint': '/images/products/Art supplies/acrylic-paint-set-12-colors.png',
    'watercolor': '/images/products/Art supplies/watercolor-palette-set.png',
    'paint brush': '/images/products/Art supplies/artist-brush-set-10-pcs.png',
    'brush': '/images/products/Art supplies/artist-brush-set-10-pcs.png',
    'canvas': '/images/products/Art supplies/bd-art-canvas-board.png',
    'easel': '/images/products/Art supplies/bd-art-canvas-board.png',
    'oil pastel': '/images/products/Art supplies/colored-pencil-set.png',
    'color pencil': '/images/products/Art supplies/colored-pencil-set.png',
    'crayons': '/images/products/Art supplies/colored-pencil-set.png',
    'glitter': '/images/products/Art supplies/acrylic-paint-set-12-colors.png',
    'craft': '/images/products/Art supplies/faber-castell-sketch-set.png',
};

// Fallback images if no keyword matches, sorted by Category
const CATEGORY_DEFAULTS: Record<string, string> = {
    'Notebooks': '/images/products/Notebooks/matador-spiral-notebook.png',
    'Pens': '/images/products/Pens/matador-ball-pen-all-time.png',
    'Office Supplies': '/images/products/Office supplies/file organizer set.png',
    'School Accessories': '/images/products/School supplies/genius-school-backpack.png',
    'Art Supplies': '/images/products/Art supplies/faber-castell-sketch-set.png',
};

// Helper for dynamic product creation
const getImg = (category: string, name: string) => {
  const lowerName = name.toLowerCase();
  // CRITICAL: Sort by length descending. 
  const keywords = Object.keys(KEYWORD_IMAGE_MAP).sort((a, b) => b.length - a.length);

  for (const keyword of keywords) {
      if (lowerName.includes(keyword)) {
          return KEYWORD_IMAGE_MAP[keyword];
      }
  }
  return CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS['Office Supplies'];
};

// --- STATIC SEED DATA (Persistent Images) ---
// Each product here uses a fixed URL to ensure consistency.
const SEED_PRODUCTS: Product[] = [
    // --- Notebooks ---
    { id: 'nb-1', name: 'Matador Spiral Notebook A4', price: 180, category: 'Notebooks', description: 'High-quality A4 spiral notebook with smooth white pages.', stock: 50, image: '/images/products/Notebooks/matador-spiral-notebook.png', reviews: [], rating: 4.5 },
    { id: 'nb-2', name: 'Greeha Premium Note Pad', price: 120, category: 'Notebooks', description: 'Compact notepad for quick notes and daily tasks.', stock: 100, image: '/images/products/Notebooks/greeha-premium-notepad.png', reviews: [], rating: 4.2 },
    { id: 'nb-3', name: 'Navana Hard Cover Notebook', price: 350, category: 'Notebooks', description: 'Durable hard cover notebook for long-term usage.', stock: 30, image: '/images/products/Notebooks/navana-hardcover-notebook.png', reviews: [], rating: 4.8 },
    { id: 'nb-4', name: 'Paper Source A5 Daily Planner', price: 450, category: 'Notebooks', description: 'Organize your day efficiently with this daily planner.', stock: 40, image: '/images/products/Notebooks/paper-source-daily-planner.png', reviews: [], rating: 4.7 },
    { id: 'nb-5', name: 'Matador Campus Notebook', price: 80, category: 'Notebooks', description: 'Standard exercise book perfect for students.', stock: 200, image: '/images/products/Notebooks/matador-campus-notebook.png', reviews: [], rating: 4.3 },

    // --- Pens ---
    { id: 'pen-1', name: 'Matador Ball Pen All-Time', price: 10, category: 'Pens', description: 'Reliable everyday ballpoint pen.', stock: 500, image: '/images/products/Pens/matador-ball-pen-all-time.png', reviews: [], rating: 4.6 },
    { id: 'pen-2', name: 'Matador Hi-School Gel Pen', price: 15, category: 'Pens', description: 'Smooth gel ink for fast writing.', stock: 300, image: '/images/products/Pens/matador-hi-school-gel-pen.png', reviews: [], rating: 4.5 },
    
    // UPDATED: Verified standard pen
    { id: 'pen-3', name: 'Add Gel Achiever Pen', price: 25, category: 'Pens', description: 'Premium gel pen with a comfortable grip.', stock: 150, image: '/images/products/Pens/add-gel-achiever-pen.png', reviews: [], rating: 4.7 },
    
    // UPDATED: Corrected Blue Grip Ball Pen (Fixed incorrect tote bag image)
    { id: 'pen-4', name: 'Greeha Grip Ball Pen', price: 12, category: 'Pens', description: 'Ergonomic grip for stress-free writing.', stock: 200, image: '/images/products/Pens/greeha-grip-ball-pen.png', reviews: [], rating: 4.4 },
    
    // UPDATED: Bunch of pens in a container (Fixed incorrect tote bag image)
    { id: 'pen-5', name: 'Econo Ball Pen', price: 6, category: 'Pens', description: 'Cost-effective ball pen for bulk use.', stock: 1000, image: '/images/products/Pens/econo-ball-pen.png', reviews: [], rating: 4.2 },

    // --- Office Supplies ---
    // UPDATED: Corrected image to show bundle/ream of paper (Wrapped Packages)
    { id: 'off-1', name: 'Double A A4 Paper Rim', price: 550, category: 'Office Supplies', description: '500 sheets of premium 80gsm copier paper.', stock: 100, image: '/images/products/Office supplies/double-a-paper.png', reviews: [], rating: 4.9 },
    { id: 'off-2', name: 'Kores Office Stapler', price: 250, category: 'Office Supplies', description: 'Sturdy stapler capable of binding 25 sheets.', stock: 60, image: '/images/products/Office supplies/kores-office-stapler.png', reviews: [], rating: 4.7 },
    { id: 'off-3', name: 'Paper Puncher Heavy Duty', price: 450, category: 'Office Supplies', description: 'Two-hole punch with guide bar.', stock: 40, image: '/images/products/Office supplies/paper-puncher.png', reviews: [], rating: 4.8 },
    { id: 'off-4', name: 'Navana File Folder Set', price: 300, category: 'Office Supplies', description: 'Set of 10 file folders for document organization.', stock: 80, image: '/images/products/Office supplies/navana-file-folder.png', reviews: [], rating: 4.5 },
    { id: 'off-5', name: 'Classic Steel Scissor', price: 120, category: 'Office Supplies', description: 'Sharp stainless steel blades for paper cutting.', stock: 120, image: '/images/products/Office supplies/classic-steel-scissor.png', reviews: [], rating: 4.6 },

    // --- School Accessories ---
    { id: 'sch-1', name: 'Matador Geometry Box', price: 220, category: 'School Accessories', description: 'Complete math instrument set for geometry.', stock: 80, image: '/images/products/School supplies/matador-geometry-box.png', reviews: [], rating: 4.8 },
    { id: 'sch-2', name: 'Genius School Backpack', price: 1250, category: 'School Accessories', description: 'Spacious backpack with multiple compartments.', stock: 25, image: '/images/products/School supplies/genius-school-backpack.png', reviews: [], rating: 4.7 },
    { id: 'sch-3', name: 'SchoolMate Lunch Box', price: 350, category: 'School Accessories', description: 'Airtight lunch box keeps food fresh.', stock: 60, image: '/images/products/School supplies/schoolmate-lunch-box.png', reviews: [], rating: 4.5 },
    { id: 'sch-4', name: 'Water Bottle BPA-Free', price: 280, category: 'School Accessories', description: 'Safe plastic bottle with leak-proof cap.', stock: 70, image: '/images/products/School supplies/water-bottle-bpa-free.png', reviews: [], rating: 4.6 },
    { id: 'sch-5', name: 'Pencil Box Double Deck', price: 150, category: 'School Accessories', description: 'Two-sided magnetic pencil box.', stock: 90, image: '/images/products/School supplies/pencil-box-double-deck.png', reviews: [], rating: 4.4 },

    // --- Art Supplies ---
    { id: 'art-1', name: 'Faber-Castell Sketch Set', price: 850, category: 'Art Supplies', description: 'Professional graphite pencils graded 2H to 8B.', stock: 40, image: '/images/products/Art supplies/faber-castell-sketch-set.png', reviews: [], rating: 4.9 },
    { id: 'art-2', name: 'Acrylic Paint Set 12 Colors', price: 1250, category: 'Art Supplies', description: 'Vibrant acrylics suitable for canvas and wood.', stock: 35, image: '/images/products/Art supplies/acrylic-paint-set-12-colors.png', reviews: [], rating: 4.8 },
    { id: 'art-3', name: 'Artist Brush Set 10 pcs', price: 550, category: 'Art Supplies', description: 'Synthetic hair brushes in various shapes and sizes.', stock: 50, image: '/images/products/Art supplies/artist-brush-set-10-pcs.png', reviews: [], rating: 4.6 },
    { id: 'art-4', name: 'Watercolor Palette Set', price: 1800, category: 'Art Supplies', description: 'Portable watercolor pan set with mixing tray.', stock: 25, image: '/images/products/Art supplies/watercolor-palette-set.png', reviews: [], rating: 4.7 },
    { id: 'art-5', name: 'BD Art Canvas Board 12×16', price: 220, category: 'Art Supplies', description: 'Primed canvas board ready for painting.', stock: 60, image: '/images/products/Art supplies/bd-art-canvas-board.png', reviews: [], rating: 4.5 },
];

const SEED_COUPONS: Coupon[] = [
  { code: 'WELCOME10', discountType: 'PERCENT', value: 10 },
  { code: 'TEACHER20', discountType: 'FIXED', value: 20 },
];

class MockDatabase {
  private users: User[] = [];
  private products: Product[] = [];
  private orders: Order[] = [];
  private coupons: Coupon[] = [];

  constructor() {
    this.init();
  }

  public reload() {
    const products = localStorage.getItem('bahari_db_products_v43');
    if (products) {
       this.products = JSON.parse(products);
    }
  }

  private init() {
    // UPDATED KEYS TO V43 TO FORCE RESET OF MOCK DATABASE FOR USERS WITH CACHED DATA
    const users = localStorage.getItem('bahari_db_users_v43');
    const products = localStorage.getItem('bahari_db_products_v43');
    const orders = localStorage.getItem('bahari_db_orders_v43');
    const coupons = localStorage.getItem('bahari_db_coupons_v43');

    if (users) this.users = JSON.parse(users);
    
    // Create a map of the fresh seed data with correct images
    const seedMap = new Map(SEED_PRODUCTS.map(p => [p.id, p]));

    let loadedProducts: Product[] = [];
    if (products) {
       loadedProducts = JSON.parse(products);
    } else {
       loadedProducts = SEED_PRODUCTS;
    }

    // CRITICAL FIX: Overwrite local storage images with seed images to fix broken AI links
    // This also ensures that if we reset to SEED_PRODUCTS via key change, we get clean data
    this.products = loadedProducts.map(p => {
        if (seedMap.has(p.id)) {
            return { 
                ...p, 
                // Ensure reviews array exists
                reviews: p.reviews || [],
                // Use the hardcoded seed image
                image: seedMap.get(p.id)!.image
            };
        }
        return {
            ...p,
            reviews: p.reviews || []
        };
    });

    // Save immediately so the UI gets the new data
    this.saveProducts();
    
    if (orders) this.orders = JSON.parse(orders);
    if (coupons) {
       this.coupons = JSON.parse(coupons);
    } else {
       this.coupons = SEED_COUPONS;
       this.saveCoupons();
    }
  }

  private saveUsers() { localStorage.setItem('bahari_db_users_v43', JSON.stringify(this.users)); }
  private saveProducts() { localStorage.setItem('bahari_db_products_v43', JSON.stringify(this.products)); }
  private saveOrders() { localStorage.setItem('bahari_db_orders_v43', JSON.stringify(this.orders)); }
  private saveCoupons() { localStorage.setItem('bahari_db_coupons_v43', JSON.stringify(this.coupons)); }

  // --- Users ---
  async getUser(email: string): Promise<User | undefined> {
    return this.users.find(u => u.email === email);
  }
  
  async getUsers(): Promise<User[]> {
      return [...this.users];
  }

  async createUser(user: User): Promise<User> {
    this.users.push(user);
    this.saveUsers();
    return user;
  }

  async updateUser(user: User): Promise<User> {
    this.users = this.users.map(u => u.id === user.id ? user : u);
    this.saveUsers();
    return user;
  }

  // --- Products ---
  async getProducts(): Promise<Product[]> {
    return [...this.products];
  }

  async updateProduct(product: Product): Promise<void> {
    this.products = this.products.map(p => p.id === product.id ? product : p);
    this.saveProducts();
  }

  async addProduct(product: Product): Promise<void> {
    // Generate image if not provided or empty string
    if (!product.image || product.image.trim() === '') {
        product.image = getImg(product.category, product.name);
    }
    this.products.push(product);
    this.saveProducts();
  }

  async deleteProduct(id: string): Promise<void> {
    this.products = this.products.filter(p => p.id !== id);
    this.saveProducts();
  }

  // --- Orders ---
  async getOrders(): Promise<Order[]> {
    return [...this.orders];
  }

  async createOrder(order: Order): Promise<Order> {
    this.orders.unshift(order);
    this.saveOrders();
    return order;
  }

  async updateOrder(order: Order): Promise<Order> {
    this.orders = this.orders.map(o => o.id === order.id ? order : o);
    this.saveOrders();
    return order;
  }

  // --- Coupons ---
  async getCoupons(): Promise<Coupon[]> {
    return [...this.coupons];
  }
  
  async addCoupon(coupon: Coupon): Promise<void> {
    this.coupons.push(coupon);
    this.saveCoupons();
  }
  
  async deleteCoupon(code: string): Promise<void> {
    this.coupons = this.coupons.filter(c => c.code !== code);
    this.saveCoupons();
  }
}

export const db = new MockDatabase();
