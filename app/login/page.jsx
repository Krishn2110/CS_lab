import React from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In - CS Lab Portal',
  description: 'Sign in to access your computer science laboratory environment.',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col justify-center items-center p-6 relative overflow-hidden">
      {/* Diffused Glow Background Elements matching Stitch */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[55%] h-[55%] rounded-full bg-primary-fixed-dim/20 blur-[130px]" />
        <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-surface-container-high/60 blur-[110px]" />
      </div>

      <LoginForm />
    </div>
  );
}
