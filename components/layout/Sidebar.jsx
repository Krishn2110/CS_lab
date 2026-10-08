'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';

export const Sidebar = ({ onCloseMobile }) => {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    {
      label: 'Dashboard',
      href: '/student/dashboard',
      icon: 'dashboard',
      matchExact: true,
    },
    {
      label: 'Courses',
      href: '/student/courses',
      icon: 'school',
      matchExact: false,
    },
    {
      label: 'Submissions',
      href: '/student/submissions',
      icon: 'upload_file',
      matchExact: false,
    },
    {
      label: 'Profile',
      href: '/student/profile',
      icon: 'person',
      matchExact: true,
    },
  ];

  return (
    <aside className="flex flex-col h-screen w-64 bg-surface border-r border-outline-variant/30 shadow-sm py-6 px-4 z-40 select-none">
      {/* Brand Header matching Stitch */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-inner font-bold shrink-0">
            <span className="material-symbols-outlined text-[22px]">school</span>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base text-primary leading-tight">
              CS_LAB
            </span>
            <span className="text-[11px] text-text-muted font-medium">Department of CS</span>
          </div>
        </div>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container-high transition-colors"
            aria-label="Close menu"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = item.matchExact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold shadow-sm'
                  : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] transition-transform duration-150 ${
                  isActive ? 'fill' : 'group-hover:translate-x-0.5'
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Quick Action CTA Button */}
      <div className="px-1 my-4">
        <Link
          href="/student/courses/course-cs301/assignments/asg-lab-4/ide?problemId=prob-two-sum"
          onClick={onCloseMobile}
          className="w-full bg-primary text-on-primary py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm active:scale-95 duration-150"
        >
          <span className="material-symbols-outlined text-[16px]">code</span>
          <span>Open Online IDE</span>
        </Link>
      </div>

      {/* Footer Links */}
      <div className="mt-auto border-t border-outline-variant/30 pt-3 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => {
            authService.loginAsTA();
            if (onCloseMobile) onCloseMobile();
            router.push('/ta/dashboard');
          }}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-secondary">assignment_ind</span>
          <span>Switch to TA View</span>
        </button>
        <button
          type="button"
          onClick={() => {
            authService.loginAsProfessor();
            if (onCloseMobile) onCloseMobile();
            router.push('/professor/dashboard');
          }}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-primary">psychology</span>
          <span>Switch to Faculty View</span>
        </button>
        <button
          type="button"
          onClick={() => {
            authService.loginAsAdmin();
            if (onCloseMobile) onCloseMobile();
            router.push('/admin/dashboard');
          }}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-purple-700">admin_panel_settings</span>
          <span>Switch to Admin View</span>
        </button>
        <Link
          href="/student/profile"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium"
        >
          <span className="material-symbols-outlined text-[17px]">settings</span>
          <span>Settings</span>
        </Link>
        <Link
          href="/login"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 px-3 py-1.5 text-error hover:bg-error-container/40 transition-all rounded-lg text-xs font-medium mt-0.5"
        >
          <span className="material-symbols-outlined text-[17px]">logout</span>
          <span>Log Out</span>
        </Link>
      </div>
    </aside>
  );
};
