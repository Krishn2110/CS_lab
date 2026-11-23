'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { AssignmentCard } from '@/components/assignments/AssignmentCard';
import { LoadingState, ErrorState } from '@/components/ui/States';

export default function CourseDetailClient() {
  const router = useRouter();
  const params = useParams();

  const [courseId, setCourseId] = useState(null);
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Resolve the real course ID from the browser URL when Apache serves the static "shell" page
  useEffect(() => {
    const segments = window.location.pathname.replace(/\/+$/, '').split('/');
    const urlId = segments[segments.length - 1];
    const paramId = params?.courseId || params?.id;

    const resolvedId = urlId && urlId !== 'shell' ? urlId : paramId;

    if (resolvedId && resolvedId !== 'shell') {
      setCourseId(resolvedId);
    } else {
      setIsLoading(false);
    }
  }, [params?.courseId, params?.id]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadCourseDetails() {
      if (!courseId || courseId === 'shell') return;
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/course-detail.php?course_id=${courseId}`, {
          headers: getAuthHeaders()
        });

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
          alert("The server encountered an error loading the course details.");
          setIsLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourse(result.data.course);
          setAssignments(result.data.assignments || []);
          setProblemsMap(result.data.problemsMap || {});
        } else {
          console.error(result.message);
          setCourse(null);
        }
      } catch (err) {
        console.error('Failed to load course details', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadCourseDetails();
  }, [courseId, router]);

  if (isLoading) {
    return (
      <AppShell title="Course" subtitle="Loading course details...">
        <LoadingState message="Fetching course curriculum and active labs..." />
      </AppShell>
    );
  }

  if (!course) {
    return (
      <AppShell title="Course Not Found">
        <ErrorState
          title="Not Found"
          message={`Unable to find course details for "${courseId || ''}". Ensure you are actively enrolled.`}
        />
      </AppShell>
    );
  }

  const breadcrumbs = [
    { label: 'Courses', href: '/student/courses' },
    { label: course.code, href: `/student/courses/${course.id}` },
  ];

  const pendingCount = course.totalLabs - course.completedLabs;
  const completedPercent = course.totalLabs > 0 
    ? Math.round((course.completedLabs / course.totalLabs) * 100)
    : 0;

  return (
    <AppShell 
      title={`${course.code} — ${course.title}`} 
      subtitle={`${course.term} • ${course.instructor}`}
    >
      <div className="flex flex-col gap-6">
        <Breadcrumbs items={breadcrumbs} />

        {/* Course Overview Banner */}
        <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-outline-variant/30">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                {course.code}
              </span>
              <span className="text-xs text-text-muted">{course.term}</span>
            </div>
            <h2 className="font-display font-bold text-xl text-text-main">
              {course.title}
            </h2>
            <p className="text-xs text-text-muted leading-relaxed">
              {course.description}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 self-stretch md:self-auto justify-around shrink-0">
            <div className="text-center">
              <div className="text-lg font-bold text-primary font-mono">{course.completedLabs}/{course.totalLabs}</div>
              <div className="text-[10px] text-text-muted uppercase tracking-wider">Labs Done</div>
            </div>
            <div className="w-px h-8 bg-outline-variant/30" />
            <div className="text-center">
              <div className="text-lg font-bold text-emerald-700 font-mono">
                {course.currentAverageGrade !== null ? `${course.currentAverageGrade}%` : 'N/A'}
              </div>
              <div className="text-[10px] text-text-muted uppercase tracking-wider">Avg Grade</div>
            </div>
            <div className="w-px h-8 bg-outline-variant/30" />
            <div className="text-center">
              <div className="text-lg font-bold text-amber-600 font-mono">{pendingCount > 0 ? pendingCount : 0}</div>
              <div className="text-[10px] text-text-muted uppercase tracking-wider">Pending</div>
            </div>
          </div>
        </div>

        {/* Assignments Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-text-main">
              Laboratory Assignments ({assignments.length})
            </h3>
          </div>

          {assignments.length === 0 ? (
            <div className="p-8 text-center text-text-muted glass-card rounded-2xl border border-outline-variant/30 italic text-sm">
              No assignments have been published for this course yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map((asg) => (
                <AssignmentCard
                  key={asg.id}
                  assignment={asg}
                  problems={problemsMap[asg.id] || []}
                  courseCode={course.code}
                  courseId={course.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}