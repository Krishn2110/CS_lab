'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AVAILABLE_TAS } from '@/lib/mock-data/users';
import { assignmentService } from '@/lib/services/assignmentService';

export const SubmissionInspectionCard = ({
  submission,
  onAssignTA,
  onApprove,
  isApproving = false,
}) => {
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'tests' | 'code'
  const [problem, setProblem] = useState(null);
  const [copied, setCopied] = useState(false);
  const [selectedTA, setSelectedTA] = useState(submission.gradedBy || 'Auto Grader');
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    async function loadProblem() {
      if (submission.problemId) {
        const prob = await assignmentService.getProblemById(submission.problemId);
        setProblem(prob);
      }
    }
    loadProblem();
  }, [submission.problemId]);

  useEffect(() => {
    setSelectedTA(submission.gradedBy || 'Auto Grader');
  }, [submission.gradedBy]);

  const handleCopyCode = () => {
    if (submission?.code) {
      navigator.clipboard.writeText(submission.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTAChange = async (e) => {
    const newTA = e.target.value;
    setSelectedTA(newTA);
    if (onAssignTA) {
      setIsAssigning(true);
      try {
        await onAssignTA(submission.id, newTA);
      } finally {
        setIsAssigning(false);
      }
    }
  };

  // Build synthetic or actual test cases list for evaluation display
  const sampleCases = problem?.sampleTestCases || [
    {
      id: 'tc-sample-1',
      input: 'Standard sample input',
      expectedOutput: 'Expected sample output',
      explanation: 'Public evaluation test',
      isHidden: false,
    },
  ];

  const hiddenCount = problem?.hiddenTestCaseCount || submission.hiddenTestsTotal || 6;
  const hiddenPassed = submission.hiddenTestsPassed !== undefined ? submission.hiddenTestsPassed : hiddenCount;

  const hiddenCases = Array.from({ length: hiddenCount }, (_, idx) => {
    const isPassed = idx < hiddenPassed;
    return {
      id: `tc-hidden-${idx + 1}`,
      number: idx + 1,
      name: `Hidden Test Case #${idx + 1}`,
      input: `[Encrypted Secret Input Vector — Size: ${100 * (idx + 1)}]`,
      expectedOutput: `[Encrypted Evaluation Vector #${idx + 1}]`,
      studentOutput: isPassed
        ? `[Encrypted Evaluation Vector #${idx + 1}]`
        : `[Output Mismatch at index ${idx * 4}]`,
      status: isPassed ? 'PASSED' : 'FAILED',
      timeMs: Math.max(3, 8 + idx * 3),
      memoryKb: 10240 + idx * 800,
      isHidden: true,
    };
  });

  return (
    <div className="bg-surface-container-low/70 border border-outline-variant/40 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 text-left shadow-sm">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm">
            <span className="material-symbols-outlined text-[20px]">terminal</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-display font-bold text-sm text-text-main">
                {submission.problemTitle}
              </h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-primary-fixed text-on-primary-fixed">
                {submission.language}
              </span>
              {problem?.difficulty && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-surface-container-high text-text-main uppercase">
                  {problem.difficulty}
                </span>
              )}
            </div>
            <p className="text-[11px] text-text-muted mt-0.5">
              Submitted by <strong>{submission.studentName}</strong> • {submission.courseCode} ({submission.assignmentTitle})
            </p>
          </div>
        </div>

        {/* Quick TA Assign Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-semibold text-text-muted flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] text-primary">person_add</span>
            <span>Assign TA:</span>
          </label>
          <select
            value={selectedTA}
            onChange={handleTAChange}
            disabled={isAssigning}
            className="px-2.5 py-1.5 bg-surface border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20 shadow-xs cursor-pointer"
            title="Assign a Teaching Assistant to grade this submission"
          >
            <option value="Auto Grader">Auto Grader (Engine)</option>
            {AVAILABLE_TAS.map((ta) => (
              <option key={ta.id} value={ta.name}>
                {ta.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('description')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'description'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">description</span>
          <span>Problem Description</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tests')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'tests'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">checklist</span>
          <span>
            Test Cases ({submission.passedTests}/{submission.totalTests} Passed)
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('code')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'code'
              ? 'bg-primary text-on-primary shadow-xs'
              : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">code</span>
          <span>Submitted Code</span>
        </button>
      </div>

      {/* Tab 1: Problem Description */}
      {activeTab === 'description' && (
        <div className="flex flex-col gap-4 text-xs">
          <div className="p-3.5 bg-surface rounded-xl border border-outline-variant/30 flex flex-col gap-2">
            <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px]">
              Problem Statement
            </span>
            <p className="text-text-main leading-relaxed whitespace-pre-line font-sans text-xs">
              {problem?.description || 'Implement the requested algorithm according to course lab specification.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-surface rounded-xl border border-outline-variant/30">
              <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1">
                Input Format
              </span>
              <p className="text-text-main font-mono text-[11px]">
                {problem?.inputFormat || 'Standard input formatted sequence.'}
              </p>
            </div>

            <div className="p-3 bg-surface rounded-xl border border-outline-variant/30">
              <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1">
                Output Format
              </span>
              <p className="text-text-main font-mono text-[11px]">
                {problem?.outputFormat || 'Formatted evaluation result.'}
              </p>
            </div>
          </div>

          {problem?.constraints && problem.constraints.length > 0 && (
            <div className="p-3 bg-surface rounded-xl border border-outline-variant/30">
              <span className="font-semibold text-text-muted uppercase tracking-wider text-[10px] block mb-1.5">
                Constraints & Operational Limits
              </span>
              <div className="flex flex-wrap gap-1.5">
                {problem.constraints.map((c, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-surface-container font-mono text-[11px] text-text-main border border-outline-variant/20"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Test Cases Breakdown */}
      {activeTab === 'tests' && (
        <div className="flex flex-col gap-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-surface border border-outline-variant/30">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600 text-[20px]">
                verified
              </span>
              <span className="font-semibold text-text-main">
                Evaluation Verdict: {submission.executionStatus}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {submission.passedTests} / {submission.totalTests} Tests Passed
              </span>
              <span className="text-text-muted">•</span>
              <span className="text-text-muted">
                Runtime: {submission.executionTimeMs} ms
              </span>
            </div>
          </div>

          {/* Public Sample Test Cases */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-bold text-text-main flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-emerald-600">visibility</span>
              <span>Sample Test Cases (Public / Visible to Student)</span>
            </span>

            <div className="grid grid-cols-1 gap-2.5">
              {sampleCases.map((tc, idx) => (
                <div
                  key={tc.id || idx}
                  className="p-3 bg-surface rounded-xl border border-outline-variant/30 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-main text-xs">
                      Sample Test #{idx + 1}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <span className="material-symbols-outlined text-[12px]">check</span>
                      <span>Passed</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
                    <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                      <span className="text-[10px] font-sans font-semibold text-text-muted block mb-0.5">
                        Input:
                      </span>
                      <pre className="whitespace-pre-wrap">{tc.input}</pre>
                    </div>

                    <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20">
                      <span className="text-[10px] font-sans font-semibold text-text-muted block mb-0.5">
                        Expected Output:
                      </span>
                      <pre className="whitespace-pre-wrap text-emerald-700 font-bold">{tc.expectedOutput}</pre>
                    </div>
                  </div>

                  {tc.explanation && (
                    <p className="text-[10px] text-text-muted font-sans italic">
                      Note: {tc.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Hidden Evaluation Test Cases */}
          <div className="flex flex-col gap-2 mt-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>Hidden Evaluation Test Cases (Faculty Secret Tests)</span>
              </span>
              <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {hiddenPassed}/{hiddenCount} Hidden Passed
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {hiddenCases.map((htc) => (
                <div
                  key={htc.id}
                  className="p-3 bg-surface rounded-xl border border-outline-variant/30 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-main text-xs">
                      {htc.name}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        htc.status === 'PASSED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-100 text-rose-800 border border-rose-200'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[12px]">
                        {htc.status === 'PASSED' ? 'check' : 'close'}
                      </span>
                      <span>{htc.status}</span>
                    </span>
                  </div>

                  <div className="text-[10px] font-mono text-text-muted flex items-center justify-between">
                    <span>Exec: {htc.timeMs}ms</span>
                    <span>Peak: {(htc.memoryKb / 1024).toFixed(1)}MB</span>
                  </div>

                  <div className="bg-surface-container-lowest p-2 rounded-lg border border-outline-variant/20 font-mono text-[10px]">
                    <span className="text-[9px] font-sans font-semibold text-text-muted block">
                      Input Vector:
                    </span>
                    <span className="text-text-muted truncate block">{htc.input}</span>
                    <span className="text-[9px] font-sans font-semibold text-text-muted block mt-1">
                      Expected Output:
                    </span>
                    <span className="text-emerald-700 font-bold block">{htc.expectedOutput}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Submitted Code */}
      {activeTab === 'code' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between bg-surface-container px-3 py-2 rounded-t-xl border border-outline-variant/30">
            <span className="font-mono text-xs font-semibold text-text-main">
              solution.{submission.language?.toLowerCase().includes('python') ? 'py' : submission.language?.toLowerCase().includes('java') ? 'java' : 'cpp'}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="text-xs text-text-muted hover:text-text-main flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[14px]">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <pre className="p-3.5 bg-surface-container-lowest rounded-b-xl border-x border-b border-outline-variant/30 text-xs font-mono text-text-main overflow-x-auto leading-relaxed max-h-[350px]">
            <code>{submission.code}</code>
          </pre>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-text-muted">Graded By:</span>
          <span className="font-semibold text-text-main">{selectedTA}</span>
        </div>

        {onApprove && submission.status === 'GRADED_PENDING_APPROVAL' && (
          <Button
            size="sm"
            variant="primary"
            icon="check"
            onClick={() => onApprove(submission.id)}
            disabled={isApproving}
          >
            {isApproving ? 'Approving...' : 'Approve & Release Grade'}
          </Button>
        )}
      </div>
    </div>
  );
};
