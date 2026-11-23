'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';

function ProfessorGradingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialAssignmentId = searchParams.get('assignmentId') || 'ALL';

  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [availableTAs, setAvailableTAs] = useState([]); // Dynamic TA list
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchGradingData = async () => {
    try {
      const [gradeRes, courseRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php`, { headers: getAuthHeaders() }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/courses.php`, { headers: getAuthHeaders() })
      ]);

      if (gradeRes.status === 401 || gradeRes.status === 403) {
        router.push('/login');
        return;
      }

      // Safe JSON Parsing for Grading Data
      const gradeText = await gradeRes.text();
      const gradeResult = JSON.parse(gradeText);
      if (gradeResult.status === 'success') {
        setSubmissions(gradeResult.data.submissions || []);
        setAvailableTAs(gradeResult.data.availableTAs || []);
      }

      // Safe JSON Parsing for Course Filter Dropdown
      const courseText = await courseRes.text();
      const courseResult = JSON.parse(courseText);
      if (courseResult.status === 'success') {
        setCourses(courseResult.data.courses || []);
      }
    } catch (err) {
      console.error('Failed to load grading submissions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGradingData();
  }, [router]);

  const handleAssignTA = async (subId, taId) => {
    if (!taId || taId === 'Auto Grader') return; // Cannot explicitly assign Auto Grader via API

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php?action=assign_ta`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ submission_id: subId, ta_id: parseInt(taId) })
      });
      const data = await res.json();
      
      if (data.status === 'success') {
        const taName = availableTAs.find(t => t.id.toString() === taId)?.name || 'TA';
        setSubmissions((prev) => prev.map((s) => (s.id === subId ? { ...s, gradedBy: taName } : s)));
        setToastMsg(`Assigned grading for submission to ${taName}`);
        setTimeout(() => setToastMsg(''), 3000);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error('Failed to assign TA', err);
    }
  };

  const handleApprove = async (subId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php?action=approve`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ submission_id: subId })
      });
      const data = await res.json();

      if (data.status === 'success') {
        setSubmissions((prev) => prev.map((s) => (s.id === subId ? { ...s, status: 'VISIBLE_TO_STUDENT' } : s)));
        setToastMsg('Grade approved and made visible to student!');
        setTimeout(() => setToastMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAutoGrade = async (subId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php?action=auto_grade`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ submission_id: subId })
      });
      const data = await res.json();

      if (data.status === 'success') {
        const { marks_awarded, max_marks } = data.data;
        setSubmissions((prev) =>
          prev.map((s) => (s.id === subId ? { ...s, marksAwarded: marks_awarded, status: 'GRADED_PENDING_APPROVAL', gradingMethod: 'AUTOMATIC' } : s))
        );
        setToastMsg(`Submission auto-graded: ${marks_awarded}/${max_marks} awarded based on test telemetry.`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error('Failed to auto-grade submission', err);
    }
  };

  const handleBatchAutoGrade = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php?action=batch_auto_grade`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ course_id: selectedCourse })
      });
      const data = await res.json();

      if (data.status === 'success') {
        await fetchGradingData(); // Refresh UI to get new grades
        setToastMsg(`Batch auto-grader evaluated ${data.data.evaluatedCount} submissions successfully!`);
        setTimeout(() => setToastMsg(''), 4000);
      }
    } catch (err) {
      console.error('Failed batch auto-grade', err);
    }
  };

  const handleBatchApprove = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/grading.php?action=batch_approve`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ course_id: selectedCourse })
      });
      const data = await res.json();

      if (data.status === 'success') {
        setSubmissions((prev) =>
          prev.map((s) => {
            if (s.status === 'GRADED_PENDING_APPROVAL' && (selectedCourse === 'ALL' || s.courseId.toString() === selectedCourse)) {
              return { ...s, status: 'VISIBLE_TO_STUDENT' };
            }
            return s;
          })
        );
        setToastMsg(`Successfully released ${data.data.count} student grades!`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Grading & Approvals" subtitle="Loading submissions...">
          <LoadingState message="Fetching student laboratory submissions and grading queues..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const filtered = submissions.filter((s) => {
    if (selectedCourse !== 'ALL' && s.courseId.toString() !== selectedCourse) return false;
    if (initialAssignmentId !== 'ALL' && s.assignmentId.toString() !== initialAssignmentId) return false;
    if (selectedStatus !== 'ALL' && s.status !== selectedStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        s.studentName?.toLowerCase().includes(q) ||
        s.problemTitle?.toLowerCase().includes(q) ||
        s.assignmentTitle?.toLowerCase().includes(q) ||
        s.courseCode?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = submissions.filter(
    (s) => s.status === 'GRADED_PENDING_APPROVAL'
  ).length;

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Grading & Approvals Center"
        subtitle="Review auto-graded tests, adjust rubrics, and publish verified marks to students"
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon="smart_toy"
              onClick={handleBatchAutoGrade}
            >
              Auto-Grade Pending
            </Button>
            {pendingCount > 0 && (
              <Button
                size="sm"
                variant="primary"
                icon="done_all"
                onClick={handleBatchApprove}
              >
                Approve All ({pendingCount})
              </Button>
            )}
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Toast Alert */}
          {toastMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                <span className="text-sm font-semibold">{toastMsg}</span>
              </div>
              <button
                onClick={() => setToastMsg('')}
                className="text-emerald-700 hover:text-emerald-950 text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Stat summary pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-4 flex items-center justify-between border-amber-200 bg-amber-50/20">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-amber-900">
                  Awaiting Professor Approval
                </span>
                <span className="text-xl font-bold text-amber-950 mt-1">{pendingCount}</span>
                <span className="text-[11px] text-amber-700">
                  Hidden from students until approved
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">pending_actions</span>
              </div>
            </Card>

            <Card className="p-4 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-text-muted">Released to Students</span>
                <span className="text-xl font-bold text-emerald-700 mt-1">
                  {submissions.filter((s) => s.status === 'VISIBLE_TO_STUDENT').length}
                </span>
                <span className="text-[11px] text-emerald-600">Marks published & visible</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">visibility</span>
              </div>
            </Card>

            <Card className="p-4 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-text-muted">In Progress / Pending</span>
                <span className="text-xl font-bold text-text-main mt-1">
                  {submissions.filter((s) => s.status === 'PENDING').length}
                </span>
                <span className="text-[11px] text-text-muted">Awaiting evaluation</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-surface-container-high text-text-muted flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">hourglass_empty</span>
              </div>
            </Card>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search by student, problem, or course..."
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
                <option value="ALL">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id.toString()}>
                    {c.code}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter submissions by approval status"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="GRADED_PENDING_APPROVAL">Awaiting Approval</option>
                <option value="VISIBLE_TO_STUDENT">Released to Student</option>
                <option value="PENDING">Pending Evaluation</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filtered.length} Submissions
              </div>
            </div>
          </div>

          {/* Submissions Table */}
          <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-xs rounded-2xl">
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[960px] text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    <th className="py-3.5 px-4 min-w-[210px]">Student</th>
                    <th className="py-3.5 px-4 min-w-[240px]">Course & Problem</th>
                    <th className="py-3.5 px-4 min-w-[110px]">Language</th>
                    <th className="py-3.5 px-4 min-w-[150px]">Test Cases</th>
                    <th className="py-3.5 px-4 min-w-[160px]">Grade</th>
                    <th className="py-3.5 px-4 min-w-[150px]">Status</th>
                    <th className="py-3.5 px-4 min-w-[150px]">Graded By / TA</th>
                    <th className="py-3.5 px-4 min-w-[220px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-text-muted">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-3xl text-text-muted/60">
                            inbox
                          </span>
                          <span className="font-medium">No submissions match the current filters.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((sub) => {
                      const isPendingApproval = sub.status === 'GRADED_PENDING_APPROVAL';
                      const maxMarks = sub.maxMarks || 100;
                      const marksAwarded = sub.marksAwarded;
                      const hasMarks = marksAwarded !== null && marksAwarded !== undefined;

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
                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-xs text-text-main truncate">
                                  {sub.studentName || 'Alex Mercer'}
                                </span>
                                <span className="text-[11px] text-text-muted font-normal truncate">
                                  {sub.studentEmail || 'alex.mercer@university.edu'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Course & Problem */}
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-primary/10 text-primary border border-primary/20">
                                  {sub.courseCode}
                                </span>
                                <span className="font-semibold text-text-main truncate max-w-[180px]">
                                  {sub.problemTitle}
                                </span>
                              </div>
                              <span className="text-[10px] text-text-muted flex items-center gap-1">
                                <span className="material-symbols-outlined text-[12px]">schedule</span>
                                <span>{sub.submittedAt}</span>
                              </span>
                            </div>
                          </td>

                          {/* Language */}
                          <td className="py-4 px-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium bg-surface-container-high/60 text-text-main border border-outline-variant/40">
                              {sub.language}
                            </span>
                          </td>

                          {/* Test Cases */}
                          <td className="py-4 px-4">
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-1.5 font-medium">
                                <span
                                  className={`font-mono font-bold text-xs ${
                                    sub.passedTests === sub.totalTests
                                      ? 'text-emerald-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  {sub.passedTests} / {sub.totalTests}
                                </span>
                                <span className="text-[11px] text-text-muted">Passed</span>
                              </div>
                            </div>
                          </td>

                          {/* Grade */}
                          <td className="py-4 px-4 font-mono text-sm">
                            <div className="flex flex-col gap-1">
                              <span className="font-semibold text-text-main">
                                {hasMarks ? `${marksAwarded}/${maxMarks}` : '—'}
                              </span>
                              {sub.gradingMethod === 'AUTOMATIC' ? (
                                <span className="inline-flex items-center gap-1 font-sans text-[10px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded-md w-fit">
                                  <span className="material-symbols-outlined text-[12px]">smart_toy</span>
                                  Auto
                                </span>
                              ) : sub.gradingMethod === 'MANUAL' ? (
                                <span className="inline-flex items-center gap-1 font-sans text-[10px] font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-md w-fit">
                                  <span className="material-symbols-outlined text-[12px]">edit_note</span>
                                  Manual
                                </span>
                              ) : null}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4">
                            {isPendingApproval ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                                <span>Pending Approval</span>
                              </span>
                            ) : sub.status === 'VISIBLE_TO_STUDENT' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs">
                                <span className="material-symbols-outlined text-[13px] text-emerald-600">
                                  check_circle
                                </span>
                                <span>Released</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-surface-container-high text-text-muted border border-outline-variant/30">
                                <span>In Queue</span>
                              </span>
                            )}
                          </td>

                          {/* Graded By / TA */}
                          <td className="py-4 px-4 text-text-muted">
                            <select
                              value={sub.gradedBy ? (availableTAs.find(t => t.name === sub.gradedBy)?.id || 'Auto Grader') : 'Auto Grader'}
                              onChange={(e) => handleAssignTA(sub.id, e.target.value)}
                              className="px-2.5 py-1 bg-surface border border-outline-variant/40 rounded-lg text-xs font-semibold text-text-main outline-none focus:ring-1 focus:ring-primary cursor-pointer max-w-[140px] truncate shadow-xs"
                              title="Assign a TA of your choice for this submission"
                            >
                              <option value="Auto Grader">{sub.gradedBy || 'Auto Grader'}</option>
                              {availableTAs.map((ta) => (
                                <option key={ta.id} value={ta.id.toString()}>
                                  {ta.name}
                                </option>
                              ))}
                            </select>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {sub.status === 'PENDING' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  icon="smart_toy"
                                  onClick={() => handleAutoGrade(sub.id)}
                                  title="Auto-grade using test telemetry"
                                >
                                  Auto-Grade
                                </Button>
                              )}
                              <Link href={`/professor/grading/${sub.id}`}>
                                <Button size="sm" variant="secondary" icon="open_in_new">
                                  Inspect Code
                                </Button>
                              </Link>
                              {isPendingApproval && (
                                <Button
                                  size="sm"
                                  variant="primary"
                                  icon="check"
                                  onClick={() => handleApprove(sub.id)}
                                >
                                  Approve
                                </Button>
                              )}
                            </div>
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
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}

export default function ProfessorGradingPage() {
  return (
    <Suspense
      fallback={
        <ProfessorRoleGuard>
          <ProfessorAppShell title="Grading & Approvals Center" subtitle="Loading queue...">
            <LoadingState message="Loading grading queues and evaluations..." />
          </ProfessorAppShell>
        </ProfessorRoleGuard>
      }
    >
      <ProfessorGradingContent />
    </Suspense>
  );
}