<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Login - Bahari Stationary</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center bg-gray-100 p-4">
    <div class="max-w-md w-full bg-white rounded-xl shadow-md p-8">
        <h2 class="text-2xl font-bold text-center mb-6" id="form-title">Login to Bahari</h2>

        @if ($errors->any())
            <div class="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center">{{ $errors->first() }}</div>
        @endif

        <form method="POST" action="{{ route('login') }}" id="login-form" class="space-y-4">
            @csrf
            <div class="mb-5">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <input type="email" name="email" required value="{{ old('email') }}"
                    class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            </div>
            <div class="mb-5">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <input type="password" name="password" required
                    class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            </div>
            <button type="submit" class="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-500/30">Login</button>
        </form>

        <form method="POST" action="{{ route('register') }}" id="register-form" class="space-y-4 hidden">
            @csrf
            <div class="mb-5">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                <input type="text" name="name" required
                    class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            </div>
            <div class="mb-5">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                <input type="email" name="email" required
                    class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            </div>
            <div class="mb-5">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                <input type="password" name="password" required minlength="6"
                    class="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50">
            </div>
            <button type="submit" class="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-500/30">Sign Up</button>
        </form>

        <div class="mt-4 text-center">
            <button type="button" id="toggle-form" class="text-sm text-teal-600 hover:underline">Don't have an account? Sign up</button>
        </div>

        <div class="mt-6 border-t pt-4 text-xs text-gray-500">
            <p class="font-bold">Demo User:</p>
            <p>User: admin@bahari.com / password (admin — use Admin Portal link below)</p>
            <p class="mt-2 text-indigo-500">For Admin access, go to <a href="{{ route('admin.login') }}" class="underline">Admin Portal</a></p>
        </div>
    </div>

    <script>
        const toggleBtn = document.getElementById('toggle-form');
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const title = document.getElementById('form-title');
        let isLogin = true;

        toggleBtn.addEventListener('click', () => {
            isLogin = !isLogin;
            loginForm.classList.toggle('hidden', !isLogin);
            registerForm.classList.toggle('hidden', isLogin);
            title.textContent = isLogin ? 'Login to Bahari' : 'Create Account';
            toggleBtn.textContent = isLogin ? "Don't have an account? Sign up" : 'Already have an account? Login';
        });
    </script>
</body>
</html>
