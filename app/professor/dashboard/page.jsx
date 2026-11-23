'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { AVAILABLE_TAS } from '@/lib/mock-data/users'; 
import { SubmissionInspectionCard } from '@/components/submissions/SubmissionInspectionCard';

export default function ProfessorDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [pendingSubmissions, setPendingSubmissions] = useState([]);
  const [regrades, setRegrades] = useState([]);
  const [actionSuccess, setActionSuccess] = useState('');
  const [expandedSubId, setExpandedSubId] = useState(null);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchDashboardData = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/dashboard.php`, {
        headers: getAuthHeaders()
      });
      
      if (res.status === 401 || res.status === 403) {
        router.push('/login');
        return;
      }
      
      // 1. Read as text first to prevent JSON parse crashes on HTML errors
      const textResponse = await res.text();
      let result;
      try {
        result = JSON.parse(textResponse);
      } catch (e) {
        console.error("CRITICAL PHP ERROR (Response is not JSON):", textResponse);
        alert("The server encountered an error loading the dashboard. Please check the browser console.");
        setLoading(false);
        return;
      }

      // 2. Process valid JSON
      if (result.status === 'success') {
        setCourses(result.data.courses || []);
        setAssignments(result.data.assignments || []);
        setPendingSubmissions(result.data.pendingSubmissions || []);
        setRegrades(result.data.regrades || []);
      } else {
        console.error("API returned an error:", result.message);
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [router]);

  const handleAssignTA = async (subId, taName) => {
    setPendingSubmissions((prev) =>
      prev.map((s) => (s.id === subId ? { ...s, gradedBy: taName } : s))
    );
    setActionSuccess(`Assigned grading for submission to ${taName}`);
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const handleQuickApprove = async (subId) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/dashboard.php?action=approve_single`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ submission_id: subId })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);
      
      if (result.status === 'success') {
        setPendingSubmissions((prev) => prev.filter((s) => s.id !== subId));
        setActionSuccess('Grade approved and released to student!');
        setTimeout(() => setActionSuccess(''), 3000);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBatchApprove = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/dashboard.php?action=batch_approve`, {
        method: 'POST',
        headers: getAuthHeaders()
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);
      
      if (result.status === 'success') {
        setPendingSubmissions([]);
        setActionSuccess(`Successfully approved & released ${result.data?.count || 0} student grades!`);
        setTimeout(() => setActionSuccess(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Faculty Dashboard" subtitle="Loading academic overview...">
          <LoadingState message="Loading courses and student submissions..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const totalStudents = courses.reduce((acc, c) => acc + (c.enrolledCount || 0), 0);

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Faculty Dashboard"
        subtitle="Fall 2026 Academic Term • Computer Science Laboratory Management"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/professor/assignments/new">
              <Button size="sm" variant="primary" icon="add_circle">
                New Lab Assignment
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-8">
          {/* Success Banner */}
          {actionSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                <span className="text-sm font-semibold">{actionSuccess}</span>
              </div>
              <button
                onClick={() => setActionSuccess('')}
                className="text-emerald-700 hover:text-emerald-950 text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Metric Cards Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-muted">Total Students</span>
                <span className="material-symbols-outlined text-primary text-[20px]">groups</span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-display text-text-main">
                  {totalStudents}
                </div>
                <div className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                  <span className="material-symbols-outlined text-[14px]">school</span>
                  <span>Across {courses.length} courses</span>
                </div>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-muted">Active Labs</span>
                <span className="material-symbols-outlined text-primary text-[20px]">terminal</span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-display text-text-main">
                  {assignments.length}
                </div>
                <div className="text-[11px] text-text-muted font-medium mt-0.5">
                  Currently running curriculum labs
                </div>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between border-amber-200 bg-amber-50/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-900">Awaiting Approval</span>
                <span className="material-symbols-outlined text-amber-600 text-[20px]">
                  pending_actions
                </span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-display text-amber-950">
                  {pendingSubmissions.length}
                </div>
                <div className="text-[11px] text-amber-700 font-semibold mt-0.5">
                  TA / Auto-grades ready to publish
                </div>
              </div>
            </Card>

            <Card className="p-5 flex flex-col justify-between border-sky-200 bg-sky-50/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-900">Open Regrades</span>
                <span className="material-symbols-outlined text-sky-600 text-[20px]">
                  rate_review
                </span>
              </div>
              <div className="mt-3">
                <div className="text-2xl font-bold font-display text-sky-950">
                  {regrades.length}
                </div>
                <div className="text-[11px] text-sky-700 font-semibold mt-0.5">
                  Student appeals pending review
                </div>
              </div>
            </Card>
          </div>

          {/* Pending Grades Approval Section */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2">
                    <span>Submissions Awaiting Grade Approval</span>
                    {pendingSubmissions.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        {pendingSubmissions.length} Action Needed
                      </span>
                    )}
                  </h2>
                  <span className="text-[10px] text-text-muted font-normal md:hidden">
                    (Swipe table →)
                  </span>
                </div>
                <p className="text-xs text-text-muted mt-0.5">
                  These submissions have been graded by TAs or the automated evaluation engine.
                  Students cannot see marks until you approve them.
                </p>
              </div>

              {pendingSubmissions.length > 0 && (
                <div className="shrink-0">
                  <Button
                    size="sm"
                    variant="primary"
                    icon="task_alt"
                    onClick={handleBatchApprove}
                  >
                    Approve All ({pendingSubmissions.length})
                  </Button>
                </div>
              )}
            </div>

            {pendingSubmissions.length === 0 ? (
              <Card className="p-8 text-center flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-2xl">check_circle</span>
                </div>
                <h3 className="font-semibold text-text-main text-sm">All Grades Are Up To Date</h3>
                <p className="text-xs text-text-muted max-w-sm mt-1">
                  There are no pending submissions awaiting approval. All graded labs have been released to students.
                </p>
              </Card>
            ) : (
              <Card className="overflow-hidden p-0 border border-outline-variant/30">
                <div className="overflow-x-auto w-full max-h-[400px]">
                  <table className="w-full min-w-[780px] text-left border-collapse relative">
                    <thead className="sticky top-0 z-10 bg-surface">
                      <tr className="bg-surface-container-low border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                        <th className="py-3 px-4 min-w-[140px]">Student</th>
                        <th className="py-3 px-4 min-w-[140px]">Course & Lab</th>
                        <th className="py-3 px-4 min-w-[140px]">Problem</th>
                        <th className="py-3 px-4 min-w-[110px]">Tests Passed</th>
                        <th className="py-3 px-4 min-w-[90px]">Grade</th>
                        <th className="py-3 px-4 min-w-[150px]">Graded By / TA</th>
                        <th className="py-3 px-4 min-w-[220px] text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/20 text-xs">
                      {pendingSubmissions.map((sub) => (
                        <React.Fragment key={sub.id}>
                          <tr className="hover:bg-surface-container-high/40 transition-colors">
                            <td className="py-3.5 px-4 font-semibold text-text-main">
                              <div className="flex flex-col">
                                <span>{sub.studentName}</span>
                                <span className="text-[10px] text-text-muted font-normal">
                                  {sub.studentEmail}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-col">
                                <span className="font-semibold text-primary">{sub.courseCode}</span>
                                <span className="text-[11px] text-text-muted truncate max-w-[200px]">
                                  {sub.assignmentTitle}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-text-main">
                              {sub.problemTitle}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-emerald-700">
                                  {sub.passedTests}/{sub.totalTests}
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono font-semibold text-sm text-text-main">
                              {sub.marksAwarded !== null && sub.marksAwarded !== undefined
                               ? `${sub.marksAwarded}/${sub.maxMarks}`
                                : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-text-muted">
                              <select
                                value={sub.gradedBy || 'Auto Grader'}
                                onChange={(e) => handleAssignTA(sub.id, e.target.value)}
                                className="px-2.5 py-1 bg-surface border border-outline-variant/40 rounded-lg text-xs font-semibold text-text-main outline-none focus:ring-1 focus:ring-primary cursor-pointer max-w-[150px] truncate shadow-xs"
                              >
                                <option value="Auto Grader">Auto Grader</option>
                                {AVAILABLE_TAS.map((ta) => (
                                  <option key={ta.id} value={ta.name}>
                                    {ta.name}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <Button
                                  size="sm"
                                  variant={expandedSubId === sub.id ? 'primary' : 'outline'}
                                  icon={expandedSubId === sub.id ? 'expand_less' : 'description'}
                                  onClick={() => setExpandedSubId(expandedSubId === sub.id ? null : sub.id)}
                                >
                                  {expandedSubId === sub.id ? 'Hide' : 'Details'}
                                </Button>
                                <Link href={`/professor/grading/${sub.id}`}>
                                  <Button size="sm" variant="secondary" icon="visibility">
                                    Review
                                  </Button>
                                </Link>
                                <Button
                                  size="sm"
                                  variant="primary"
                                  icon="check"
                                  onClick={() => handleQuickApprove(sub.id)}
                                >
                                  Approve
                                </Button>
                              </div>
                            </td>
                          </tr>
                          {expandedSubId === sub.id && (
                            <tr className="bg-surface-container-low/40">
                              <td colSpan={7} className="p-4 border-b border-outline-variant/30">
                                <SubmissionInspectionCard
                                  submission={sub}
                                  onAssignTA={handleAssignTA}
                                  onApprove={handleQuickApprove}
                                />
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </div>

          {/* Active Courses Grid */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-lg text-text-main">Your Courses</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Select a course to inspect laboratory rosters, assignments, and class statistics.
                </p>
              </div>
              <Link
                href="/professor/courses"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>View All Courses</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </Link>
            </div>

            {courses.length === 0 ? (
              <Card className="p-8 text-center text-text-muted text-sm">
                You are not currently assigned as a Lead Instructor for any courses.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {courses.map((course) => (
                  <Card
                    key={course.id}
                    className="p-5 flex flex-col justify-between hover:border-primary/40 transition-all hover:shadow-md group"
                  >
                    <div>
                      <div className="flex items-start justify-between mb-3">
                        <span className="px-2.5 py-1 rounded-lg bg-primary-container text-on-primary-container font-mono font-bold text-xs">
                          {course.code}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-base text-text-main group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs text-text-muted mt-1 line-clamp-2">
                        {course.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-outline-variant/30 flex flex-col gap-3">
                      <div className="flex items-center justify-between text-xs text-text-muted">
                        <span className="flex items-center gap-1 font-medium">
                          <span className="material-symbols-outlined text-[16px]">person</span>
                          <span>{course.enrolledCount} Students</span>
                        </span>
                        <span className="font-semibold text-primary">
                          Capacity: {course.capacity}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/professor/courses/${course.id}`}
                          className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-surface hover:bg-surface-container-low text-text-main flex items-center justify-center gap-1.5 transition-all border border-outline-variant/40 shadow-xs hover:border-primary/40"
                        >
                          <span>Manage Course</span>
                          <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                        </Link>
                        <Link
                          href={`/professor/assignments/new?courseId=${course.id}`}
                          className="p-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container transition-all shadow-xs flex items-center justify-center"
                          title="Add Assignment"
                        >
                          <span className="material-symbols-outlined text-[18px]">add</span>
                        </Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Open Regrade Requests Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2">
                  <span>Open Student Regrade Appeals</span>
                  {regrades.length > 0 && (
                    <Badge variant="warning">{regrades.length} Pending</Badge>
                  )}
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Review student remarks and decide whether to adjust scores or confirm initial grading.
                </p>
              </div>
              <Link
                href="/professor/regrade"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>All Regrade Requests</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </Link>
            </div>

            {regrades.length === 0 ? (
              <Card className="p-6 text-center text-xs text-text-muted">
                No open student regrade appeals at this time.
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {regrades.map((reg) => (
                  <Card key={reg.id} className="p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-xs text-primary flex gap-2">
                          <span className="font-mono bg-primary/10 px-1.5 rounded">{reg.courseCode}</span>
                          {reg.studentName}
                        </span>
                        <Badge variant="warning">{reg.status}</Badge>
                      </div>
                      <h4 className="font-semibold text-sm text-text-main">{reg.subject}</h4>
                      <p className="text-xs text-text-muted mt-1.5 italic bg-surface-container-low p-2.5 rounded-lg border border-outline-variant/30">
                        &quot;{reg.comment}&quot;
                      </p>
                      <div className="mt-2 text-[11px] text-text-muted flex justify-between">
                        <span>Assignment: <span className="font-medium text-text-main">{reg.assignmentTitle}</span></span>
                        <span>Current Score: <span className="font-semibold text-primary">{reg.currentMarks}/{reg.maxMarks}</span></span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                      <span className="text-[11px] text-text-muted">{reg.createdAt}</span>
                      <Link href={`/professor/grading/${reg.id}`}>
                        <Button size="sm" variant="primary" icon="rate_review">
                          Resolve Appeal
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}