'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export const LoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        const user = result.data;
        
        // Save the authentication token and user data
        localStorage.setItem('auth_token', user.token);
        localStorage.setItem('user', JSON.stringify(user));

        // Redirect based on the role defined in your MySQL database
        const role = user.role.toLowerCase();
        if (role === 'admin') {
          router.push('/admin/dashboard');
        } else if (role === 'profeshor' || role === 'professor') {
          router.push('/professor/dashboard');
        } else if (role === 'ta') {
          router.push('/ta/dashboard');
        } else {
          router.push('/student/dashboard');
        }
      } else {
        // Display the specific error message from the PHP backend
        setError(result.message || 'Invalid email or password.');
      }
    } catch (err) {
      setError('Failed to connect to the server. Please check your connection.');
      console.error('Login Error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper for the demo buttons below to auto-fill and test
  const handleDemoLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    // You can optionally trigger handleSubmit(new Event('submit')) here automatically
  };

  return (
    <div className="w-full max-w-[440px] relative z-10 flex flex-col items-center">
      {/* Brand Header */}
      <div className="mb-8 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center shadow-md border border-white/50 mb-4">
          <span className="material-symbols-outlined text-3xl text-primary">science</span>
        </div>
        <h1 className="font-display font-bold text-3xl text-text-main mb-1 tracking-tight">
          CodeLab
        </h1>
        <p className="text-sm text-text-muted">Sign in to your LMS environment</p>
      </div>

      {/* Login Card */}
      <div className="w-full bg-surface/90 backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(6,78,78,0.06)] border border-white/60 p-8 relative overflow-hidden">
        <div className="absolute inset-0 border-t border-l border-white/50 rounded-2xl pointer-events-none" />

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
          
          {/* Error Message Display */}
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm font-medium flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-text-main mb-1.5" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                <span className="material-symbols-outlined text-[20px]">mail</span>
              </div>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full pl-11 pr-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl text-sm text-text-main placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary-container focus:border-transparent transition-all outline-none"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-semibold text-text-main mb-1.5" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-text-muted">
                <span className="material-symbols-outlined text-[20px]">lock</span>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-surface-container-lowest border border-outline-variant/50 rounded-xl text-sm text-text-main placeholder:text-text-muted/40 focus:ring-2 focus:ring-primary-container focus:border-transparent transition-all outline-none"
              />
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center justify-between text-xs mt-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded text-primary border-outline-variant/60 focus:ring-primary cursor-pointer"
              />
              <span className="text-text-muted">Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => router.push('/forgot-password')}
              className="text-primary hover:underline font-medium cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-primary-container text-on-primary-container font-semibold text-sm rounded-xl flex items-center justify-center gap-2 hover:bg-primary transition-colors duration-200 active:scale-[0.98] shadow-sm cursor-pointer disabled:opacity-50 mt-1"
          >
            {isLoading ? (
              <span className="material-symbols-outlined animate-spin text-[20px]">
                progress_activity
              </span>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

       
      </div>
    </div>
  );
};