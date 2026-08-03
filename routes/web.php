<?php

use App\Http\Controllers\Admin\AdminPageController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\RegisterController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\FavoriteController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

// Auth
Route::get('/login', [LoginController::class, 'show'])->name('login');
Route::post('/login', [LoginController::class, 'login']);
Route::post('/register', [RegisterController::class, 'register'])->name('register');
Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

// Admin
Route::get('/admin/login', [AdminPageController::class, 'login'])->name('admin.login');
Route::post('/admin/login', [LoginController::class, 'adminLogin']);
Route::middleware(['auth', 'admin'])->group(function () {
    Route::get('/admin', [AdminPageController::class, 'dashboard'])->name('admin.dashboard');
});

// Store (public)
Route::get('/', [ProductController::class, 'index'])->name('home');
Route::get('/product/{product}', [ProductController::class, 'show'])->name('product.show');
Route::get('/cart', [CartController::class, 'show'])->name('cart');

// Store (requires login)
Route::middleware('auth')->group(function () {
    Route::get('/favorites', [FavoriteController::class, 'page'])->name('favorites');
    Route::get('/profile', [ProfileController::class, 'show'])->name('profile');
});

// JSON API — registered under the web middleware group (session auth, CSRF) since
// this app uses session-based auth, not token auth, for its fetch() calls.
Route::prefix('api')->group(base_path('routes/api.php'));
