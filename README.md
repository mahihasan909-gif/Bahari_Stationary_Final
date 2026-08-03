# Bahari Stationary

Stationery e-commerce site: HTML/CSS/vanilla JavaScript frontend (Blade + Tailwind CDN) on a Laravel/PHP backend, with MySQL as the primary database and MongoDB for product reviews and order activity logs.

## Stack

- **Backend**: Laravel 12 (PHP 8.2), session-based auth
- **Frontend**: Blade templates + vanilla JavaScript, Tailwind CSS via CDN, Chart.js (admin revenue chart), jsPDF (invoice download)
- **Database**: MySQL/MariaDB (users, products, orders, order_items, coupons, favorites) + MongoDB (reviews, order_activity_logs) via `mongodb/laravel-mongodb`
- **AI**: Google Gemini (admin product description/image generation, customer AI-assisted search) — optional, degrades gracefully without an API key

## Setup (XAMPP)

1. Install [XAMPP](https://www.apachefriends.org/) (PHP 8.2+, MySQL/MariaDB) and [Composer](https://getcomposer.org/).
2. Install MongoDB Community Server and the `mongodb` PHP extension (`php_mongodb.dll` for your PHP version, enabled via `extension=mongodb` in `php.ini`).
3. Start XAMPP's MySQL (and MongoDB, e.g. via its Windows service).
4. Copy `.env.example` to `.env` if it doesn't exist, and adjust `DB_*`, `MONGODB_*` as needed. Optionally set `GEMINI_API_KEY` to enable AI features.
5. Create the MySQL database: `bahari_stationary` (via phpMyAdmin or `mysql -u root -e "CREATE DATABASE bahari_stationary"`).
6. Install dependencies and set up the app:
   ```
   composer install
   php artisan key:generate
   php artisan migrate --seed
   ```
7. Run the app: `php artisan serve` (defaults to http://localhost:8000).

## Seeded accounts

- **Admin**: `admin@bahari.com` / `password` (configurable via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`, re-seed with `php artisan db:seed --class=UserSeeder`)
- Customers register via the normal `/login` page ("Sign up" link).

Admin accounts cannot self-register — only an existing admin can promote another user via the Users tab in the admin dashboard.

## Project layout

- `routes/web.php` — page routes (Blade views)
- `routes/api.php` — JSON API routes, mounted under `/api` from `web.php` (session-authenticated, not stateless)
- `app/Http/Controllers` — page + API controllers
- `app/Models` — Eloquent models (MySQL); `app/Models/Mongo` — MongoDB models (reviews, order activity logs)
- `resources/views` — Blade templates (`layouts`, `auth`, `store`, `admin`)
- `public/js` — vanilla JS powering each page (cart, product list/details, admin dashboard, etc.)
- `database/seeders` — seed data (admin user, 25 catalog products, starter coupons)
- `public/images/products` — product photos, organized by category
