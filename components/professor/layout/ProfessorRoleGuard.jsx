'use client';

import React, { useEffect, useState } from 'react';
import { LoadingState } from '@/components/ui/States';

export const ProfessorRoleGuard = ({ children }) => {
  // Start as null to show the LoadingState initially
  const [isAuthorized, setIsAuthorized] = useState(null);

  useEffect(() => {
    const checkSecurity = () => {
      const token = localStorage.getItem('auth_token');
      const userStr = localStorage.getItem('user');
      
      // If token or user data is missing, instantly deny access and redirect
      if (!token || !userStr) {
        setIsAuthorized(false);
        window.location.replace('/login');
        return;
      }

      try {
        const user = JSON.parse(userStr);
        const role = user.role.toUpperCase();
        
        // Ensure they are actually a Faculty member (checking both spelling variations)
        if (role !== 'PROFESSOR' && role !== 'PROFESHOR') {
          setIsAuthorized(false);
          window.location.replace('/login');
          return;
        }
        
        // If all checks pass, authorize and reveal the page
        setIsAuthorized(true);
      } catch (err) {
        setIsAuthorized(false);
        window.location.replace('/login');
      }
    };

    // 1. Run check immediately on mount
    checkSecurity();

    // 2. Defeat the Browser Back-Forward Cache (bfcache)
    window.addEventListener('pageshow', checkSecurity);
    
    // 3. Defeat the Next.js internal router cache
    window.addEventListener('popstate', checkSecurity);
    
    // 4. Listen for logouts in other tabs
    window.addEventListener('storage', checkSecurity);
    
    // 5. Check whenever the user switches back to this tab
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') checkSecurity();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('pageshow', checkSecurity);
      window.removeEventListener('popstate', checkSecurity);
      window.removeEventListener('storage', checkSecurity);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Show loading spinner while checking initial auth
  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Verifying faculty credentials..." />
      </div>
    );
  }

  // If they are not authorized (e.g., logged out and pressed back), render a blank screen.
  // This completely stops the professor dashboard from flashing on the screen before redirect.
  if (isAuthorized === false) {
    return <div className="min-h-screen bg-background"></div>;
  }

  return <>{children}</>;
};