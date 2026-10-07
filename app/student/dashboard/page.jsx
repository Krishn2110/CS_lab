'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { CourseCard } from '@/components/courses/CourseCard';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { submissionService } from '@/lib/services/submissionService';
import { regradeService } from '@/lib/services/regradeService';
import { authService } from '@/lib/services/authService';
import { LoadingState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { RegradeModal } from '@/components/regrade/RegradeModal';
import { Modal } from '@/components/ui/Modal';

export default function StudentDashboardPage() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [regrades, setRegrades] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedRegradeSub, setSelectedRegradeSub] = useState(null);
  const [isRegradeModalOpen, setIsRegradeModalOpen] = useState(false);
  const [viewingRegradeDetail, setViewingRegradeDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      const user = authService.getCurrentUser();
      setCurrentUser(user);
      const [cList, sList, rList] = await Promise.all([
        courseService.getAllCourses(),
        submissionService.getAllSubmissions(),
        regradeService.getAllRegradeRequests(),
      ]);
      const aList = await assignmentService.getAssignmentsByCourseId('course-cs301');
      setCourses(cList);
      setSubmissions(sList);
      setRegrades(rList);
      setAssignments(aList);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRegradeSubmitted = (newRequest) => {
    setRegrades((prev) => [newRequest, ...prev]);
    setIsRegradeModalOpen(false);
    setSelectedRegradeSub(null);
  };

  // Regrades filed by or applicable to current student
  const studentId = currentUser?.id || 'usr-student-01';
  const myRegrades = regrades.filter(
    (r) => r.studentId === studentId || r.studentName === currentUser?.name
  );

  if (isLoading) {
    return (
      <AppShell title="Overview" subtitle="Loading your laboratory summary...">
        <LoadingState message="Loading courses and academic metrics..." />
      </AppShell>
    );
  }

  return (
    <AppShell title="Overview" subtitle="Welcome back, Student. Here's your lab summary.">
      <div className="flex flex-col gap-8">
        {/* Bento Grid: Stats & Course Cards matching Stitch */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">analytics</span>
              <h2 className="font-display font-semibold text-lg text-text-main">
                Course Progress & Performance
              </h2>
            </div>
            <span className="text-xs text-text-muted">Current Semester Overview</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Content Area: Enrolled Courses & Recent Activity matching Stitch */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Enrolled Courses list */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-display font-semibold text-base text-text-main">
                Enrolled Courses
              </h2>
              <Link
                href="/student/courses"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All ({courses.length})
              </Link>
            </div>

            <div className="glass-card rounded-2xl p-4 flex flex-col divide-y divide-outline-variant/20 border border-outline-variant/30">
              {courses.map((course) => {
                const badgeColor = {
                  primary: 'bg-primary-fixed/30 text-primary-container',
                  secondary: 'bg-secondary-fixed/30 text-on-secondary-container',
                  tertiary: 'bg-tertiary-fixed/30 text-on-tertiary-fixed',
                }[course.colorVariant] || 'bg-primary-fixed/30 text-primary-container';

                return (
                  <Link
                    key={course.id}
                    href={`/student/courses/${course.id}`}
                    className="py-3 flex items-center justify-between first:pt-1 last:pb-1 group hover:bg-surface-container-low px-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl ${badgeColor} flex items-center justify-center font-bold text-xs`}
                      >
                        {course.code.slice(0, 3)}
                      </div>
                      <div>
                        <div className="font-semibold text-text-main text-xs group-hover:text-primary transition-colors">
                          {course.code}: {course.title}
                        </div>
                        <span className="text-[11px] text-text-muted">
                          {course.instructor}
                        </span>
                      </div>
                    </div>
                    {course.currentAverageGrade !== undefined && (
                      <span className="text-xs font-bold text-primary">
                        {course.currentAverageGrade}%
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Column: Recent Assignments & Submissions */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-semibold text-base text-text-main">
                  Recent Lab Submissions
                </h2>
                <span className="text-[10px] text-text-muted font-normal md:hidden">
                  (Swipe table →)
                </span>
              </div>
              <Link
                href="/student/submissions"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View History ({submissions.length})
              </Link>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden border border-outline-variant/30">
              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[620px] text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-lowest/70 border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                      <th className="py-3.5 px-4 min-w-[180px]">Assignment & Problem</th>
                      <th className="py-3.5 px-3 min-w-[80px]">Course</th>
                      <th className="py-3.5 px-3 min-w-[90px]">Result</th>
                      <th className="py-3.5 px-4 min-w-[130px]">Status</th>
                      <th className="py-3.5 px-4 text-right min-w-[140px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {submissions.slice(0, 5).map((sub) => {
                      const regrade = regrades.find((r) => r.submissionId === sub.id);
                      const isEligibleForRegrade = sub.status === 'VISIBLE_TO_STUDENT' && !regrade;

                      return (
                        <tr
                          key={sub.id}
                          className="hover:bg-surface-container-lowest/60 transition-colors group"
                        >
                          <td className="py-3.5 px-4">
                            <Link
                              href={`/student/submissions/${sub.id}`}
                              className="block group-hover:text-primary transition-colors"
                            >
                              <span className="font-semibold text-text-main block">
                                {sub.problemTitle}
                              </span>
                              <span className="text-[11px] text-text-muted">
                                {sub.assignmentTitle}
                              </span>
                            </Link>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-primary-fixed/30 text-primary-container border border-primary-fixed/40">
                              {sub.courseCode}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            {sub.executionStatus === 'ACCEPTED' ? (
                              <span className="text-emerald-600 font-semibold text-xs flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Accepted
                              </span>
                            ) : (
                              <span className="text-error font-semibold text-xs flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-error" />
                                Wrong Answer
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col gap-1 items-start">
                              {sub.status === 'VISIBLE_TO_STUDENT' ? (
                                <Badge variant="success" size="sm">
                                  Graded ({sub.marksAwarded}/{sub.maxMarks})
                                </Badge>
                              ) : sub.status === 'GRADED_PENDING_APPROVAL' ? (
                                <Badge variant="warning" size="sm" showDot>
                                  Awaiting Approval
                                </Badge>
                              ) : (
                                <Badge variant="info" size="sm">
                                  Submitted
                                </Badge>
                              )}

                              {regrade && (
                                <button
                                  type="button"
                                  onClick={() => setViewingRegradeDetail(regrade)}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-all ${
                                    regrade.status === 'RESOLVED'
                                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                      : regrade.status === 'REJECTED'
                                      ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                                      : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                  }`}
                                  title="View regrade review status"
                                >
                                  <span className="material-symbols-outlined text-[12px]">
                                    rate_review
                                  </span>
                                  <span>Regrade: {regrade.status === 'OPEN' ? 'In Review' : regrade.status}</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {isEligibleForRegrade && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedRegradeSub(sub);
                                    setIsRegradeModalOpen(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap"
                                  title="Request formal regrade for this submission"
                                >
                                  <span className="material-symbols-outlined text-[14px]">
                                    rate_review
                                  </span>
                                  <span>Request Regrade</span>
                                </button>
                              )}

                              {regrade && (
                                <button
                                  type="button"
                                  onClick={() => setViewingRegradeDetail(regrade)}
                                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/30 text-xs font-medium text-text-main transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <span>View Regrade</span>
                                </button>
                              )}

                              <Link
                                href={`/student/submissions/${sub.id}`}
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-primary transition-colors whitespace-nowrap"
                              >
                                <span>Details</span>
                                <span className="material-symbols-outlined text-[14px]">
                                  arrow_forward
                                </span>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-3 border-t border-outline-variant/20 flex justify-center bg-surface-container-lowest/30">
                <Link
                  href="/student/submissions"
                  className="text-xs font-semibold text-text-muted hover:text-primary transition-colors flex items-center gap-1"
                >
                  <span>View Full History</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Section: Student's Active & Resolved Regrade Requests */}
        {myRegrades.length > 0 && (
          <section className="flex flex-col gap-4">
            <div className="flex justify-between items-center px-1">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  rate_review
                </span>
                <h2 className="font-display font-semibold text-base text-text-main">
                  My Regrade Requests & Appeals
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-primary-fixed/40 text-primary-container">
                  {myRegrades.length}
                </span>
              </div>
              <span className="text-xs text-text-muted">Direct Staff Review Queue</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myRegrades.map((reg) => (
                <div
                  key={reg.id}
                  className="glass-card rounded-2xl p-5 border border-outline-variant/30 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-primary-fixed/30 text-primary-container">
                          {reg.courseCode}
                        </span>
                        <span className="text-xs text-text-muted">{reg.createdAt}</span>
                      </div>
                      <Badge
                        variant={
                          reg.status === 'RESOLVED'
                            ? 'success'
                            : reg.status === 'REJECTED'
                            ? 'error'
                            : 'warning'
                        }
                        size="sm"
                        showDot
                      >
                        {reg.status === 'OPEN' ? 'In Review' : reg.status}
                      </Badge>
                    </div>

                    <div>
                      <h4 className="font-display font-bold text-sm text-text-main">
                        {reg.problemTitle || reg.assignmentTitle}
                      </h4>
                      <p className="text-xs text-text-muted mt-0.5">
                        Subject: <strong className="text-text-main">{reg.subject}</strong>
                      </p>
                    </div>

                    <div className="bg-surface-container-lowest/60 rounded-xl p-3 border border-outline-variant/20 text-xs text-text-muted leading-relaxed">
                      &quot;{reg.comment}&quot;
                    </div>

                    {reg.response ? (
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 flex flex-col gap-1">
                        <div className="flex items-center justify-between font-bold text-[11px]">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[15px] text-emerald-600">
                              check_circle
                            </span>
                            Instructor Response ({reg.resolvedBy || 'Prof. Vance'}):
                          </span>
                          {reg.marksAdjustment ? (
                            <span className="text-emerald-700 font-bold">
                              Marks: {reg.marksAdjustment > 0 ? `+${reg.marksAdjustment}` : reg.marksAdjustment}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5">{reg.response}</p>
                      </div>
                    ) : (
                      <div className="bg-amber-50/70 border border-amber-200/60 rounded-xl p-2.5 text-xs text-amber-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-amber-600 animate-spin">
                          progress_activity
                        </span>
                        <span>This request is currently under review by the teaching team.</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between">
                    <span className="text-xs text-text-muted">
                      Score: <strong className="text-text-main">{reg.currentMarks}/{reg.maxMarks}</strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setViewingRegradeDetail(reg)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        View Full Details
                      </button>
                      <Link
                        href={`/student/submissions/${reg.submissionId}`}
                        className="text-xs font-semibold text-text-muted hover:text-primary transition-colors flex items-center gap-0.5"
                      >
                        <span>Submission</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Regrade Modal to submit a new regrade request */}
      {selectedRegradeSub && (
        <RegradeModal
          isOpen={isRegradeModalOpen}
          onClose={() => {
            setIsRegradeModalOpen(false);
            setSelectedRegradeSub(null);
          }}
          submissionId={selectedRegradeSub.id}
          studentId={currentUser?.id || selectedRegradeSub.studentId}
          problemTitle={selectedRegradeSub.problemTitle}
          onSubmitted={handleRegradeSubmitted}
        />
      )}

      {/* Detail Modal for viewing an already filed regrade */}
      {viewingRegradeDetail && (
        <Modal
          isOpen={Boolean(viewingRegradeDetail)}
          onClose={() => setViewingRegradeDetail(null)}
          title="Regrade Request Details"
          description={`Evaluation appeal for ${viewingRegradeDetail.problemTitle || viewingRegradeDetail.assignmentTitle}`}
          maxWidth="md"
        >
          <div className="flex flex-col gap-4 py-1 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
              <div>
                <span className="text-text-muted uppercase text-[10px] font-bold block">Status</span>
                <span className="text-sm font-bold text-text-main mt-0.5 block">
                  {viewingRegradeDetail.status === 'OPEN' ? 'Under Review' : viewingRegradeDetail.status}
                </span>
              </div>
              <div className="text-right">
                <span className="text-text-muted uppercase text-[10px] font-bold block">Current Marks</span>
                <span className="text-sm font-bold text-emerald-600 mt-0.5 block">
                  {viewingRegradeDetail.currentMarks}/{viewingRegradeDetail.maxMarks}
                </span>
              </div>
            </div>

            <div>
              <span className="font-semibold text-text-main block mb-1">Subject</span>
              <p className="p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-text-main">
                {viewingRegradeDetail.subject}
              </p>
            </div>

            <div>
              <span className="font-semibold text-text-main block mb-1">Your Reasoning</span>
              <p className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-text-muted leading-relaxed">
                {viewingRegradeDetail.comment}
              </p>
            </div>

            {viewingRegradeDetail.response && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col gap-1">
                <span className="font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-emerald-600">check_circle</span>
                  Teaching Staff Response ({viewingRegradeDetail.resolvedBy || 'Instructor'}):
                </span>
                <p className="leading-relaxed mt-0.5">{viewingRegradeDetail.response}</p>
                {viewingRegradeDetail.resolvedAt && (
                  <span className="text-[10px] text-emerald-700 mt-1">
                    Resolved: {viewingRegradeDetail.resolvedAt}
                  </span>
                )}
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t border-outline-variant/20 mt-1">
              <Link
                href={`/student/submissions/${viewingRegradeDetail.submissionId}`}
                className="text-primary hover:underline font-semibold flex items-center gap-1"
                onClick={() => setViewingRegradeDetail(null)}
              >
                <span>Go to Submission Details</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
              <Button variant="primary" size="sm" onClick={() => setViewingRegradeDetail(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}
