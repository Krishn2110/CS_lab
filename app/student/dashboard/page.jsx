'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { CourseCard } from '@/components/courses/CourseCard';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { submissionService } from '@/lib/services/submissionService';
import { LoadingState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';

export default function StudentDashboardPage() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [cList, sList] = await Promise.all([
          courseService.getAllCourses(),
          submissionService.getAllSubmissions(),
        ]);
        const aList = await assignmentService.getAssignmentsByCourseId('course-cs301');
        setCourses(cList);
        setSubmissions(sList);
        setAssignments(aList);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
      <AppShell title="Overview" subtitle="Loading your laboratory summary...">
        <LoadingState message="Loading courses and academic metrics..." />
      </AppShell>
    );
  }

  return (
    <AppShell title="Overview" subtitle="Welcome back, Student. Here's your lab summary.">
      <div className="flex flex-col gap-8">
        {/* Bento Grid: Stats & Course Cards matching Stitch */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">analytics</span>
              <h2 className="font-display font-semibold text-lg text-text-main">
                Course Progress & Performance
              </h2>
            </div>
            <span className="text-xs text-text-muted">Current Semester Overview</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Content Area: Enrolled Courses & Recent Activity matching Stitch */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Enrolled Courses list */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-display font-semibold text-base text-text-main">
                Enrolled Courses
              </h2>
              <Link
                href="/student/courses"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All ({courses.length})
              </Link>
            </div>

            <div className="glass-card rounded-2xl p-4 flex flex-col divide-y divide-outline-variant/20 border border-outline-variant/30">
              {courses.map((course) => {
                const badgeColor = {
                  primary: 'bg-primary-fixed/30 text-primary-container',
                  secondary: 'bg-secondary-fixed/30 text-on-secondary-container',
                  tertiary: 'bg-tertiary-fixed/30 text-on-tertiary-fixed',
                }[course.colorVariant] || 'bg-primary-fixed/30 text-primary-container';

                return (
                  <Link
                    key={course.id}
                    href={`/student/courses/${course.id}`}
                    className="py-3 flex items-center justify-between first:pt-1 last:pb-1 group hover:bg-surface-container-low px-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl ${badgeColor} flex items-center justify-center font-bold text-xs`}
                      >
                        {course.code.slice(0, 3)}
                      </div>
                      <div>
                        <div className="font-semibold text-text-main text-xs group-hover:text-primary transition-colors">
                          {course.code}: {course.title}
                        </div>
                        <span className="text-[11px] text-text-muted">
                          {course.instructor} • {course.room || 'Lab Hall B'}
                        </span>
                      </div>
                    </div>
                    {course.currentAverageGrade !== undefined && (
                      <span className="text-xs font-bold text-primary">
                        {course.currentAverageGrade}%
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Column: Recent Assignments & Submissions */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <h2 className="font-display font-semibold text-base text-text-main">
                Recent Lab Submissions
              </h2>
              <Link
                href="/student/submissions"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View History ({submissions.length})
              </Link>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden border border-outline-variant/30">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-lowest/70 border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                      <th className="py-3.5 px-5">Assignment & Problem</th>
                      <th className="py-3.5 px-5">Course</th>
                      <th className="py-3.5 px-5">Result</th>
                      <th className="py-3.5 px-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {submissions.slice(0, 4).map((sub) => (
                      <tr
                        key={sub.id}
                        className="hover:bg-surface-container-lowest/60 transition-colors group cursor-pointer"
                      >
                        <td className="py-3.5 px-5">
                          <Link
                            href={`/student/submissions/${sub.id}`}
                            className="block group-hover:text-primary transition-colors"
                          >
                            <span className="font-semibold text-text-main block">
                              {sub.problemTitle}
                            </span>
                            <span className="text-[11px] text-text-muted">
                              {sub.assignmentTitle}
                            </span>
                          </Link>
                        </td>
                        <td className="py-3.5 px-5 font-medium text-text-muted">
                          {sub.courseCode}
                        </td>
                        <td className="py-3.5 px-5">
                          {sub.executionStatus === 'ACCEPTED' ? (
                            <span className="text-emerald-600 font-semibold text-xs flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Accepted
                            </span>
                          ) : (
                            <span className="text-error font-semibold text-xs flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-error" />
                              Wrong Answer
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          {sub.status === 'VISIBLE_TO_STUDENT' ? (
                            <Badge variant="success" size="sm">
                              Graded ({sub.marksAwarded}/{sub.maxMarks})
                            </Badge>
                          ) : sub.status === 'GRADED_PENDING_APPROVAL' ? (
                            <Badge variant="warning" size="sm" showDot>
                              Awaiting Approval
                            </Badge>
                          ) : (
                            <Badge variant="info" size="sm">
                              Submitted
                            </Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 border-t border-outline-variant/20 flex justify-center bg-surface-container-lowest/30">
                <Link
                  href="/student/submissions"
                  className="text-xs font-semibold text-text-muted hover:text-primary transition-colors flex items-center gap-1"
                >
                  <span>View Full History</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
