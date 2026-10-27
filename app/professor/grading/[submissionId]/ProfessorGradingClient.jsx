'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { submissionService } from '@/lib/services/submissionService';
import { assignmentService } from '@/lib/services/assignmentService';
import { AVAILABLE_TAS } from '@/lib/mock-data/users';

export default function ProfessorGradingClient() {
  const params = useParams();
  const submissionId = params?.submissionId;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submission, setSubmission] = useState(null);
  const [problem, setProblem] = useState(null);
  const [leftTab, setLeftTab] = useState('code');
  const [marks, setMarks] = useState(0);
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState('');
  const [copied, setCopied] = useState(false);

  // Dual Grading: Automatic vs Manual
  const [gradingMode, setGradingMode] = useState('MANUAL'); // 'AUTOMATIC' | 'MANUAL'
  const [rubric, setRubric] = useState({
    correctness: 40,
    efficiency: 25,
    architecture: 20,
    documentation: 10,
  });

  useEffect(() => {
    async function loadSub() {
      if (!submissionId) return;
      try {
        const sub = await submissionService.getSubmissionById(submissionId);
        if (sub) {
          setSubmission(sub);
          setMarks(sub.marksAwarded ?? sub.maxMarks ?? 100);
          setRemarks(sub.reviewerRemarks || '');
          if (sub.gradingMethod) {
            setGradingMode(sub.gradingMethod);
          }
          if (sub.rubricBreakdown) {
            setRubric(sub.rubricBreakdown);
          } else if (sub.marksAwarded !== undefined && sub.marksAwarded !== null) {
            // estimate breakdown from marks
            const pct = sub.marksAwarded / (sub.maxMarks || 100);
            setRubric({
              correctness: Math.round(40 * pct),
              efficiency: Math.round(30 * pct),
              architecture: Math.round(20 * pct),
              documentation: Math.round(10 * pct),
            });
          }
          if (sub.problemId) {
            const prob = await assignmentService.getProblemById(sub.problemId);
            setProblem(prob);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadSub();
  }, [submissionId]);

  const handleRubricChange = (key, value) => {
    const num = Math.max(0, Number(value) || 0);
    const updated = { ...rubric, [key]: num };
    setRubric(updated);
    const total = updated.correctness + updated.efficiency + updated.architecture + updated.documentation;
    setMarks(Math.min(submission?.maxMarks || 100, total));
  };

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
      setNotification(`Auto-grader evaluated test telemetry: ${updated.marksAwarded}/${updated.maxMarks || 100} awarded.`);
      setTimeout(() => setNotification(''), 3500);
    } catch (err) {
      console.error('Failed to run auto grader', err);
    } finally {
      setSaving(false);
    }
  };

  const handleApproveAndRelease = async () => {
    setSaving(true);
    try {
      let updated;
      if (gradingMode === 'AUTOMATIC') {
        updated = await submissionService.autoGradeSubmission(submission.id, true);
      } else {
        updated = await submissionService.manualGradeSubmission(submission.id, {
          marksAwarded: Number(marks),
          remarks,
          rubricBreakdown: rubric,
          graderName: 'Prof. Arthur Vance',
          releaseDirectly: true,
        });
      }
      setSubmission(updated);
      setNotification('Grade approved and released! Student can now view marks.');
      setTimeout(() => setNotification(''), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      let updated;
      if (gradingMode === 'AUTOMATIC') {
        updated = await submissionService.autoGradeSubmission(submission.id, false);
      } else {
        updated = await submissionService.manualGradeSubmission(submission.id, {
          marksAwarded: Number(marks),
          remarks,
          rubricBreakdown: rubric,
          graderName: 'Prof. Arthur Vance',
          releaseDirectly: false,
        });
      }
      setSubmission(updated);
      setNotification('Updated score and remarks. Submission remains in pending approval.');
      setTimeout(() => setNotification(''), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestRecheck = async () => {
    setSaving(true);
    try {
      const updated = await submissionService.requestTARecheck(
        submission.id,
        'Please re-verify hidden test cases 4 through 7.'
      );
      setSubmission(updated);
      setNotification('Flagged for TA re-evaluation.');
      setTimeout(() => setNotification(''), 3500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Submission Workbench" subtitle="Loading submission...">
          <LoadingState message="Loading submitted code and evaluation metrics..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  if (!submission) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Submission Not Found" subtitle="Error loading submission">
          <Card className="p-8 text-center">
            <h2 className="text-lg font-bold text-text-main">Submission not found</h2>
            <div className="mt-4">
              <Link href="/professor/grading">
                <Button variant="primary">Return to Grading Center</Button>
              </Link>
            </div>
          </Card>
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const isReleased = submission.status === 'VISIBLE_TO_STUDENT';
  const isPendingApproval = submission.status === 'GRADED_PENDING_APPROVAL';

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Grading Workbench"
        subtitle={`${submission.studentName} • ${submission.courseCode} • ${submission.problemTitle}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/professor/grading">
              <Button size="sm" variant="outline" icon="arrow_back">
                Back to Grading
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Notification Alert */}
          {notification && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                <span className="text-sm font-semibold">{notification}</span>
              </div>
              <button
                onClick={() => setNotification('')}
                className="text-emerald-700 hover:text-emerald-950 text-xs font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Submission Banner */}
          <Card className="p-4 bg-surface-container-low border border-outline-variant/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-[20px]">person</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-sm text-text-main">
                    {submission.studentName || 'Alex Mercer'}
                  </h3>
                  <span className="text-xs text-text-muted">
                    ({submission.studentEmail || 'alex.mercer@university.edu'})
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-text-muted mt-0.5">
                  <span>{submission.courseCode}: {submission.assignmentTitle}</span>
                  <span>•</span>
                  <span>Submitted {submission.submittedAt}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isPendingApproval ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Awaiting Approval (Hidden from Student)</span>
                </span>
              ) : isReleased ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">visibility</span>
                  <span>Released to Student</span>
                </span>
              ) : (
                <Badge variant="neutral">{submission.status}</Badge>
              )}
            </div>
          </Card>

          {/* 2-Column Split: Code View (Left) vs Grading Panel (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Code Viewer & Problem & Tests (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              {/* Tab Navigation */}
              <div className="flex items-center gap-2 p-1.5 bg-surface-container-low rounded-xl border border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setLeftTab('code')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    leftTab === 'code'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">code</span>
                  <span>Submitted Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLeftTab('description')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    leftTab === 'description'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">description</span>
                  <span>Problem Specification</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLeftTab('tests')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                    leftTab === 'tests'
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-text-muted hover:text-text-main'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">checklist</span>
                  <span>Test Cases ({submission.passedTests}/{submission.totalTests})</span>
                </button>
              </div>

              {leftTab === 'code' && (
                <Card className="p-0 overflow-hidden border border-outline-variant/30 flex flex-col">
                  {/* Code Header */}
                  <div className="px-4 py-3 bg-surface-container-high border-b border-outline-variant/30 flex items-center justify-between">
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-text-main">
                      <span className="material-symbols-outlined text-[18px] text-primary">
                        code
                      </span>
                      <span>solution.{submission.language?.toLowerCase().includes('python') ? 'py' : submission.language?.toLowerCase().includes('java') ? 'java' : 'cpp'}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-primary-fixed text-on-primary-fixed font-bold">
                        {submission.language}
                      </span>
                    </div>

                    <button
                      onClick={handleCopyCode}
                      className="text-xs text-text-muted hover:text-text-main flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-container-high border border-outline-variant/40 shadow-xs transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {copied ? 'check' : 'content_copy'}
                      </span>
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Monospace Code Body */}
                  <pre className="p-4 text-xs font-mono bg-surface-container-lowest text-text-main overflow-x-auto leading-relaxed max-h-[500px]">
                    <code>{submission.code}</code>
                  </pre>
                </Card>
              )}

              {leftTab === 'description' && (
                <Card className="p-5 flex flex-col gap-4 text-xs">
                  <div>
                    <h4 className="font-display font-bold text-base text-text-main mb-1">
                      {problem?.title || submission.problemTitle}
                    </h4>
                    <span className="text-[11px] text-text-muted">
                      Difficulty: <strong>{problem?.difficulty || 'MEDIUM'}</strong> • Max Marks: {submission.maxMarks}
                    </span>
                  </div>

                  <div className="p-3.5 bg-surface-container-low rounded-xl border border-outline-variant/30">
                    <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1">
                      Problem Statement
                    </span>
                    <p className="text-text-main leading-relaxed whitespace-pre-line text-xs font-sans">
                      {problem?.description || 'Implement the required algorithm.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                      <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1">
                        Input Format
                      </span>
                      <p className="text-text-main font-mono text-[11px]">
                        {problem?.inputFormat || 'Standard input format.'}
                      </p>
                    </div>
                    <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                      <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1">
                        Output Format
                      </span>
                      <p className="text-text-main font-mono text-[11px]">
                        {problem?.outputFormat || 'Formatted output result.'}
                      </p>
                    </div>
                  </div>

                  {problem?.constraints && (
                    <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                      <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1.5">
                        Constraints
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {problem.constraints.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-surface font-mono text-[11px] text-text-main border border-outline-variant/20">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {leftTab === 'tests' && (
                <Card className="p-5 flex flex-col gap-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                    <div>
                      <h4 className="font-display font-bold text-sm text-text-main">
                        Evaluation Test Cases Summary
                      </h4>
                      <p className="text-text-muted text-[11px]">
                        {submission.passedTests} of {submission.totalTests} total test cases satisfied
                      </p>
                    </div>
                    <Badge variant="success">{submission.executionStatus}</Badge>
                  </div>

                  {/* Sample Test Cases */}
                  <div className="flex flex-col gap-2">
                    <span className="font-bold text-text-main flex items-center gap-1.5 text-xs">
                      <span className="material-symbols-outlined text-emerald-600 text-[16px]">visibility</span>
                      <span>Public Sample Test Cases</span>
                    </span>

                    {(problem?.sampleTestCases || []).map((tc, idx) => (
                      <div key={tc.id || idx} className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-text-main text-xs">Sample Case #{idx + 1}</span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Passed
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                          <div className="p-2 bg-surface rounded">
                            <span className="text-[10px] font-sans font-semibold text-text-muted block">Input:</span>
                            <pre className="whitespace-pre-wrap">{tc.input}</pre>
                          </div>
                          <div className="p-2 bg-surface rounded">
                            <span className="text-[10px] font-sans font-semibold text-text-muted block">Expected:</span>
                            <pre className="whitespace-pre-wrap text-emerald-700 font-bold">{tc.expectedOutput}</pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Hidden Test Cases */}
                  <div className="flex flex-col gap-2 pt-2">
                    <span className="font-bold text-primary flex items-center gap-1.5 text-xs">
                      <span className="material-symbols-outlined text-[16px]">lock</span>
                      <span>Hidden Evaluation Test Cases ({submission.hiddenTestsPassed || 6}/{submission.hiddenTestsTotal || 6} Passed)</span>
                    </span>

                    <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/30 flex items-center justify-between text-xs">
                      <span className="text-text-muted">Secret test suite inputs and private assertions:</span>
                      <span className="font-bold text-emerald-700">All Security Assertions Passed</span>
                    </div>
                  </div>
                </Card>
              )}

              {/* Execution Metrics */}
              <Card className="p-4">
                <h4 className="font-semibold text-xs text-text-main uppercase tracking-wider mb-3">
                  Runtime Execution Telemetry
                </h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-[11px] text-text-muted">Total Test Cases</span>
                    <div className="text-base font-bold text-text-main mt-0.5">
                      {submission.passedTests} / {submission.totalTests}
                    </div>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-[11px] text-text-muted">Execution Time</span>
                    <div className="text-base font-bold text-text-main mt-0.5">
                      {submission.executionTimeMs} ms
                    </div>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl">
                    <span className="text-[11px] text-text-muted">Memory Peak</span>
                    <div className="text-base font-bold text-text-main mt-0.5">
                      {(submission.memoryKb / 1024).toFixed(1)} MB
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right: Grading & Feedback Workbench (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Grading Box */}
              <Card className="p-5 border-primary/30 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                  <h3 className="font-display font-bold text-base text-text-main flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      rate_review
                    </span>
                    <span>Faculty Evaluation &amp; Grade</span>
                  </h3>
                  <span className="text-xs font-semibold text-text-muted">
                    Max: {submission.maxMarks} Marks
                  </span>
                </div>

                {/* Grading Mode Selector (Automatic vs Manual) */}
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1.5">
                    Evaluation Methodology
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGradingMode('AUTOMATIC')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all text-left ${
                        gradingMode === 'AUTOMATIC'
                          ? 'bg-sky-50 border-sky-400 text-sky-900 shadow-2xs'
                          : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px] text-sky-700">smart_toy</span>
                      <div>
                        <div className="font-bold">Automatic</div>
                        <div className="text-[10px] font-normal opacity-80">Test telemetry score</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGradingMode('MANUAL')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all text-left ${
                        gradingMode === 'MANUAL'
                          ? 'bg-purple-50 border-purple-400 text-purple-900 shadow-2xs'
                          : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px] text-purple-700">edit_note</span>
                      <div>
                        <div className="font-bold">Manual Rubric</div>
                        <div className="text-[10px] font-normal opacity-80">Custom criteria marks</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Mode 1: Automatic Evaluation Details */}
                {gradingMode === 'AUTOMATIC' ? (
                  <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-sky-900 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-sky-700">insights</span>
                        Automated Test Suite Telemetry
                      </span>
                      <span className="font-mono text-xs font-bold text-sky-800">
                        {submission.passedTests} / {submission.totalTests} Passed
                      </span>
                    </div>

                    <div className="text-[11px] text-sky-800 space-y-1 bg-white/70 p-2.5 rounded-lg border border-sky-200/60 font-mono">
                      <div>Formula: (Passed / Total) × {submission.maxMarks || 100}</div>
                      <div>
                        Calculated: ({submission.passedTests} / {submission.totalTests}) ×{' '}
                        {submission.maxMarks || 100} ={' '}
                        <strong>
                          {Math.round(
                            ((submission.passedTests || 0) / (submission.totalTests || 1)) *
                              (submission.maxMarks || 100)
                          )}{' '}
                          Marks
                        </strong>
                      </div>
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
                      Re-calculate from Test Telemetry
                    </Button>
                  </div>
                ) : (
                  /* Mode 2: Manual Rubric Evaluation Breakdown */
                  <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200 space-y-3">
                    <div className="flex items-center justify-between pb-1 border-b border-purple-200/60">
                      <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px] text-purple-700">fact_check</span>
                        Academic Rubric Breakdown
                      </span>
                      <span className="text-[11px] font-semibold text-purple-700">
                        Total: {marks} / {submission.maxMarks || 100}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-purple-950 mb-0.5">
                          <span>1. Test Correctness &amp; Specifications</span>
                          <span className="font-bold">{rubric.correctness} / 40 pts</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="40"
                          value={rubric.correctness}
                          onChange={(e) => handleRubricChange('correctness', e.target.value)}
                          className="w-full h-1.5 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-purple-950 mb-0.5">
                          <span>2. Algorithmic Efficiency &amp; Edge Cases</span>
                          <span className="font-bold">{rubric.efficiency} / 30 pts</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="30"
                          value={rubric.efficiency}
                          onChange={(e) => handleRubricChange('efficiency', e.target.value)}
                          className="w-full h-1.5 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-purple-950 mb-0.5">
                          <span>3. Code Architecture &amp; Cleanliness</span>
                          <span className="font-bold">{rubric.architecture} / 20 pts</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="20"
                          value={rubric.architecture}
                          onChange={(e) => handleRubricChange('architecture', e.target.value)}
                          className="w-full h-1.5 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-medium text-purple-950 mb-0.5">
                          <span>4. Documentation &amp; Error Handling</span>
                          <span className="font-bold">{rubric.documentation} / 10 pts</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="10"
                          value={rubric.documentation}
                          onChange={(e) => handleRubricChange('documentation', e.target.value)}
                          className="w-full h-1.5 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Score Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-text-main">
                      Final Marks Awarded
                    </label>
                    <span className="text-[11px] text-text-muted">
                      Direct manual adjustment supported
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={submission.maxMarks || 100}
                      value={marks}
                      onChange={(e) => setMarks(Number(e.target.value))}
                      className="w-32 px-3 py-2 text-lg font-bold font-mono bg-surface-container-low border border-outline-variant/40 rounded-xl text-primary outline-none focus:ring-2 focus:ring-primary/20"
                    />
                    <span className="text-sm font-semibold text-text-muted">
                      / {submission.maxMarks || 100} Marks
                    </span>
                  </div>
                </div>

                {/* Assigned TA Selector */}
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1.5">
                    Assigned Evaluator / Teaching Assistant
                  </label>
                  <select
                    value={submission.gradedBy || 'Auto Grader'}
                    onChange={async (e) => {
                      const newTA = e.target.value;
                      const updated = await submissionService.assignTAGrader(submission.id, newTA);
                      setSubmission(updated);
                      setNotification(`Assigned grading responsibility to ${newTA}`);
                      setTimeout(() => setNotification(''), 3000);
                    }}
                    className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    title="Choose TA for this submission"
                  >
                    <option value="Auto Grader">Auto Grader</option>
                    {AVAILABLE_TAS.map((ta) => (
                      <option key={ta.id} value={ta.name}>
                        {ta.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Grader / TA notes */}
                {submission.gradedBy && (
                  <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl text-xs text-sky-900">
                    <span className="font-semibold">Reviewer Notes ({submission.gradedBy}):</span>
                    <p className="mt-1 text-sky-800 italic">
                      &quot;{submission.reviewerRemarks}&quot;
                    </p>
                  </div>
                )}

                {/* Professor Remarks */}
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1.5">
                    Faculty Remarks / Student Feedback
                  </label>
                  <textarea
                    rows={4}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Provide constructive feedback, notes on algorithmic efficiency, or reasons for deductions..."
                    className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main placeholder:text-text-muted/50 outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {/* Security and Approval status alert */}
                <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/20 text-[11px] text-text-muted">
                  {isReleased ? (
                    <span className="text-emerald-700 font-medium">
                      ✓ This grade is currently visible on the student portal. Updating marks will reflect immediately for the student.
                    </span>
                  ) : (
                    <span className="text-amber-800 font-medium">
                      ⚠️ This submission is held in review. Click &quot;Approve &amp; Release to Student&quot; to make score and feedback visible to {submission.studentName}.
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    icon="verified"
                    onClick={handleApproveAndRelease}
                    disabled={saving}
                    className="w-full justify-center py-3"
                  >
                    {isReleased ? 'Update & Confirm Release' : 'Approve & Release to Student'}
                  </Button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon="save"
                      onClick={handleSaveDraft}
                      disabled={saving}
                      className="justify-center"
                    >
                      Save as Draft
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      icon="replay"
                      onClick={handleRequestRecheck}
                      disabled={saving}
                      className="justify-center"
                    >
                      Request TA Recheck
                    </Button>
                  </div>
                </div>
              </Card>

              {/* Test Cases Details breakdown */}
              <Card className="p-4 flex flex-col gap-3">
                <h4 className="font-semibold text-xs text-text-main uppercase tracking-wider">
                  Test Case Breakdown
                </h4>
                <div className="flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                    <span className="flex items-center gap-1.5 font-medium">
                      <span className="material-symbols-outlined text-emerald-600 text-[16px]">check_circle</span>
                      <span>Public Sample Test Cases</span>
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {submission.sampleTestsPassed ?? 3} / {submission.sampleTestsTotal ?? 3} Passed
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded-lg bg-surface-container-low">
                    <span className="flex items-center gap-1.5 font-medium">
                      <span className="material-symbols-outlined text-primary text-[16px]">lock</span>
                      <span>Hidden Evaluation Test Cases</span>
                    </span>
                    <span className="font-semibold text-primary">
                      {submission.hiddenTestsPassed ?? 7} / {submission.hiddenTestsTotal ?? 7} Passed
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}
