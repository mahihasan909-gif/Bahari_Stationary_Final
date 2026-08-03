(function () {
    let favoriteProducts = [];
    const list = document.getElementById('favorites-list');
    const countEl = document.getElementById('fav-count');

    function render() {
        countEl.textContent = favoriteProducts.length;

        if (favoriteProducts.length === 0) {
            list.innerHTML = `
                <div class="flex flex-col items-center justify-center min-h-[40vh] text-center space-y-6 py-12">
                    <h2 class="text-2xl font-bold text-slate-900">Your favorites list is empty</h2>
                    <p class="text-slate-500 max-w-md mx-auto">Save items you love here to buy them later.</p>
                    <a href="/" class="px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">Start Shopping</a>
                </div>`;
            return;
        }

        list.innerHTML = favoriteProducts
            .map(
                (product) => `
            <div class="group bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-lg transition-all duration-300 flex flex-col sm:flex-row gap-6 items-center">
                <a href="/product/${product.id}" class="shrink-0 w-full sm:w-40 aspect-square bg-slate-50 rounded-xl overflow-hidden border border-slate-100">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-full object-contain">
                </a>
                <div class="flex-grow text-center sm:text-left w-full">
                    <div class="flex flex-col sm:flex-row justify-between items-start gap-2 mb-2">
                        <div>
                            <a href="/product/${product.id}"><h3 class="text-lg font-bold text-slate-900 group-hover:text-indigo-600">${product.name}</h3></a>
                            <p class="text-sm font-medium text-indigo-500 uppercase tracking-wide mt-0.5">${product.category}</p>
                        </div>
                        <span class="text-xl font-bold text-slate-900">৳${product.price}</span>
                    </div>
                    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
                        <span class="px-3 py-1 rounded-full text-xs font-semibold border ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-rose-100 text-rose-700 border-rose-200'}">${product.stock > 0 ? 'In Stock' : 'Out of Stock'}</span>
                        <div class="flex items-center gap-3 w-full sm:w-auto">
                            <button data-id="${product.id}" class="remove-fav-btn p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-rose-50">Remove</button>
                            <button data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''} class="add-cart-btn flex-grow sm:flex-grow-0 min-w-[160px] px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-60">${product.stock > 0 ? 'Quick Add' : 'Unavailable'}</button>
                        </div>
                    </div>
                </div>
            </div>`
            )
            .join('');

        list.querySelectorAll('.remove-fav-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const id = Number(btn.dataset.id);
                await apiFetch(`/api/favorites/${id}`, { method: 'DELETE' });
                favoriteProducts = favoriteProducts.filter((p) => p.id !== id);
                render();
            });
        });

        list.querySelectorAll('.add-cart-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const product = favoriteProducts.find((p) => p.id === Number(btn.dataset.id));
                Cart.add(product);
            });
        });
    }

    document.getElementById('add-all-btn').addEventListener('click', () => {
        favoriteProducts.forEach((p) => {
            if (p.stock > 0) Cart.add(p);
        });
    });

    (async function init() {
        const favoriteIds = await apiFetch('/api/favorites');
        const allProducts = await apiFetch('/api/products');
        favoriteProducts = allProducts.filter((p) => favoriteIds.includes(p.id));
        render();
    })();
})();
