'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const Sidebar = ({ onCloseMobile }) => {
  const pathname = usePathname();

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
      <div className="flex items-center gap-3 px-2 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-inner font-bold">
          <span className="material-symbols-outlined text-[22px]">school</span>
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-base text-primary leading-tight">
            CS_LAB
          </span>
          <span className="text-[11px] text-text-muted font-medium">Department of CS</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1.5">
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

      {/* Quick Switch to Professor View */}
      <div className="px-1 mb-3">
        <Link
          href="/professor/dashboard"
          onClick={onCloseMobile}
          className="w-full bg-surface-container-high hover:bg-surface-container-highest text-text-main py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 border border-outline-variant/30 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[16px] text-primary">psychology</span>
          <span>Professor Portal</span>
        </Link>
      </div>

      {/* Footer Links */}
      <div className="mt-auto border-t border-outline-variant/30 pt-4 flex flex-col gap-1">
        <Link
          href="/student/profile"
          onClick={onCloseMobile}
          className="flex items-center gap-3 px-4 py-2.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-xl text-xs font-medium"
        >
          <span className="material-symbols-outlined text-[18px]">settings</span>
          <span>Settings</span>
        </Link>
        <Link
          href="/login"
          onClick={onCloseMobile}
          className="flex items-center gap-3 px-4 py-2.5 text-error hover:bg-error-container/40 transition-all rounded-xl text-xs font-medium"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Log Out</span>
        </Link>
      </div>
    </aside>
  );
};
