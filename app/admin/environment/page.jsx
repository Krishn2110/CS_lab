'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminRoleGuard } from '@/components/admin/layout/AdminRoleGuard';
import { AdminAppShell } from '@/components/admin/layout/AdminAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';

export default function AdminEnvironmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState(null);
  const [saving, setSaving] = useState(false);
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
    async function loadConfig() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/environment.php`, {
          method: 'GET',
          headers: getAuthHeaders()
        });

        if (response.status === 401 || response.status === 403) {
          router.push('/login');
          return;
        }

        const result = await response.json();
        if (result.status === 'success') {
          setConfig(result.data);
        }
      } catch (err) {
        console.error('Failed to load env config', err);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, [router]);

  const handleToggleRuntime = (id) => {
    setConfig((prev) => ({
      ...prev,
      runtimes: prev.runtimes.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleUpdateRuntimeValue = (id, field, value) => {
    setConfig((prev) => ({
      ...prev,
      runtimes: prev.runtimes.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      ),
    }));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/environment.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(config)
      });
      
      const result = await response.json();
      
      if (result.status === 'success') {
        setConfig(result.data);
        setToastMsg('Sandbox policies and compiler quotas updated successfully.');
        setTimeout(() => setToastMsg(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminRoleGuard>
        <AdminAppShell title="Runner Sandboxes" subtitle="Loading configuration...">
          <LoadingState message="Fetching sandbox policies and compiler runtimes..." />
        </AdminAppShell>
      </AdminRoleGuard>
    );
  }

  return (
    <AdminRoleGuard>
      <AdminAppShell
        title="Lab Environment & Sandbox Config"
        subtitle="Configure compiler container sandbox limits, execution timeouts, and global lab policies."
        actions={
          <Button
            size="sm"
            variant="primary"
            icon="save"
            disabled={saving}
            onClick={handleSaveAll}
          >
            {saving ? 'Saving...' : 'Save Configuration'}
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

          {/* Maintenance Mode Alert Banner */}
          {config?.maintenanceMode && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-2xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-amber-700 text-2xl">
                  warning
                </span>
                <div>
                  <h4 className="font-bold text-amber-900 text-xs sm:text-sm">
                    System Maintenance Mode is Active
                  </h4>
                  <p className="text-[11px] text-amber-800">
                    Student automated code execution is paused while infrastructure updates are applied.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setConfig((prev) => ({ ...prev, maintenanceMode: false }))
                }
                className="px-3 py-1.5 text-xs font-bold rounded-xl bg-amber-600 text-white hover:bg-amber-700 transition-colors shrink-0 shadow-2xs"
              >
                Disable Maintenance
              </button>
            </div>
          )}

          {/* Section 1: Compiler & Runtime Engines */}
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                Language Compilers & Runtime Engines
              </h3>
              <p className="text-xs text-text-muted">
                Fine-tune isolated process sandbox timeouts and RAM constraints per language
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {config?.runtimes?.map((rt) => (
                <Card
                  key={rt.id}
                  className={`p-5 flex flex-col justify-between border transition-all rounded-2xl ${
                    rt.enabled ? 'border-outline-variant/30 bg-surface' : 'border-dashed border-outline-variant/50 bg-surface-container-lowest opacity-75'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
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
                          <h4 className="font-bold text-sm text-text-main">{rt.name}</h4>
                          <span className="text-[10px] text-text-muted font-mono">
                            Version: {rt.version}
                          </span>
                        </div>
                      </div>

                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rt.enabled}
                          onChange={() => handleToggleRuntime(rt.id)}
                          className="w-4 h-4 rounded text-primary border-outline-variant/60 focus:ring-primary cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-text-main">
                          {rt.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </label>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-text-muted mb-1">
                          Build & Run Command
                        </label>
                        <input
                          type="text"
                          value={rt.command}
                          onChange={(e) =>
                            handleUpdateRuntimeValue(rt.id, 'command', e.target.value)
                          }
                          className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-text-muted mb-1">
                            Timeout (ms)
                          </label>
                          <input
                            type="number"
                            min="500"
                            max="10000"
                            step="250"
                            value={rt.timeoutMs}
                            onChange={(e) =>
                              handleUpdateRuntimeValue(
                                rt.id,
                                'timeoutMs',
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-text-muted mb-1">
                            Max RAM (MB)
                          </label>
                          <input
                            type="number"
                            min="64"
                            max="2048"
                            step="64"
                            value={rt.memoryMb}
                            onChange={(e) =>
                              handleUpdateRuntimeValue(
                                rt.id,
                                'memoryMb',
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Section 2: Global Security & Submission Policies */}
          <div className="flex flex-col gap-3">
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                Global Security & Laboratory Policies
              </h3>
              <p className="text-xs text-text-muted">
                System-wide constraints applied across all student programming laboratories
              </p>
            </div>

            <Card className="p-5 border-outline-variant/30 bg-surface shadow-xs rounded-2xl space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-text-main mb-1">
                    Regrade Appeal Threshold
                  </label>
                  <p className="text-[10px] text-text-muted mb-2">
                    Max appeals allowed per student submission
                  </p>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={config?.regradeLimit || 1}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        regradeLimit: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-main mb-1">
                    Max Code File Size (KB)
                  </label>
                  <p className="text-[10px] text-text-muted mb-2">
                    Limits source code payload size on submit
                  </p>
                  <input
                    type="number"
                    min="50"
                    max="2048"
                    step="50"
                    value={config?.maxSubmissionFileSizeKb || 250}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        maxSubmissionFileSizeKb: Number(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-text-main mb-1">
                    Sandbox Network Egress
                  </label>
                  <p className="text-[10px] text-text-muted mb-2">
                    Prevent outbound socket requests in runners
                  </p>
                  <div className="flex items-center gap-2 pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-xs">
                      <input
                        type="checkbox"
                        checked={!config?.sandboxNetworkAccess}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            sandboxNetworkAccess: !e.target.checked,
                          }))
                        }
                        className="w-4 h-4 rounded text-primary border-outline-variant/60 focus:ring-primary cursor-pointer"
                      />
                      <span className="font-semibold text-text-main">
                        Strict Sandbox (No Network)
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-lg">
                    verified_user
                  </span>
                  <span className="text-xs text-text-muted">
                    Sandbox kernel isolation enforced via Linux namespaces & cgroups v2
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  icon="save"
                  disabled={saving}
                  onClick={handleSaveAll}
                >
                  {saving ? 'Saving...' : 'Apply Changes'}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </AdminAppShell>
    </AdminRoleGuard>
  );
}