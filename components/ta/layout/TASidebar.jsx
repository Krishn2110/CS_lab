'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';

export const TASidebar = ({ onCloseMobile }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [pendingGradingCount, setPendingGradingCount] = useState(0);
  const [openRegradeCount, setOpenRegradeCount] = useState(0);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    let isMounted = true;

    async function loadSidebarStats() {
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/ta/sidebar-stats.php`,
          { headers: getAuthHeaders() }
        );

        if (res.status === 401 || res.status === 403) {
          return;
        }

        const textData = await res.text();
        const result = JSON.parse(textData);

        if (isMounted && result.status === 'success' && result.data) {
          setAssignedCourses(result.data.assignedCourses || []);
          setPendingGradingCount(result.data.pendingGradingCount || 0);
          setOpenRegradeCount(result.data.openRegradeCount || 0);
        }
      } catch (err) {
        console.error('Failed to load TA sidebar stats', err);
      }
    }

    loadSidebarStats();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const navItems = [
    {
      label: 'Dashboard',
      href: '/ta/dashboard',
      icon: 'dashboard',
      matchExact: true,
    },
    {
      label: 'Grading Queue',
      href: '/ta/grading',
      icon: 'fact_check',
      matchExact: false,
      badge: pendingGradingCount > 0 ? pendingGradingCount : null,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    },
    {
      label: 'Regrade Appeals',
      href: '/ta/regrade',
      icon: 'rate_review',
      matchExact: false,
      badge: openRegradeCount > 0 ? openRegradeCount : null,
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    },
    {
      label: 'Assigned Courses',
      href: '/ta/courses',
      icon: 'school',
      matchExact: false,
    },
  ];

  const handleSwitchToStudent = () => {
    authService.loginAsStudent();
    if (onCloseMobile) onCloseMobile();
    router.push('/student/dashboard');
  };

  const handleSwitchToProf = () => {
    authService.loginAsProfessor();
    if (onCloseMobile) onCloseMobile();
    router.push('/professor/dashboard');
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('auth_token');

      // 1. Call the backend to invalidate the token in the database
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout.php`, {
          method: 'POST',
          headers: getAuthHeaders()
        });
      }
    } catch (err) {
      console.error('Logout API failed:', err);
    } finally {
      // 2. ALWAYS clear local storage, even if the network request fails
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');

      // 3. Close the mobile menu if it's open
      if (onCloseMobile) onCloseMobile();

      // 4. Force a hard reload to the login page to wipe React state and bfcache
      window.location.replace('/login');
    }
  };

  return (
    <aside className="flex flex-col h-screen w-64 bg-surface border-r border-outline-variant/30 shadow-sm py-5 px-4 z-40 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-2 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary text-on-secondary flex items-center justify-center shadow-md font-bold shrink-0">
            <span className="material-symbols-outlined text-[22px]">assignment_ind</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-base text-primary leading-tight">
                CS_LAB
              </span>
              <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-secondary-container text-on-secondary-container border border-secondary/20">
                TA
              </span>
            </div>
            <span className="text-[11px] text-text-muted font-medium">Teaching Assistant</span>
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

      {/* TA Assigned Scope Badge */}
      <div className="mx-1 mb-4 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30">
        <div className="flex items-center justify-between text-[11px] gap-2">
          <span className="text-text-muted font-medium shrink-0">Assigned Courses:</span>
          <span
            className="font-bold text-primary font-mono truncate max-w-[120px]"
            title={assignedCourses.length > 0 ? assignedCourses.join(', ') : 'None assigned'}
          >
            {assignedCourses.length > 0 ? assignedCourses.join(', ') : 'None'}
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
              {item.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-2xs ${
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
      <div className="px-1 my-3">
        <Link
          href="/ta/grading"
          onClick={onCloseMobile}
          className="w-full bg-primary text-on-primary py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-xs active:scale-95 duration-150"
        >
          <span className="material-symbols-outlined text-[17px]">fact_check</span>
          <span>Open Grading Queue</span>
        </Link>
      </div>

      {/* Switch Portal & Logout Links */}
      <div className="mt-auto border-t border-outline-variant/30 pt-3 flex flex-col gap-1">
       
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 text-error hover:bg-error-container/40 transition-all rounded-lg text-xs font-medium mt-1 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[17px]">logout</span>
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};