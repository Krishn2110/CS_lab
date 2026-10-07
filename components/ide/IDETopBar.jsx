'use client';

import React from 'react';
import Link from 'next/link';

export const IDETopBar = ({
  courseId,
  assignmentId,
  allowedLanguages = [],
  selectedLanguage,
  onLanguageChange,
  onRun,
  onSubmit,
  isRunning,
  isSubmitting,
}) => {
  return (
    <div className="glass-panel sticky top-0 z-20 flex flex-wrap sm:flex-nowrap items-center justify-between px-3 sm:px-4 py-2 sm:py-2.5 gap-2 shadow-xs border-b border-surface-variant/50 select-none">
      {/* Left: Navigation and Language Select */}
      <div className="flex items-center gap-3">
        <Link
          href={`/student/courses/${courseId}/assignments/${assignmentId}`}
          className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container-high transition-colors"
          title="Back to Assignment"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </Link>

        {/* Language selector */}
        <select
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="bg-surface-container-lowest border border-outline-variant/60 text-text-main rounded-lg px-3 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer shadow-xs"
        >
          {allowedLanguages.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>

        {/* Auto-saved indicator matching Stitch */}
        <span className="text-text-muted text-xs flex items-center gap-1 hidden sm:flex">
          <span
            className="material-symbols-outlined text-[16px] text-emerald-600"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            check_circle
          </span>
          <span>Saved</span>
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={onRun}
          disabled={isRunning || isSubmitting}
          className="px-4 py-1.5 border border-primary text-primary hover:bg-surface-container-low rounded-lg text-xs font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-xs"
        >
          {isRunning ? (
            <span className="material-symbols-outlined animate-spin text-[16px]">
              progress_activity
            </span>
          ) : (
            <span className="material-symbols-outlined text-[16px]">play_arrow</span>
          )}
          <span>Run</span>
        </button>

        <button
          onClick={onSubmit}
          disabled={isRunning || isSubmitting}
          className="px-4 py-1.5 bg-[#F79D2A] text-white hover:bg-[#e08922] rounded-lg text-xs font-semibold transition-all duration-150 active:scale-95 disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shadow-sm shadow-[#F79D2A]/25"
        >
          {isSubmitting ? (
            <span className="material-symbols-outlined animate-spin text-[16px]">
              progress_activity
            </span>
          ) : (
            <span className="material-symbols-outlined text-[16px]">send</span>
          )}
          <span>Submit</span>
        </button>
      </div>
    </div>
  );
};
