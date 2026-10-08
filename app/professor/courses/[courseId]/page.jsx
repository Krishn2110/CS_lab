'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';

export default function ProfessorCourseDetailPage({ params }) {
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId;

  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [activeTab, setActiveTab] = useState('assignments'); // 'assignments' | 'roster' | 'staff'

  useEffect(() => {
    async function loadData() {
      try {
        const [c, asgList, studentList] = await Promise.all([
          courseService.getCourseById(courseId),
          assignmentService.getAssignmentsByCourseId(courseId),
          courseService.getCourseStudents(courseId),
        ]);
        setCourse(c);
        setAssignments(asgList);
        setStudents(studentList);
      } catch (err) {
        console.error('Failed to load course details', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [courseId]);

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Course Hub" subtitle="Loading course information...">
          <LoadingState message="Fetching course data and enrolled student roster..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  if (!course) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Course Not Found" subtitle="Course could not be loaded">
          <Card className="p-8 text-center">
            <h2 className="text-lg font-bold text-text-main">Course not found</h2>
            <p className="text-sm text-text-muted mt-2">
              The requested course ID &quot;{courseId}&quot; does not exist.
            </p>
            <div className="mt-4">
              <Link href="/professor/courses">
                <Button variant="primary">Return to Courses</Button>
              </Link>
            </div>
          </Card>
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title={`${course.code}: ${course.title}`}
        subtitle={`${course.term} • ${course.department}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/professor/assignments/new?courseId=${course.id}`}>
              <Button size="sm" variant="primary" icon="add_circle">
                Add Lab Assignment
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Course Overview Card */}
          <Card className="p-6 bg-surface-container-lowest border border-outline-variant/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container font-mono font-bold text-xs">
                    {course.code}
                  </span>
                  <span className="text-xs text-text-muted font-medium">{course.term}</span>
                </div>
                <h1 className="font-display font-bold text-2xl text-text-main mb-2">
                  {course.title}
                </h1>
                <p className="text-xs text-text-muted leading-relaxed max-w-3xl">
                  {course.description}
                </p>
              </div>

              <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 shrink-0">
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Enrolled</span>
                  <span className="text-xl font-bold text-text-main mt-0.5">
                    {course.enrolledCount}
                  </span>
                </div>
                <div className="h-8 w-px bg-outline-variant/30" />
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Total Labs</span>
                  <span className="text-xl font-bold text-primary mt-0.5">
                    {assignments.length}
                  </span>
                </div>
                <div className="h-8 w-px bg-outline-variant/30" />
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Class Avg</span>
                  <span className="text-xl font-bold text-emerald-700 mt-0.5">
                    {course.currentAverageGrade}%
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-4 border-t border-outline-variant/30">
              <button
                onClick={() => setActiveTab('assignments')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'assignments'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">assignment</span>
                <span>Labs & Assignments ({assignments.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('roster')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'roster'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">groups</span>
                <span>Student Roster ({students.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('staff')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'staff'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">support_agent</span>
                <span>TAs & Staff</span>
              </button>
            </div>
          </Card>

          {/* TAB 1: Labs & Assignments */}
          {activeTab === 'assignments' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-text-main">
                  Course Lab Assignments & Practice Problems
                </h3>
                <div className="flex items-center gap-2">
                  <Link href={`/professor/assignments/new?courseId=${course.id}&type=practice`}>
                    <Button size="sm" variant="outline" icon="fitness_center">
                      New Practice Problem
                    </Button>
                  </Link>
                  <Link href={`/professor/assignments/new?courseId=${course.id}`}>
                    <Button size="sm" variant="primary" icon="add">
                      New Graded Lab
                    </Button>
                  </Link>
                </div>
              </div>

              {assignments.length === 0 ? (
                <Card className="p-8 text-center text-xs text-text-muted">
                  No assignments created for this course yet. Click &quot;New Graded Lab&quot; or &quot;New Practice Problem&quot; to author curriculum.
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignments.map((asg) => {
                    const isPractice = Boolean(asg.isPractice || asg.totalMarks === 0);

                    return (
                      <Card
                        key={asg.id}
                        className={`p-5 flex flex-col justify-between transition-colors ${
                          isPractice
                            ? 'border-emerald-300/60 bg-emerald-50/10 hover:border-emerald-500'
                            : 'hover:border-primary/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            {isPractice ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <span className="material-symbols-outlined text-[13px]">fitness_center</span>
                                <span>Practice (0 Marks)</span>
                              </span>
                            ) : (
                              <Badge variant={asg.status === 'ACTIVE' ? 'success' : 'neutral'}>
                                {asg.status}
                              </Badge>
                            )}
                            <span className="text-xs text-text-muted font-medium">
                              Due: {asg.dueDate}
                            </span>
                          </div>
                          <h4 className="font-semibold text-sm text-text-main">{asg.title}</h4>
                          <p className="text-xs text-text-muted mt-1 line-clamp-2">
                            {asg.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-text-muted">
                            <span>{asg.problemIds?.length || 1} Problems</span>
                            <span>•</span>
                            {isPractice ? (
                              <span className="font-semibold text-emerald-700">0 Marks (Ungraded)</span>
                            ) : (
                              <span className="font-semibold text-text-main">{asg.totalMarks} Marks</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!isPractice && (
                              <Link href={`/professor/grading?assignmentId=${asg.id}`}>
                                <Button size="sm" variant="secondary" icon="fact_check">
                                  Submissions
                                </Button>
                              </Link>
                            )}
                            <Link href={`/student/courses/${course.id}/assignments/${asg.id}/ide?problemId=${asg.problemIds?.[0] || 'prob-two-sum'}`}>
                              <Button size="sm" variant="outline" icon="terminal">
                                Preview IDE
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Student Roster */}
          {activeTab === 'roster' && (
            <Card className="overflow-hidden p-0 border border-outline-variant/30">
              <div className="p-4 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-sm text-text-main">Enrolled Students Roster</h3>
                  <p className="text-xs text-text-muted">
                    Individual lab completion metrics and calculated weighted grades.
                  </p>
                </div>
                <Button size="sm" variant="secondary" icon="download">
                  Export CSV
                </Button>
              </div>

              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container-low/50 border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Labs Completed</th>
                      <th className="py-3 px-4">Average Grade</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {students.map((stu) => (
                      <tr key={stu.id} className="hover:bg-surface-container-high/40 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-text-main">
                          <div className="flex flex-col">
                            <span>{stu.name}</span>
                            <span className="text-[10px] text-text-muted font-normal">
                              {stu.email}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-text-muted">{stu.studentId}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-text-main">
                              {stu.completedLabs} / {stu.totalLabs}
                            </span>
                            <div className="w-16 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{
                                  width: `${(stu.completedLabs / stu.totalLabs) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-primary">
                          {stu.averageGrade}%
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={
                              stu.status === 'ACTIVE'
                                ? 'success'
                                : stu.status === 'WARNING'
                                ? 'warning'
                                : 'error'
                            }
                          >
                            {stu.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-text-muted">{stu.lastActive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* TAB 3: Staff & Teaching Assistants */}
          {activeTab === 'staff' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-lg shrink-0">
                  SJ
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-text-main">Sarah Jenkins</h4>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                      Lead TA
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">s.jenkins@cs.edu</p>
                  <p className="text-xs text-text-muted mt-2">
                    Responsible for grading sections A & B, automated test verification, and office hours on Tuesdays & Thursdays 3-5 PM.
                  </p>
                </div>
              </Card>

              <Card className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold text-lg shrink-0">
                  AV
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-text-main">Prof. Arthur Vance</h4>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                      Instructor
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">vance@cs.edu</p>
                  <p className="text-xs text-text-muted mt-2">
                    Primary course instructor. Office: Turing Hall 412. Office hours Wednesdays 2-4 PM.
                  </p>
                </div>
              </Card>
            </div>
          )}
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}
