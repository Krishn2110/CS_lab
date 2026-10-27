'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { AssignmentCard } from '@/components/assignments/AssignmentCard';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { Badge } from '@/components/ui/Badge';

export default function CourseDetailClient() {
  const params = useParams();
  const courseId = params?.courseId;

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCourseDetails() {
      if (!courseId) return;
      try {
        const c = await courseService.getCourseById(courseId);
        if (!c) {
          setIsLoading(false);
          return;
        }
        setCourse(c);

        const asgs = await assignmentService.getAssignmentsByCourseId(c.id);
        setAssignments(asgs);

        // Load problems for each assignment
        const pMap = {};
        await Promise.all(
          asgs.map(async (asg) => {
            const pList = await assignmentService.getProblemsForAssignment(asg.id);
            pMap[asg.id] = pList;
          })
        );
        setProblemsMap(pMap);
      } catch (err) {
        console.error('Failed to load course details', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadCourseDetails();
  }, [courseId]);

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
          message={`Unable to find course details for "${courseId}".`}
        />
      </AppShell>
    );
  }

  const breadcrumbs = [
    { label: 'Courses', href: '/student/courses' },
    { label: course.code, href: `/student/courses/${course.id}` },
  ];

  const pendingCount = course.totalLabs - course.completedLabs;
  const completedPercent = Math.round((course.completedLabs / course.totalLabs) * 100);

  return (
    <AppShell title={`${course.code} — ${course.title}`} subtitle={`${course.term} • ${course.instructor}`}>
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
          <div className="flex items-center gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 self-stretch md:self-auto justify-around">
            <div className="text-center">
              <div className="text-lg font-bold text-primary font-mono">{course.completedLabs}/{course.totalLabs}</div>
              <div className="text-[10px] text-text-muted uppercase tracking-wider">Labs Done</div>
            </div>
            <div className="w-px h-8 bg-outline-variant/30" />
            <div className="text-center">
              <div className="text-lg font-bold text-emerald-700 font-mono">{course.currentAverageGrade || 90}%</div>
              <div className="text-[10px] text-text-muted uppercase tracking-wider">Avg Grade</div>
            </div>
            <div className="w-px h-8 bg-outline-variant/30" />
            <div className="text-center">
              <div className="text-lg font-bold text-amber-600 font-mono">{pendingCount}</div>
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
            <div className="p-8 text-center text-text-muted glass-card rounded-2xl border border-outline-variant/30">
              No assignments available for this course yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map((asg) => (
                <AssignmentCard
                  key={asg.id}
                  assignment={asg}
                  problems={problemsMap[asg.id] || []}
                  courseCode={course.code}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
