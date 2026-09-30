import React from 'react';
import Link from 'next/link';
import { Badge } from '../ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/Table';

export const SubmissionTable = ({ submissions }) => {
  const getApprovalBadge = (sub) => {
    switch (sub.status) {
      case 'VISIBLE_TO_STUDENT':
        return (
          <Badge variant="success" showDot>
            Graded ({sub.marksAwarded}/{sub.maxMarks})
          </Badge>
        );
      case 'GRADED_PENDING_APPROVAL':
        return (
          <Badge variant="warning" showDot>
            Awaiting Approval
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge variant="info" showDot>
            Approved
          </Badge>
        );
      case 'PENDING':
      default:
        return sub.executionStatus === 'ACCEPTED' ? (
          <Badge variant="info">Submitted</Badge>
        ) : (
          <Badge variant="error" showDot>
            Incomplete
          </Badge>
        );
    }
  };

  const getExecutionBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return <span className="text-emerald-600 font-semibold text-xs">Accepted</span>;
      case 'WRONG_ANSWER':
        return <span className="text-error font-semibold text-xs">Wrong Answer</span>;
      case 'COMPILE_ERROR':
        return <span className="text-red-700 font-semibold text-xs">Compile Error</span>;
      case 'TIME_LIMIT_EXCEEDED':
        return <span className="text-amber-700 font-semibold text-xs">Time Limit</span>;
      default:
        return <span className="text-text-muted text-xs">{status}</span>;
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden border border-outline-variant/30">
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Problem & Assignment</TableHead>
            <TableHead>Course</TableHead>
            <TableHead>Language</TableHead>
            <TableHead>Result</TableHead>
            <TableHead>Status & Marks</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {submissions.map((sub) => (
            <TableRow key={sub.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-semibold text-text-main text-sm">
                    {sub.problemTitle}
                  </span>
                  <span className="text-xs text-text-muted mt-0.5">{sub.assignmentTitle}</span>
                </div>
              </TableCell>

              <TableCell>
                <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-primary-fixed/30 text-primary-container border border-primary-fixed/40">
                  {sub.courseCode}
                </span>
              </TableCell>

              <TableCell>
                <span className="text-xs font-mono text-text-muted">{sub.language}</span>
              </TableCell>

              <TableCell>{getExecutionBadge(sub.executionStatus)}</TableCell>

              <TableCell>{getApprovalBadge(sub)}</TableCell>

              <TableCell>
                <span className="text-xs text-text-muted">{sub.submittedAt}</span>
              </TableCell>

              <TableCell className="text-right">
                <Link
                  href={`/student/submissions/${sub.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-container-high border border-outline-variant/30 text-xs font-medium text-primary shadow-xs transition-colors"
                >
                  <span>Details</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
