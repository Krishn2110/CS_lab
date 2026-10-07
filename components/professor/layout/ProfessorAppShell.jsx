'use client';

import React, { useState } from 'react';
import { ProfessorSidebar } from './ProfessorSidebar';
import { ProfessorTopbar } from './ProfessorTopbar';

export const ProfessorAppShell = ({
  title,
  subtitle,
  actions,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row w-full">
      {/* Desktop Professor Sidebar (Sticky) */}
      <div className="hidden md:block w-64 shrink-0 h-screen sticky top-0 z-40">
        <ProfessorSidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-surface h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <ProfessorSidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <ProfessorTopbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-3.5 sm:p-6 md:p-8 w-full max-w-7xl mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};
