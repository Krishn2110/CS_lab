'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';

export const AdminSidebar = ({ onCloseMobile }) => {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    {
      label: 'System Dashboard',
      href: '/admin/dashboard',
      icon: 'dashboard',
      matchExact: true,
    },
    {
      label: 'User Directory',
      href: '/admin/users',
      icon: 'group',
      matchExact: false,
    },
    {
      label: 'Courses & Staffing',
      href: '/admin/courses',
      icon: 'school',
      matchExact: false,
    },
    {
      label: 'Runner Sandboxes',
      href: '/admin/environment',
      icon: 'terminal',
      matchExact: false,
    },
    {
      label: 'Audit & Activity Logs',
      href: '/admin/logs',
      icon: 'receipt_long',
      matchExact: false,
    },
  ];

  const handleSwitchToProf = () => {
    authService.loginAsProfessor();
    if (onCloseMobile) onCloseMobile();
    router.push('/professor/dashboard');
  };

  const handleSwitchToTA = () => {
    authService.loginAsTA();
    if (onCloseMobile) onCloseMobile();
    router.push('/ta/dashboard');
  };

  const handleSwitchToStudent = () => {
    authService.loginAsStudent();
    if (onCloseMobile) onCloseMobile();
    router.push('/student/dashboard');
  };

  return (
    <aside className="flex flex-col h-screen w-64 bg-surface border-r border-outline-variant/30 shadow-sm py-5 px-4 z-40 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-900 text-white flex items-center justify-center shadow-md font-bold shrink-0">
            <span className="material-symbols-outlined text-[22px]">admin_panel_settings</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base text-primary leading-tight">
                CS_LAB
              </span>
              <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-900 border border-purple-200">
                Admin
              </span>
            </div>
            <span className="text-[11px] text-text-muted font-medium">System Administration</span>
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

      {/* Cluster Health Pill */}
      <div className="mx-1 mb-4 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-text-muted font-medium">Cluster Status:</span>
          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Operational</span>
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-1">
        {navItems.map((item) => {
          const isActive = item.matchExact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold shadow-xs'
                  : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`material-symbols-outlined text-[20px] transition-transform duration-150 ${
                    isActive ? 'fill' : 'group-hover:translate-x-0.5'
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Role Switcher & Sign Out */}
      <div className="mt-auto border-t border-outline-variant/30 pt-3 flex flex-col gap-1">
        <button
          type="button"
          onClick={handleSwitchToProf}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-primary">psychology</span>
          <span>Switch to Faculty View</span>
        </button>
        <button
          type="button"
          onClick={handleSwitchToTA}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-secondary">assignment_ind</span>
          <span>Switch to TA View</span>
        </button>
        <button
          type="button"
          onClick={handleSwitchToStudent}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-primary">person</span>
          <span>Switch to Student View</span>
        </button>
        <Link
          href="/login"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 px-3 py-1.5 text-error hover:bg-error-container/40 transition-all rounded-lg text-xs font-medium mt-1"
        >
          <span className="material-symbols-outlined text-[17px]">logout</span>
          <span>Log Out</span>
        </Link>
      </div>
    </aside>
  );
};
