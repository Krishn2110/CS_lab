'use client';

import React, { useEffect, useState } from 'react';
import { LoadingState } from '../ui/States';

export const MockRoleGuard = ({ children }) => {
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('user');
      
      // If token or user data is missing, boot them to login immediately
      if (!token || !userStr) {
        window.location.replace('/login');
        return;
      }

      try {
        // You can add a specific role check here if needed:
        // const user = JSON.parse(userStr);
        // if (user.role.toUpperCase() !== 'STUDENT') { ... }
        
        setIsAuthorized(true);
      } catch (err) {
        window.location.replace('/login');
      }
    };

    // 1. Check immediately when the component mounts
    checkAuth();

    // 2. Listen for cross-tab logouts and back-button navigations (bfcache)
    window.addEventListener('storage', checkAuth);
    window.addEventListener('pageshow', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('pageshow', checkAuth);
    };
  }, []);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Verifying student access credentials..." />
      </div>
    );
  }

  return <>{children}</>;
};