
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { StoreLayout } from './components/StoreLayout';
import { ProductList } from './pages/store/ProductList';
import { ProductDetails } from './pages/store/ProductDetails';
import { CartCheckout } from './pages/store/CartCheckout';
import { UserProfile } from './pages/store/UserProfile';
import { FavoritesPage } from './pages/store/FavoritesPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminLogin } from './pages/admin/AdminLogin';
import { Input, Button } from './components/UIComponents';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const { login, register } = useStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let success = false;
    if (isLogin) {
      success = await login(email, password);
    } else {
      success = await register(name, email, password);
    }
    
    if (success) {
      window.history.back();
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-md p-8">
        <h2 className="text-2xl font-bold text-center mb-6">{isLogin ? 'Login to Bahari' : 'Create Account'}</h2>
        
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} required />}
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          
          <Button type="submit" className="w-full">{isLogin ? 'Login' : 'Sign Up'}</Button>
        </form>

        <div className="mt-4 text-center">
           <button onClick={() => setIsLogin(!isLogin)} className="text-sm text-teal-600 hover:underline">
             {isLogin ? "Don't have an account? Sign up" : "Already have an account? Login"}
           </button>
        </div>
        
        <div className="mt-6 border-t pt-4 text-xs text-gray-500">
           <p className="font-bold">Demo User:</p>
           <p>User: user@bahari.com / password</p>
           <p className="mt-2 text-indigo-500">For Admin access, go to <a href="#/admin" className="underline">/admin</a></p>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <StoreProvider>
      <Router>
        <Routes>
          {/* Public Store Routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Store Layout Routes */}
          <Route path="/" element={<StoreLayout />}>
            <Route index element={<ProductList />} />
            <Route path="product/:id" element={<ProductDetails />} />
            <Route path="cart" element={<CartCheckout />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>
        </Routes>
      </Router>
    </StoreProvider>
  );
};

export default App;
