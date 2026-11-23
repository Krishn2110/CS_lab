'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/States';

export default function StudentProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [preferredLanguage, setPreferredLanguage] = useState('C++');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status State
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState(null);
  
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  // Load Initial Data
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/profile.php`, {
          headers: getAuthHeaders()
        });

        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }

        const data = await res.json();
        if (data.status === 'success') {
          setProfile(data.data);
          setName(data.data.name);
          setEmail(data.data.email);
          setDepartment(data.data.department || 'Computer Science');
        } else {
          console.error("Failed to load profile:", data.message);
        }
      } catch (err) {
        console.error("API connection error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
  }, [router]);

  // Update Profile Details
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/profile.php`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name, department })
      });
      const data = await res.json();

      if (data.status === 'success') {
        setProfileSaved(true);
        // Update local display profile
        setProfile(prev => ({ ...prev, name, department }));
        setTimeout(() => setProfileSaved(false), 3000);
      } else {
        setProfileError(data.message);
      }
    } catch (err) {
      setProfileError("Network error while saving profile.");
    }
  };

  // Update Password
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/update-password.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();

      if (data.status === 'success') {
        setPasswordSaved(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordSaved(false), 3000);
      } else {
        setPasswordError(data.message);
      }
    } catch (err) {
      setPasswordError("Network error while updating password.");
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Profile" subtitle="Loading profile data...">
        <LoadingState message="Fetching academic credentials..." />
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell title="Profile Error">
        <div className="p-8 text-center text-red-500">Failed to load profile. Please refresh.</div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Student Profile & Settings"
      subtitle="Manage your laboratory identity, academic credentials, and security preferences."
    >
      <div className="flex flex-col gap-8 max-w-4xl">
        {/* Profile Card Banner */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-primary/20 shadow-md"
          />
          <div className="flex flex-col items-center sm:items-start gap-1 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-2xl text-text-main">{profile.name}</h2>
              <Badge variant="primary" size="sm">
                {profile.role?.toUpperCase() || 'STUDENT'}
              </Badge>
            </div>
            <p className="text-xs text-text-muted">{profile.email}</p>
            <div className="flex items-center gap-3 text-xs text-text-muted mt-2 font-mono">
              <span className="px-2.5 py-0.5 rounded-md bg-surface-container-high text-primary font-semibold">
                ID: {profile.id}
              </span>
              <span>•</span>
              <span>{profile.department}</span>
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
          
          {profileError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-error flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{profileError}</span>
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
              <span>Password has been updated successfully.</span>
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