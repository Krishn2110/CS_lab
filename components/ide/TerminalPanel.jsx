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
                result.status === 'Accepted'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  : 'bg-red-950 text-red-300 border border-red-700/60'
              }`}
            >
              {result.status === 'Accepted' ? 'Passed' : 'Failed'}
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

  // Derive status directly from the PHP API response payload
  const isFailed = result?.status === 'Wrong Answer' || result?.status === 'Compilation Error';
  const isAccepted = result?.status === 'Accepted';

  // Helper to parse the PHP consoleOutput string into structured data for the 3-column UI
  const parseFailedCase = (output) => {
    if (!output || !isFailed) return null;
    
    // Example format from PHP:
    // Test Case #3 Failed.
    // Expected:
    // 0 1
    // Got:
    // 
    
    const lines = output.split('\n');
    const testCaseNumberMatch = output.match(/Test Case #(\d+) Failed/);
    const testCaseNumber = testCaseNumberMatch ? testCaseNumberMatch[1] : '?';
    
    const expectedIndex = lines.findIndex(l => l.includes('Expected:'));
    const gotIndex = lines.findIndex(l => l.includes('Got:'));
    
    if (expectedIndex !== -1 && gotIndex !== -1) {
      const expectedOutput = lines.slice(expectedIndex + 1, gotIndex).join('\n').trim();
      const studentOutput = lines.slice(gotIndex + 1).join('\n').trim();
      
      return {
        testCaseNumber,
        input: 'Test Case Input Hidden', // PHP currently doesn't echo the input back
        expectedOutput,
        studentOutput: studentOutput || '(Empty Output / Time Limit Exceeded)'
      };
    }
    
    return {
      testCaseNumber,
      input: 'Unknown',
      expectedOutput: 'Unknown',
      studentOutput: output
    };
  };

  const parsedFailure = parseFailedCase(result?.consoleOutput);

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
                  : `${result.totalTests - result.passedTests} Failed`}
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
                {result.executionTime}ms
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
          <div className={`h-full font-mono text-xs leading-relaxed whitespace-pre-wrap ${result.status === 'Compilation Error' ? 'text-red-400' : 'text-zinc-200'}`}>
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
                      {result.status}
                    </span>
                    <span className="text-zinc-300 text-xs">
                      — {result.passedTests} of {result.totalTests} tests passed
                    </span>
                  </>
                )}
              </div>

              {isFailed && parsedFailure && (
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-300 text-[11px] uppercase tracking-wider font-semibold mr-1 font-sans">
                    Failed Case:
                  </span>
                  <span className="px-2.5 py-0.5 bg-red-950/60 text-red-300 rounded border border-red-700/60 font-semibold">
                    Case {parsedFailure.testCaseNumber}
                  </span>
                </div>
              )}
            </div>

            {/* Test Details 3 Columns matching Stitch */}
            {isFailed && result.status !== 'Compilation Error' && parsedFailure ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 min-h-0">
                {/* 1. Input Card */}
                <div className="bg-[#33363d] border border-zinc-700 rounded-lg p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between text-zinc-200 mb-2 font-sans">
                    <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
                      1. Input / Actual Test
                    </span>
                  </div>
                  <div className="bg-[#27272a] p-2.5 rounded border border-zinc-700 text-zinc-100 overflow-x-auto whitespace-pre font-mono leading-relaxed flex-1">
                    {parsedFailure.input}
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
                    {parsedFailure.studentOutput}
                  </div>
                </div>

                {/* 3. Expected Output Card */}
                <div className="bg-[#33363d] border border-zinc-700 rounded-lg p-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between text-zinc-200 mb-2 font-sans">
                    <span className="font-semibold uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      3. Expected Output
                    </span>
                  </div>
                  <div className="bg-[#27272a] p-2.5 rounded border border-zinc-700 overflow-x-auto whitespace-pre font-mono leading-relaxed flex-1">
                    <span className="text-zinc-100">
                      {parsedFailure.expectedOutput}
                    </span>
                  </div>
                </div>
              </div>
            ) : isFailed && result.status === 'Compilation Error' ? (
              <div className="flex-1 p-4 bg-red-950/20 border border-red-900/50 rounded-lg overflow-y-auto">
                <span className="text-red-400 font-semibold font-sans mb-2 block">Compiler Error:</span>
                <div className="whitespace-pre-wrap text-red-300">{result.consoleOutput}</div>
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