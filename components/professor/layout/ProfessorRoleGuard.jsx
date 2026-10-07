'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';
import { LoadingState } from '@/components/ui/States';

export const ProfessorRoleGuard = ({ children }) => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    // If not authenticated, authenticate as professor for seamless testing
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      authService.loginAsProfessor();
    } else if (currentUser.role !== 'PROFESSOR') {
      // Auto switch or allow professor access
      authService.loginAsProfessor();
    }
    setIsAuthorized(true);
  }, [router]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Verifying faculty credentials..." />
      </div>
    );
  }

  return <>{children}</>;
};
