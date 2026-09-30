import React from 'react';

export const ProblemDescriptionPanel = ({ problem }) => {
  return (
    <div className="h-full bg-surface rounded-xl shadow-xs border border-surface-variant/70 overflow-y-auto p-6 flex flex-col">
      {/* Tab bar matching Stitch */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-surface-variant/40">
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-semibold shadow-xs">
            Description
          </button>
          <span className="text-xs text-text-muted px-2 py-1 bg-surface-container-high rounded-md">
            {problem.difficulty}
          </span>
        </div>
        <span className="text-xs font-semibold text-primary-container bg-primary-fixed/40 px-2.5 py-0.5 rounded-full border border-primary-fixed/60">
          {problem.marks} Marks
        </span>
      </div>

      {/* Problem Title */}
      <h2 className="font-display font-bold text-xl md:text-2xl text-primary mb-3">
        {problem.problemNumber}. {problem.title}
      </h2>

      {/* Statement text */}
      <div className="text-sm text-on-surface leading-relaxed whitespace-pre-line mb-6 font-body">
        {problem.description}
      </div>

      {/* Input / Output specifications */}
      <div className="mb-6 p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/20 flex flex-col gap-2 text-xs">
        <div>
          <span className="font-semibold text-text-main">Input Format: </span>
          <span className="text-text-muted">{problem.inputFormat}</span>
        </div>
        <div>
          <span className="font-semibold text-text-main">Output Format: </span>
          <span className="text-text-muted">{problem.outputFormat}</span>
        </div>
      </div>

      {/* Example Cases */}
      <div className="space-y-4 mb-6">
        {problem.sampleTestCases?.map((tc, idx) => (
          <div
            key={tc.id}
            className="bg-surface-bright p-4 rounded-xl border border-surface-variant/70"
          >
            <h4 className="text-xs font-semibold text-primary mb-2">Example {idx + 1}:</h4>
            <div className="font-mono text-xs text-on-surface space-y-1">
              <p>
                <span className="text-text-muted font-sans font-semibold">Input: </span>
                {tc.input}
              </p>
              <p>
                <span className="text-text-muted font-sans font-semibold">Output: </span>
                {tc.expectedOutput}
              </p>
              {tc.explanation && (
                <p>
                  <span className="text-text-muted font-sans font-semibold">Explanation: </span>
                  <span className="font-sans text-text-muted">{tc.explanation}</span>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Constraints List */}
      <div className="mt-auto pt-4 border-t border-surface-variant/40">
        <h4 className="font-display font-semibold text-sm text-primary mb-2">Constraints:</h4>
        <ul className="list-disc pl-5 font-mono text-xs text-on-surface space-y-1.5">
          {problem.constraints?.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
