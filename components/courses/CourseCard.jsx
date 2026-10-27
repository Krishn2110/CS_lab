import React from 'react';
import Link from 'next/link';

export const CourseCard = ({ course }) => {
  const badgeColors = {
    primary: 'bg-primary-fixed/40 text-primary-container border-primary-fixed/60',
    secondary: 'bg-secondary-fixed/40 text-on-secondary-container border-secondary-fixed/60',
    tertiary: 'bg-tertiary-fixed/40 text-on-tertiary-fixed border-tertiary-fixed/60',
  };

  const progressColors = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    tertiary: 'bg-tertiary',
  };

  const pendingCount = course.totalLabs - course.completedLabs;
  const completedPercent = Math.round((course.completedLabs / course.totalLabs) * 100);

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 border border-outline-variant/30">
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap mb-2">
            <span
              className={`font-semibold px-2 py-0.5 rounded-md text-[11px] inline-block border ${badgeColors[course.colorVariant] || badgeColors.primary}`}
            >
              {course.code}
            </span>
            {course.courseType === 'MINOR' && (
              <span className="font-semibold px-2 py-0.5 rounded-md text-[10px] bg-purple-100 text-purple-800 border border-purple-200">
                Minor Track
              </span>
            )}
          </div>
          <h3 className="font-display font-semibold text-base text-text-main leading-snug">
            {course.title}
          </h3>
          {course.minorTrack && (
            <p className="text-[11px] text-purple-700 font-medium mt-0.5">
              {course.minorTrack}
            </p>
          )}
          <p className="text-xs text-text-muted mt-0.5">
            {course.instructor}
          </p>
        </div>

        {course.currentAverageGrade !== undefined && (
          <div className="flex items-center gap-1.5 bg-surface-container-lowest/80 px-2.5 py-1 rounded-xl border border-outline-variant/30 shadow-xs">
            <span className="material-symbols-outlined text-[16px] text-amber-500">grade</span>
            <span className="font-bold text-sm text-text-main">
              {course.currentAverageGrade}%
            </span>
            <span className="text-[10px] text-text-muted">Avg</span>
          </div>
        )}
      </div>

      {/* Donut Metric Subcard matching Stitch */}
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-container-lowest/60 border border-outline-variant/20">
        <div className="relative flex items-center justify-center">
          <svg className="w-13 h-13 -rotate-90" viewBox="0 0 36 36">
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke="#e0e3e5"
              strokeWidth="3.2"
            />
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke="#ffc329"
              strokeDasharray={`${pendingCount * 10}, 100`}
              strokeDashoffset="0"
              strokeWidth="3.2"
            />
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              stroke={course.colorVariant === 'secondary' ? '#795900' : '#064e4e'}
              strokeDasharray={`${completedPercent}, 100`}
              strokeDashoffset={`-${pendingCount * 10}`}
              strokeWidth="3.2"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-bold text-primary leading-none">
              {completedPercent}%
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
            <span className="text-text-muted">{course.completedLabs} Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#ffc329]" />
            <span className="text-text-muted">{pendingCount} Pending</span>
          </div>
        </div>

        <Link
          href={`/student/courses/${course.id}`}
          className="px-3 py-1.5 bg-surface rounded-lg text-xs font-semibold text-primary hover:bg-surface-container-high border border-outline-variant/30 transition-colors shadow-xs"
        >
          View Course
        </Link>
      </div>

      {/* Bottom Progress Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-xs text-text-muted">
          <span>Overall Course Progress</span>
          <span className="font-semibold text-text-main">{course.progressPercentage}%</span>
        </div>
        <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-1.5 rounded-full ${progressColors[course.colorVariant]}`}
            style={{ width: `${course.progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
