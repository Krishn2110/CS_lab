'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { TARoleGuard } from '@/components/ta/layout/TARoleGuard';
import { TAAppShell } from '@/components/ta/layout/TAAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';

function TAGradingQueueContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCourseId = searchParams.get('courseId') || 'ALL';

  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(initialCourseId);
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');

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
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ta/submissions.php`, {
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
          alert("The server encountered an error loading the TA queue.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourses(result.data.courses || []);
          setSubmissions(result.data.submissions || []);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load TA submissions', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  const filtered = submissions.filter((sub) => {
    // Search query
    const query = search.toLowerCase();
    const matchSearch =
      !search ||
      sub.studentName?.toLowerCase().includes(query) ||
      sub.problemTitle?.toLowerCase().includes(query) ||
      sub.assignmentTitle?.toLowerCase().includes(query) ||
      sub.courseCode?.toLowerCase().includes(query);

    // Course filter
    let matchCourse = true;
    if (selectedCourse !== 'ALL') {
      const targetCourse = courses.find((c) => c.id.toString() === selectedCourse.toString() || c.code === selectedCourse);
      if (targetCourse) {
        matchCourse = sub.courseCode === targetCourse.code || sub.courseId === targetCourse.id;
      }
    }

    // Status filter
    let matchStatus = true;
    if (selectedStatus === 'NEEDS_GRADING') {
      matchStatus = sub.status === 'PENDING' || Boolean(sub.recheckNote);
    } else if (selectedStatus === 'RECHECK') {
      matchStatus = Boolean(sub.recheckNote);
    } else if (selectedStatus === 'AWAITING_APPROVAL') {
      matchStatus = sub.status === 'GRADED_PENDING_APPROVAL';
    } else if (selectedStatus === 'RELEASED') {
      matchStatus = sub.status === 'VISIBLE_TO_STUDENT';
    }

    return matchSearch && matchCourse && matchStatus;
  });

  const needsGradingCount = submissions.filter(
    (s) => s.status === 'PENDING' || Boolean(s.recheckNote)
  ).length;
  const awaitingApprovalCount = submissions.filter(
    (s) => s.status === 'GRADED_PENDING_APPROVAL'
  ).length;

  return (
    <TARoleGuard>
      <TAAppShell
        title="TA Grading & Evaluation Queue"
        subtitle="Review student solutions, inspect telemetry test cases, and enter scores."
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Quick Header Summary Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Total In Queue</span>
                <span className="text-xl font-bold font-display text-text-main">{submissions.length}</span>
              </div>
              <span className="material-symbols-outlined text-text-muted/60 text-2xl">inbox</span>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-300 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-amber-800 block font-bold">Needs TA Action</span>
                <span className="text-xl font-bold font-display text-amber-900">{needsGradingCount}</span>
              </div>
              <span className="material-symbols-outlined text-amber-700 text-2xl">edit_note</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Pending Sign-off</span>
                <span className="text-xl font-bold font-display text-primary">{awaitingApprovalCount}</span>
              </div>
              <span className="material-symbols-outlined text-primary/70 text-2xl">hourglass_top</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Released to Student</span>
                <span className="text-xl font-bold font-display text-emerald-700">
                  {submissions.filter((s) => s.status === 'VISIBLE_TO_STUDENT').length}
                </span>
              </div>
              <span className="material-symbols-outlined text-emerald-600 text-2xl">check_circle</span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-2xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search student, problem, course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Filter submissions by course"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Assigned Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id.toString()}>
                    {c.code}: {c.title}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter submissions by status"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="NEEDS_GRADING">Awaiting Evaluation</option>
                <option value="RECHECK">Professor Recheck Requested</option>
                <option value="AWAITING_APPROVAL">Pending Faculty Sign-off</option>
                <option value="RELEASED">Released to Student</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filtered.length} Submissions
              </div>
            </div>
          </div>

          {/* Submissions Table Card */}
          <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-2xs rounded-2xl">
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[900px] text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    <th className="py-3.5 px-4 min-w-[200px]">Student</th>
                    <th className="py-3.5 px-4 min-w-[230px]">Course &amp; Problem</th>
                    <th className="py-3.5 px-4 min-w-[100px]">Language</th>
                    <th className="py-3.5 px-4 min-w-[150px]">Test Cases</th>
                    <th className="py-3.5 px-4 min-w-[130px]">Grade</th>
                    <th className="py-3.5 px-4 min-w-[160px]">Status</th>
                    <th className="py-3.5 px-4 min-w-[170px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-text-muted">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-3xl text-text-muted/60">
                            inbox
                          </span>
                          <span className="font-medium">No submissions match the selected filters.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((sub) => {
                      const isPendingGrading = sub.status === 'PENDING' || Boolean(sub.recheckNote);
                      const isRecheck = Boolean(sub.recheckNote);
                      const isPendingApproval = sub.status === 'GRADED_PENDING_APPROVAL';
                      const maxMarks = sub.maxMarks || 100;
                      const hasMarks = sub.marksAwarded !== null && sub.marksAwarded !== undefined;

                      const initials = (sub.studentName || 'Student')
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase();

                      return (
                        <tr
                          key={sub.id}
                          className="hover:bg-primary/5 transition-colors duration-150 group"
                        >
                          {/* Student Info */}
                          <td className="py-4 px-4 font-semibold text-text-main">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <span className="block font-medium truncate">{sub.studentName}</span>
                                <span className="text-[11px] text-text-muted truncate block">
                                  {sub.studentEmail}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Course & Problem */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                                {sub.courseCode}
                              </span>
                              <span className="font-semibold text-text-main text-xs truncate max-w-[180px]">
                                {sub.problemTitle}
                              </span>
                            </div>
                            <span className="text-[11px] text-text-muted block truncate max-w-[220px]">
                              {sub.assignmentTitle}
                            </span>
                          </td>

                          {/* Language */}
                          <td className="py-4 px-4 font-mono text-[11px] text-text-muted">
                            {sub.language}
                          </td>

                          {/* Test Cases Passed */}
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-1.5 font-mono font-medium">
                                <span
                                  className={
                                    sub.passedTests === sub.totalTests
                                      ? 'text-emerald-700 font-bold'
                                      : 'text-amber-700 font-bold'
                                  }
                                >
                                  {sub.passedTests}/{sub.totalTests}
                                </span>
                                <span className="text-[11px] text-text-muted">Passed</span>
                              </div>
                              {sub.hiddenTestsTotal !== undefined && (
                                <span className="text-[10px] text-text-muted flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[12px] text-primary/70">
                                    lock
                                  </span>
                                  <span>
                                    {sub.hiddenTestsPassed}/{sub.hiddenTestsTotal} hidden passed
                                  </span>
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Grade */}
                          <td className="py-4 px-4 font-mono font-semibold text-sm text-text-main">
                            {hasMarks ? `${sub.marksAwarded}/${maxMarks}` : '—'}
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4">
                            {isRecheck ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                <span className="material-symbols-outlined text-[13px] text-amber-700">
                                  sync_problem
                                </span>
                                <span>Recheck Requested</span>
                              </span>
                            ) : isPendingApproval ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                                <span>Pending Approval</span>
                              </span>
                            ) : sub.status === 'VISIBLE_TO_STUDENT' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                                <span className="material-symbols-outlined text-[13px] text-emerald-600">
                                  check_circle
                                </span>
                                <span>Released</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-surface-container-high text-amber-800 border border-amber-200">
                                <span className="material-symbols-outlined text-[13px] text-amber-600">
                                  edit_note
                                </span>
                                <span>Needs Grading</span>
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <Link href={`/ta/grading/${sub.id}`}>
                              <Button
                                size="sm"
                                variant={isPendingGrading ? 'primary' : 'secondary'}
                                icon={isPendingGrading ? 'grading' : 'visibility'}
                              >
                                {isPendingGrading ? 'Grade Code' : 'Inspect'}
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </TAAppShell>
    </TARoleGuard>
  );
}

export default function TAGradingPage() {
  return (
    <Suspense
      fallback={
        <TARoleGuard>
          <TAAppShell title="TA Grading Queue" subtitle="Loading queue...">
            <LoadingState message="Fetching submissions assigned for TA grading..." />
          </TAAppShell>
        </TARoleGuard>
      }
    >
      <TAGradingQueueContent />
    </Suspense>
  );
}