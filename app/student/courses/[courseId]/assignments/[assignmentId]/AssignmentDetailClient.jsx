'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';

export default function AssignmentDetailClient() {
  const router = useRouter();
  const params = useParams();

  const [courseId, setCourseId] = useState(null);
  const [assignmentId, setAssignmentId] = useState(null);
  const [course, setCourse] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [problems, setProblems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Resolve real courseId and assignmentId from browser URL when Apache serves the static "shell" page
  useEffect(() => {
    const segments = window.location.pathname.replace(/\/+$/, '').split('/');
    const coursesIdx = segments.indexOf('courses');
    const assignmentsIdx = segments.indexOf('assignments');

    const urlCourseId = coursesIdx !== -1 ? segments[coursesIdx + 1] : null;
    const urlAssignmentId = assignmentsIdx !== -1 ? segments[assignmentsIdx + 1] : null;

    const resolvedCourseId = urlCourseId && urlCourseId !== 'shell' ? urlCourseId : params?.courseId;
    const resolvedAssignmentId = urlAssignmentId && urlAssignmentId !== 'shell' ? urlAssignmentId : params?.assignmentId;

    if (
      resolvedCourseId &&
      resolvedCourseId !== 'shell' &&
      resolvedAssignmentId &&
      resolvedAssignmentId !== 'shell'
    ) {
      setCourseId(resolvedCourseId);
      setAssignmentId(resolvedAssignmentId);
    } else {
      setIsLoading(false);
    }
  }, [params?.courseId, params?.assignmentId]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadData() {
      if (!courseId || !assignmentId || courseId === 'shell' || assignmentId === 'shell') return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/student/assignment-detail.php?course_id=${courseId}&assignment_id=${assignmentId}`,
          { headers: getAuthHeaders() }
        );

        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }

        const textResponse = await res.text();
        let result;
        try {
          result = JSON.parse(textResponse);
        } catch (e) {
          console.error("CRITICAL PHP ERROR:", textResponse);
          alert("The server encountered an error loading assignment details.");
          setIsLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourse(result.data.course);
          setAssignment(result.data.assignment);
          setProblems(result.data.problems || []);
        } else {
          console.error(result.message);
          setCourse(null);
          setAssignment(null);
        }
      } catch (err) {
        console.error('Failed to load assignment detail', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [courseId, assignmentId, router]);

  if (isLoading) {
    return (
      <AppShell title="Assignment" subtitle="Loading assignment specifications...">
        <LoadingState message="Fetching assignment problems and test suites..." />
      </AppShell>
    );
  }

  if (!course || !assignment) {
    return (
      <AppShell title="Assignment Not Found">
        <ErrorState
          title="Not Found"
          message={`Unable to find assignment details. Ensure the assignment is currently active.`}
        />
      </AppShell>
    );
  }

  return (
    <AppShell 
      title={assignment.title} 
      subtitle={`${course.code} • Due: ${assignment.dueDate || 'Self-Paced'}`}
    >
      <div className="flex flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', href: '/student/dashboard' },
            { label: 'Courses', href: '/student/courses' },
            { label: course.code, href: `/student/courses/${course.id}` },
            { label: assignment.title },
          ]}
        />

        {/* Assignment Header Card */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-primary text-on-primary">
                {course.code}
              </span>
              <Badge variant={assignment.status === 'ACTIVE' ? 'warning' : 'neutral'} showDot>
                {assignment.status}
              </Badge>
              {assignment.dueDate && (
                <span className="text-xs text-text-muted">Due: {assignment.dueDate}</span>
              )}
            </div>
            <h2 className="font-display font-bold text-2xl text-text-main">
              {assignment.title}
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              {assignment.description}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {problems.length > 0 && (
              <Link
                href={`/student/courses/${course.id}/assignments/${assignment.id}/ide?problemId=${problems[0].id}`}
                className="px-5 py-3 bg-primary text-on-primary rounded-xl font-semibold text-sm hover:bg-primary-container shadow-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">terminal</span>
                <span>Open IDE ({problems[0].title})</span>
              </Link>
            )}
          </div>
        </div>

        {/* Multi-Problem Breakdown */}
        <div className="flex flex-col gap-4 mt-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-semibold text-lg text-text-main">
              Programming Problems ({problems.length})
            </h3>
            <span className="text-xs text-text-muted">
              Total Points: <strong className="text-text-main">{assignment.totalMarks} Marks</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {problems.map((problem) => {
              const difficultyBadge = {
                EASY: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
                HARD: 'bg-rose-50 text-rose-700 border-rose-200',
              };

              return (
                <div
                  key={problem.id}
                  className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
                      {problem.problemNumber}
                    </div>
                    <div className="flex flex-col gap-1.5 max-w-2xl">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className="font-display font-bold text-lg text-text-main">
                          {problem.title}
                        </h4>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-md border font-semibold ${
                            difficultyBadge[problem.difficulty]
                          }`}
                        >
                          {problem.difficulty}
                        </span>
                        <span className="text-xs font-semibold text-primary bg-primary-fixed/30 px-2 py-0.5 rounded-md">
                          {problem.marks} Marks
                        </span>
                      </div>
                      <p className="text-xs text-text-muted line-clamp-2">
                        {problem.description}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-text-muted mt-1 font-mono flex-wrap">
                        <span>Languages: {problem.allowedLanguages?.join(', ')}</span>
                        <span className="hidden sm:inline">•</span>
                        <span>{problem.sampleTestCases?.length || 0} Sample Tests</span>
                        <span className="hidden sm:inline">•</span>
                        <span>{problem.hiddenTestCaseCount || 0} Evaluation Tests</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-3">
                    <Link
                      href={`/student/courses/${course.id}/assignments/${assignment.id}/ide?problemId=${problem.id}`}
                      className="w-full md:w-auto px-5 py-2.5 bg-primary text-on-primary hover:bg-primary-container rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">code</span>
                      <span>Solve Problem</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}