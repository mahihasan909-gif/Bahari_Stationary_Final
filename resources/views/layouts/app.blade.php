<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Bahari Stationary')</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    <script>
        window.IS_AUTHENTICATED = @json(auth()->check());
        window.LOGIN_URL = @json(route('login'));
    </script>
    <style>
        body { font-family: 'Inter', system-ui, sans-serif; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        @media print { .no-print { display: none !important; } }
    </style>
</head>
<body class="min-h-screen flex flex-col bg-slate-50 selection:bg-indigo-500 selection:text-white">

<nav class="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-20 items-center">

            <div class="flex items-center gap-8 shrink-0">
                <a href="{{ route('home') }}" class="flex items-center gap-2 group">
                    <div class="bg-indigo-600 text-white p-2 rounded-xl shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-300">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-2xl font-bold text-slate-900 tracking-tight leading-none">Bahari</span>
                        <span class="text-xs font-medium text-indigo-600 tracking-wider">STATIONARY</span>
                    </div>
                </a>

                <div class="hidden md:flex items-center relative group h-full">
                    <a href="{{ route('home') }}" class="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-indigo-600 transition-colors py-2 px-3 rounded-lg hover:bg-slate-100/50">
                        Shop
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mt-0.5"><polyline points="6 9 12 15 18 9"/></svg>
                    </a>
                    <div class="absolute top-full left-0 w-64 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none group-hover:pointer-events-auto">
                        <div class="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden relative py-2">
                            @foreach (['Notebooks', 'Pens', 'Office Supplies', 'School Accessories', 'Art Supplies'] as $cat)
                                <a href="{{ route('home') }}?cat={{ urlencode($cat) }}" class="flex items-center justify-between px-6 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors">{{ $cat }}</a>
                            @endforeach
                            <div class="border-t border-slate-50 mt-1 pt-1">
                                <a href="{{ route('home') }}" class="block px-6 py-3 text-sm font-bold text-indigo-600 hover:bg-indigo-50 transition-colors">Browse All Products</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="hidden md:flex flex-1 items-center justify-end px-8 max-w-xl ml-auto relative z-40">
                <form action="{{ route('home') }}" method="GET" class="w-full relative group">
                    <input type="text" name="search" id="navbar-search" placeholder="Search notebooks, pens, art..."
                        class="w-full pl-10 pr-4 py-2.5 bg-slate-100/80 border border-slate-200/50 rounded-full focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all duration-300 focus:bg-white focus:shadow-md text-sm"
                        autocomplete="off">
                    <svg class="absolute left-3.5 top-2.5 h-5 w-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <div id="navbar-suggestions" class="hidden absolute top-full left-0 right-0 bg-white border border-slate-100 rounded-2xl shadow-xl mt-3 py-2 overflow-hidden"></div>
                </form>
            </div>

            <div class="flex items-center gap-2 sm:gap-4 pl-4">
                <a href="{{ route('favorites') }}" class="relative p-2.5 rounded-full text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors" title="My Favorites">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </a>

                <a href="{{ route('cart') }}" class="relative p-2.5 rounded-full text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                    <span id="cart-badge" class="hidden absolute top-0.5 right-0.5 inline-flex items-center justify-center w-5 h-5 text-xs font-bold leading-none text-white bg-rose-500 rounded-full shadow-sm ring-2 ring-white">0</span>
                </a>

                @auth
                    <div class="relative group z-50">
                        <button class="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full hover:bg-slate-100 transition-colors">
                            <div class="w-9 h-9 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm">
                                {{ strtoupper(substr(auth()->user()->name, 0, 1)) }}
                            </div>
                        </button>
                        <div class="absolute right-0 w-64 mt-2 origin-top-right bg-white border border-slate-100 divide-y divide-slate-100 rounded-2xl shadow-xl outline-none opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                            <div class="px-6 py-4 bg-slate-50/50 rounded-t-2xl">
                                <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
                                <p class="text-sm font-bold text-slate-900 truncate">{{ auth()->user()->name }}</p>
                                <p class="text-xs text-slate-500 truncate">{{ auth()->user()->email }}</p>
                            </div>
                            <div class="p-2">
                                <a href="{{ route('profile') }}" class="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">My Profile</a>
                                <a href="{{ route('favorites') }}" class="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">My Favorites</a>
                                @if (auth()->user()->isAdmin())
                                    <a href="{{ route('admin.dashboard') }}" class="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors">Admin Dashboard</a>
                                @endif
                            </div>
                            <div class="p-2">
                                <form method="POST" action="{{ route('logout') }}">
                                    @csrf
                                    <button type="submit" class="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 rounded-xl hover:bg-rose-50 transition-colors">Sign out</button>
                                </form>
                            </div>
                        </div>
                    </div>
                @else
                    <a href="{{ route('login') }}" class="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-lg shadow-indigo-500/20 transition-all">Login</a>
                @endauth
            </div>
        </div>
    </div>
</nav>

<main class="flex-grow pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
    @yield('content')
</main>

<footer class="bg-white border-t border-slate-200 mt-auto py-12 no-print">
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div class="col-span-1 md:col-span-2">
            <div class="flex items-center gap-2 mb-4">
                <div class="bg-indigo-600 text-white p-1.5 rounded-lg">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
                </div>
                <span class="text-xl font-bold text-slate-900">Bahari</span>
            </div>
            <p class="text-slate-500 text-sm leading-relaxed max-w-xs">
                Equipping the next generation of thinkers, creators, and learners with premium stationary and art supplies.
            </p>
        </div>
        <div>
            <h4 class="font-bold text-slate-900 mb-4">Shop</h4>
            <ul class="space-y-2 text-sm text-slate-500">
                <li><a href="{{ route('home') }}" class="hover:text-indigo-600 transition-colors">All Products</a></li>
                <li><a href="{{ route('home') }}?cat=Notebooks" class="hover:text-indigo-600 transition-colors">Notebooks</a></li>
                <li><a href="{{ route('home') }}?cat=Pens" class="hover:text-indigo-600 transition-colors">Pens</a></li>
                <li><a href="{{ route('home') }}?cat=Art+Supplies" class="hover:text-indigo-600 transition-colors">Art Supplies</a></li>
            </ul>
        </div>
        <div>
            <h4 class="font-bold text-slate-900 mb-4">Support</h4>
            <ul class="space-y-2 text-sm text-slate-500">
                <li><a href="{{ route('admin.login') }}" class="hover:text-indigo-600 transition-colors">Admin Portal</a></li>
            </ul>
        </div>
    </div>
    <div class="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-slate-100 text-center text-sm text-slate-400">
        &copy; {{ date('Y') }} Bahari Stationary. Built for the future.
    </div>
</footer>

<button id="ai-chat-toggle" class="no-print fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full bg-indigo-600 text-white shadow-xl shadow-indigo-500/30 hover:bg-indigo-700 flex items-center justify-center transition-transform hover:scale-105">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
</button>

<div id="ai-chat-panel" class="hidden no-print fixed bottom-24 right-6 z-40 w-[90vw] max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col" style="height: 480px;">
    <div class="bg-indigo-600 text-white p-4 flex items-center justify-between shrink-0">
        <div>
            <p class="font-bold">Bahari Assistant</p>
            <p class="text-xs text-indigo-200">Ask me what you're looking for</p>
        </div>
        <button id="ai-chat-close" class="p-1 hover:bg-indigo-500 rounded-lg">&times;</button>
    </div>
    <div id="ai-chat-messages" class="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
        <div class="bg-white rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-slate-700 shadow-sm w-fit max-w-[85%]">
            Hi! Tell me what stationery item you need — e.g. "do you have a school backpack?" — and I'll find it for you.
        </div>
    </div>
    <form id="ai-chat-form" class="p-3 border-t border-slate-100 flex gap-2 shrink-0">
        <input id="ai-chat-input" type="text" placeholder="Ask about a product..." autocomplete="off"
            class="flex-1 px-4 py-2.5 bg-slate-100 rounded-full text-sm outline-none focus:ring-2 focus:ring-indigo-500/30">
        <button type="submit" class="w-10 h-10 shrink-0 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
    </form>
</div>

<script src="{{ asset('js/api.js') }}"></script>
<script src="{{ asset('js/navbar.js') }}"></script>
<script src="{{ asset('js/ai-chat.js') }}"></script>
@yield('scripts')
</body>
</html>
