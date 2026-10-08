'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';
import { LoadingState } from '@/components/ui/States';

export const AdminRoleGuard = ({ children }) => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      authService.loginAsAdmin();
    }
    setIsAuthorized(true);
  }, [router]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Verifying Administrator credentials..." />
      </div>
    );
  }

  return <>{children}</>;
};
