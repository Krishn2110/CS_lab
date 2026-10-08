'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { submissionService } from '@/lib/services/submissionService';
import { regradeService } from '@/lib/services/regradeService';
import { authService } from '@/lib/services/authService';

export const ProfessorSidebar = ({ onCloseMobile }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingGradingCount, setPendingGradingCount] = useState(0);
  const [openRegradeCount, setOpenRegradeCount] = useState(0);

  useEffect(() => {
    async function loadBadges() {
      try {
        const pending = await submissionService.getPendingApprovalSubmissions('all');
        setPendingGradingCount(pending.length);

        const regrades = await regradeService.getAllRegradeRequests();
        const open = regrades.filter((r) => r.status === 'OPEN' || r.status === 'IN_REVIEW');
        setOpenRegradeCount(open.length);
      } catch (err) {
        console.error('Failed to load sidebar badges', err);
      }
    }
    loadBadges();
  }, [pathname]);

  const navItems = [
    {
      label: 'Dashboard',
      href: '/professor/dashboard',
      icon: 'dashboard',
      matchExact: true,
    },
    {
      label: 'Courses',
      href: '/professor/courses',
      icon: 'school',
      matchExact: false,
    },
    {
      label: 'Assignments & Labs',
      href: '/professor/assignments',
      icon: 'assignment',
      matchExact: false,
    },
    {
      label: 'Grading & Approvals',
      href: '/professor/grading',
      icon: 'fact_check',
      matchExact: false,
      badge: pendingGradingCount > 0 ? pendingGradingCount : null,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    },
    {
      label: 'Regrade Requests',
      href: '/professor/regrade',
      icon: 'rate_review',
      matchExact: false,
      badge: openRegradeCount > 0 ? openRegradeCount : null,
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    },
  ];

  const handleSwitchToStudent = () => {
    authService.loginAsStudent();
    if (onCloseMobile) onCloseMobile();
    router.push('/student/dashboard');
  };

  return (
    <aside className="flex flex-col h-screen w-64 bg-surface border-r border-outline-variant/30 shadow-sm py-6 px-4 z-40 select-none">
      {/* Brand Header matching Stitch */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-md font-bold shrink-0">
            <span className="material-symbols-outlined text-[22px]">psychology</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base text-primary leading-tight">
                CS_LAB
              </span>
              <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                Faculty
              </span>
            </div>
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
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-xs ${
                    item.badgeColor || 'bg-primary-fixed text-primary'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick Action CTA Button */}
      <div className="px-1 my-4">
        <Link
          href="/professor/assignments/new"
          onClick={onCloseMobile}
          className="w-full bg-primary text-on-primary py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-all shadow-xs shadow-primary/20 active:scale-95 duration-150"
        >
          <span className="material-symbols-outlined text-[18px]">add_circle</span>
          <span>Create Lab Assignment</span>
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
            authService.loginAsAdmin();
            if (onCloseMobile) onCloseMobile();
            router.push('/admin/dashboard');
          }}
          className="flex items-center gap-2.5 px-3 py-1.5 text-text-muted hover:text-text-main hover:bg-surface-container-high transition-all rounded-lg text-xs font-medium cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px] text-purple-700">admin_panel_settings</span>
          <span>Switch to Admin View</span>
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
