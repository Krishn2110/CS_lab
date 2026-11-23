'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

export const ProfessorTopbar = ({
  title,
  subtitle,
  onOpenMobileMenu,
  actions,
}) => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    async function fetchProfile() {
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/profile.php`, {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        const data = await res.json();
        if (data.status === 'success') {
          setProfile(data.data);
        }
      } catch (err) {
        console.error("Failed to load professor profile", err);
      }
    }

    fetchProfile();
  }, []);

  // Use graceful fallbacks while the API is loading
  const name = profile?.name || 'Loading...';
  const avatarUrl = profile?.avatarUrl || 'https://api.dicebear.com/7.x/initials/svg?seed=Faculty';
  const department = profile?.department || 'CS Department';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-3 sm:px-6 md:px-8 h-16 md:h-20 w-full bg-background/90 backdrop-blur-md border-b border-outline-variant/20 gap-2">
      {/* Left Title / Mobile Toggle */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-text-muted hover:text-text-main hover:bg-surface-container-high transition-colors shrink-0"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display font-bold text-base sm:text-xl md:text-2xl text-primary tracking-tight truncate">
              {title}
            </h1>
            <span className="hidden lg:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 shrink-0">
              Faculty Panel
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-text-muted hidden sm:block mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right User Actions & Profile */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {actions && <div className="flex items-center gap-1.5 sm:gap-3">{actions}</div>}

        {/* Notifications */}
        <button
          className="relative p-1.5 sm:p-2 rounded-xl text-text-muted hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
          title="Notifications"
        >
          <span className="material-symbols-outlined text-[22px] sm:text-[24px]">notifications</span>
          <span className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 bg-error rounded-full ring-2 ring-background" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-outline-variant/30 hidden sm:block" />

        {/* Professor Profile Pill */}
        <div
          className="flex items-center gap-2 p-1 sm:p-1.5 sm:pr-3 rounded-full bg-surface hover:bg-surface-container-high border border-outline-variant/30 transition-colors shadow-xs"
        >
          <img
            src={avatarUrl}
            alt={name}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shadow-xs border border-white"
          />
          <div className="flex flex-col text-left hidden sm:flex">
            <span className="text-xs font-semibold text-text-main leading-tight truncate max-w-[120px]">
              {name}
            </span>
            <span className="text-[10px] text-primary font-medium leading-tight truncate max-w-[120px]">
              Faculty / {department}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};