'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminRoleGuard } from '@/components/admin/layout/AdminRoleGuard';
import { AdminAppShell } from '@/components/admin/layout/AdminAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [envConfig, setEnvConfig] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [toastMsg, setToastMsg] = useState('');
  const [adminUser, setAdminUser] = useState({ name: 'Admin', title: 'System Administrator' });

  // Fetch the Bearer token dynamically
  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    // 1. Get logged-in admin data from local storage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setAdminUser({ name: parsedUser.name, title: 'System Administrator' });
    }

    // 2. Fetch Dashboard Data from PHP API
    async function loadData() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/dashboard.php`, {
          method: 'GET',
          headers: getAuthHeaders()
        });

        if (response.status === 401 || response.status === 403) {
           router.push('/login'); // Redirect if token is expired or not admin
           return;
        }

        const result = await response.json();
        
        if (result.status === 'success') {
          setUsers(result.data.users);
          setCourses(result.data.courses);
          setSubmissions(result.data.submissions);
          setEnvConfig(result.data.envConfig);
          setAuditLogs(result.data.auditLogs);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleToggleMaintenance = async () => {
    if (!envConfig) return;
    const newStatus = !envConfig.maintenanceMode;
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/dashboard.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ maintenanceMode: newStatus })
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        // Update local state with the new config
        setEnvConfig(prev => ({ ...prev, maintenanceMode: result.data.maintenanceMode }));
        setToastMsg(
          result.data.maintenanceMode
            ? 'Maintenance mode enabled. Student submissions paused.'
            : 'Maintenance mode disabled. Normal operations resumed.'
        );
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error('Failed to toggle maintenance mode', err);
    }
  };

  if (loading) {
    return (
      <AdminRoleGuard>
        <AdminAppShell title="System Dashboard" subtitle="Loading metrics...">
          <LoadingState message="Fetching system telemetry and directory state..." />
        </AdminAppShell>
      </AdminRoleGuard>
    );
  }

  const studentCount = users.filter((u) => u.role === 'STUDENT').length;
  const facultyCount = users.filter((u) => u.role === 'PROFESSOR').length;
  const taCount = users.filter((u) => u.role === 'TA').length;

  return (
    <AdminRoleGuard>
      <AdminAppShell
        title="System Administration & Operations"
        subtitle={`Welcome, ${adminUser.name}\n${adminUser.title}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/admin/users">
              <Button size="sm" variant="primary" icon="person_add">
                Manage Directory
              </Button>
            </Link>
            <Link href="/admin/environment">
              <Button size="sm" variant="secondary" icon="tune">
                Runner Config
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-700 text-lg">info</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-purple-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Top Hero Overview Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/10 via-surface-container to-primary/10 p-5 sm:p-6 border border-outline-variant/30 shadow-xs">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-800 text-xl">
                    admin_panel_settings
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-900">
                    CS Lab Core Infrastructure
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-text-main">
                  Computing Laboratory Control Plane
                </h2>
                <p className="text-xs sm:text-sm text-text-muted">
                  Oversee user directories, faculty and TA allocations, compiler sandbox constraints, and system audit telemetries across all academic sections.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleMaintenance}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                    envConfig?.maintenanceMode
                      ? 'bg-amber-500 text-white border-amber-600 hover:bg-amber-600'
                      : 'bg-surface hover:bg-surface-container-high text-text-main border-outline-variant/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {envConfig?.maintenanceMode ? 'build_circle' : 'offline_bolt'}
                  </span>
                  <span>
                    {envConfig?.maintenanceMode ? 'Maintenance Active' : 'Toggle Maintenance'}
                  </span>
                </button>
                <Link href="/admin/logs">
                  <Button variant="secondary" size="sm" icon="receipt_long">
                    Audit Trail
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Core System Telemetry Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Card 1: Total Users */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-purple-300 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Registered Users
                </span>
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-800 flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">group</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-text-main">
                  {users.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">accounts</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2 flex items-center justify-between">
                <span>{studentCount} Students</span>
                <span>•</span>
                <span>{facultyCount} Faculty</span>
                <span>•</span>
                <span>{taCount} TAs</span>
              </p>
            </Card>

            {/* Card 2: Active Courses */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-primary/40 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Active Sections
                </span>
                <div className="w-8 h-8 rounded-lg bg-primary-container/30 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">school</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-primary">
                  {courses.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">courses</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                Fall 2026 Academic Term
              </p>
            </Card>

            {/* Card 3: Code Runner Cluster */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-emerald-300 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Execution Sandboxes
                </span>
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">terminal</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-emerald-700">
                  4/4
                </span>
                <span className="text-[11px] text-text-muted font-medium">runners active</span>
              </div>
              <p className="text-[11px] text-emerald-700 mt-2 border-t border-outline-variant/20 pt-2 flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Cluster load: 18% nominal</span>
              </p>
            </Card>

            {/* Card 4: Total Submissions Processed */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-secondary/40 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Processed Submissions
                </span>
                <div className="w-8 h-8 rounded-lg bg-secondary-container/30 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">fact_check</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-secondary">
                  {submissions.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">evaluated</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                Automated test telemetries logged
              </p>
            </Card>
          </div>

          {/* Middle Two-Column Grid: Cluster Health & Course Staffing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left 6 Columns: Runner Sandboxes & Compiler Telemetry */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                    Sandbox Runtimes &amp; Limits
                  </h3>
                  <p className="text-xs text-text-muted">
                    Execution memory limits and compiler timeout policies
                  </p>
                </div>
                <Link
                  href="/admin/environment"
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
                >
                  <span>Configure</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </Link>
              </div>

              <div className="space-y-3">
                {envConfig?.runtimes?.map((rt) => (
                  <Card
                    key={rt.id}
                    className="p-4 flex items-center justify-between border-outline-variant/30 bg-surface shadow-2xs hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                          rt.enabled
                            ? 'bg-primary-container text-on-primary-container'
                            : 'bg-surface-container-high text-text-muted'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {rt.id === 'cpp'
                            ? 'code'
                            : rt.id === 'python'
                            ? 'terminal'
                            : rt.id === 'java'
                            ? 'coffee'
                            : 'memory'}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs sm:text-sm text-text-main">
                            {rt.name}
                          </h4>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                              rt.enabled
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {rt.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-muted font-mono mt-0.5">
                          Timeout: {rt.timeoutMs}ms • Max RAM: {rt.memoryMb}MB
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-mono text-text-muted block">
                        v{rt.version}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right 6 Columns: Course Staff Allocations */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                    Course Staff Allocations
                  </h3>
                  <p className="text-xs text-text-muted">
                    Faculty instructors and assigned teaching assistants
                  </p>
                </div>
                <Link
                  href="/admin/courses"
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5"
                >
                  <span>All Courses</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </Link>
              </div>

              <div className="space-y-3">
                {courses.length === 0 ? (
                    <div className="p-8 text-center text-text-muted text-sm border border-dashed border-outline-variant/50 rounded-xl">
                      No courses found in database.
                    </div>
                ) : (
                  courses.map((course) => (
                    <Card
                      key={course.id}
                      className="p-4 border-outline-variant/30 bg-surface shadow-2xs hover:border-primary/30 transition-all flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                              {course.code}
                            </span>
                            <span className="font-semibold text-xs text-text-main">
                              {course.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-text-muted">
                            Faculty Lead: <strong className="text-text-main">{course.instructor}</strong>
                          </p>
                        </div>
                        <span className="text-xs font-mono font-semibold text-primary shrink-0">
                          {course.enrolledCount} enrolled
                        </span>
                      </div>

                      <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between text-[11px]">
                        <span className="text-text-muted">
                          Assigned TAs:{' '}
                          <span className="text-text-main font-medium">
                            Assigned on demand
                          </span>
                        </span>
                        <Link
                          href={`/admin/courses`}
                          className="text-primary hover:underline font-medium"
                        >
                          Edit Staff
                        </Link>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent System Audit Logs Table */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                  Recent System Audit Events
                </h3>
                <p className="text-xs text-text-muted">
                  Administrative changes, submissions, and security activity records
                </p>
              </div>
              <Link
                href="/admin/logs"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>View Full Audit Log</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </Link>
            </div>

            <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-2xs rounded-2xl">
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                      <th className="py-3 px-4">Event &amp; Action</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Actor</th>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-6 text-center text-text-muted">
                          No audit logs found.
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr
                          key={log.id}
                          className="hover:bg-primary/5 transition-colors duration-150"
                        >
                          <td className="py-3.5 px-4 font-semibold text-text-main">
                            <div className="flex items-center gap-2">
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  log.severity === 'SUCCESS'
                                    ? 'bg-emerald-500'
                                    : log.severity === 'WARNING'
                                    ? 'bg-amber-500'
                                    : 'bg-primary'
                                }`}
                              />
                              <span>{log.action}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-surface-container-high text-text-main border border-outline-variant/30">
                              {log.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-text-main font-medium">
                            {log.actor}
                          </td>
                          <td className="py-3.5 px-4 text-text-muted font-mono text-[11px]">
                            {log.timestamp}
                          </td>
                          <td className="py-3.5 px-4 text-text-muted max-w-[280px] truncate">
                            {log.details}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      </AdminAppShell>
    </AdminRoleGuard>
  );
}