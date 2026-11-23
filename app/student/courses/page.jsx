'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { CourseCard } from '@/components/courses/CourseCard';
import { LoadingState, EmptyState } from '@/components/ui/States';

export default function StudentCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [courseTypeFilter, setCourseTypeFilter] = useState('ALL'); // 'ALL' | 'MAJOR' | 'MINOR'
  const [isLoading, setIsLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/courses.php`, {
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
          alert("The server encountered an error loading your courses.");
          setIsLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourses(result.data || []);
        } else {
          console.error(result.message);
        }
      } catch (e) {
        console.error('Failed to load courses', e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCourses();
  }, [router]);

  const filtered = courses.filter((c) => {
    if (courseTypeFilter === 'MAJOR' && c.courseType === 'MINOR') return false;
    if (courseTypeFilter === 'MINOR' && c.courseType !== 'MINOR') return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.instructor.toLowerCase().includes(q) ||
      (c.minorTrack && c.minorTrack.toLowerCase().includes(q))
    );
  });

  const majorCount = courses.filter((c) => c.courseType !== 'MINOR').length;
  const minorCount = courses.filter((c) => c.courseType === 'MINOR').length;

  return (
    <AppShell title="Enrolled Courses" subtitle="Manage your academic courses, laboratory schedules, and assignments.">
      <div className="flex flex-col gap-6">
        {/* Search and Filters */}
        <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border border-outline-variant/30">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course code, name, or minor specialization..."
              className="w-full pl-12 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/30 rounded-full text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-xs"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setCourseTypeFilter('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                courseTypeFilter === 'ALL'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
              }`}
            >
              All ({courses.length})
            </button>
            <button
              onClick={() => setCourseTypeFilter('MAJOR')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                courseTypeFilter === 'MAJOR'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-text-muted hover:text-text-main hover:bg-surface-container-high'
              }`}
            >
              Major Core ({majorCount})
            </button>
            <button
              onClick={() => setCourseTypeFilter('MINOR')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 ${
                courseTypeFilter === 'MINOR'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-text-muted hover:text-purple-700 hover:bg-purple-50'
              }`}
            >
              Minor Degree ({minorCount})
            </button>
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