'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { submissionService } from '@/lib/services/submissionService';
import { regradeService } from '@/lib/services/regradeService';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FailedTestCases } from '@/components/results/FailedTestCases';
import { RegradeModal } from '@/components/regrade/RegradeModal';
import { MonacoCodeEditor } from '@/components/ide/MonacoCodeEditor';

export default function SubmissionDetailClient() {
  const params = useParams();
  const submissionId = params?.submissionId;

  const [submission, setSubmission] = useState(null);
  const [regradeRequest, setRegradeRequest] = useState(null);
  const [isRegradeModalOpen, setIsRegradeModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!submissionId) return;
      try {
        const sub = await submissionService.getSubmissionById(submissionId);
        if (sub) {
          setSubmission(sub);
          const reg = await regradeService.getRegradeBySubmissionId(sub.id);
          setRegradeRequest(reg);
        }
      } catch (err) {
        console.error('Failed to load submission detail', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [submissionId]);

  if (isLoading) {
    return (
      <AppShell title="Submission" subtitle="Loading submission analysis...">
        <LoadingState message="Loading test suite results and source snapshot..." />
      </AppShell>
    );
  }

  if (!submission) {
    return (
      <AppShell title="Submission Not Found">
        <ErrorState
          title="Submission Not Found"
          message={`No submission record with ID "${submissionId || ''}" was found.`}
        />
      </AppShell>
    );
  }

  const isMarksVisible = submission.status === 'VISIBLE_TO_STUDENT';
  const isAwaitingApproval = submission.status === 'GRADED_PENDING_APPROVAL';
  const isEligibleForRegrade = isMarksVisible && !regradeRequest;

  return (
    <AppShell
      title={`Submission: ${submission.problemTitle}`}
      subtitle={`${submission.courseCode} • ${submission.assignmentTitle}`}
    >
      <div className="flex flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', href: '/student/dashboard' },
            { label: 'Submissions', href: '/student/submissions' },
            { label: submission.problemTitle },
          ]}
        />

        {/* Top Header Card */}
        <div className="glass-card rounded-2xl p-4 sm:p-6 border border-outline-variant/30 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-primary text-on-primary">
                {submission.courseCode}
              </span>
              <span className="text-xs text-text-muted">{submission.submittedAt}</span>
              <span className="text-xs text-text-muted">• Language: {submission.language}</span>
            </div>

            <h2 className="font-display font-bold text-2xl text-text-main">
              {submission.problemTitle}
            </h2>
            <p className="text-xs text-text-muted">{submission.assignmentTitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Grade Display / Awaiting Approval Banner */}
            <div className="flex flex-col items-start md:items-end">
              <span className="text-[11px] text-text-muted uppercase tracking-wider font-semibold">
                Grading Status
              </span>

              {isMarksVisible ? (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-display font-bold text-2xl text-emerald-600">
                    {submission.marksAwarded} / {submission.maxMarks}
                  </span>
                  <Badge variant="success" size="sm" showDot>
                    Released
                  </Badge>
                </div>
              ) : isAwaitingApproval ? (
                <div className="flex flex-col items-start md:items-end gap-1 mt-0.5">
                  <Badge variant="warning" showDot>
                    Awaiting Professor Approval
                  </Badge>
                  <span className="text-[11px] text-amber-700 italic">
                    Marks hidden until released by instructor
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="info">Pending Review</Badge>
                </div>
              )}
            </div>

            {/* Regrade Button if eligible */}
            {isEligibleForRegrade && (
              <Button
                variant="outline"
                size="md"
                onClick={() => setIsRegradeModalOpen(true)}
                leftIcon={
                  <span className="material-symbols-outlined text-[18px]">rate_review</span>
                }
              >
                Request Regrade (1 Allowed)
              </Button>
            )}

            {isMarksVisible && regradeRequest && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-text-muted">
                <span className="material-symbols-outlined text-[16px] text-amber-600">lock</span>
                <span>Regrade Threshold: 1/1 Used</span>
              </div>
            )}

            {/* Link back to solve / re-attempt in IDE */}
            <Link
              href={`/student/courses/${submission.courseId}/assignments/${submission.assignmentId}/ide?problemId=${submission.problemId}`}
              className="px-4 py-2 bg-primary text-on-primary rounded-xl text-xs font-semibold hover:bg-primary-container transition-colors shadow-xs flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">code</span>
              <span>Open in IDE</span>
            </Link>
          </div>
        </div>

        {/* Regrade Status Notice (if filed) */}
        {regradeRequest && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-600 text-[24px]">
                pending_actions
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-amber-900">
                    Regrade Request: {regradeRequest.subject}
                  </h4>
                  <Badge variant="warning" size="sm">
                    {regradeRequest.status}
                  </Badge>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                    Threshold: 1/1 Used
                  </span>
                </div>
                <p className="text-xs text-amber-800 mt-1">&quot;{regradeRequest.comment}&quot;</p>
                {regradeRequest.response && (
                  <p className="text-xs text-amber-900 font-medium mt-1.5">
                    Staff Response: {regradeRequest.response}
                  </p>
                )}
                <p className="text-[11px] text-amber-700 font-medium mt-2">
                  Note: Course policy limits students to 1 regrade request per lab. No additional requests can be lodged for this submission.
                </p>
              </div>
            </div>
            <span className="text-[11px] text-amber-700 shrink-0">
              Filed: {regradeRequest.createdAt}
            </span>
          </div>
        )}

        {/* Reviewer Remarks Card */}
        {submission.reviewerRemarks && (
          <div className="glass-card rounded-2xl p-5 border border-outline-variant/30 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-main flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[18px]">comment</span>
                <span>Reviewer Remarks</span>
              </span>
              {submission.gradedBy && (
                <span className="text-xs text-text-muted">Graded by: {submission.gradedBy}</span>
              )}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic pl-6">
              &quot;{submission.reviewerRemarks}&quot;
            </p>
          </div>
        )}

        {/* Execution Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-card rounded-xl p-4 border border-outline-variant/20 flex flex-col">
            <span className="text-[11px] text-text-muted uppercase">Execution Status</span>
            <span className="text-sm font-bold text-text-main mt-0.5">
              {submission.executionStatus === 'ACCEPTED' ? (
                <span className="text-emerald-600">Accepted</span>
              ) : (
                <span className="text-error">{submission.executionStatus}</span>
              )}
            </span>
          </div>

          <div className="glass-card rounded-xl p-4 border border-outline-variant/20 flex flex-col">
            <span className="text-[11px] text-text-muted uppercase">Test Cases</span>
            <span className="text-sm font-bold text-text-main mt-0.5">
              {submission.passedTests} / {submission.totalTests} Passed
            </span>
          </div>

          <div className="glass-card rounded-xl p-4 border border-outline-variant/20 flex flex-col">
            <span className="text-[11px] text-text-muted uppercase">Runtime</span>
            <span className="text-sm font-bold text-text-main mt-0.5 font-mono">
              {submission.executionTimeMs ? `${submission.executionTimeMs} ms` : '—'}
            </span>
          </div>

          <div className="glass-card rounded-xl p-4 border border-outline-variant/20 flex flex-col">
            <span className="text-[11px] text-text-muted uppercase">Memory</span>
            <span className="text-sm font-bold text-text-main mt-0.5 font-mono">
              {submission.memoryKb ? `${(submission.memoryKb / 1024).toFixed(1)} MB` : '—'}
            </span>
          </div>
        </div>

        {/* Failed Test Cases Analysis */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display font-semibold text-base text-text-main">
            Evaluation &amp; Test Results
          </h3>
          <FailedTestCases
            failedTestCases={submission.failedTestCases || []}
            totalTests={submission.totalTests}
            passedTests={submission.passedTests}
          />
        </div>

        {/* Submitted Source Code View */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-semibold text-base text-text-main">
              Submitted Code Snapshot ({submission.language})
            </h3>
            <span className="text-xs text-text-muted font-mono">Read-Only Archive</span>
          </div>

          <div className="h-96 rounded-2xl overflow-hidden border border-outline-variant/30 shadow-xs">
            <MonacoCodeEditor
              language={submission.language}
              code={submission.code}
              onChange={() => {}}
              readOnly={true}
            />
          </div>
        </div>
      </div>

      {/* Regrade Modal */}
      <RegradeModal
        isOpen={isRegradeModalOpen}
        onClose={() => setIsRegradeModalOpen(false)}
        submissionId={submission.id}
        studentId={submission.studentId}
        problemTitle={submission.problemTitle}
        onSubmitted={(newReg) => setRegradeRequest(newReg)}
      />
    </AppShell>
  );
}
