'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ForgotPasswordPage() {
  // Flow states: 'email' -> 'otp' -> 'reset' -> 'success'
  const [step, setStep] = useState('email');
  
  // Form Data
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  // Helper to start the resend timer
  const startTimer = () => {
    setResendTimer(60);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Step 1: Send OTP
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('email', email);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/send_otp.php`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (data.status === 'success') {
        setStep('otp');
        startTimer();
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('otp', otp);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify_otp.php`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (data.status === 'success') {
        setStep('reset');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Network error verifying OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('otp', otp);
      formData.append('new_password', newPassword);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/reset_password.php`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      
      if (data.status === 'success') {
        setStep('success');
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError("Network error resetting password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <Link href="/login" className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-[32px]">code_blocks</span>
            <span className="font-display font-bold text-2xl tracking-tight text-text-main">
              CodeLab
            </span>
          </Link>
          <h1 className="font-display font-bold text-xl text-text-main">
            Account Recovery
          </h1>
          <p className="text-sm text-text-muted mt-1 text-center max-w-[280px]">
            {step === 'email' && "Enter your university email to receive a secure reset code."}
            {step === 'otp' && "We sent a 6-digit code to your email."}
            {step === 'reset' && "Create a strong, new password for your account."}
            {step === 'success' && "Your password has been successfully updated."}
          </p>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-outline-variant/30 shadow-2xl">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: EMAIL ENTRY */}
            {step === 'email' && (
              <motion.form
                key="email-step"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSendOtp}
                className="flex flex-col gap-4"
              >
                {error && (
                  <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs text-red-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    <span>{error}</span>
                  </div>
                )}
                
                <Input
                  label="University Email"
                  type="email"
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
                
                <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Send Reset Code'}
                </Button>

                <div className="text-center mt-4">
                  <Link href="/login" className="text-sm font-semibold text-primary hover:underline transition-all">
                    Back to Login
                  </Link>
                </div>
              </motion.form>
            )}

            {/* STEP 2: OTP VERIFICATION */}
            {step === 'otp' && (
              <motion.form
                key="otp-step"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleVerifyOtp}
                className="flex flex-col gap-4"
              >
                {error && (
                  <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs text-red-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="text-sm text-text-muted mb-2 text-center">
                  Code sent to <span className="font-semibold text-text-main">{email}</span>
                  <button type="button" onClick={() => setStep('email')} className="text-primary hover:underline ml-2">
                    (Change)
                  </button>
                </div>

                <Input
                  label="6-Digit OTP"
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Allow only numbers
                  required
                  autoFocus
                  className="text-center text-xl tracking-[0.25em] font-mono font-bold"
                />
                
                <Button type="submit" variant="primary" size="lg" className="w-full mt-2" disabled={isLoading || otp.length !== 6}>
                  {isLoading ? 'Verifying...' : 'Verify Code'}
                </Button>

                <div className="text-center mt-4">
                  <button 
                    type="button" 
                    onClick={handleSendOtp} 
                    disabled={resendTimer > 0 || isLoading}
                    className={`text-sm font-semibold transition-all ${resendTimer > 0 ? 'text-text-muted cursor-not-allowed' : 'text-primary hover:underline'}`}
                  >
                    {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Resend Code'}
                  </button>
                </div>
              </motion.form>
            )}

            {/* STEP 3: RESET PASSWORD */}
            {step === 'reset' && (
              <motion.form
                key="reset-step"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleResetPassword}
                className="flex flex-col gap-4"
              >
                {error && (
                  <div className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl text-xs text-red-400 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">error</span>
                    <span>{error}</span>
                  </div>
                )}
                
                <Input
                  label="New Password"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoFocus
                />

                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
                
                <Button type="submit" variant="primary" size="lg" className="w-full mt-4" disabled={isLoading}>
                  {isLoading ? 'Updating...' : 'Save New Password'}
                </Button>
              </motion.form>
            )}

            {/* STEP 4: SUCCESS */}
            {step === 'success' && (
              <motion.div
                key="success-step"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center gap-6 py-4"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                  <span className="material-symbols-outlined text-[40px]">task_alt</span>
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-bold text-text-main mb-2">Password Reset Successful</h3>
                  <p className="text-sm text-text-muted">
                    Your account is secure. You can now log in using your new credentials.
                  </p>
                </div>
                <Link href="/login" className="w-full">
                  <Button variant="primary" size="lg" className="w-full justify-center">
                    Proceed to Login
                  </Button>
                </Link>
              </motion.div>
            )}
            
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}