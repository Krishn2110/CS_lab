'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { TARoleGuard } from '@/components/ta/layout/TARoleGuard';
import { TAAppShell } from '@/components/ta/layout/TAAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { submissionService } from '@/lib/services/submissionService';
import { assignmentService } from '@/lib/services/assignmentService';
import { CURRENT_TA } from '@/lib/mock-data/users';

export default function TAGradingClient() {
  const params = useParams();
  const submissionId = params?.submissionId;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submission, setSubmission] = useState(null);
  const [problem, setProblem] = useState(null);
  const [leftTab, setLeftTab] = useState('code'); // 'code' | 'problem' | 'telemetry'
  const [marks, setMarks] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState('');
  const [copied, setCopied] = useState(false);

  // Dual Grading Mode: Automatic vs Manual
  const [gradingMode, setGradingMode] = useState('MANUAL'); // 'AUTOMATIC' | 'MANUAL'

  useEffect(() => {
    async function loadData() {
      if (!submissionId) return;
      try {
        const sub = await submissionService.getSubmissionById(submissionId);
        if (sub) {
          setSubmission(sub);
          const initialMarks =
            sub.marksAwarded !== null && sub.marksAwarded !== undefined
              ? sub.marksAwarded
              : Math.round(((sub.passedTests || 0) / (sub.totalTests || 1)) * (sub.maxMarks || 100));
          setMarks(initialMarks);
          setRemarks(sub.reviewerRemarks || '');
          if (sub.gradingMethod) {
            setGradingMode(sub.gradingMethod);
          }

          if (sub.problemId) {
            const prob = await assignmentService.getProblemById(sub.problemId);
            setProblem(prob);
          }
        }
      } catch (err) {
        console.error('Failed to load submission workbench', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [submissionId]);

  const handleCopyCode = () => {
    if (submission?.code) {
      navigator.clipboard.writeText(submission.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRunAutoGrader = async () => {
    if (!submission) return;
    setSaving(true);
    try {
      const updated = await submissionService.autoGradeSubmission(submission.id, false);
      setSubmission(updated);
      setMarks(updated.marksAwarded);
      setRemarks(updated.reviewerRemarks || '');
      setGradingMode('AUTOMATIC');
      setNotification(`Evaluated test cases: ${updated.marksAwarded}/${updated.maxMarks || 100} points awarded.`);
      setTimeout(() => setNotification(''), 3500);
    } catch (err) {
      console.error('Failed to run auto-grader', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForApproval = async () => {
    setSaving(true);
    try {
      const updated = await submissionService.submitTAGrade(
        submission.id,
        Number(marks),
        remarks,
        `${CURRENT_TA.name} (TA)`
      );
      // Update grading method
      await submissionService.updateSubmission(submission.id, { gradingMethod: gradingMode });
      setSubmission({ ...updated, gradingMethod: gradingMode });
      setNotification('Grade submitted for Professor approval! Status updated to Pending Sign-off.');
      setTimeout(() => setNotification(''), 4000);
    } catch (err) {
      console.error('Failed to submit TA grade', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const updated = await submissionService.updateSubmission(submission.id, {
        marksAwarded: Number(marks),
        reviewerRemarks: remarks,
        gradedBy: `${CURRENT_TA.name} (TA)`,
        gradingMethod: gradingMode,
      });
      setSubmission(updated);
      setNotification('Draft review saved successfully.');
      setTimeout(() => setNotification(''), 3000);
    } catch (err) {
      console.error('Failed to save draft', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <TARoleGuard>
        <TAAppShell title="TA Grading Workbench" subtitle="Loading submission...">
          <LoadingState message="Fetching student code and test case telemetry..." />
        </TAAppShell>
      </TARoleGuard>
    );
  }

  if (!submission) {
    return (
      <TARoleGuard>
        <TAAppShell title="TA Grading Workbench" subtitle="Submission Not Found">
          <Card className="p-8 text-center text-text-muted">
            <p className="font-semibold text-text-main">Submission not found</p>
            <Link href="/ta/grading" className="mt-4 inline-block">
              <Button variant="secondary" icon="arrow_back">
                Return to Grading Queue
              </Button>
            </Link>
          </Card>
        </TAAppShell>
      </TARoleGuard>
    );
  }

  const maxMarks = submission.maxMarks || 100;
  const isRecheck = Boolean(submission.recheckNote);

  // Quick preset buttons
  const setPresetMarks = (percentage) => {
    setMarks(Math.round(maxMarks * percentage));
  };

  const quickRemarkSnippets = [
    'Optimal implementation with clean modular code and correct time complexity.',
    'Solution passes all tests. Well commented and handles edge cases effectively.',
    'Correct algorithm, but could optimize memory allocation and helper functions.',
    'Fails boundary condition on hidden test cases. Partial credit awarded.',
  ];

  return (
    <TARoleGuard>
      <TAAppShell
        title={`Grading: ${submission.studentName}`}
        subtitle={`${submission.courseCode} • ${submission.problemTitle || 'Lab Submission'}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/ta/grading">
              <Button size="sm" variant="secondary" icon="arrow_back">
                Queue
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-5 w-full">
          {/* Notification Alert Banner */}
          {notification && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-lg">check_circle</span>
                <span>{notification}</span>
              </div>
              <button
                onClick={() => setNotification('')}
                className="text-emerald-700 hover:text-emerald-900"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Professor Recheck Callout Banner (if applicable) */}
          {isRecheck && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                  <span className="material-symbols-outlined text-xl">sync_problem</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-amber-900 text-xs sm:text-sm">
                      Professor Vance Requested TA Recheck
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                      Action Required
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1 italic">
                    &quot;{submission.recheckNote}&quot;
                  </p>
                  <p className="text-[11px] text-amber-700/80 mt-1">
                    Please inspect the student code again, re-verify edge case performance, and submit your updated evaluation.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Workbench Grid Layout: Left Inspection / Right Evaluation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 7 Columns: Code, Spec & Telemetry Tabs */}
            <div className="lg:col-span-7 flex flex-col gap-3 min-w-0">
              {/* Tab Navigation */}
              <div className="flex items-center gap-1.5 p-1 bg-surface-container-low rounded-xl border border-outline-variant/30 text-xs overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setLeftTab('code')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition-all shrink-0 cursor-pointer ${
                    leftTab === 'code'
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">code</span>
                  <span>Student Solution</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-surface-container-high font-mono">
                    {submission.language}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setLeftTab('problem')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition-all shrink-0 cursor-pointer ${
                    leftTab === 'problem'
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">description</span>
                  <span>Problem Spec</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLeftTab('telemetry')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition-all shrink-0 cursor-pointer ${
                    leftTab === 'telemetry'
                      ? 'bg-surface text-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">fact_check</span>
                  <span>Test Telemetry</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-primary-container text-on-primary-container font-mono font-bold">
                    {submission.passedTests}/{submission.totalTests}
                  </span>
                </button>
              </div>

              {/* Tab 1: Student Code Viewer */}
              {leftTab === 'code' && (
                <Card className="p-0 overflow-hidden border border-outline-variant/30 shadow-xs rounded-2xl bg-surface">
                  {/* Code Toolbar */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-surface-container-low border-b border-outline-variant/20">
                    <div className="flex items-center gap-3 text-xs text-text-muted font-mono">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>{submission.language}</span>
                      </span>
                      <span>•</span>
                      <span>{submission.executionTimeMs || 18}ms runtime</span>
                      <span>•</span>
                      <span>{Math.round((submission.memoryKb || 10420) / 1024)}MB RAM</span>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="flex items-center gap-1 text-xs text-text-muted hover:text-primary transition-colors cursor-pointer px-2 py-1 rounded-md hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {copied ? 'check' : 'content_copy'}
                      </span>
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Code Block with line numbering */}
                  <div className="p-4 bg-[#1e1e1e] text-[#d4d4d4] font-mono text-xs overflow-x-auto max-h-[560px] leading-relaxed">
                    <table className="w-full border-collapse">
                      <tbody>
                        {(submission.code || '// No code found in submission').split('\n').map((line, idx) => (
                          <tr key={idx} className="hover:bg-white/5">
                            <td className="pr-4 select-none text-right text-gray-500 w-8 text-[11px]">
                              {idx + 1}
                            </td>
                            <td className="whitespace-pre pl-2 font-mono">
                              {line || ' '}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {/* Tab 2: Problem Specification */}
              {leftTab === 'problem' && (
                <Card className="p-5 border-outline-variant/30 shadow-xs rounded-2xl flex flex-col gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                        {submission.courseCode}
                      </span>
                      <span className="text-xs text-text-muted">Max Points: {maxMarks}</span>
                    </div>
                    <h3 className="font-bold text-lg text-text-main font-display">
                      {problem?.title || submission.problemTitle}
                    </h3>
                  </div>

                  <div className="text-xs text-text-main leading-relaxed space-y-2 whitespace-pre-line">
                    {problem?.description ||
                      'Implement an optimal algorithm satisfying the complexity bounds described in the lab specification.'}
                  </div>

                  {problem?.constraints && problem.constraints.length > 0 && (
                    <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                      <h4 className="font-bold text-xs text-text-main mb-1.5 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-primary">rule</span>
                        <span>Constraints:</span>
                      </h4>
                      <ul className="list-disc list-inside text-xs text-text-muted space-y-0.5 font-mono">
                        {problem.constraints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {problem?.inputFormat && (
                    <div className="text-xs">
                      <span className="font-bold text-text-main">Input Format: </span>
                      <span className="text-text-muted font-mono">{problem.inputFormat}</span>
                    </div>
                  )}

                  {problem?.outputFormat && (
                    <div className="text-xs">
                      <span className="font-bold text-text-main">Output Format: </span>
                      <span className="text-text-muted font-mono">{problem.outputFormat}</span>
                    </div>
                  )}
                </Card>
              )}

              {/* Tab 3: Test Telemetry */}
              {leftTab === 'telemetry' && (
                <Card className="p-5 border-outline-variant/30 shadow-xs rounded-2xl flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                    <div>
                      <h3 className="font-bold text-sm text-text-main">
                        Test Suite Execution Telemetry
                      </h3>
                      <p className="text-xs text-text-muted">
                        Detailed breakdown of automated sample and hidden unit tests
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold font-mono text-primary">
                        {submission.passedTests}/{submission.totalTests} Passed
                      </span>
                      <span className="text-[11px] text-text-muted block">
                        ({Math.round(((submission.passedTests || 0) / (submission.totalTests || 1)) * 100)}% Pass Rate)
                      </span>
                    </div>
                  </div>

                  {/* Summary Badges */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                      <span className="text-[10px] text-text-muted font-medium block">
                        Sample Tests (Public)
                      </span>
                      <span className="text-base font-bold text-text-main font-mono">
                        {submission.sampleTestsPassed ?? submission.passedTests} / {submission.sampleTestsTotal ?? submission.passedTests}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                      <span className="text-[10px] text-text-muted font-medium block">
                        Hidden Tests (Grading)
                      </span>
                      <span className="text-base font-bold text-text-main font-mono">
                        {submission.hiddenTestsPassed ?? 0} / {submission.hiddenTestsTotal ?? 0}
                      </span>
                    </div>
                  </div>

                  {/* Failed Test Details if any */}
                  {submission.failedTestCases && submission.failedTestCases.length > 0 ? (
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-error flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">cancel</span>
                        <span>Failed Test Cases ({submission.failedTestCases.length})</span>
                      </h4>
                      {submission.failedTestCases.map((ftc, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl bg-error-container/20 border border-error/30 text-xs font-mono space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-text-main font-bold">
                            <span>Test Case #{ftc.testCaseNumber || idx + 1}</span>
                            <span className="text-[10px] text-error font-sans uppercase">Wrong Answer</span>
                          </div>
                          <div>
                            <span className="text-text-muted">Input: </span>
                            <span className="text-text-main bg-surface px-1.5 py-0.5 rounded border border-outline-variant/20">
                              {ftc.input}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted">Expected: </span>
                            <span className="text-emerald-700 bg-surface px-1.5 py-0.5 rounded border border-outline-variant/20 font-bold">
                              {ftc.expectedOutput}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-muted">Student Output: </span>
                            <span className="text-error bg-surface px-1.5 py-0.5 rounded border border-outline-variant/20 font-bold">
                              {ftc.studentOutput}
                            </span>
                          </div>
                          {ftc.diffExplanation && (
                            <p className="text-[11px] text-text-muted font-sans italic pt-1">
                              Note: {ftc.diffExplanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                      <span className="material-symbols-outlined text-emerald-600 text-lg">
                        verified
                      </span>
                      <span>All evaluated automated test assertions completed successfully without runtime errors.</span>
                    </div>
                  )}
                </Card>
              )}
            </div>

            {/* Right 5 Columns: TA Grading Console (Sticky on desktop) */}
            <div className="lg:col-span-5 flex flex-col gap-4 sticky top-24">
              {/* Student Header Card */}
              <Card className="p-4 border-outline-variant/30 shadow-xs rounded-2xl bg-surface">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container font-bold text-sm flex items-center justify-center shrink-0">
                    {(submission.studentName || 'S')[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-text-main truncate">
                      {submission.studentName}
                    </h3>
                    <p className="text-xs text-text-muted truncate">
                      {submission.studentEmail}
                    </p>
                    <span className="text-[10px] text-text-muted font-mono block mt-0.5">
                      Submitted: {submission.submittedAt}
                    </span>
                  </div>
                </div>

                {/* Status Pill */}
                <div className="mt-3 pt-3 border-t border-outline-variant/20 flex items-center justify-between text-xs">
                  <span className="text-text-muted">Current Workflow Status:</span>
                  {submission.status === 'GRADED_PENDING_APPROVAL' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-300 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      Awaiting Prof Sign-off
                    </span>
                  ) : submission.status === 'VISIBLE_TO_STUDENT' ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-300 text-[10px]">
                      Released
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded-full border border-amber-200 text-[10px]">
                      Needs TA Score
                    </span>
                  )}
                </div>
              </Card>

              {/* TA Score Input Card */}
              <Card className="p-5 border-outline-variant/30 shadow-xs rounded-2xl bg-surface flex flex-col gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-text-main font-display">
                      TA Score &amp; Assessment
                    </h3>
                    <span className="text-xs font-mono text-text-muted">
                      Max: {maxMarks} pts
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">
                    Evaluate student submission using automated test telemetry or manual criteria.
                  </p>
                </div>

                {/* Grading Mode Selector */}
                <div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGradingMode('AUTOMATIC')}
                      className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all text-left ${
                        gradingMode === 'AUTOMATIC'
                          ? 'bg-sky-50 border-sky-400 text-sky-900 shadow-2xs'
                          : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[17px] text-sky-700">smart_toy</span>
                      <div>
                        <div className="font-bold">Auto-Grade</div>
                        <div className="text-[10px] font-normal opacity-80">Test telemetry</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGradingMode('MANUAL')}
                      className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all text-left ${
                        gradingMode === 'MANUAL'
                          ? 'bg-purple-50 border-purple-400 text-purple-900 shadow-2xs'
                          : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[17px] text-purple-700">edit_note</span>
                      <div>
                        <div className="font-bold">Manual Score</div>
                        <div className="text-[10px] font-normal opacity-80">Custom marks</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Automatic Mode Telemetry Helper */}
                {gradingMode === 'AUTOMATIC' && (
                  <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-900">
                      <span>Test Telemetry Ratio:</span>
                      <span className="font-mono">{submission.passedTests} / {submission.totalTests} Passed</span>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      icon="play_circle"
                      disabled={saving}
                      onClick={handleRunAutoGrader}
                      className="w-full justify-center"
                    >
                      Compute Score from Tests
                    </Button>
                  </div>
                )}

                {/* Score Input Box */}
                <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-text-main">
                      Awarded Points
                    </span>
                    <span className="text-[10px] text-text-muted">
                      Mode: {gradingMode === 'AUTOMATIC' ? 'Automatic Test Ratio' : 'Manual Evaluation'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max={maxMarks}
                      value={marks}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!isNaN(val)) {
                          setMarks(Math.min(maxMarks, Math.max(0, val)));
                        }
                      }}
                      className="w-20 px-3 py-2 text-right font-mono font-bold text-lg bg-surface border border-outline-variant/40 rounded-xl text-primary outline-none focus:ring-2 focus:ring-primary/20 shadow-2xs"
                    />
                    <span className="font-mono text-sm text-text-muted font-bold">
                      / {maxMarks}
                    </span>
                  </div>
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-text-muted font-semibold uppercase tracking-wider mr-1">
                    Presets:
                  </span>
                  <button
                    type="button"
                    onClick={() => setPresetMarks(1.0)}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-main border border-outline-variant/20 transition-colors"
                  >
                    100% ({maxMarks})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetMarks(0.9)}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-main border border-outline-variant/20 transition-colors"
                  >
                    90% ({Math.round(maxMarks * 0.9)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetMarks(0.75)}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-main border border-outline-variant/20 transition-colors"
                  >
                    75% ({Math.round(maxMarks * 0.75)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresetMarks(0.5)}
                    className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-text-main border border-outline-variant/20 transition-colors"
                  >
                    50% ({Math.round(maxMarks * 0.5)})
                  </button>
                </div>

                {/* TA Remarks Textarea */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-text-main flex items-center justify-between">
                    <span>TA Reviewer Remarks:</span>
                    <span className="text-[10px] text-text-muted font-normal">
                      Will be shown to Professor &amp; Student
                    </span>
                  </label>
                  <textarea
                    rows={4}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter grading feedback, code critique, or notes for Prof. Vance..."
                    className="w-full p-3 bg-surface border border-outline-variant/40 rounded-xl text-xs text-text-main placeholder:text-text-muted/40 outline-none focus:ring-2 focus:ring-primary/20 resize-none shadow-2xs leading-relaxed"
                  />
                </div>

                {/* Quick Feedback Snippets */}
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-text-muted uppercase tracking-wider block">
                    Insert Quick Feedback:
                  </span>
                  <div className="flex flex-col gap-1">
                    {quickRemarkSnippets.map((snippet, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setRemarks(snippet)}
                        className="text-left text-[11px] text-text-muted hover:text-primary hover:bg-primary/5 p-1.5 rounded-lg transition-colors border border-outline-variant/10 truncate"
                        title={snippet}
                      >
                        • {snippet}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary & Secondary Actions */}
                <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    className="w-full justify-center py-3"
                    icon="send"
                    disabled={saving}
                    onClick={handleSubmitForApproval}
                  >
                    {saving ? 'Submitting...' : 'Submit Grade for Professor Approval'}
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1 justify-center"
                      icon="save"
                      disabled={saving}
                      onClick={handleSaveDraft}
                    >
                      Save Draft
                    </Button>
                    <Link href="/ta/grading" className="flex-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-center"
                      >
                        Back to Queue
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </TAAppShell>
    </TARoleGuard>
  );
}
