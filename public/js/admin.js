(function () {
    let products = [];
    let orders = [];
    let users = [];
    let coupons = [];
    let couponType = 'PERCENT';
    let revenueChart = null;

    // --- Tab switching ---
    document.querySelectorAll('.sidebar-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.sidebar-btn').forEach((b) => {
                b.classList.remove('bg-indigo-600', 'text-white', 'shadow-lg');
                b.classList.add('text-slate-400');
            });
            btn.classList.add('bg-indigo-600', 'text-white', 'shadow-lg');
            btn.classList.remove('text-slate-400');

            document.querySelectorAll('.tab-section').forEach((s) => s.classList.add('hidden'));
            document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('hidden');

            if (btn.dataset.tab === 'overview') loadOverview();
            if (btn.dataset.tab === 'users') loadUsers();
        });
    });

    // --- Overview ---
    async function loadOverview() {
        document.getElementById('stat-revenue').textContent = '৳' + orders.reduce((s, o) => s + Number(o.final_total), 0).toLocaleString();
        document.getElementById('stat-orders').textContent = orders.length;
        document.getElementById('stat-products').textContent = products.length;

        if (!users.length) await loadUsers();
        document.getElementById('stat-users').textContent = users.length;

        const stats = await apiFetch('/api/admin/stats/revenue');
        const ctx = document.getElementById('revenue-chart');
        if (revenueChart) revenueChart.destroy();
        revenueChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: stats.map((s) => s.name),
                datasets: [{ label: 'Revenue', data: stats.map((s) => s.amount), backgroundColor: '#6366f1', borderRadius: 6 }],
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
        });
    }

    // --- Products ---
    function renderProducts() {
        document.getElementById('products-table-body').innerHTML = products
            .map(
                (p) => `
            <tr class="hover:bg-slate-50/50">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                        <div class="h-10 w-10 rounded-lg bg-slate-100 overflow-hidden"><img class="h-full w-full object-cover" src="${p.image}"></div>
                        <div class="ml-4"><div class="text-sm font-semibold text-slate-900">${p.name}</div><div class="text-xs text-slate-400">ID: ${p.id}</div></div>
                    </div>
                </td>
                <td class="px-6 py-4"><span class="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700">${p.category}</span></td>
                <td class="px-6 py-4 text-sm text-slate-600 font-medium">৳${Number(p.price).toFixed(2)}</td>
                <td class="px-6 py-4 text-sm font-medium">
                    ${
                        p.stock === 0
                            ? '<span class="px-2 py-1 text-xs font-bold rounded-full bg-rose-100 text-rose-700">SOLD OUT</span>'
                            : p.stock < 10
                            ? `<span class="text-rose-600">${p.stock} units — Low Stock</span>`
                            : `<span class="text-slate-600">${p.stock} units</span>`
                    }
                </td>
                <td class="px-6 py-4 text-right text-sm font-medium space-x-3">
                    <button data-id="${p.id}" class="edit-product-btn text-indigo-600 hover:text-indigo-900">Edit</button>
                    <button data-id="${p.id}" class="delete-product-btn text-rose-400 hover:text-rose-600">Delete</button>
                </td>
            </tr>`
            )
            .join('');

        document.querySelectorAll('.edit-product-btn').forEach((btn) => btn.addEventListener('click', () => openProductModal(Number(btn.dataset.id))));
        document.querySelectorAll('.delete-product-btn').forEach((btn) =>
            btn.addEventListener('click', async () => {
                if (!confirm('Delete this product?')) return;
                await apiFetch(`/api/admin/products/${btn.dataset.id}`, { method: 'DELETE' });
                products = products.filter((p) => p.id !== Number(btn.dataset.id));
                renderProducts();
            })
        );
    }

    function openProductModal(id) {
        const p = id ? products.find((x) => x.id === id) : {};
        document.getElementById('product-modal-title').textContent = id ? 'Edit Product' : 'Add Product';
        document.getElementById('edit-product-id').value = id || '';
        document.getElementById('product-name-input').value = p.name || '';
        document.getElementById('product-category-input').value = p.category || '';
        document.getElementById('product-price-input').value = p.price || '';
        document.getElementById('product-stock-input').value = p.stock || '';
        document.getElementById('product-description-input').value = p.description || '';
        document.getElementById('product-image-input').value = p.image || '';
        document.getElementById('product-modal').classList.remove('hidden');
    }

    document.getElementById('add-product-btn').addEventListener('click', () => openProductModal(null));
    document.getElementById('cancel-product-btn').addEventListener('click', () => document.getElementById('product-modal').classList.add('hidden'));
    document.getElementById('close-product-modal-btn').addEventListener('click', () => document.getElementById('product-modal').classList.add('hidden'));
    document.getElementById('product-modal-backdrop').addEventListener('click', () => document.getElementById('product-modal').classList.add('hidden'));

    document.getElementById('save-product-btn').addEventListener('click', async () => {
        const id = document.getElementById('edit-product-id').value;
        const payload = {
            name: document.getElementById('product-name-input').value,
            category: document.getElementById('product-category-input').value,
            price: Number(document.getElementById('product-price-input').value),
            stock: Number(document.getElementById('product-stock-input').value),
            description: document.getElementById('product-description-input').value,
            image: document.getElementById('product-image-input').value || null,
        };

        try {
            let saved;
            if (id) {
                saved = await apiFetch(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
                products = products.map((p) => (p.id === saved.id ? saved : p));
            } else {
                saved = await apiFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
                products.push(saved);
            }
            renderProducts();
            document.getElementById('product-modal').classList.add('hidden');
        } catch (e) {
            alert('Failed to save product.');
        }
    });

    document.getElementById('ai-generate-desc-btn').addEventListener('click', async () => {
        const name = document.getElementById('product-name-input').value;
        const category = document.getElementById('product-category-input').value;
        if (!name || !category) return alert('Please enter Name and Category first');
        const btn = document.getElementById('ai-generate-desc-btn');
        btn.textContent = 'Magic...';
        try {
            const { description } = await apiFetch('/api/admin/ai/generate-description', {
                method: 'POST',
                body: JSON.stringify({ name, category, features: 'High quality, durable, best value' }),
            });
            document.getElementById('product-description-input').value = description;
        } finally {
            btn.textContent = 'AI Generate';
        }
    });

    document.getElementById('ai-generate-img-btn').addEventListener('click', async () => {
        const name = document.getElementById('product-name-input').value;
        const category = document.getElementById('product-category-input').value;
        if (!name || !category) return alert('Please enter Name and Category first');
        const btn = document.getElementById('ai-generate-img-btn');
        btn.textContent = 'Gen...';
        try {
            const { url } = await apiFetch('/api/admin/ai/generate-image', {
                method: 'POST',
                body: JSON.stringify({ name, category }),
            });
            document.getElementById('product-image-input').value = url;
        } catch (e) {
            alert(e.body?.message || 'Failed to generate image. Please check API key configuration.');
        } finally {
            btn.textContent = 'AI';
        }
    });

    // --- Orders ---
    function renderOrders() {
        document.getElementById('orders-container').innerHTML = orders
            .map(
                (o) => `
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div class="flex flex-col md:flex-row justify-between md:items-center gap-4">
                    <div>
                        <div class="flex items-center gap-3 mb-1">
                            <h3 class="font-bold text-lg text-slate-900">#${o.id}</h3>
                            <span class="text-xs text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded">${new Date(o.created_at).toLocaleString()}</span>
                            <span class="text-xs px-2 py-1 rounded-full ${o.delivery_method === 'pickup' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">${o.delivery_method === 'pickup' ? 'Store Pickup' : 'Delivery'}</span>
                        </div>
                        <p class="text-slate-500 text-sm">Customer ID: <span class="font-medium text-slate-700">${o.user_id}</span></p>
                        <p class="text-slate-500 text-sm mt-1">${o.items.length} items • Total: <span class="font-bold text-indigo-600">৳${Number(o.final_total).toFixed(2)}</span></p>
                    </div>
                    <div class="flex items-center gap-4 bg-slate-50 p-2 rounded-xl">
                        <select data-id="${o.id}" class="order-status-select bg-white border-0 rounded-lg px-4 py-2 text-sm font-medium text-slate-700 shadow-sm cursor-pointer">
                            ${['Processing', 'Ready', 'Shipped', 'Delivered', 'Cancelled'].map((s) => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                    </div>
                </div>
            </div>`
            )
            .join('');

        document.querySelectorAll('.order-status-select').forEach((sel) => {
            sel.addEventListener('change', async () => {
                await apiFetch(`/api/admin/orders/${sel.dataset.id}/status`, { method: 'PUT', body: JSON.stringify({ status: sel.value }) });
                const order = orders.find((o) => o.id === Number(sel.dataset.id));
                order.status = sel.value;
            });
        });
    }

    // --- Users ---
    async function loadUsers() {
        users = await apiFetch('/api/admin/users');
        document.getElementById('users-table-body').innerHTML = users
            .map(
                (u) => `
            <tr class="hover:bg-slate-50/50">
                <td class="px-6 py-4">
                    <div class="flex items-center">
                        <div class="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">${u.name.charAt(0)}</div>
                        <div class="ml-4"><div class="text-sm font-semibold text-slate-900">${u.name}</div><div class="text-xs text-slate-400">${u.email}</div></div>
                    </div>
                </td>
                <td class="px-6 py-4"><span class="px-2 py-1 text-xs font-semibold rounded-full ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-700'}">${u.role}</span></td>
                <td class="px-6 py-4 text-sm text-slate-600 font-medium">${u.points}</td>
            </tr>`
            )
            .join('');
    }

    // --- Coupons ---
    function renderCoupons() {
        document.getElementById('coupons-grid').innerHTML = coupons
            .map(
                (c) => `
            <div class="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <p class="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">${c.discount_type === 'PERCENT' ? 'Percentage Discount' : 'Flat Discount'}</p>
                        <p class="font-mono text-xl font-bold text-slate-900 bg-slate-100 inline-block px-2 py-1 rounded">${c.code}</p>
                    </div>
                </div>
                <div class="flex justify-between items-end border-t border-slate-50 pt-4">
                    <p class="text-3xl font-bold text-slate-800">${c.discount_type === 'PERCENT' ? c.value + '%' : '৳' + c.value}<span class="text-sm font-medium text-slate-400 ml-1">OFF</span></p>
                    <button data-code="${c.code}" class="delete-coupon-btn text-rose-300 hover:text-rose-500 p-2 rounded-full">Delete</button>
                </div>
            </div>`
            )
            .join('');

        document.querySelectorAll('.delete-coupon-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
                await apiFetch(`/api/admin/coupons/${btn.dataset.code}`, { method: 'DELETE' });
                coupons = coupons.filter((c) => c.code !== btn.dataset.code);
                renderCoupons();
            });
        });
    }

    document.querySelectorAll('.coupon-type-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            couponType = btn.dataset.type;
            document.querySelectorAll('.coupon-type-btn').forEach((b) => b.classList.remove('bg-indigo-50', 'border-indigo-500', 'text-indigo-700'));
            btn.classList.add('bg-indigo-50', 'border-indigo-500', 'text-indigo-700');
        });
    });

    document.getElementById('create-coupon-btn').addEventListener('click', async () => {
        const code = document.getElementById('coupon-code-input').value.trim().toUpperCase();
        const value = Number(document.getElementById('coupon-value-input').value);
        if (!code || !value) return;
        try {
            const coupon = await apiFetch('/api/admin/coupons', { method: 'POST', body: JSON.stringify({ code, discount_type: couponType, value }) });
            coupons.push(coupon);
            renderCoupons();
            document.getElementById('coupon-code-input').value = '';
            document.getElementById('coupon-value-input').value = '';
        } catch (e) {
            alert(e.body?.message || 'Failed to create coupon.');
        }
    });

    // --- Settings ---
    document.getElementById('save-settings-btn').addEventListener('click', async () => {
        const errorBox = document.getElementById('settings-error');
        const successBox = document.getElementById('settings-success');
        errorBox.classList.add('hidden');
        successBox.classList.add('hidden');

        const newPassword = document.getElementById('settings-new-password-input').value;
        const newPasswordConfirm = document.getElementById('settings-new-password-confirm-input').value;

        try {
            await apiFetch('/api/admin/account', {
                method: 'PUT',
                body: JSON.stringify({
                    name: document.getElementById('settings-name-input').value,
                    email: document.getElementById('settings-email-input').value,
                    current_password: document.getElementById('settings-current-password-input').value,
                    new_password: newPassword || null,
                    new_password_confirmation: newPasswordConfirm || null,
                }),
            });
            successBox.classList.remove('hidden');
            document.getElementById('settings-current-password-input').value = '';
            document.getElementById('settings-new-password-input').value = '';
            document.getElementById('settings-new-password-confirm-input').value = '';
        } catch (e) {
            const firstError = e.body?.errors ? Object.values(e.body.errors)[0][0] : e.body?.message;
            errorBox.textContent = firstError || 'Failed to update account.';
            errorBox.classList.remove('hidden');
        }
    });

    // --- Stat card drill-downs ---
    function switchToTab(tabName) {
        document.querySelector(`.sidebar-btn[data-tab="${tabName}"]`).click();
    }

    document.getElementById('stat-card-orders').addEventListener('click', () => switchToTab('orders'));
    document.getElementById('stat-card-products').addEventListener('click', () => switchToTab('products'));

    document.getElementById('stat-card-revenue').addEventListener('click', async () => {
        const modal = document.getElementById('revenue-modal');
        const list = document.getElementById('revenue-breakdown-list');
        list.innerHTML = '<p class="text-center text-slate-400 py-8">Loading...</p>';
        modal.classList.remove('hidden');

        const breakdown = await apiFetch('/api/admin/stats/revenue-by-product');
        if (breakdown.length === 0) {
            list.innerHTML = '<p class="text-center text-slate-400 py-8">No sales yet.</p>';
            return;
        }
        list.innerHTML = breakdown
            .map(
                (row) => `
            <div class="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                    <p class="font-semibold text-slate-900 text-sm">${row.product_name}</p>
                    <p class="text-xs text-slate-400">${row.units_sold} units sold</p>
                </div>
                <p class="text-lg font-bold text-indigo-600">৳${row.revenue.toLocaleString()}</p>
            </div>`
            )
            .join('');
    });
    document.getElementById('close-revenue-modal-btn').addEventListener('click', () => document.getElementById('revenue-modal').classList.add('hidden'));
    document.getElementById('revenue-modal-backdrop').addEventListener('click', () => document.getElementById('revenue-modal').classList.add('hidden'));

    const orderStatusColors = {
        Delivered: 'bg-emerald-100 text-emerald-700',
        Processing: 'bg-blue-100 text-blue-700',
        Shipped: 'bg-amber-100 text-amber-700',
        Ready: 'bg-purple-100 text-purple-700',
        Cancelled: 'bg-rose-100 text-rose-700',
    };

    document.getElementById('stat-card-users').addEventListener('click', async () => {
        const modal = document.getElementById('users-modal');
        const list = document.getElementById('users-detail-list');
        list.innerHTML = '<p class="text-center text-slate-400 py-8">Loading...</p>';
        modal.classList.remove('hidden');

        const detail = await apiFetch('/api/admin/users/detail');
        if (detail.length === 0) {
            list.innerHTML = '<p class="text-center text-slate-400 py-8">No customers have registered yet.</p>';
            return;
        }
        list.innerHTML = detail
            .map(
                (u) => `
            <div class="border border-slate-100 rounded-xl overflow-hidden">
                <div class="bg-slate-50 p-4 flex justify-between items-center">
                    <div>
                        <p class="font-bold text-slate-900 text-sm">${u.name}</p>
                        <p class="text-xs text-slate-400">${u.email}</p>
                    </div>
                    <div class="text-right">
                        <p class="text-lg font-bold text-indigo-600">৳${u.total_spent.toLocaleString()}</p>
                        <p class="text-xs text-slate-400">${u.order_count} order${u.order_count === 1 ? '' : 's'} • ${u.points} pts</p>
                    </div>
                </div>
                ${
                    u.orders.length === 0
                        ? '<p class="text-xs text-slate-400 p-4">No orders placed yet.</p>'
                        : `<div class="divide-y divide-slate-50">${u.orders
                              .map(
                                  (o) => `
                            <div class="p-4 flex items-center justify-between">
                                <div>
                                    <p class="text-sm font-medium text-slate-700">#${o.id} — ${o.items.map((i) => `${i.product_name} x${i.quantity}`).join(', ')}</p>
                                    <p class="text-xs text-slate-400">${new Date(o.created_at).toLocaleDateString()} • ${o.delivery_method === 'pickup' ? 'Store Pickup' : 'Delivery'}</p>
                                </div>
                                <div class="text-right">
                                    <span class="px-2 py-1 text-xs font-semibold rounded-full ${orderStatusColors[o.status] || 'bg-slate-100 text-slate-700'}">${o.status}</span>
                                    <p class="text-sm font-bold text-slate-900 mt-1">৳${o.final_total.toLocaleString()}</p>
                                </div>
                            </div>`
                              )
                              .join('')}</div>`
                }
            </div>`
            )
            .join('');
    });
    document.getElementById('close-users-modal-btn').addEventListener('click', () => document.getElementById('users-modal').classList.add('hidden'));
    document.getElementById('users-modal-backdrop').addEventListener('click', () => document.getElementById('users-modal').classList.add('hidden'));

    // --- Init ---
    (async function init() {
        products = await apiFetch('/api/products');
        orders = await apiFetch('/api/orders');
        coupons = await apiFetch('/api/coupons');
        renderProducts();
        renderOrders();
        renderCoupons();
        loadOverview();
    })();
})();
