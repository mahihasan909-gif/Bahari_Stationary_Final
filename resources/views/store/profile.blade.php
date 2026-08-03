@extends('layouts.app')

@section('title', 'My Profile - Bahari Stationary')

@section('content')
<div class="space-y-8" id="profile-page" data-user-name="{{ auth()->user()->name }}" data-user-email="{{ auth()->user()->email }}">
    <div class="bg-white p-6 rounded-lg shadow-sm border flex justify-between items-center">
        <div>
            <h1 class="text-2xl font-bold text-gray-900">Welcome, {{ auth()->user()->name }}</h1>
            <p class="text-gray-500">{{ auth()->user()->email }}</p>
        </div>
        <div class="text-right">
            <p class="text-sm text-gray-500">Reward Points</p>
            <p class="text-3xl font-bold text-teal-600">{{ auth()->user()->points }}</p>
        </div>
    </div>

    <div>
        <h2 class="text-xl font-bold mb-4">Order History</h2>
        <div id="orders-list" class="space-y-4">
            <p class="text-center text-slate-400 py-8">Loading...</p>
        </div>
    </div>
</div>

<div id="invoice-modal" class="hidden fixed inset-0 z-50 bg-white overflow-auto">
    <div class="max-w-3xl mx-auto p-8">
        <div class="flex justify-between items-start mb-8 border-b pb-8">
            <div>
                <h1 class="text-4xl font-bold text-teal-700">INVOICE</h1>
                <p class="text-gray-500 mt-1">Bahari Stationary</p>
            </div>
            <div class="text-right">
                <p id="invoice-order-id" class="font-bold text-xl"></p>
                <p id="invoice-date" class="text-gray-500"></p>
            </div>
        </div>

        <div class="mb-8">
            <h3 class="font-bold text-gray-700 uppercase text-xs tracking-wider mb-2">Bill To</h3>
            <p class="font-medium text-lg">{{ auth()->user()->name }}</p>
            <p id="invoice-address" class="text-gray-600"></p>
            <p class="text-gray-600">{{ auth()->user()->email }}</p>
        </div>

        <table class="w-full mb-8">
            <thead>
                <tr class="border-b-2 border-gray-200">
                    <th class="text-left py-3 text-sm font-bold text-gray-600 uppercase">Item</th>
                    <th class="text-right py-3 text-sm font-bold text-gray-600 uppercase">Price</th>
                    <th class="text-right py-3 text-sm font-bold text-gray-600 uppercase">Qty</th>
                    <th class="text-right py-3 text-sm font-bold text-gray-600 uppercase">Total</th>
                </tr>
            </thead>
            <tbody id="invoice-items"></tbody>
        </table>

        <div class="flex justify-end">
            <div class="w-64 space-y-2">
                <div class="flex justify-between text-gray-600"><span>Subtotal</span><span id="invoice-subtotal"></span></div>
                <div class="flex justify-between text-gray-600"><span>Discount</span><span id="invoice-discount"></span></div>
                <div class="flex justify-between font-bold text-xl text-teal-700 pt-2 border-t"><span>Total</span><span id="invoice-total"></span></div>
            </div>
        </div>

        <div class="fixed top-4 right-4 space-x-2 no-print">
            <button id="print-btn" class="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold">Print Invoice</button>
            <button id="download-btn" class="px-4 py-2 bg-white border border-slate-200 rounded-xl font-semibold">Download PDF</button>
            <button id="close-invoice-btn" class="px-4 py-2 bg-rose-500 text-white rounded-xl font-semibold">Close</button>
        </div>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ asset('js/profile.js') }}"></script>
@endsection
