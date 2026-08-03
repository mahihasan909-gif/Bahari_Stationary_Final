(function () {
    let allProducts = [];
    let favorites = [];
    const params = new URLSearchParams(window.location.search);
    let categoryFilter = params.get('cat') || 'All';
    const searchQuery = params.get('search') || '';
    let priceSort = 'none';

    const grid = document.getElementById('products-container');
    const catFilters = document.getElementById('category-filters');
    const sortSelect = document.getElementById('price-sort');
    const heroSection = document.getElementById('hero-section');

    if (searchQuery || categoryFilter !== 'All') {
        heroSection.classList.add('hidden');
    }

    async function loadFavorites() {
        if (!window.IS_AUTHENTICATED) return;
        try {
            favorites = await apiFetch('/api/favorites');
        } catch {
            favorites = [];
        }
    }

    function renderCategories() {
        const categories = ['All', ...new Set(allProducts.map((p) => p.category))];
        catFilters.innerHTML = categories
            .map(
                (cat) => `
                <button data-cat="${cat}" class="cat-btn px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 ${
                    cat === categoryFilter
                        ? 'bg-slate-900 text-white shadow-lg scale-105'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-100'
                }">${cat}</button>`
            )
            .join('');

        catFilters.querySelectorAll('.cat-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                categoryFilter = btn.dataset.cat;
                render();
            });
        });
    }

    function render() {
        renderCategories();

        let result = allProducts;

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
        }

        if (categoryFilter !== 'All') {
            result = result.filter((p) => p.category === categoryFilter);
        }

        if (priceSort === 'asc') {
            result = [...result].sort((a, b) => a.price - b.price);
        } else if (priceSort === 'desc') {
            result = [...result].sort((a, b) => b.price - a.price);
        }

        if (result.length === 0) {
            grid.innerHTML = `<div class="col-span-4 flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                <h3 class="text-xl font-bold text-slate-900">No products found</h3>
                <p class="text-slate-500 mt-2">Try adjusting your search or filters</p>
            </div>`;
            return;
        }

        grid.innerHTML = result.map(productCard).join('');

        grid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const product = allProducts.find((p) => p.id === Number(btn.dataset.id));
                Cart.add(product);
            });
        });

        grid.querySelectorAll('.favorite-btn').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                toggleFavorite(Number(btn.dataset.id), btn);
            });
        });
    }

    async function toggleFavorite(productId, btn) {
        if (!window.IS_AUTHENTICATED) {
            window.location.href = window.LOGIN_URL;
            return;
        }
        const isFav = favorites.includes(productId);
        try {
            if (isFav) {
                await apiFetch(`/api/favorites/${productId}`, { method: 'DELETE' });
                favorites = favorites.filter((id) => id !== productId);
            } else {
                await apiFetch('/api/favorites', { method: 'POST', body: JSON.stringify({ product_id: productId }) });
                favorites.push(productId);
            }
            btn.querySelector('svg').setAttribute('fill', favorites.includes(productId) ? '#f43f5e' : 'none');
        } catch (e) {
            alert('Failed to update favorites.');
        }
    }

    function productCard(product) {
        const isFav = favorites.includes(product.id);
        return `
        <div class="group bg-white rounded-3xl p-3 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full relative overflow-hidden">
            <a href="/product/${product.id}" class="relative aspect-square rounded-2xl overflow-hidden bg-white mb-4 block border border-slate-100 flex items-center justify-center">
                <img src="${product.image}" alt="${product.name}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700">
                <div class="absolute top-3 left-3 flex flex-col gap-2">
                    ${product.stock === 0 ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200">Out of Stock</span>' : ''}
                    ${product.stock > 0 && product.stock < 10 ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-amber-50 text-amber-700 border-amber-200">Low Stock</span>' : ''}
                </div>
                <button data-id="${product.id}" class="favorite-btn absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm text-slate-400 hover:text-rose-500 hover:bg-white shadow-sm transition-colors z-20">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? '#f43f5e' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
            </a>
            <div class="px-2 flex-grow flex flex-col">
                <p class="text-xs font-semibold text-indigo-600 mb-1 uppercase tracking-wider">${product.category}</p>
                <a href="/product/${product.id}"><h3 class="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 text-lg leading-tight mb-2">${product.name}</h3></a>
                <p class="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-4">${product.description}</p>
                <div class="mt-auto pt-4 border-t border-slate-50 flex flex-col gap-3">
                    <span class="text-2xl font-bold text-slate-900 tracking-tight">৳${product.price}</span>
                    <div class="grid grid-cols-2 gap-2">
                        <a href="/product/${product.id}" class="w-full text-center px-5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-semibold">View</a>
                        <button data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''} class="add-to-cart-btn w-full px-5 py-2.5 text-sm rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 font-semibold disabled:opacity-60">Add</button>
                    </div>
                </div>
            </div>
        </div>`;
    }

    sortSelect.addEventListener('change', () => {
        priceSort = sortSelect.value;
        render();
    });

    (async function init() {
        await loadFavorites();
        allProducts = await apiFetch('/api/products');
        render();
    })();
})();
