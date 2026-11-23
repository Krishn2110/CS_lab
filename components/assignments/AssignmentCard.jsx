import React from "react";
import Link from "next/link";
import { Badge } from "../ui/Badge";

export const AssignmentCard = ({ assignment, problems = [], courseId }) => {
  const statusBadge = {
    ACTIVE: (
      <Badge variant="warning" showDot>
        Active
      </Badge>
    ),
    UPCOMING: <Badge variant="info">Upcoming</Badge>,
    CLOSED: <Badge variant="neutral">Closed</Badge>,
  };

  // Safe fallback for problem counts
  const problemCount = assignment.problemIds?.length || problems?.length || 0;

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 border border-outline-variant/30 transition-all hover:shadow-md">
      {/* Assignment Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-surface-variant/40">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-display font-semibold text-lg text-text-main">
              {assignment.title}
            </h3>
            {assignment.isPractice || assignment.totalMarks === 0 ? (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                Practice (0 Marks)
              </span>
            ) : (
              statusBadge[assignment.status]
            )}
          </div>
          <p className="text-xs text-text-muted">{assignment.description}</p>
        </div>

        <div className="flex items-center gap-4 text-xs shrink-0 flex-wrap">
          {assignment.startDate && (
            <div className="flex items-center gap-1.5 text-text-muted">
              <span className="material-symbols-outlined text-[16px]">
                calendar_today
              </span>
              <span>
                Starts:{" "}
                <strong className="text-text-main">
                  {assignment.startDate.includes("T")
                    ? assignment.startDate.replace("T", " ")
                    : assignment.startDate}
                </strong>
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-text-muted">
            <span className="material-symbols-outlined text-[16px]">event</span>
            <span>
              Due:{" "}
              <strong className="text-text-main">{assignment.dueDate}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-text-muted">
            <span className="material-symbols-outlined text-[16px]">
              assignment
            </span>
            <span>
              {problemCount} Problem{problemCount !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Multiple Problems Listing */}
      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Included Problems ({problemCount})
        </span>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {problems.map((prob) => {
            const difficultyBadge = {
              EASY: "bg-emerald-50 text-emerald-700 border-emerald-200",
              MEDIUM: "bg-amber-50 text-amber-700 border-amber-200",
              HARD: "bg-rose-50 text-rose-700 border-rose-200",
            };

            return (
              <div
                key={prob.id}
                className="p-3.5 rounded-xl bg-surface-container-lowest/70 border border-outline-variant/30 flex items-center justify-between gap-3 hover:border-primary/40 transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {prob.problemNumber || "-"}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-text-main truncate group-hover:text-primary transition-colors">
                      {prob.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded border font-medium ${
                          difficultyBadge[prob.difficulty] || difficultyBadge.MEDIUM
                        }`}
                      >
                        {prob.difficulty || 'MEDIUM'}
                      </span>
                      <span className="text-[10px] text-text-muted">
                        {prob.marks > 0
                          ? `${prob.marks} marks`
                          : "Ungraded Practice"}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/student/courses/${courseId}/assignments/${assignment.id}/ide?problemId=${prob.id}`}
                  className="px-3 py-1.5 bg-primary text-on-primary hover:bg-primary-container rounded-lg text-xs font-medium shrink-0 flex items-center gap-1 shadow-xs transition-colors"
                >
                  <span>Solve</span>
                  <span className="material-symbols-outlined text-[14px]">
                    terminal
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};