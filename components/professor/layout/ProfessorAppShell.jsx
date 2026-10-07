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
    <div className="min-h-screen bg-background flex flex-col">
      {/* Desktop Professor Sidebar (Fixed) */}
      <div className="hidden md:block fixed left-0 top-0 h-screen w-64 z-40">
        <ProfessorSidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 bg-surface h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <ProfessorSidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-w-0">
        <ProfessorTopbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
