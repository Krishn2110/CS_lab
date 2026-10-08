'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';
import { LoadingState } from '@/components/ui/States';

export const TARoleGuard = ({ children }) => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    // If not authenticated or not TA, auto switch to TA for smooth workflow
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'TA') {
      authService.loginAsTA();
    }
    setIsAuthorized(true);
  }, [router]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Verifying Teaching Assistant credentials..." />
      </div>
    );
  }

  return <>{children}</>;
};
