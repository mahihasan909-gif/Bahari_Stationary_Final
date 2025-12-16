import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { Shield, Lock, Mail, Key, User } from 'lucide-react';
import { AuthAPI } from '../../services/api';

export const AdminLogin = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useStore();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Attempt Login
    const success = await login(email, password);
    if (success) {
        // Check role after login in a real app, but login() stores user in context
        // We will do a quick check by reading from storage or context if possible, 
        // but for now, rely on dashboard to redirect if not admin.
        // Or better:
        const user = await AuthAPI.login(email, password);
        if (user && user.role === 'ADMIN') {
            navigate('/admin');
        } else {
            setError('Access Denied. Not an Admin account.');
        }
    } else {
        setError('Invalid credentials.');
    }
    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      setLoading(true);

      try {
          const user = await AuthAPI.registerAdmin(name, email, password, secret);
          if (user) {
              await login(email, password);
              navigate('/admin');
          }
      } catch (err: any) {
          setError(err.message || 'Registration failed');
      }
      setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        {/* Background Patterns */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-indigo-900/20 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-full h-full bg-blue-900/10 rounded-full blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 p-8 rounded-2xl w-full max-w-md shadow-2xl relative z-10">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
                    <Shield size={32} className="text-white" />
                </div>
                <h1 className="text-2xl font-bold text-white tracking-wide">Admin Portal</h1>
                <p className="text-slate-400 text-sm mt-1">{isRegistering ? 'Secure System Setup' : 'Authorized Personnel Only'}</p>
            </div>

            {error && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-3 rounded-xl mb-6 text-sm text-center">
                    {error}
                </div>
            )}

            <form onSubmit={isRegistering ? handleRegister : handleLogin} className="space-y-4">
                {isRegistering && (
                    <div className="relative group">
                        <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Admin Name"
                            className="w-full bg-slate-900/50 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />
                    </div>
                )}

                <div className="relative group">
                    <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input 
                        type="email" 
                        placeholder="Admin Email"
                        className="w-full bg-slate-900/50 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div className="relative group">
                    <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input 
                        type="password" 
                        placeholder="Password"
                        className="w-full bg-slate-900/50 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                </div>

                {isRegistering && (
                    <div className="relative group">
                        <Key className="absolute left-4 top-3.5 h-5 w-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="System Secret Key"
                            className="w-full bg-slate-900/50 border border-slate-700 text-white pl-12 pr-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
                            value={secret}
                            onChange={e => setSecret(e.target.value)}
                            required
                        />
                        <p className="text-xs text-slate-500 mt-2 text-right">Hint: BAHARI2024</p>
                    </div>
                )}

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        isRegistering ? 'Create Admin Account' : 'Access Dashboard'
                    )}
                </button>
            </form>

            <div className="mt-8 text-center">
                <button 
                    onClick={() => setIsRegistering(!isRegistering)}
                    className="text-slate-400 hover:text-white text-sm transition-colors hover:underline"
                >
                    {isRegistering ? 'Already have an account? Login' : 'Create new Admin account'}
                </button>
            </div>
        </div>
    </div>
  );
};