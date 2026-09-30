'use client';

import React, { useState } from 'react';

export const TerminalPanel = ({
  result,
  isRunning,
}) => {
  const [activeTab, setActiveTab] = useState('tests');
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (isCollapsed) {
    return (
      <div className="w-full bg-[#27272a] text-white rounded-xl border border-zinc-700 p-2.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2 text-xs">
          <span className="material-symbols-outlined text-zinc-400 text-[18px]">terminal</span>
          <span className="font-semibold text-zinc-300">Terminal & Test Runner</span>
          {result && (
            <span
              className={`text-[11px] px-2 py-0.5 rounded font-mono ${
                result.executionStatus === 'ACCEPTED'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  : 'bg-red-950 text-red-300 border border-red-700/60'
              }`}
            >
              {result.executionStatus === 'ACCEPTED' ? 'Passed' : 'Failed'}
            </span>
          )}
        </div>
        <button
          onClick={() => setIsCollapsed(false)}
          className="text-zinc-400 hover:text-white p-1 rounded hover:bg-[#383a40] transition-colors"
          title="Expand terminal"
        >
          <span className="material-symbols-outlined text-[18px]">expand_less</span>
        </button>
      </div>
    );
  }

  const isFailed =
    result?.executionStatus === 'WRONG_ANSWER' ||
    result?.executionStatus === 'COMPILE_ERROR';
  const isAccepted = result?.executionStatus === 'ACCEPTED';

  return (
    <div className="w-full h-72 md:h-80 bg-[#27272a] text-white rounded-xl shadow-xl overflow-hidden flex flex-col border border-zinc-700 shrink-0">
      {/* Header Tab Bar (Grey Aesthetic #33363d matching Stitch) */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#33363d] border-b border-zinc-700 select-none">
        <div className="flex items-center gap-2">
          {/* Test Results Tab */}
          <button
            onClick={() => setActiveTab('tests')}
            className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium transition-all ${
              activeTab === 'tests'
                ? 'bg-[#27272a] text-zinc-100 border border-zinc-600 shadow-xs'
                : 'text-zinc-300 hover:text-zinc-100'
            }`}
          >
            {isFailed && (
              <span className="w-2 h-2 rounded-full bg-red-400 inline-block ring-2 ring-red-500/30 animate-pulse" />
            )}
            {isAccepted && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block ring-2 ring-emerald-500/30" />
            )}
            <span>Test Results</span>
            {result && (
              <span
                className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded border ${
                  isAccepted
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60'
                    : 'bg-red-950/70 text-red-300 border-red-700/60'
                }`}
              >
                {isAccepted
                  ? 'All Passed'
                  : `${result.failedTestCases?.length || 1} Failed`}
              </span>
            )}
          </button>

          {/* Console Output Tab */}
          <button
            onClick={() => setActiveTab('console')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
              activeTab === 'console'
                ? 'bg-[#27272a] text-zinc-100 border border-zinc-600 shadow-xs'
                : 'text-zinc-300 hover:text-zinc-100'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">terminal</span>
            <span>Console Output</span>
          </button>
        </div>

        {/* Right Execution Indicators */}
        <div className="flex items-center gap-3">
          {isRunning ? (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-[#27272a] rounded border border-zinc-600 text-xs text-amber-300 font-mono">
              <span className="material-symbols-outlined text-[14px] animate-spin">
                progress_activity
              </span>
              <span>Running...</span>
            </div>
          ) : result ? (
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-[#27272a] rounded border border-zinc-600">
              <span className="material-symbols-outlined text-[14px] text-zinc-300">
                schedule
              </span>
              <span className="text-xs text-zinc-200 font-mono">
                {result.executionTimeMs}ms
              </span>
            </div>
          ) : null}

          <button
            onClick={() => setIsCollapsed(true)}
            className="text-zinc-300 hover:text-white p-0.5 rounded hover:bg-[#383a40] transition-colors"
            title="Collapse terminal"
          >
            <span className="material-symbols-outlined text-[18px]">expand_more</span>
          </button>
        </div>
      </div>

      {/* Terminal Content Body */}
      <div className="flex-1 flex flex-col p-4 overflow-y-auto font-mono text-xs bg-[#27272a]">
        {isRunning ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-400 gap-2">
            <span className="material-symbols-outlined animate-spin text-[24px] text-teal-400">
              progress_activity
            </span>
            <span>Compiling and executing against test cases...</span>
          </div>
        ) : !result ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-500 gap-1">
            <span className="material-symbols-outlined text-[28px]">terminal</span>
            <span>Click &quot;Run&quot; to test your code against sample cases</span>
          </div>
        ) : activeTab === 'console' ? (
          /* Console Output Tab */
          <div className="h-full font-mono text-xs leading-relaxed text-zinc-200 whitespace-pre-wrap">
            {result.consoleOutput}
          </div>
        ) : (
          /* Test Results Tab */
          <div className="flex flex-col h-full gap-3">
            {/* Status Banner */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-700">
              <div className="flex items-center gap-2">
                {isAccepted ? (
                  <>
                    <span className="material-symbols-outlined text-emerald-400 text-[18px]">
                      check_circle
                    </span>
                    <span className="text-emerald-400 font-semibold font-sans text-sm">
                      Accepted
                    </span>
                    <span className="text-zinc-300 text-xs">
                      — All {result.totalTests} sample test cases passed
                    </span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-red-400 text-[18px]">
                      cancel
                    </span>
                    <span className="text-red-400 font-semibold font-sans text-sm">
                      Wrong Answer
                    </span>
                    <span className="text-zinc-300 text-xs">
                      — Test Case {result.failedTestCases?.[0]?.testCaseNumber || 3} of{' '}
                      {result.totalTests} failed
                    </span>
                  </>
                )}
              </div>

              {isFailed && (
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-300 text-[11px] uppercase tracking-wider font-semibold mr-1 font-sans">
                    Failed Cases:
                  </span>
                  <span className="px-2.5 py-0.5 bg-red-950/60 text-red-300 rounded border border-red-700/60 font-semibold">
                    Case {result.failedTestCases?.[0]?.testCaseNumber || 3}
                  </span>
                </div>
              )}
            </div>

            {/* Test Details 3 Columns matching Stitch */}
            {isFailed && result.failedTestCases?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 min-h-0">
                {/* 1. Input Card */}
                <div className="bg-[#33363d] border border-zinc-700 rounded-lg p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between text-zinc-200 mb-2 font-sans">
                    <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                      1. Input / Actual Test
                    </span>
                    <span className="text-[10px] text-zinc-300 bg-[#27272a] px-1.5 py-0.5 rounded border border-zinc-600">
                      target = 6
                    </span>
                  </div>
                  <div className="bg-[#27272a] p-2.5 rounded border border-zinc-700 text-zinc-100 overflow-x-auto whitespace-pre font-mono leading-relaxed flex-1">
                    {result.failedTestCases[0].input || 'nums = [3, 2, 4]\ntarget = 6'}
                  </div>
                </div>

                {/* 2. Student Output Card */}
                <div className="bg-[#33363d] border border-red-700/50 rounded-lg p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between text-zinc-200 mb-2 font-sans">
                    <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      2. Your Output
                    </span>
                    <span className="text-red-300 text-[10px] font-semibold bg-red-950/70 px-1.5 py-0.5 rounded border border-red-700/60">
                      Incorrect
                    </span>
                  </div>
                  <div className="bg-[#27272a] p-2.5 rounded border border-red-800/60 text-red-400 overflow-x-auto whitespace-pre font-mono font-medium leading-relaxed flex-1">
                    {result.failedTestCases[0].studentOutput || '[0, 2]'}
                  </div>
                </div>

                {/* 3. Expected Output & Diff Card */}
                <div className="bg-[#33363d] border border-zinc-700 rounded-lg p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between text-zinc-200 mb-2 font-sans">
                    <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      3. Expected Output & Diff
                    </span>
                    <span className="text-zinc-200 text-[10px] font-semibold bg-[#27272a] px-1.5 py-0.5 rounded border border-zinc-600">
                      Match Target
                    </span>
                  </div>
                  <div className="bg-[#27272a] p-2.5 rounded border border-zinc-700 overflow-x-auto whitespace-pre font-mono leading-relaxed flex-1">
                    <span className="text-zinc-100">
                      {result.failedTestCases[0].expectedOutput || 'Expected: [1, 2]'}
                    </span>
                    <br />
                    <span className="text-zinc-300 text-[11px] font-sans">Diff: </span>
                    <span className="text-zinc-100">Expected </span>
                    <span className="bg-teal-900/50 text-teal-300 px-1 py-0.5 rounded border border-teal-600/40 font-semibold">
                      1
                    </span>
                    <span className="text-zinc-100">, got </span>
                    <span className="bg-red-950/70 text-red-300 px-1 py-0.5 rounded border border-red-700/60 font-semibold">
                      0
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-center text-zinc-400">
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-[32px] text-emerald-400">
                    verified
                  </span>
                  <p className="text-sm font-semibold text-zinc-200">
                    Solution passed all {result.totalTests} sample test cases!
                  </p>
                  <p className="text-xs text-zinc-400">
                    Click &quot;Submit&quot; to test against full evaluation suite including hidden test cases.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
