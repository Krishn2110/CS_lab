'use client';

import React, { useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CURRENT_STUDENT } from '@/lib/mock-data/users';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

export default function StudentProfilePage() {
  const [name, setName] = useState(CURRENT_STUDENT.name);
  const [email] = useState(CURRENT_STUDENT.email);
  const [department, setDepartment] = useState(CURRENT_STUDENT.department || 'Computer Science');
  const [preferredLanguage, setPreferredLanguage] = useState('C++');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setPasswordError(null);
    setPasswordSaved(true);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordSaved(false), 3000);
  };

  return (
    <AppShell
      title="Student Profile & Settings"
      subtitle="Manage your laboratory identity, academic credentials, and security preferences."
    >
      <div className="flex flex-col gap-8 max-w-4xl">
        {/* Profile Card Banner */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <img
            src={CURRENT_STUDENT.avatarUrl}
            alt={CURRENT_STUDENT.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-primary/20 shadow-md"
          />
          <div className="flex flex-col items-center sm:items-start gap-1 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-2xl text-text-main">{name}</h2>
              <Badge variant="primary" size="sm">
                {CURRENT_STUDENT.role}
              </Badge>
            </div>
            <p className="text-xs text-text-muted">{email}</p>
            <div className="flex items-center gap-3 text-xs text-text-muted mt-2 font-mono">
              <span className="px-2.5 py-0.5 rounded-md bg-surface-container-high text-primary font-semibold">
                ID: {CURRENT_STUDENT.studentId}
              </span>
              <span>•</span>
              <span>{department}</span>
            </div>
          </div>
        </div>

        {/* Edit Profile Details */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col gap-5">
          <div>
            <h3 className="font-display font-bold text-lg text-text-main">
              Academic Information
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              Personalize your displayed laboratory identification.
            </p>
          </div>

          {profileSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-emerald-600">
                check_circle
              </span>
              <span>Profile information updated successfully.</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="University Email (Read-Only)"
              value={email}
              disabled
              className="opacity-70 cursor-not-allowed bg-surface-container-high"
            />

            <Input
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="font-medium text-xs text-on-surface">
                Preferred IDE Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full py-2.5 px-4 bg-surface-container-low border border-outline-variant/40 rounded-full text-sm text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-xs"
              >
                <option value="C++">C++ (GCC 13.2)</option>
                <option value="Python 3">Python 3 (CPython 3.12)</option>
                <option value="Java">Java (OpenJDK 21)</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button variant="primary" size="md" type="submit">
                Save Profile Changes
              </Button>
            </div>
          </form>
        </div>

        {/* Security & Password */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col gap-5">
          <div>
            <h3 className="font-display font-bold text-lg text-text-main">
              Security & Credentials
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              Update your account password for laboratory portal access.
            </p>
          </div>

          {passwordSaved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-emerald-600">
                check_circle
              </span>
              <span>Password has been updated.</span>
            </div>
          )}

          {passwordError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-error flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="flex flex-col gap-4 max-w-md">
            <Input
              label="Current Password"
              type="password"
              placeholder="••••••••"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />

            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <div className="flex justify-start pt-2">
              <Button variant="outline" size="md" type="submit">
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
