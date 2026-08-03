<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Bahari Admin</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
</head>
<body class="flex h-screen bg-slate-50 font-sans overflow-hidden">

<aside class="w-72 bg-slate-900 text-white flex flex-col border-r border-slate-800 shadow-2xl z-20">
    <div class="p-8 pb-4">
        <h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
            <div class="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white text-sm">B</div>
            Bahari<span class="text-indigo-400">Admin</span>
        </h1>
        <p class="text-slate-500 text-xs mt-2 pl-10">Management Console</p>
    </div>
    <div class="flex-1 px-4 py-6 space-y-2">
        <button data-tab="overview" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 bg-indigo-600 text-white shadow-lg">Overview</button>
        <button data-tab="products" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white">Products</button>
        <button data-tab="orders" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white">Orders</button>
        <button data-tab="users" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white">Users</button>
        <button data-tab="coupons" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white">Coupons</button>
        <button data-tab="settings" class="sidebar-btn w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-slate-400 hover:bg-slate-800 hover:text-white">Settings</button>
    </div>
    <div class="p-4 border-t border-slate-800">
        <a href="{{ route('home') }}" class="w-full flex items-center justify-center p-3 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">Back to Store</a>
        <form method="POST" action="{{ route('logout') }}" class="mt-2">
            @csrf
            <button type="submit" class="w-full flex items-center justify-center p-3 rounded-xl bg-slate-800 text-rose-300 hover:bg-slate-700 transition-colors">Sign out</button>
        </form>
    </div>
</aside>

<main class="flex-1 overflow-auto p-8 lg:p-12 relative">
    <div class="max-w-7xl mx-auto">

        <section id="tab-overview" class="tab-section space-y-8">
            <header>
                <h2 class="text-3xl font-bold text-slate-900">Dashboard Overview</h2>
                <p class="text-slate-500 mt-1">Welcome back, here's what's happening with your store today.</p>
            </header>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
                <button id="stat-card-revenue" class="text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md hover:border-indigo-200 transition-all">
                    <div class="p-4 bg-emerald-50 text-emerald-600 rounded-xl text-xl">৳</div>
                    <div><p class="text-slate-500 text-sm font-medium">Total Revenue</p><p id="stat-revenue" class="text-3xl font-bold text-slate-900">0</p></div>
                </button>
                <button id="stat-card-orders" class="text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md hover:border-indigo-200 transition-all">
                    <div class="p-4 bg-blue-50 text-blue-600 rounded-xl text-xl">#</div>
                    <div><p class="text-slate-500 text-sm font-medium">Total Orders</p><p id="stat-orders" class="text-3xl font-bold text-slate-900">0</p></div>
                </button>
                <button id="stat-card-products" class="text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md hover:border-indigo-200 transition-all">
                    <div class="p-4 bg-purple-50 text-purple-600 rounded-xl text-xl">P</div>
                    <div><p class="text-slate-500 text-sm font-medium">Products</p><p id="stat-products" class="text-3xl font-bold text-slate-900">0</p></div>
                </button>
                <button id="stat-card-users" class="text-left bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md hover:border-indigo-200 transition-all">
                    <div class="p-4 bg-amber-50 text-amber-600 rounded-xl text-xl">U</div>
                    <div><p class="text-slate-500 text-sm font-medium">Total Users</p><p id="stat-users" class="text-3xl font-bold text-slate-900">0</p></div>
                </button>
            </div>
            <div class="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 h-96">
                <h3 class="text-lg font-bold text-slate-900 mb-6">Revenue Analytics</h3>
                <canvas id="revenue-chart"></canvas>
            </div>
        </section>

        <section id="tab-products" class="tab-section hidden">
            <div class="flex justify-between items-center mb-8">
                <div>
                    <h2 class="text-3xl font-bold text-slate-900">Product Management</h2>
                    <p class="text-slate-500 mt-1">Manage inventory, prices and descriptions.</p>
                </div>
                <button id="add-product-btn" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">+ Add Product</button>
            </div>
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-100">
                    <thead class="bg-slate-50/50">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Product</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Category</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Price</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Stock</th>
                            <th class="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="products-table-body" class="bg-white divide-y divide-slate-50"></tbody>
                </table>
            </div>
        </section>

        <section id="tab-orders" class="tab-section hidden">
            <h2 class="text-3xl font-bold text-slate-900 mb-2">Order Management</h2>
            <p class="text-slate-500 mb-8">Track and update customer orders.</p>
            <div id="orders-container" class="space-y-4"></div>
        </section>

        <section id="tab-users" class="tab-section hidden">
            <h2 class="text-3xl font-bold text-slate-900 mb-2">User Management</h2>
            <p class="text-slate-500 mb-8">View registered customers. Bahari Stationary has a single admin account.</p>
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table class="min-w-full divide-y divide-slate-100">
                    <thead class="bg-slate-50/50">
                        <tr>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">User</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Role</th>
                            <th class="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Points</th>
                        </tr>
                    </thead>
                    <tbody id="users-table-body" class="bg-white divide-y divide-slate-50"></tbody>
                </table>
            </div>
        </section>

        <section id="tab-coupons" class="tab-section hidden">
            <h2 class="text-3xl font-bold text-slate-900 mb-8">Coupons & Promotions</h2>
            <div class="grid lg:grid-cols-3 gap-8">
                <div class="lg:col-span-1">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 class="font-bold text-lg text-slate-900 mb-4">Create Coupon</h3>
                        <div class="space-y-4">
                            <input id="coupon-code-input" placeholder="e.g. SALE2024" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                            <div class="grid grid-cols-2 gap-2">
                                <button data-type="PERCENT" class="coupon-type-btn py-2 text-sm font-medium rounded-lg border bg-indigo-50 border-indigo-500 text-indigo-700">Percentage (%)</button>
                                <button data-type="FIXED" class="coupon-type-btn py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-600">Fixed Amount</button>
                            </div>
                            <input id="coupon-value-input" type="number" placeholder="Value" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                            <button id="create-coupon-btn" class="w-full mt-2 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">Create Coupon</button>
                        </div>
                    </div>
                </div>
                <div id="coupons-grid" class="lg:col-span-2 grid sm:grid-cols-2 gap-4"></div>
            </div>
        </section>

        <section id="tab-settings" class="tab-section hidden">
            <h2 class="text-3xl font-bold text-slate-900 mb-2">Account Settings</h2>
            <p class="text-slate-500 mb-8">Update your admin login email and password.</p>
            <div class="max-w-lg bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div id="settings-error" class="hidden bg-rose-50 text-rose-600 p-3 rounded-lg mb-4 text-sm"></div>
                <div id="settings-success" class="hidden bg-emerald-50 text-emerald-600 p-3 rounded-lg mb-4 text-sm">Account updated successfully.</div>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Name</label>
                        <input id="settings-name-input" value="{{ auth()->user()->name }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Email (used to log in)</label>
                        <input id="settings-email-input" type="email" value="{{ auth()->user()->email }}" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                    </div>
                    <div class="pt-2 border-t border-slate-100">
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Current Password (required to save any change)</label>
                        <input id="settings-current-password-input" type="password" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">New Password <span class="text-slate-400 font-normal">(leave blank to keep current password)</span></label>
                        <input id="settings-new-password-input" type="password" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-slate-700 mb-2">Confirm New Password</label>
                        <input id="settings-new-password-confirm-input" type="password" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                    </div>
                    <button id="save-settings-btn" class="w-full mt-2 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">Save Changes</button>
                </div>
            </div>
        </section>

    </div>
</main>

<div id="product-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" id="product-modal-backdrop"></div>
    <div class="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50/50">
            <h3 id="product-modal-title" class="text-xl font-bold text-slate-800">Add Product</h3>
            <button id="close-product-modal-btn" class="p-2 rounded-full text-slate-400 hover:bg-slate-200">&times;</button>
        </div>
        <div class="p-6 space-y-5">
            <input type="hidden" id="edit-product-id">
            <div>
                <label class="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                <input id="product-name-input" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
            </div>
            <div class="grid grid-cols-2 gap-5">
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-2">Category</label>
                    <input id="product-category-input" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                </div>
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-2">Price (৳)</label>
                    <input id="product-price-input" type="number" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
                </div>
            </div>
            <div>
                <label class="block text-sm font-semibold text-slate-700 mb-2">Stock Quantity</label>
                <input id="product-stock-input" type="number" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
            </div>
            <div>
                <label class="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                <div class="relative">
                    <textarea id="product-description-input" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl h-32"></textarea>
                    <button id="ai-generate-desc-btn" class="absolute bottom-3 right-3 text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-200">AI Generate</button>
                </div>
            </div>
            <div>
                <label class="block text-sm font-semibold text-slate-700 mb-2">Product Image</label>
                <div class="relative">
                    <input id="product-image-input" class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl pr-20" placeholder="Image URL or leave empty to auto-match">
                    <button id="ai-generate-img-btn" class="absolute right-2 top-2 bottom-2 bg-indigo-600 text-white px-3 rounded-lg text-xs font-medium hover:bg-indigo-700">AI</button>
                </div>
                <p class="text-xs text-slate-400 mt-2">Tip: Clear the field and save to auto-select an image based on the product name.</p>
            </div>
            <div class="pt-6 flex justify-end space-x-3 border-t border-slate-100">
                <button id="cancel-product-btn" class="px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-semibold">Cancel</button>
                <button id="save-product-btn" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700">Save Product</button>
            </div>
        </div>
    </div>
</div>

<div id="revenue-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" id="revenue-modal-backdrop"></div>
    <div class="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 max-h-[85vh] flex flex-col">
        <div class="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50/50 shrink-0">
            <h3 class="text-xl font-bold text-slate-800">Revenue by Product</h3>
            <button id="close-revenue-modal-btn" class="p-2 rounded-full text-slate-400 hover:bg-slate-200">&times;</button>
        </div>
        <div id="revenue-breakdown-list" class="p-6 space-y-3 overflow-y-auto"></div>
    </div>
</div>

<div id="users-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" id="users-modal-backdrop"></div>
    <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100 max-h-[85vh] flex flex-col">
        <div class="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50/50 shrink-0">
            <h3 class="text-xl font-bold text-slate-800">Customer Details</h3>
            <button id="close-users-modal-btn" class="p-2 rounded-full text-slate-400 hover:bg-slate-200">&times;</button>
        </div>
        <div id="users-detail-list" class="p-6 space-y-4 overflow-y-auto"></div>
    </div>
</div>

<script src="{{ asset('js/api.js') }}"></script>
<script src="{{ asset('js/admin.js') }}"></script>
</body>
</html>
