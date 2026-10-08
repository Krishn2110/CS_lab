'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';

export const LoginForm = () => {
  const router = useRouter();
  const [email, setEmail] = useState('netid@university.edu');
  const [password, setPassword] = useState('password123');
  const [remember, setRemember] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const user = authService.login(email);
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else if (user.role === 'PROFESSOR') {
        router.push('/professor/dashboard');
      } else if (user.role === 'TA') {
        router.push('/ta/dashboard');
      } else {
        router.push('/student/dashboard');
      }
    }, 400);
  };

  return (
    <div className="w-full max-w-[440px] relative z-10 flex flex-col items-center">
      {/* Brand Header */}
      <div className="mb-8 text-center flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center shadow-md border border-white/50 mb-4">
          <span className="material-symbols-outlined text-3xl text-primary">science</span>
        </div>
        <h1 className="font-display font-bold text-3xl text-text-main mb-1 tracking-tight">
          CS Lab
        </h1>
        <p className="text-sm text-text-muted">Sign in to your laboratory environment</p>
      </div>

      {/* Login Card */}
      <div className="w-full bg-surface/90 backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(6,78,78,0.06)] border border-white/60 p-8 relative overflow-hidden">
        <div className="absolute inset-0 border-t border-l border-white/50 rounded-2xl pointer-events-none" />

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative z-10">
          {/* Email Field */}
          <div>
            <label className="block text-xs font-semibold text-text-main mb-1.5" htmlFor="email">
              University Email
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
                placeholder="netid@university.edu"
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

        {/* Quick Demo Role Switcher */}
        <div className="mt-6 pt-5 border-t border-outline-variant/30 flex flex-col gap-2 relative z-10">
          <p className="text-[11px] font-semibold text-text-muted text-center uppercase tracking-wider">
            Quick Demo Sign In
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                authService.loginAsStudent();
                router.push('/student/dashboard');
              }}
              className="px-2 py-2 text-xs font-semibold rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-main flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer border border-outline-variant/30 text-center"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">person</span>
              <span>Student</span>
            </button>
            <button
              type="button"
              onClick={() => {
                authService.loginAsProfessor();
                router.push('/professor/dashboard');
              }}
              className="px-2 py-2 text-xs font-semibold rounded-lg bg-primary-container/20 hover:bg-primary-container/30 text-primary flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer border border-primary/20 text-center"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">psychology</span>
              <span>Faculty</span>
            </button>
            <button
              type="button"
              onClick={() => {
                authService.loginAsTA();
                router.push('/ta/dashboard');
              }}
              className="px-2 py-2 text-xs font-semibold rounded-lg bg-secondary-container/30 hover:bg-secondary-container/40 text-on-secondary-container flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer border border-outline-variant/40 text-center"
            >
              <span className="material-symbols-outlined text-[16px] text-secondary">assignment_ind</span>
              <span>TA</span>
            </button>
            <button
              type="button"
              onClick={() => {
                authService.loginAsAdmin();
                router.push('/admin/dashboard');
              }}
              className="px-2 py-2 text-xs font-semibold rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-900 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer border border-purple-200 text-center"
            >
              <span className="material-symbols-outlined text-[16px] text-purple-700">admin_panel_settings</span>
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <div className="mt-8 text-center text-xs text-text-muted">
        Need access?{' '}
        <span className="text-primary font-medium hover:underline cursor-pointer">
          Contact Admin
        </span>
      </div>
    </div>
  );
};
