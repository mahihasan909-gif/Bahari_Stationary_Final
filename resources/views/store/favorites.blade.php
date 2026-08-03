@extends('layouts.app')

@section('title', 'My Favorites - Bahari Stationary')

@section('content')
<div class="max-w-5xl mx-auto space-y-8">
    <div class="flex flex-col sm:flex-row justify-between items-end border-b border-slate-200 pb-6 gap-4">
        <div>
            <h1 class="text-3xl font-bold text-slate-900 flex items-center gap-3">
                My Favorites
                <span id="fav-count" class="bg-rose-100 text-rose-600 text-sm font-bold px-3 py-1 rounded-full">0</span>
            </h1>
            <p class="text-slate-500 mt-1">Manage your saved items and quick-buy your essentials.</p>
        </div>
        <button id="add-all-btn" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 w-full sm:w-auto">Add All to Cart</button>
    </div>

    <div id="favorites-list" class="space-y-4">
        <p class="text-center text-slate-400 py-12">Loading...</p>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ asset('js/favorites.js') }}"></script>
@endsection
