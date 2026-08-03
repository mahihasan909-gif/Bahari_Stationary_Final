<?php

use App\Http\Controllers\Admin\AdminAccountController;
use App\Http\Controllers\AiController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Products (public)
Route::get('/products', [ProductController::class, 'apiIndex']);
Route::get('/products/search', [ProductController::class, 'search']);
Route::get('/products/{product}', [ProductController::class, 'apiShow']);
Route::get('/coupons', [CouponController::class, 'index']);
Route::get('/coupons/{code}', [CouponController::class, 'show']);
Route::post('/ai/search', [AiController::class, 'search']);

// Authenticated (customer)
Route::middleware('auth')->group(function () {
    Route::post('/products/{product}/reviews', [ReviewController::class, 'store']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::get('/orders/{order}/activity', [OrderController::class, 'activity']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::post('/orders/{order}/received', [OrderController::class, 'markReceived']);
    Route::put('/profile', [UserController::class, 'updateProfile']);

    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites', [FavoriteController::class, 'store']);
    Route::delete('/favorites/{productId}', [FavoriteController::class, 'destroy']);
});

// Admin only
Route::middleware(['auth', 'admin'])->prefix('admin')->group(function () {
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{product}', [ProductController::class, 'update']);
    Route::delete('/products/{product}', [ProductController::class, 'destroy']);

    Route::put('/orders/{order}/status', [OrderController::class, 'updateStatus']);

    Route::post('/coupons', [CouponController::class, 'store']);
    Route::delete('/coupons/{code}', [CouponController::class, 'destroy']);

    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/detail', [UserController::class, 'usersDetail']);

    Route::get('/stats/revenue', [UserController::class, 'revenueStats']);
    Route::get('/stats/revenue-by-product', [UserController::class, 'revenueByProduct']);

    Route::put('/account', [AdminAccountController::class, 'update']);

    Route::post('/ai/generate-description', [AiController::class, 'generateDescription']);
    Route::post('/ai/generate-image', [AiController::class, 'generateImage']);
});
