@extends('layouts.app')

@section('title', $product->name . ' - Bahari Stationary')

@section('content')
<div class="max-w-7xl mx-auto" id="product-details-page" data-id="{{ $product->id }}">
    <a href="{{ route('home') }}" class="group flex items-center text-slate-500 hover:text-indigo-600 mb-8 transition-colors font-medium w-fit">
        <div class="p-2 bg-white border border-slate-200 rounded-full mr-3">&larr;</div>
        Back to store
    </a>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
        <div class="space-y-6">
            <div class="aspect-square bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 p-8 flex items-center justify-center">
                <img src="{{ $product->image }}" alt="{{ $product->name }}" class="w-full h-full object-contain">
            </div>
        </div>

        <div class="flex flex-col">
            <div class="mb-6">
                <span class="inline-block bg-indigo-50 text-indigo-700 border border-indigo-200 text-sm py-1 px-3 uppercase tracking-wider rounded-full mb-4">{{ $product->category }}</span>
                @if ($product->stock > 0 && $product->stock < 10)
                    <span class="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-sm py-1 px-3 rounded-full mb-4 ml-2">Low Stock</span>
                @endif
                <h1 class="text-4xl lg:text-5xl font-extrabold text-slate-900 mb-4 leading-tight">{{ $product->name }}</h1>
                <div class="flex items-center gap-4">
                    <div class="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-100">
                        <span id="rating-stars" class="font-bold text-amber-700">{{ number_format($product->rating, 1) }} ★</span>
                    </div>
                    <a href="#reviews" class="text-sm font-medium text-slate-500 hover:text-indigo-600 underline">
                        Read <span id="review-count">0</span> reviews
                    </a>
                </div>
            </div>

            <div class="prose prose-slate prose-lg text-slate-600 mb-8 leading-relaxed">
                <p>{{ $product->description }}</p>
            </div>

            <div class="bg-slate-50 border border-slate-100 rounded-2xl p-6 mb-8 space-y-4">
                <div class="flex items-end justify-between">
                    <div>
                        <p class="text-sm font-medium text-slate-500 mb-1">Total Price</p>
                        <div class="flex items-baseline gap-2">
                            <span class="text-4xl font-bold text-slate-900">৳{{ $product->price }}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold {{ $product->stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700' }}">
                            {{ $product->stock > 0 ? 'In Stock' : 'Out of Stock' }}
                        </div>
                    </div>
                </div>
                <button id="add-to-cart-btn" {{ $product->stock === 0 ? 'disabled' : '' }}
                    class="w-full text-lg font-semibold py-4 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 disabled:opacity-60">
                    {{ $product->stock > 0 ? 'Add to Cart' : 'Notify Me' }}
                </button>
            </div>
        </div>
    </div>

    <div id="reviews" class="mt-24 border-t border-slate-200 pt-16">
        <div class="flex items-center justify-between mb-8">
            <h2 class="text-3xl font-bold text-slate-900">Customer Reviews</h2>
            @auth
                <button id="write-review-btn" class="px-4 py-2 border-2 border-indigo-500 text-indigo-600 hover:bg-indigo-50 rounded-xl text-sm font-semibold">Write a Review</button>
            @endauth
        </div>

        <div id="review-form" class="hidden bg-white border border-slate-200 rounded-2xl p-6 mb-8 space-y-4">
            <div>
                <label class="block text-sm font-medium mb-1">Rating</label>
                <div id="star-picker" class="flex space-x-1"></div>
                <input type="hidden" id="review-rating" value="5">
            </div>
            <div>
                <label class="block text-sm font-medium mb-1">Comment</label>
                <textarea id="review-comment" class="w-full border rounded-lg p-2" rows="4"></textarea>
            </div>
            <button id="submit-review-btn" class="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700">Submit Review</button>
        </div>

        <div id="reviews-list" class="grid md:grid-cols-2 gap-6">
            <p class="col-span-2 text-center text-slate-400 py-12">Loading reviews...</p>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ asset('js/product-details.js') }}"></script>
@endsection
