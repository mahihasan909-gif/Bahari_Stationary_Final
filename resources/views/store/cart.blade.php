@extends('layouts.app')

@section('title', 'Cart - Bahari Stationary')

@section('content')
<div id="cart-page" class="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start xl:gap-x-16">
    <section class="lg:col-span-7">
        <h1 class="text-3xl font-bold text-gray-900 mb-6">Shopping Cart</h1>
        <ul id="cart-items" class="border-t border-b border-gray-200 divide-y divide-gray-200"></ul>
    </section>

    <section class="lg:col-span-5 mt-16 lg:mt-0 rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:p-8">
        <h2 class="text-lg font-medium text-gray-900">Order Summary</h2>
        <div class="mt-6 space-y-4">
            <div class="flex items-center justify-between">
                <p class="text-sm text-gray-600">Subtotal</p>
                <p id="subtotal" class="text-sm font-medium text-gray-900">৳0.00</p>
            </div>

            <div class="flex items-center space-x-2">
                <input type="text" id="coupon-input" placeholder="Coupon code" class="flex-1 rounded-md border-gray-300 shadow-sm px-3 py-2 text-sm border">
                <button id="apply-coupon-btn" class="px-4 py-2 text-sm font-medium rounded-md bg-white border border-slate-200 hover:bg-slate-50">Apply</button>
            </div>

            <div id="coupon-applied" class="hidden flex items-center justify-between text-green-600 bg-green-50 p-2 rounded-md">
                <p class="text-sm font-medium">Discount Applied</p>
                <p id="discount-amount" class="text-sm font-bold"></p>
            </div>

            <div class="border-t border-gray-200 pt-4 flex items-center justify-between">
                <p class="text-base font-medium text-gray-900">Order Total</p>
                <p id="order-total" class="text-base font-medium text-gray-900">৳0.00</p>
            </div>
        </div>

        <div class="mt-6">
            <button id="checkout-btn" class="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700">Checkout</button>
        </div>
    </section>
</div>

<div id="checkout-modal" class="hidden fixed inset-0 z-50 flex items-center justify-center p-4">
    <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" id="modal-backdrop"></div>
    <div class="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
        <div class="flex items-center justify-between border-b border-slate-100 p-5 bg-slate-50/50">
            <h3 class="text-xl font-bold text-slate-800">Checkout</h3>
            <button id="close-modal-btn" class="p-2 rounded-full text-slate-400 hover:bg-slate-200">&times;</button>
        </div>
        <form id="checkout-form" class="p-6 space-y-4">
            <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-700">Delivery Method</label>
                <div class="grid grid-cols-2 gap-4">
                    <button type="button" data-delivery="delivery" class="delivery-btn flex items-center justify-center p-4 border rounded-lg border-indigo-500 bg-indigo-50 text-indigo-700">Home Delivery</button>
                    <button type="button" data-delivery="pickup" class="delivery-btn flex items-center justify-center p-4 border rounded-lg border-gray-200">Store Pickup</button>
                </div>
            </div>

            <div id="address-field">
                <label class="block text-sm font-medium text-gray-700 mb-2">Shipping Address</label>
                <input type="text" id="address-input" required class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl">
            </div>

            <div class="space-y-2">
                <label class="block text-sm font-medium text-gray-700">Payment Method</label>
                <div class="grid grid-cols-2 gap-4">
                    <button type="button" data-payment="card" class="payment-btn flex items-center justify-center p-4 border rounded-lg border-teal-500 bg-teal-50 text-teal-700">Card</button>
                    <button type="button" data-payment="cod" class="payment-btn flex items-center justify-center p-4 border rounded-lg border-gray-200">Cash</button>
                </div>
            </div>

            <div class="pt-4 border-t">
                <p class="text-sm text-gray-500 mb-4">Total to pay: <span id="modal-total" class="font-bold text-gray-900"></span></p>
                <button type="submit" id="confirm-order-btn" class="w-full bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700">Confirm Order</button>
            </div>
        </form>
    </div>
</div>
@endsection

@section('scripts')
<script src="{{ asset('js/cart.js') }}"></script>
@endsection
