import React from 'react';

export const FailedTestCases = ({
  failedTestCases,
  totalTests,
  passedTests,
}) => {
  if (!failedTestCases || failedTestCases.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-800 flex items-center gap-3">
        <span className="material-symbols-outlined text-emerald-600 text-[24px]">
          check_circle
        </span>
        <div>
          <p className="text-xs font-semibold">All Test Cases Passed</p>
          <p className="text-[11px] text-emerald-700">
            {passedTests} of {totalTests} test cases succeeded with optimal execution constraints.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* High level summary count — does NOT enumerate all passed tests */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-high border border-outline-variant/30 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="text-text-muted">Passed:</span>
          <span className="font-semibold text-text-main">
            {passedTests} / {totalTests} Test Cases
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-error" />
          <span className="text-text-muted">Failed:</span>
          <span className="font-semibold text-error">
            {failedTestCases.length} Test Case{failedTestCases.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Failed tests list */}
      <div className="flex flex-col gap-2.5">
        {failedTestCases.map((ftc, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl border border-red-200 bg-red-50/40 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-error text-[18px]">
                  cancel
                </span>
                <span className="text-xs font-semibold text-error">
                  Test Case {ftc.testCaseNumber} Failed
                </span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-red-100 text-red-700 border border-red-200">
                {ftc.isHidden ? 'Hidden Evaluation Test' : 'Visible Sample Test'}
              </span>
            </div>

            {/* If HIDDEN, NEVER expose input or expected output! */}
            {ftc.isHidden ? (
              <div className="p-3 rounded-lg bg-surface border border-red-200/60 text-xs text-text-muted">
                <p className="flex items-center gap-1.5 font-medium text-text-main mb-1">
                  <span className="material-symbols-outlined text-[16px] text-text-muted">
                    lock
                  </span>
                  <span>Protected Test Case Details</span>
                </p>
                <p className="text-[11px] text-text-muted leading-relaxed">
                  Inputs and expected outputs for hidden grading test cases are protected to prevent
                  hardcoded solutions. Verify your algorithm handles boundary constraints, negative
                  values, and edge cases.
                </p>
              </div>
            ) : (
              /* If VISIBLE sample test, display input, output, and diff safely */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs font-mono mt-1">
                {ftc.input && (
                  <div className="p-2.5 rounded-lg bg-surface border border-outline-variant/30 flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-sans font-semibold text-text-muted mb-1">
                      1. Input
                    </span>
                    <pre className="text-text-main overflow-x-auto whitespace-pre">
                      {ftc.input}
                    </pre>
                  </div>
                )}

                {ftc.studentOutput && (
                  <div className="p-2.5 rounded-lg bg-red-100/50 border border-red-300 text-red-700 flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-sans font-semibold text-red-600 mb-1">
                      2. Your Output
                    </span>
                    <pre className="overflow-x-auto whitespace-pre font-semibold">
                      {ftc.studentOutput}
                    </pre>
                  </div>
                )}

                {ftc.expectedOutput && (
                  <div className="p-2.5 rounded-lg bg-surface border border-outline-variant/30 flex flex-col justify-between">
                    <span className="text-[10px] uppercase font-sans font-semibold text-text-muted mb-1">
                      3. Expected Output
                    </span>
                    <pre className="text-text-main overflow-x-auto whitespace-pre">
                      {ftc.expectedOutput}
                    </pre>
                    {ftc.diffExplanation && (
                      <span className="text-[10px] text-error font-sans mt-1">
                        Diff: {ftc.diffExplanation}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
