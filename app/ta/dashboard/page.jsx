'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { TARoleGuard } from '@/components/ta/layout/TARoleGuard';
import { TAAppShell } from '@/components/ta/layout/TAAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { submissionService } from '@/lib/services/submissionService';
import { regradeService } from '@/lib/services/regradeService';
import { CURRENT_TA } from '@/lib/mock-data/users';

export default function TADashboardPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [taSubmissions, setTaSubmissions] = useState([]);
  const [regrades, setRegrades] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [cList, aList, sList, rList] = await Promise.all([
          courseService.getAllCourses(),
          assignmentService.getAllAssignments(),
          submissionService.getSubmissionsForTA(
            `${CURRENT_TA.name} (TA)`,
            CURRENT_TA.assignedCourses
          ),
          regradeService.getAllRegradeRequests(),
        ]);

        const assignedCourses = cList.filter((c) =>
          CURRENT_TA.assignedCourses.includes(c.code)
        );

        setCourses(assignedCourses);
        setAssignments(aList);
        setTaSubmissions(sList);

        // Filter regrades related to TA's courses
        const relevantRegrades = rList.filter((r) =>
          CURRENT_TA.assignedCourses.includes(r.courseCode)
        );
        setRegrades(relevantRegrades);
      } catch (err) {
        console.error('Failed to load TA dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <TARoleGuard>
        <TAAppShell title="TA Dashboard" subtitle="Loading workbench...">
          <LoadingState message="Fetching assigned courses and grading queue..." />
        </TAAppShell>
      </TARoleGuard>
    );
  }

  // Calculate statistics
  const pendingGrading = taSubmissions.filter(
    (s) => s.status === 'PENDING' || Boolean(s.recheckNote)
  );
  const awaitingApproval = taSubmissions.filter(
    (s) => s.status === 'GRADED_PENDING_APPROVAL'
  );
  const released = taSubmissions.filter(
    (s) => s.status === 'VISIBLE_TO_STUDENT'
  );
  const openRegrades = regrades.filter(
    (r) => r.status === 'OPEN' || r.status === 'IN_REVIEW'
  );

  return (
    <TARoleGuard>
      <TAAppShell
        title="Teaching Assistant Console"
        subtitle={`Welcome, ${CURRENT_TA.name} • ${CURRENT_TA.department}`}
        actions={
          <Link href="/ta/grading">
            <Button size="sm" variant="primary" icon="fact_check">
              Grading Queue ({pendingGrading.length})
            </Button>
          </Link>
        }
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/10 via-surface-container to-secondary/10 p-5 sm:p-6 border border-outline-variant/30 shadow-xs">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl">
                    school
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    Graduate Assistantship
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-text-main">
                  Welcome to your Lab Grading Workbench
                </h2>
                <p className="text-xs sm:text-sm text-text-muted">
                  You are assigned to assist <strong className="text-text-main">CS301 (Data Structures)</strong> and <strong className="text-text-main">CS405 (Operating Systems)</strong>.
                  Review student submissions, inspect telemetry test cases, and submit scores for faculty sign-off.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link href="/ta/grading">
                  <Button variant="primary" size="sm" icon="assignment_turned_in">
                    Start Grading
                  </Button>
                </Link>
                <Link href="/ta/regrade">
                  <Button variant="secondary" size="sm" icon="rate_review">
                    View Appeals ({openRegrades.length})
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Card 1: Pending Grading */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-amber-300 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Awaiting Grading
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">edit_note</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-amber-700">
                  {pendingGrading.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">submissions</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                Needs manual TA review or test score
              </p>
            </Card>

            {/* Card 2: Awaiting Professor Approval */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-primary/40 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Pending Faculty Sign-off
                </span>
                <div className="w-8 h-8 rounded-lg bg-primary-container/30 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">fact_check</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-primary">
                  {awaitingApproval.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">graded</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                Scores awaiting Prof. Vance release
              </p>
            </Card>

            {/* Card 3: Regrade Requests */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-sky-300 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Regrade Appeals
                </span>
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">rate_review</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-sky-700">
                  {openRegrades.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">open</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                Appeals for assigned course labs
              </p>
            </Card>

            {/* Card 4: Assigned Courses */}
            <Card className="p-4 sm:p-5 flex flex-col justify-between border-outline-variant/30 hover:border-secondary/40 transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-text-muted">
                  Assigned Courses
                </span>
                <div className="w-8 h-8 rounded-lg bg-secondary-container/30 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">school</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-display text-secondary">
                  {courses.length}
                </span>
                <span className="text-[11px] text-text-muted font-medium">sections</span>
              </div>
              <p className="text-[11px] text-text-muted mt-2 border-t border-outline-variant/20 pt-2">
                CS301 &amp; CS405
              </p>
            </Card>
          </div>

          {/* Section: Priority Grading Queue */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                  Priority Grading Queue
                </h3>
                <p className="text-xs text-text-muted">
                  Submissions requiring your evaluation or requested for recheck by professor
                </p>
              </div>
              <Link
                href="/ta/grading"
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
              >
                <span>View Full Queue</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>

            {pendingGrading.length === 0 ? (
              <Card className="p-8 text-center text-text-muted border-outline-variant/30">
                <div className="flex flex-col items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-4xl text-emerald-500">
                    check_circle
                  </span>
                  <p className="font-semibold text-text-main text-sm">
                    All caught up! No submissions currently pending your grading.
                  </p>
                  <p className="text-xs text-text-muted">
                    New student lab submissions will automatically show up here.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {pendingGrading.map((sub) => {
                  const isRecheck = Boolean(sub.recheckNote);
                  return (
                    <Card
                      key={sub.id}
                      className={`p-4 flex flex-col justify-between border transition-all hover:shadow-md ${
                        isRecheck
                          ? 'border-amber-300 bg-amber-50/20'
                          : 'border-outline-variant/30 bg-surface'
                      }`}
                    >
                      <div className="flex flex-col gap-3">
                        {/* Course & Status Pill */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20">
                            {sub.courseCode}
                          </span>
                          {isRecheck ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              <span className="material-symbols-outlined text-[12px]">sync_problem</span>
                              <span>Recheck Requested</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              <span className="material-symbols-outlined text-[12px]">pending</span>
                              <span>Awaiting Grade</span>
                            </span>
                          )}
                        </div>

                        {/* Problem & Student */}
                        <div>
                          <h4 className="font-bold text-sm text-text-main line-clamp-1">
                            {sub.problemTitle || 'Lab Problem'}
                          </h4>
                          <p className="text-xs text-text-muted mt-0.5">
                            {sub.assignmentTitle}
                          </p>
                        </div>

                        {/* Student Info */}
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-surface-container-low/60 border border-outline-variant/20">
                          <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container font-bold text-xs flex items-center justify-center shrink-0">
                            {(sub.studentName || 'S')[0]}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold text-text-main truncate">
                              {sub.studentName}
                            </span>
                            <span className="text-[10px] text-text-muted font-mono truncate">
                              {sub.language} • {sub.submittedAt}
                            </span>
                          </div>
                        </div>

                        {/* Professor Recheck note alert if present */}
                        {isRecheck && (
                          <div className="p-2.5 rounded-xl bg-amber-100/60 border border-amber-300 text-[11px] text-amber-900 flex items-start gap-1.5">
                            <span className="material-symbols-outlined text-[15px] shrink-0 text-amber-700">
                              info
                            </span>
                            <div className="min-w-0">
                              <span className="font-bold">Prof. Vance Note: </span>
                              <span className="italic">{sub.recheckNote}</span>
                            </div>
                          </div>
                        )}

                        {/* Telemetry snippet */}
                        <div className="flex items-center justify-between text-xs text-text-muted pt-1 border-t border-outline-variant/20">
                          <span className="flex items-center gap-1 font-mono text-[11px]">
                            <span className="material-symbols-outlined text-[14px] text-emerald-600">
                              verified
                            </span>
                            {sub.passedTests}/{sub.totalTests} tests passed
                          </span>
                          <span className="font-semibold text-text-main">
                            Max: {sub.maxMarks || 100} pts
                          </span>
                        </div>
                      </div>

                      {/* CTA */}
                      <div className="mt-4 pt-3 border-t border-outline-variant/20">
                        <Link href={`/ta/grading/${sub.id}`} className="block">
                          <Button
                            size="sm"
                            variant={isRecheck ? 'warning' : 'primary'}
                            className="w-full justify-center"
                            icon="grading"
                          >
                            Grade in Workbench
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Assigned Courses Cards */}
          <div className="flex flex-col gap-3">
            <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
              Your Assigned Course Sections
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => {
                const courseSubs = taSubmissions.filter((s) => s.courseCode === course.code);
                const coursePending = courseSubs.filter(
                  (s) => s.status === 'PENDING' || Boolean(s.recheckNote)
                );

                return (
                  <Card
                    key={course.id}
                    className="p-5 flex flex-col justify-between border-outline-variant/30 hover:border-primary/40 transition-all bg-surface"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                              {course.code}
                            </span>
                            <span className="text-xs text-text-muted font-medium">
                              {course.term}
                            </span>
                          </div>
                          <h4 className="font-bold text-base text-text-main">
                            {course.title}
                          </h4>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-primary block">
                            Lead: {course.instructor}
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {course.enrolledCount} Students Enrolled
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-text-muted line-clamp-2">
                        {course.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-center text-xs">
                        <div>
                          <span className="text-text-muted block text-[10px]">Total Subs</span>
                          <span className="font-bold text-text-main">{courseSubs.length}</span>
                        </div>
                        <div>
                          <span className="text-text-muted block text-[10px]">Needs Review</span>
                          <span className="font-bold text-amber-700">{coursePending.length}</span>
                        </div>
                        <div>
                          <span className="text-text-muted block text-[10px]">Avg Grade</span>
                          <span className="font-bold text-primary">{course.currentAverageGrade}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                      <span className="text-xs text-text-muted font-medium">
                        Lab progress: {course.completedLabs}/{course.totalLabs} labs
                      </span>
                      <Link href={`/ta/grading?courseId=${course.id}`}>
                        <Button size="sm" variant="secondary" icon="filter_list">
                          Filter Submissions
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Section: Recently Evaluated Submissions */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-text-main">
                  Graded Submissions History
                </h3>
                <p className="text-xs text-text-muted">
                  Submissions previously evaluated by you and their current faculty sign-off status
                </p>
              </div>
            </div>

            <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-2xs rounded-2xl">
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Assignment &amp; Problem</th>
                      <th className="py-3 px-4">Score Awarded</th>
                      <th className="py-3 px-4">Approval Status</th>
                      <th className="py-3 px-4">TA Remarks</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {awaitingApproval.concat(released).length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-text-muted">
                          No previously graded submissions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      awaitingApproval.concat(released).slice(0, 5).map((sub) => (
                        <tr
                          key={sub.id}
                          className="hover:bg-primary/5 transition-colors duration-150"
                        >
                          <td className="py-3.5 px-4 font-semibold text-text-main">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-surface-container-high text-primary font-bold text-xs flex items-center justify-center shrink-0">
                                {(sub.studentName || 'S')[0]}
                              </div>
                              <div>
                                <span className="block font-medium">{sub.studentName}</span>
                                <span className="text-[10px] text-text-muted">{sub.courseCode}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-text-muted">
                            <span className="block font-medium text-text-main">{sub.problemTitle}</span>
                            <span className="text-[10px]">{sub.assignmentTitle}</span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-text-main">
                            {sub.marksAwarded !== null && sub.marksAwarded !== undefined
                              ? `${sub.marksAwarded}/${sub.maxMarks || 100}`
                              : '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            {sub.status === 'GRADED_PENDING_APPROVAL' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                                <span>Awaiting Prof Vance</span>
                              </span>
                            ) : sub.status === 'VISIBLE_TO_STUDENT' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                                <span className="material-symbols-outlined text-[12px] text-emerald-600">check_circle</span>
                                <span>Approved &amp; Released</span>
                              </span>
                            ) : (
                              <span className="text-text-muted text-[11px]">—</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-text-muted max-w-[220px] truncate italic">
                            "{sub.reviewerRemarks || 'No remarks provided'}"
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Link href={`/ta/grading/${sub.id}`}>
                              <Button size="sm" variant="secondary" icon="visibility">
                                Inspect
                              </Button>
                            </Link>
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
      </TAAppShell>
    </TARoleGuard>
  );
}
