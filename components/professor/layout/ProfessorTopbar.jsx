'use client';

import React from 'react';
import Link from 'next/link';
import { CURRENT_PROFESSOR } from '@/lib/mock-data/users';

export const ProfessorTopbar = ({
  title,
  subtitle,
  onOpenMobileMenu,
  actions,
}) => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 md:px-8 h-20 w-full bg-background/85 backdrop-blur-md border-b border-outline-variant/20">
      {/* Left Title / Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-xl text-text-muted hover:text-text-main hover:bg-surface-container-high transition-colors"
          aria-label="Toggle navigation menu"
        >
          <span className="material-symbols-outlined text-[24px]">menu</span>
        </button>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="font-display font-bold text-xl md:text-2xl text-primary tracking-tight">
              {title}
            </h1>
            <span className="hidden lg:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
              Instructor Panel
            </span>
          </div>
          {subtitle && (
            <p className="text-xs text-text-muted hidden sm:block mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {/* Right User Actions & Profile */}
      <div className="flex items-center gap-4">
        {actions && <div className="hidden sm:flex items-center gap-3">{actions}</div>}

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl text-text-muted hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
          title="Notifications"
        >
          <span className="material-symbols-outlined text-[24px]">notifications</span>
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full ring-2 ring-background" />
        </button>

        {/* Divider */}
        <div className="h-7 w-px bg-outline-variant/30 hidden sm:block" />

        {/* Professor Profile Pill */}
        <div
          className="flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-surface hover:bg-surface-container-high border border-outline-variant/30 transition-colors shadow-xs"
        >
          <img
            src={CURRENT_PROFESSOR.avatarUrl}
            alt={CURRENT_PROFESSOR.name}
            className="w-8 h-8 rounded-full object-cover shadow-xs border border-white"
          />
          <div className="flex flex-col text-left hidden sm:flex">
            <span className="text-xs font-semibold text-text-main leading-tight">
              {CURRENT_PROFESSOR.name}
            </span>
            <span className="text-[10px] text-primary font-medium leading-tight">
              Faculty / CS Department
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
