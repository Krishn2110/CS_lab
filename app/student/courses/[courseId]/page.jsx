'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { AssignmentCard } from '@/components/assignments/AssignmentCard';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { LoadingState, ErrorState } from '@/components/ui/States';

export default function CourseDetailPage({ params }) {
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId;

  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [problemsMap, setProblemsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCourseDetails() {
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
        for (const a of asgs) {
          pMap[a.id] = await assignmentService.getProblemsForAssignment(a.id);
        }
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
        <LoadingState message="Loading syllabus and assignments..." />
      </AppShell>
    );
  }

  if (!course) {
    return (
      <AppShell title="Course Not Found">
        <ErrorState
          title="Course Not Found"
          message={`We could not locate course with identifier "${courseId}".`}
        />
      </AppShell>
    );
  }

  return (
    <AppShell title={`${course.code} - ${course.title}`} subtitle={`${course.term} • ${course.instructor}`}>
      <div className="flex flex-col gap-6">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', href: '/student/dashboard' },
            { label: 'Courses', href: '/student/courses' },
            { label: course.code },
          ]}
        />

        {/* Course Header Banner */}
        <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-primary text-on-primary">
                {course.code}
              </span>
              <span className="text-xs text-text-muted">{course.term}</span>
              <span className="text-xs text-text-muted">• {course.room || 'Lab Hall B'}</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-text-main">
              {course.title}
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              {course.description}
            </p>
          </div>

          <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-outline-variant/30 pt-4 md:pt-0 md:pl-6 shrink-0">
            <div className="flex flex-col">
              <span className="text-[11px] text-text-muted uppercase tracking-wider">
                Average Grade
              </span>
              <span className="font-display font-bold text-2xl text-primary">
                {course.currentAverageGrade}%
              </span>
              <span className="text-[11px] text-text-muted">
                {course.completedLabs} of {course.totalLabs} labs finished
              </span>
            </div>
          </div>
        </div>

        {/* Assignments Section */}
        <div className="flex flex-col gap-4 mt-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-bold text-lg text-text-main flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">assignment</span>
              <span>Course Assignments ({assignments.length})</span>
            </h3>
            <span className="text-xs text-text-muted">
              Select any problem below to enter the Online IDE workspace
            </span>
          </div>

          <div className="flex flex-col gap-5">
            {assignments.map((asg) => (
              <AssignmentCard
                key={asg.id}
                assignment={asg}
                problems={problemsMap[asg.id] || []}
                courseId={course.id}
              />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
