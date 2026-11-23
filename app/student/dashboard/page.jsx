'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { CourseCard } from '@/components/courses/CourseCard';
import { LoadingState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function StudentDashboardPage() {
  const router = useRouter();
  
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [regrades, setRegrades] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);

  // Regrade Submission Modal State
  const [selectedRegradeSub, setSelectedRegradeSub] = useState(null);
  const [isRegradeModalOpen, setIsRegradeModalOpen] = useState(false);
  const [regradeSubject, setRegradeSubject] = useState('');
  const [regradeComment, setRegradeComment] = useState('');
  const [regradeSubmitting, setRegradeSubmitting] = useState(false);
  const [regradeError, setRegradeError] = useState('');

  const [viewingRegradeDetail, setViewingRegradeDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const loadData = async () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        setCurrentUser(JSON.parse(userStr));
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/dashboard.php`, {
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
        alert("The server encountered an error loading the student dashboard.");
        setIsLoading(false);
        return;
      }

      if (result.status === 'success') {
        setCourses(result.data.courses || []);
        setSubmissions(result.data.submissions || []);
        setRegrades(result.data.regrades || []);
      } else {
        console.error(result.message);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [router]);

  const openRegradeModal = (sub) => {
    setSelectedRegradeSub(sub);
    setRegradeSubject('');
    setRegradeComment('');
    setRegradeError('');
    setIsRegradeModalOpen(true);
  };

  const closeRegradeModal = () => {
    setIsRegradeModalOpen(false);
    setSelectedRegradeSub(null);
    setRegradeError('');
  };

  const handleSubmitRegrade = async (e) => {
    e.preventDefault();
    if (!selectedRegradeSub) return;

    setRegradeError('');
    setRegradeSubmitting(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/dashboard.php?action=submit_regrade`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            submissionId: selectedRegradeSub.id,
            subject: regradeSubject,
            comment: regradeComment,
          }),
        }
      );

      const textResponse = await res.text();
      let result;
      try {
        result = JSON.parse(textResponse);
      } catch (err) {
        console.error("CRITICAL PHP ERROR:", textResponse);
        setRegradeError("Server returned an invalid response. Check console.");
        return;
      }

      if (result.status === 'success') {
        setRegrades((prev) => [result.data, ...prev]);
        closeRegradeModal();
      } else {
        setRegradeError(result.message || 'Failed to submit regrade request.');
      }
    } catch (err) {
      console.error('Regrade submission error:', err);
      setRegradeError('Network error while submitting regrade request.');
    } finally {
      setRegradeSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Overview" subtitle="Loading your laboratory summary...">
        <LoadingState message="Loading courses and academic metrics..." />
      </AppShell>
    );
  }

  return (
    <AppShell title="Overview" subtitle={`Welcome back, ${currentUser?.name || 'Student'}. Here's your lab summary.`}>
      <div className="flex flex-col gap-8">
        {/* Bento Grid: Stats & Course Cards */}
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

          {courses.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center text-text-muted border border-outline-variant/30">
              You are not currently enrolled in any laboratory courses.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>

        {/* Content Area: Enrolled Courses & Recent Activity */}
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
              {courses.length === 0 ? (
                <p className="text-xs text-text-muted italic py-2 text-center">No enrolled courses.</p>
              ) : (
                courses.map((course) => {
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
                          {course.code.slice(0, 5)}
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
                })
              )}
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
                    {submissions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-text-muted italic">
                          No recent submissions found. Go to courses to start a lab.
                        </td>
                      </tr>
                    ) : (
                      submissions.slice(0, 5).map((sub) => {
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
                                    onClick={() => openRegradeModal(sub)}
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
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {submissions.length > 0 && (
                <div className="p-3 border-t border-outline-variant/20 flex justify-center bg-surface-container-lowest/30">
                  <Link
                    href="/student/submissions"
                    className="text-xs font-semibold text-text-muted hover:text-primary transition-colors flex items-center gap-1"
                  >
                    <span>View Full History</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Dedicated Section: Student's Active & Resolved Regrade Requests */}
        {regrades.length > 0 && (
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
                  {regrades.length}
                </span>
              </div>
              <span className="text-xs text-text-muted">Direct Staff Review Queue</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {regrades.map((reg) => (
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
                            Instructor Response ({reg.resolvedBy || 'Prof.'}):
                          </span>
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

      {/* Live Regrade Submission Modal (Connected directly to PHP/MySQL) */}
      {selectedRegradeSub && (
        <Modal
          isOpen={isRegradeModalOpen}
          onClose={closeRegradeModal}
          title="Request Formal Regrade"
          description={`Submit a regrade appeal for ${selectedRegradeSub.problemTitle} (1 request allowed per lab).`}
          maxWidth="md"
        >
          <form onSubmit={handleSubmitRegrade} className="flex flex-col gap-4 py-1 text-xs">
            {regradeError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                <span>{regradeError}</span>
              </div>
            )}

            <div>
              <label className="block font-semibold text-text-main mb-1.5">
                Subject / Appeal Reason
              </label>
              <input
                type="text"
                value={regradeSubject}
                onChange={(e) => setRegradeSubject(e.target.value)}
                placeholder="e.g., Edge case handled correctly in line 42"
                required
                className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-semibold text-text-main mb-1.5">
                Detailed Explanation
              </label>
              <textarea
                rows={4}
                value={regradeComment}
                onChange={(e) => setRegradeComment(e.target.value)}
                placeholder="Explain clearly why you believe your submission deserves a score adjustment..."
                required
                className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/20">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeRegradeModal}
                disabled={regradeSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={regradeSubmitting}
              >
                {regradeSubmitting ? 'Submitting...' : 'Submit Appeal'}
              </Button>
            </div>
          </form>
        </Modal>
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