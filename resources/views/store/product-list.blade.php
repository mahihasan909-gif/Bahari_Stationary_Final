@extends('layouts.app')

@section('title', 'Bahari Stationary - Shop')

@section('content')
<div class="space-y-8" id="product-list-page">

    <div id="hero-section" class="relative rounded-3xl overflow-hidden bg-slate-900 shadow-2xl min-h-[450px] flex items-center">
        <div class="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1588072432836-e10032774350?q=80&w=2000&auto=format&fit=crop" alt="" class="w-full h-full object-cover opacity-50 mix-blend-overlay">
            <div class="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
        </div>
        <div class="relative z-10 p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 w-full">
            <div class="max-w-2xl space-y-6">
                <span class="inline-block bg-indigo-500/20 text-indigo-100 border border-indigo-400/30 backdrop-blur-md px-4 py-1.5 text-sm uppercase tracking-widest font-bold rounded-full">Back to School Sale</span>
                <h1 class="text-4xl md:text-6xl font-extrabold text-white leading-tight tracking-tight">
                    Gear Up for <br> <span class="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-indigo-400">Success.</span>
                </h1>
                <p class="text-lg text-slate-200 font-medium leading-relaxed max-w-lg">
                    From geometric backpacks to precision math sets. Discover the premium stationary collection designed for achievers.
                </p>
                <div class="flex gap-4 pt-4">
                    <button onclick="document.getElementById('product-grid').scrollIntoView({behavior:'smooth'})" class="px-8 py-3 text-base font-bold rounded-xl bg-white text-slate-900 hover:bg-indigo-50 shadow-xl">Shop Now</button>
                </div>
            </div>
        </div>
    </div>

    <div id="product-grid" class="sticky top-20 z-30 bg-white/80 backdrop-blur-lg border border-slate-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 scroll-mt-24">
        <div id="category-filters" class="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 hide-scrollbar"></div>
        <div class="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <select id="price-sort" class="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer">
                    <option value="none">Recommended</option>
                    <option value="asc">Price: Low to High</option>
                    <option value="desc">Price: High to Low</option>
                </select>
            </div>
        </div>
    </div>

    <div id="products-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
        <p class="col-span-4 text-center text-slate-400 py-12">Loading products...</p>
    </div>

</div>
@endsection

@section('scripts')
<script src="{{ asset('js/product-list.js') }}"></script>
@endsection
