'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminRoleGuard } from '@/components/admin/layout/AdminRoleGuard';
import { AdminAppShell } from '@/components/admin/layout/AdminAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';

export default function AdminLogsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [toastMsg, setToastMsg] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadLogs() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/logs.php`, {
          method: 'GET',
          headers: getAuthHeaders()
        });
        
        if (response.status === 401 || response.status === 403) {
          router.push('/login');
          return;
        }

        const result = await response.json();
        
        if (result.status === 'success') {
          setLogs(result.data);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load audit logs', err);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, [router]);

  const handleExportLogs = () => {
    // Generate JSON file from the currently filtered logs
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filtered, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `cslab_audit_logs_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setToastMsg(`Exported ${filtered.length} audit logs to JSON.`);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const filtered = logs.filter((log) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      log.action?.toLowerCase().includes(q) ||
      log.actor?.toLowerCase().includes(q) ||
      log.details?.toLowerCase().includes(q);

    const matchCategory =
      selectedCategory === 'ALL' || log.category === selectedCategory;
    const matchSeverity =
      selectedSeverity === 'ALL' || log.severity === selectedSeverity;

    return matchSearch && matchCategory && matchSeverity;
  });

  if (loading) {
    return (
      <AdminRoleGuard>
        <AdminAppShell title="Audit Logs" subtitle="Loading system events...">
          <LoadingState message="Fetching system activity and security audit trail..." />
        </AdminAppShell>
      </AdminRoleGuard>
    );
  }

  return (
    <AdminRoleGuard>
      <AdminAppShell
        title="Audit & Activity Logs"
        subtitle="Chronological record of user modifications, grading actions, and infrastructure events."
        actions={
          <Button
            size="sm"
            variant="secondary"
            icon="download"
            onClick={handleExportLogs}
            disabled={filtered.length === 0}
          >
            Export JSON Logs
          </Button>
        }
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-700 text-lg">check_circle</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-purple-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-2xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search event, actor, or details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Categories</option>
                <option value="SYSTEM">System & Infra</option>
                <option value="DIRECTORY">User Directory</option>
                <option value="COURSE">Course & Labs</option>
                <option value="GRADING">Grading & Review</option>
                <option value="STUDENT">Student Action</option>
              </select>

              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                aria-label="Filter by severity"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Severities</option>
                <option value="INFO">Info</option>
                <option value="SUCCESS">Success</option>
                <option value="WARNING">Warning</option>
                <option value="DANGER">Danger / Critical</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filtered.length} Events
              </div>
            </div>
          </div>

          {/* Logs Table Card */}
          <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-2xs rounded-2xl">
            <div className="overflow-x-auto w-full max-h-[600px]">
              <table className="w-full min-w-[850px] text-left border-collapse relative">
                <thead className="sticky top-0 bg-surface z-10">
                  <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    <th className="py-3.5 px-4 min-w-[200px]">Action & Event</th>
                    <th className="py-3.5 px-4 min-w-[120px]">Category</th>
                    <th className="py-3.5 px-4 min-w-[110px]">Severity</th>
                    <th className="py-3.5 px-4 min-w-[180px]">Actor</th>
                    <th className="py-3.5 px-4 min-w-[140px]">Timestamp</th>
                    <th className="py-3.5 px-4 min-w-[260px]">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-text-muted">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-3xl text-text-muted/60">
                            receipt_long
                          </span>
                          <span className="font-medium">No audit events match the current filter.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((log) => (
                      <tr
                        key={log.id}
                        className="hover:bg-primary/5 transition-colors duration-150 group"
                      >
                        <td className="py-3.5 px-4 font-semibold text-text-main">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                log.severity === 'SUCCESS'
                                  ? 'bg-emerald-500'
                                  : log.severity === 'WARNING'
                                  ? 'bg-amber-500'
                                  : log.severity === 'DANGER'
                                  ? 'bg-error'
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

                        <td className="py-3.5 px-4">
                          {log.severity === 'SUCCESS' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                              <span>SUCCESS</span>
                            </span>
                          ) : log.severity === 'WARNING' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                              <span>WARNING</span>
                            </span>
                          ) : log.severity === 'DANGER' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-error-container text-on-error-container border border-error/30">
                              <span>DANGER</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                              <span>INFO</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-medium text-text-main">
                          {log.actor}
                        </td>

                        <td className="py-3.5 px-4 text-text-muted font-mono text-[11px] whitespace-nowrap">
                          {log.timestamp}
                        </td>

                        <td className="py-3.5 px-4 text-text-muted leading-relaxed">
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
      </AdminAppShell>
    </AdminRoleGuard>
  );
}