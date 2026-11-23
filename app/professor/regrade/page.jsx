'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { LoadingState } from '@/components/ui/States';

export default function ProfessorRegradePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [regrades, setRegrades] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [activeRequest, setActiveRequest] = useState(null);

  // Modal resolution state
  const [marksAdjustment, setMarksAdjustment] = useState('0');
  const [resolutionComment, setResolutionComment] = useState('');
  const [resolving, setResolving] = useState(false);
  const [successToast, setSuccessToast] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadRegrades() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/regrades.php`, {
          headers: getAuthHeaders()
        });

        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }

        const textResponse = await res.text();
        let result;
        try {
          result = JSON.parse(textResponse);
        } catch (e) {
          console.error("CRITICAL PHP ERROR (Response is not JSON):", textResponse);
          alert("The server encountered an error. Please check the browser console.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setRegrades(result.data || []);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load regrade requests', err);
      } finally {
        setLoading(false);
      }
    }
    loadRegrades();
  }, [router]);

  const openResolutionModal = (req) => {
    setActiveRequest(req);
    setMarksAdjustment('0');
    setResolutionComment(
      req.response || 'Reviewed student submission. Adjusted marks accordingly based on criteria.'
    );
  };

  const handleResolve = async (status) => {
    if (!activeRequest) return;
    setResolving(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/regrades.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          id: activeRequest.id,
          status: status, // 'RESOLVED' or 'REJECTED'
          response: resolutionComment,
          marksAdjustment: Number(marksAdjustment)
        })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        const updated = result.data;
        setRegrades((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setActiveRequest(null);
        setSuccessToast(
          status === 'RESOLVED'
            ? 'Regrade appeal resolved and marks updated!'
            : 'Regrade appeal rejected with instructor remarks.'
        );
        setTimeout(() => setSuccessToast(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
      alert('A network error occurred while resolving.');
    } finally {
      setResolving(false);
    }
  };

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Regrade Appeals" subtitle="Loading requests...">
          <LoadingState message="Fetching student regrade requests and appeals..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const filtered = regrades.filter((r) => {
    if (selectedStatus === 'ALL') return true;
    return r.status === selectedStatus;
  });

  const openCount = regrades.filter((r) => r.status === 'OPEN' || r.status === 'IN_REVIEW').length;

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Student Regrade Appeals"
        subtitle="Review and adjudicate formal grade appeals submitted by students"
      >
        <div className="flex flex-col gap-6">
          {/* Toast Notification */}
          {successToast && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                <span className="text-sm font-semibold">{successToast}</span>
              </div>
              <button
                onClick={() => setSuccessToast('')}
                className="text-emerald-700 hover:text-emerald-950 text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Metric Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-4 flex items-center justify-between border-amber-200 bg-amber-50/20">
              <div>
                <span className="text-xs font-semibold text-amber-900">Appeals Awaiting Decision</span>
                <div className="text-2xl font-bold text-amber-950 mt-1">{openCount}</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">rate_review</span>
              </div>
            </Card>

            <Card className="p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-text-muted">Resolved & Adjusted</span>
                <div className="text-2xl font-bold text-emerald-700 mt-1">
                  {regrades.filter((r) => r.status === 'RESOLVED').length}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">task_alt</span>
              </div>
            </Card>

            <Card className="p-4 flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-text-muted">Total Petitions Handled</span>
                <div className="text-2xl font-bold text-text-main mt-1">{regrades.length}</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-high text-text-muted flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">fact_check</span>
              </div>
            </Card>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-xs font-semibold text-text-muted">Filter by Status:</span>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {['ALL', 'OPEN', 'RESOLVED', 'REJECTED'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setSelectedStatus(st)}
                    className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      selectedStatus === st
                        ? 'bg-primary text-on-primary border-primary shadow-xs'
                        : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <span className="text-xs text-text-muted">
              Showing {filtered.length} appeal{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Regrade Appeals List */}
          <div className="flex flex-col gap-4">
            {filtered.length === 0 ? (
              <Card className="p-8 text-center text-xs text-text-muted">
                No regrade requests found matching the selected filter.
              </Card>
            ) : (
              filtered.map((req) => {
                const isOpen = req.status === 'OPEN' || req.status === 'IN_REVIEW';

                return (
                  <Card
                    key={req.id}
                    className="p-4 sm:p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 md:gap-6 hover:border-primary/40 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-primary-container text-on-primary-container">
                          {req.courseCode}
                        </span>
                        <Badge
                          variant={
                            isOpen
                              ? 'warning'
                              : req.status === 'RESOLVED'
                              ? 'success'
                              : 'error'
                          }
                        >
                          {req.status}
                        </Badge>
                        <span className="text-xs text-text-muted">
                          Submitted {req.createdAt}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-text-main">
                        {req.subject}
                      </h3>

                      <div className="text-xs text-text-muted mt-1">
                        Student: <span className="font-semibold text-text-main">{req.studentName}</span> ({req.studentEmail}) •{' '}
                        Assignment: <span className="font-medium text-text-main">{req.assignmentTitle}</span> •{' '}
                        Current Score: <span className="font-bold text-primary">{req.currentMarks} / {req.maxMarks}</span>
                      </div>

                      {/* Student Argument Box */}
                      <div className="mt-3 p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 text-xs">
                        <span className="font-semibold text-text-main block mb-1">
                          Student Rationale & Explanation:
                        </span>
                        <p className="text-text-muted italic leading-relaxed">
                          &quot;{req.comment}&quot;
                        </p>
                      </div>

                      {/* Official Faculty Resolution Note (if present) */}
                      {req.response && (
                        <div className="mt-3 p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 text-xs text-emerald-900">
                          <span className="font-semibold block mb-0.5">
                            Resolution by {req.resolvedBy || 'Faculty'} ({req.resolvedAt}):
                          </span>
                          <p className="text-emerald-800">{req.response}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-outline-variant/30">
                      {isOpen ? (
                        <Button
                          size="sm"
                          variant="primary"
                          icon="gavel"
                          onClick={() => openResolutionModal(req)}
                        >
                          Adjudicate Appeal
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="edit"
                          onClick={() => openResolutionModal(req)}
                        >
                          Reopen / Edit Decision
                        </Button>
                      )}

                      {req.submissionId && (
                        <Link href={`/professor/grading/${req.submissionId}`}>
                          <Button size="sm" variant="outline" icon="open_in_new">
                            Inspect Code
                          </Button>
                        </Link>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* Resolution Modal */}
        {activeRequest && (
          <Modal
            isOpen={Boolean(activeRequest)}
            onClose={() => setActiveRequest(null)}
            title="Adjudicate Regrade Appeal"
          >
            <div className="flex flex-col gap-4 text-xs">
              <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="font-semibold text-text-main">{activeRequest.subject}</div>
                <div className="text-text-muted mt-0.5">
                  Student: <span className="font-semibold text-text-main">{activeRequest.studentName}</span> •{' '}
                  Assignment: <span className="font-medium text-text-main">{activeRequest.assignmentTitle}</span>
                </div>
                <div className="mt-2 text-text-muted italic bg-surface p-2 rounded border border-outline-variant/20">
                  &quot;{activeRequest.comment}&quot;
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-main mb-1">
                  Marks Adjustment (Points to add or deduct)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={marksAdjustment}
                    onChange={(e) => setMarksAdjustment(e.target.value)}
                    className="w-24 px-3 py-2 font-bold font-mono text-sm bg-surface-container-low border border-outline-variant/40 rounded-xl text-primary outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <span className="text-text-muted">
                    Original Score: <span className="font-bold text-text-main">{activeRequest.currentMarks}</span> → New Score:{' '}
                    <span className="font-bold text-emerald-700">
                      {Math.max(
                        0,
                        Math.min(
                          activeRequest.maxMarks,
                          Number(activeRequest.currentMarks) + Number(marksAdjustment || 0)
                        )
                      )}
                    </span>{' '}
                    / {activeRequest.maxMarks}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-text-main mb-1">
                  Official Faculty Feedback & Justification
                </label>
                <textarea
                  rows={4}
                  value={resolutionComment}
                  onChange={(e) => setResolutionComment(e.target.value)}
                  placeholder="Explain your grading decision and rationale to the student..."
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-outline-variant/30">
                <Button
                  size="sm"
                  variant="secondary"
                  icon="close"
                  onClick={() => handleResolve('REJECTED')}
                  disabled={resolving}
                  className="border-error/30 text-error hover:bg-error/10"
                >
                  Reject Appeal
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  icon="verified"
                  onClick={() => handleResolve('RESOLVED')}
                  disabled={resolving}
                >
                  {resolving ? 'Applying...' : 'Approve & Adjust Grade'}
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}