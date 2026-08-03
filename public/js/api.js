const CSRF_TOKEN = document.querySelector('meta[name="csrf-token"]').content;

async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': CSRF_TOKEN,
            ...(options.headers || {}),
        },
        ...options,
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const err = new Error(body.message || 'Request failed');
        err.status = res.status;
        err.body = body;
        throw err;
    }

    if (res.status === 204) return null;
    return res.json();
}

// --- Cart (localStorage) ---
const Cart = {
    KEY: 'bahari_cart',

    get() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch {
            return [];
        }
    },

    save(items) {
        localStorage.setItem(this.KEY, JSON.stringify(items));
        Cart.updateBadge();
    },

    add(product) {
        const items = this.get();
        const existing = items.find((i) => i.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            items.push({ ...product, quantity: 1 });
        }
        this.save(items);
    },

    remove(productId) {
        this.save(this.get().filter((i) => i.id !== productId));
    },

    updateQuantity(productId, qty) {
        if (qty <= 0) return this.remove(productId);
        const items = this.get().map((i) => (i.id === productId ? { ...i, quantity: qty } : i));
        this.save(items);
    },

    clear() {
        this.save([]);
    },

    count() {
        return this.get().reduce((sum, i) => sum + i.quantity, 0);
    },

    updateBadge() {
        const badge = document.getElementById('cart-badge');
        if (!badge) return;
        const count = Cart.count();
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    },
};

document.addEventListener('DOMContentLoaded', () => Cart.updateBadge());
