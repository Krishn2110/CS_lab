'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CourseCard } from '@/components/courses/CourseCard';
import { courseService } from '@/lib/services/courseService';
import { LoadingState, EmptyState } from '@/components/ui/States';

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const list = await courseService.getAllCourses();
        setCourses(list);
      } catch (e) {
        console.error('Failed to load courses', e);
      } finally {
        setIsLoading(false);
      }
    }
    loadCourses();
  }, []);

  const filtered = courses.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="Enrolled Courses" subtitle="Manage your academic courses, laboratory schedules, and assignments.">
      <div className="flex flex-col gap-6">
        {/* Search and Filters */}
        <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-outline-variant/30">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course code, name, or professor..."
              className="w-full pl-12 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/30 rounded-full text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-xs"
            />
          </div>

          <div className="text-xs text-text-muted">
            Showing <strong className="text-text-main">{filtered.length}</strong> of{' '}
            {courses.length} courses
          </div>
        </div>

        {/* Course Grid */}
        {isLoading ? (
          <LoadingState message="Fetching enrolled courses..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="school"
            title="No courses matched your search"
            description="Try searching with a different course code or keyword."
            actionLabel="Clear Search"
            onAction={() => setSearch('')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
