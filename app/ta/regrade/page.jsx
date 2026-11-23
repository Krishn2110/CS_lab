'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TARoleGuard } from '@/components/ta/layout/TARoleGuard';
import { TAAppShell } from '@/components/ta/layout/TAAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input'; // <--- Add this line here
import { Modal } from '@/components/ui/Modal';
import { LoadingState } from '@/components/ui/States';

export default function TARegradePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [regrades, setRegrades] = useState([]);
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  
  // Modal resolution state
  const [reviewingRegrade, setReviewingRegrade] = useState(null);
  const [taRecommendation, setTaRecommendation] = useState('KEEP_GRADE');
  const [taNotes, setTaNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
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
    async function loadData() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ta/regrades.php`, {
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
          console.error("CRITICAL PHP ERROR:", textResponse);
          alert("The server encountered an error loading TA appeals.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setRegrades(result.data.regrades || []);
          setAssignedCourses(result.data.assignedCourses || []);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load TA regrades', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const handleOpenReviewModal = (r) => {
    setReviewingRegrade(r);
    setTaRecommendation(r.taRecommendation || 'KEEP_GRADE');
    setTaNotes(r.taNotes || '');
  };

  const handleSaveTAReview = async () => {
    if (!reviewingRegrade) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ta/regrades.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          id: reviewingRegrade.id,
          recommendation: taRecommendation,
          taNotes: taNotes
        })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        const updated = result.data;
        // Merge the updated status/notes back into our local list
        setRegrades((prev) =>
          prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
        );
        setToastMsg('TA review & recommendation sent to the Professor!');
        setReviewingRegrade(null);
        setTimeout(() => setToastMsg(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to submit TA regrade review', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <TARoleGuard>
        <TAAppShell title="Regrade Appeals" subtitle="Loading appeals...">
          <LoadingState message="Fetching regrade requests for your assigned courses..." />
        </TAAppShell>
      </TARoleGuard>
    );
  }

  const filtered = regrades.filter((r) => {
    const query = search.toLowerCase();
    const matchSearch =
      !search ||
      r.studentName?.toLowerCase().includes(query) ||
      r.problemTitle?.toLowerCase().includes(query) ||
      r.assignmentTitle?.toLowerCase().includes(query) ||
      r.subject?.toLowerCase().includes(query);

    const matchCourse =
      selectedCourse === 'ALL' || r.courseCode === selectedCourse;

    let matchStatus = true;
    if (selectedStatus === 'OPEN') {
      matchStatus = r.status === 'OPEN' || r.status === 'IN_REVIEW';
    } else if (selectedStatus === 'RESOLVED') {
      matchStatus = r.status === 'RESOLVED';
    } else if (selectedStatus === 'REJECTED') {
      matchStatus = r.status === 'REJECTED';
    }

    return matchSearch && matchCourse && matchStatus;
  });

  const openCount = regrades.filter(
    (r) => r.status === 'OPEN' || r.status === 'IN_REVIEW'
  ).length;

  return (
    <TARoleGuard>
      <TAAppShell
        title="Student Regrade Appeals"
        subtitle="Review appeals submitted by students for your assigned laboratory sections."
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-lg">check_circle</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-emerald-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Quick Stats Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-xs text-text-muted block font-medium">Total Assigned Appeals</span>
                <span className="text-2xl font-bold font-display text-text-main">{regrades.length}</span>
              </div>
              <span className="material-symbols-outlined text-text-muted text-2xl">rate_review</span>
            </div>
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-300 flex items-center justify-between">
              <div>
                <span className="text-xs text-sky-800 block font-bold">Open Appeals</span>
                <span className="text-2xl font-bold font-display text-sky-900">{openCount}</span>
              </div>
              <span className="material-symbols-outlined text-sky-700 text-2xl">pending</span>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-xs text-text-muted block font-medium">Resolved / Finalized</span>
                <span className="text-2xl font-bold font-display text-emerald-700">
                  {regrades.filter((r) => r.status === 'RESOLVED' || r.status === 'REJECTED').length}
                </span>
              </div>
              <span className="material-symbols-outlined text-emerald-600 text-2xl">verified</span>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-2xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search appeal, student, problem..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Filter appeals by course"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Assigned Courses</option>
                {assignedCourses.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter appeals by status"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="OPEN">Open / In Review</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
              </select>

              <span className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filtered.length} Appeals
              </span>
            </div>
          </div>

          {/* Regrade Appeals List */}
          <div className="flex flex-col gap-4">
            {filtered.length === 0 ? (
              <Card className="p-12 text-center text-text-muted border-outline-variant/30">
                <div className="flex flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-4xl text-text-muted/60">
                    sentiment_satisfied
                  </span>
                  <p className="font-semibold text-text-main text-sm">
                    No regrade appeals found matching your current filter.
                  </p>
                  <p className="text-xs text-text-muted">
                    Student appeals for your assigned courses will appear here.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((r) => {
                  const isOpen = r.status === 'OPEN' || r.status === 'IN_REVIEW';
                  const hasTaReview = Boolean(r.taRecommendation || r.taNotes);

                  return (
                    <Card
                      key={r.id}
                      className={`p-5 flex flex-col justify-between border transition-all ${
                        isOpen ? 'border-sky-300 bg-surface' : 'border-outline-variant/30 bg-surface'
                      }`}
                    >
                      <div className="flex flex-col gap-3">
                        {/* Top Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                              {r.courseCode}
                            </span>
                            <span className="text-xs text-text-muted font-medium">
                              {r.createdAt}
                            </span>
                          </div>

                          {r.status === 'OPEN' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                              <span>Open Appeal</span>
                            </span>
                          ) : r.status === 'IN_REVIEW' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
                              <span>TA In Review</span>
                            </span>
                          ) : r.status === 'RESOLVED' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                              <span className="material-symbols-outlined text-[12px]">check_circle</span>
                              <span>Resolved</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-300">
                              <span>Rejected</span>
                            </span>
                          )}
                        </div>

                        {/* Problem & Current Score */}
                        <div>
                          <h4 className="font-bold text-sm text-text-main line-clamp-1">
                            {r.subject}
                          </h4>
                          <p className="text-xs text-text-muted mt-0.5">{r.assignmentTitle}</p>
                        </div>

                        {/* Student info */}
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-xs">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container font-bold text-[11px] flex items-center justify-center shrink-0">
                              {(r.studentName || 'S')[0].toUpperCase()}
                            </div>
                            <div>
                              <span className="font-semibold text-text-main block">{r.studentName}</span>
                              <span className="text-[10px] text-text-muted">{r.studentEmail}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-text-muted block">Current Mark</span>
                            <span className="font-mono font-bold text-text-main text-xs">
                              {r.currentMarks}/{r.maxMarks || 100}
                            </span>
                          </div>
                        </div>

                        {/* Student's Reason */}
                        <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-xs space-y-1">
                          <span className="font-semibold text-text-main block text-[11px]">
                            Student Rationale & Explanation:
                          </span>
                          <p className="text-text-muted leading-relaxed line-clamp-3 italic">
                            "{r.comment || 'Student requested re-evaluation of submission.'}"
                          </p>
                        </div>

                        {/* TA Recommendation Preview (if already reviewed) */}
                        {hasTaReview && (
                          <div className="p-3 rounded-xl bg-secondary-container/20 border border-secondary/30 text-xs space-y-1">
                            <div className="flex items-center justify-between text-secondary font-bold text-[11px]">
                              <span>TA Assessment Recorded</span>
                              <span className="font-mono text-[10px]">
                                {r.taRecommendation === 'RECOMMEND_POINTS_INCREASE'
                                  ? 'Recommend Increase'
                                  : r.taRecommendation === 'RECOMMEND_POINTS_DECREASE'
                                  ? 'Recommend Decrease'
                                  : 'Keep Grade'}
                              </span>
                            </div>
                            {r.taNotes && (
                              <p className="text-text-main italic text-[11px]">
                                "{r.taNotes}"
                              </p>
                            )}
                          </div>
                        )}

                        {/* Professor resolution preview if finalized */}
                        {r.response && (
                          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-xs space-y-1 mt-1">
                            <span className="font-bold text-emerald-900 block text-[11px]">
                              Faculty Resolution ({r.resolvedBy || 'Prof.'}):
                            </span>
                            <p className="text-emerald-800 text-[11px] italic">
                              "{r.response}"
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                        {r.submissionId && (
                          <Link href={`/ta/grading/${r.submissionId}`}>
                            <Button size="sm" variant="ghost" icon="code">
                              View Code
                            </Button>
                          </Link>
                        )}

                        {isOpen && (
                          <Button
                            size="sm"
                            variant="secondary"
                            icon="rate_review"
                            onClick={() => handleOpenReviewModal(r)}
                          >
                            {hasTaReview ? 'Edit Recommendation' : 'Add TA Review'}
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal / Dialog for TA Review */}
        {reviewingRegrade && (
          <Modal
            isOpen={Boolean(reviewingRegrade)}
            onClose={() => setReviewingRegrade(null)}
            title="Adjudicate Regrade Appeal"
          >
            <div className="flex flex-col gap-4 text-xs">
              <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <div className="font-semibold text-text-main">{reviewingRegrade.subject}</div>
                <div className="text-text-muted mt-0.5">
                  <span className="font-semibold text-text-main">{reviewingRegrade.studentName}</span> •{' '}
                  <span className="font-medium text-text-main">{reviewingRegrade.assignmentTitle}</span>
                </div>
                <div className="mt-2 text-text-muted italic bg-surface p-2 rounded border border-outline-variant/20">
                  &quot;{reviewingRegrade.comment}&quot;
                </div>
              </div>

              {/* TA Recommendation Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-main block">
                  Your Recommendation for the Professor:
                </label>
                <select
                  value={taRecommendation}
                  onChange={(e) => setTaRecommendation(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="KEEP_GRADE">Confirm Original Grade (No change)</option>
                  <option value="RECOMMEND_POINTS_INCREASE">Recommend Score Increase (Partial/Full Credit)</option>
                  <option value="RECOMMEND_POINTS_DECREASE">Recommend Score Decrease (Penalty Missed)</option>
                </select>
              </div>

              {/* TA Review Notes Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-main block">
                  TA Technical Notes &amp; Rationale:
                </label>
                <textarea
                  rows={4}
                  value={taNotes}
                  onChange={(e) => setTaNotes(e.target.value)}
                  placeholder="Explain your finding on the student's solution, test cases, or rubric..."
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main placeholder:text-text-muted/40 outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReviewingRegrade(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon="send"
                  disabled={submitting}
                  onClick={handleSaveTAReview}
                >
                  {submitting ? 'Submitting...' : 'Send Review to Professor'}
                </Button>
              </div>
            </div>
          </Modal>
        )}
      </TAAppShell>
    </TARoleGuard>
  );
}