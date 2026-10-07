'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { assignmentService } from '@/lib/services/assignmentService';
import { courseService } from '@/lib/services/courseService';

export default function ProfessorAssignmentsPage() {
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [aList, cList] = await Promise.all([
          assignmentService.getAllAssignments(),
          courseService.getAllCourses(),
        ]);
        setAssignments(aList);
        setCourses(cList);
      } catch (err) {
        console.error('Failed to load assignments', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Laboratory Assignments" subtitle="Loading curriculum...">
          <LoadingState message="Loading laboratory assignments across all courses..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const filteredAssignments = assignments.filter((asg) => {
    if (selectedCourse !== 'ALL' && asg.courseId !== selectedCourse) return false;
    if (selectedStatus !== 'ALL' && asg.status !== selectedStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        asg.title.toLowerCase().includes(q) ||
        asg.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Laboratory Assignments"
        subtitle="Author, configure, and monitor coding lab assignments across your courses"
        actions={
          <Link href="/professor/assignments/new">
            <Button size="sm" variant="primary" icon="add_circle">
              Author New Lab
            </Button>
          </Link>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search labs by title or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
              {/* Course Filter */}
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                aria-label="Filter assignments by course"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code}: {c.title}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter assignments by status"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="CLOSED">Closed</option>
                <option value="UPCOMING">Upcoming</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filteredAssignments.length} Lab{filteredAssignments.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {/* Assignments Table / List */}
          <div className="grid grid-cols-1 gap-4">
            {filteredAssignments.map((asg) => {
              const course = courses.find((c) => c.id === asg.courseId);

              return (
                <Card
                  key={asg.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-primary/40 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container font-mono font-bold text-xs">
                        {course?.code || 'CS301'}
                      </span>
                      <Badge variant={asg.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {asg.status}
                      </Badge>
                      <span className="text-xs text-text-muted">Due: {asg.dueDate}</span>
                    </div>

                    <h3 className="font-display font-bold text-base text-text-main">
                      {asg.title}
                    </h3>
                    <p className="text-xs text-text-muted mt-1 max-w-3xl line-clamp-2">
                      {asg.description}
                    </p>

                    <div className="flex items-center gap-4 mt-3 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">quiz</span>
                        <span>{asg.problemIds?.length || 1} Problems</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-semibold text-text-main">
                        <span className="material-symbols-outlined text-[16px]">grade</span>
                        <span>{asg.totalMarks} Total Marks</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-outline-variant/30 shrink-0">
                    <Link href={`/professor/grading?assignmentId=${asg.id}`}>
                      <Button size="sm" variant="secondary" icon="fact_check">
                        Submissions & Grades
                      </Button>
                    </Link>
                    <Link href={`/student/courses/${asg.courseId}/assignments/${asg.id}/ide?problemId=${asg.problemIds?.[0] || 'prob-two-sum'}`}>
                      <Button size="sm" variant="outline" icon="terminal">
                        Preview IDE
                      </Button>
                    </Link>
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
