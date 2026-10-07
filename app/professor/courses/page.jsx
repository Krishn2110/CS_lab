'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';

export default function ProfessorCoursesPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [cList, aList] = await Promise.all([
          courseService.getAllCourses(),
          assignmentService.getAllAssignments(),
        ]);
        setCourses(cList);
        setAssignments(aList);
      } catch (err) {
        console.error('Failed to load courses', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Course Management" subtitle="Loading course catalog...">
          <LoadingState message="Loading courses and lab curricula..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const filteredCourses = courses.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Course Management"
        subtitle="Manage assigned course sections, laboratory curricula, and student rosters"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/professor/assignments/new">
              <Button size="sm" variant="primary" icon="add">
                New Lab Assignment
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Search bar & filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-full sm:w-96">
              <Input
                placeholder="Search courses by code, title, or keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon="search"
              />
            </div>
            <div className="text-xs text-text-muted font-medium">
              Showing {filteredCourses.length} of {courses.length} courses
            </div>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course) => {
              const courseLabs = assignments.filter((a) => a.courseId === course.id);
              const activeLabs = courseLabs.filter((a) => a.status === 'ACTIVE');

              return (
                <Card
                  key={course.id}
                  className="p-6 flex flex-col justify-between hover:border-primary/40 transition-all hover:shadow-md"
                >
                  <div>
                    {/* Header Pill & Term */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-primary-container text-on-primary-container font-mono font-bold text-xs tracking-wider">
                          {course.code}
                        </span>
                        <span className="text-xs font-semibold text-text-muted">
                          {course.term}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-text-muted flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">meeting_room</span>
                        <span>{course.room}</span>
                      </span>
                    </div>

                    {/* Course Title & Description */}
                    <h3 className="font-display font-bold text-lg text-text-main">
                      {course.title}
                    </h3>
                    <p className="text-xs text-text-muted mt-2 leading-relaxed">
                      {course.description}
                    </p>

                    {/* Statistics Row */}
                    <div className="grid grid-cols-3 gap-3 my-5 py-4 px-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                      <div className="flex flex-col items-center text-center">
                        <span className="text-[11px] text-text-muted">Enrolled</span>
                        <span className="text-base font-bold text-text-main mt-0.5">
                          {course.enrolledCount}
                        </span>
                      </div>
                      <div className="flex flex-col items-center text-center border-x border-outline-variant/30">
                        <span className="text-[11px] text-text-muted">Curriculum Labs</span>
                        <span className="text-base font-bold text-primary mt-0.5">
                          {courseLabs.length}
                        </span>
                      </div>
                      <div className="flex flex-col items-center text-center">
                        <span className="text-[11px] text-text-muted">Class Avg</span>
                        <span className="text-base font-bold text-emerald-700 mt-0.5">
                          {course.currentAverageGrade}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3">
                    <div className="text-xs text-text-muted flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{activeLabs.length} Active Lab{activeLabs.length !== 1 ? 's' : ''}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link href={`/professor/assignments/new?courseId=${course.id}`}>
                        <Button size="sm" variant="secondary" icon="add">
                          Add Lab
                        </Button>
                      </Link>
                      <Link href={`/professor/courses/${course.id}`}>
                        <Button size="sm" variant="primary" icon="arrow_forward">
                          Course Hub
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}
