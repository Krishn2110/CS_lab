'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';

export default function ProfessorAssignmentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'GRADED' | 'PRACTICE'

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function fetchAssignmentsData() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/assignments.php`, {
          method: 'GET',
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
          console.error("CRITICAL PHP ERROR (Response is not JSON):", textResponse);
          alert("The server encountered an error loading assignments. Please check the browser console.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setAssignments(result.data.assignments || []);
          setCourses(result.data.courses || []);
        } else {
          console.error("API returned an error:", result.message);
          alert(result.message);
        }
      } catch (err) {
        console.error('Failed to load assignments', err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchAssignmentsData();
  }, [router]);

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Laboratory Assignments" subtitle="Loading curriculum...">
          <LoadingState message="Loading laboratory assignments across all courses..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const gradedCount = assignments.filter((a) => !a.isPractice && a.totalMarks > 0).length;
  const practiceCount = assignments.filter((a) => a.isPractice || a.totalMarks === 0).length;

  const filteredAssignments = assignments.filter((asg) => {
    const isPracticeItem = Boolean(asg.isPractice || asg.totalMarks === 0);

    if (activeTab === 'GRADED' && isPracticeItem) return false;
    if (activeTab === 'PRACTICE' && !isPracticeItem) return false;

    if (selectedCourse !== 'ALL' && asg.courseId.toString() !== selectedCourse) return false;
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
        title="Curriculum & Coding Labs"
        subtitle="Schedule assignments, configure test cases, and author ungraded practice problems"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/professor/assignments/new?type=practice">
              <Button size="sm" variant="outline" icon="fitness_center">
                New Practice Problem
              </Button>
            </Link>
            <Link href="/professor/assignments/new">
              <Button size="sm" variant="primary" icon="add_circle">
                Author Graded Lab
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Section Tabs: Graded vs Practice */}
          <div className="flex items-center gap-2 p-1.5 bg-surface-container-low rounded-2xl border border-outline-variant/30 w-fit overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'ALL'
                  ? 'bg-surface text-text-main shadow-xs'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              All Curriculum ({assignments.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('GRADED')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'GRADED'
                  ? 'bg-surface text-text-main shadow-xs'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <span className="material-symbols-outlined text-[16px] text-primary">grade</span>
              <span>Graded Labs</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary">
                {gradedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('PRACTICE')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'PRACTICE'
                  ? 'bg-surface text-emerald-900 shadow-xs'
                  : 'text-text-muted hover:text-text-main'
              }`}
            >
              <span className="material-symbols-outlined text-[16px] text-emerald-600">fitness_center</span>
              <span>Practice Problems (0 Marks)</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                {practiceCount}
              </span>
            </button>
          </div>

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
                  <option key={c.id} value={c.id.toString()}>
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
                <option value="SCHEDULED">Scheduled</option>
                <option value="DRAFT">Draft</option>
                <option value="CLOSED">Closed</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filteredAssignments.length} Item{filteredAssignments.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          {/* Assignments Table / List */}
          {filteredAssignments.length === 0 ? (
            <Card className="p-12 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-surface-container text-text-muted flex items-center justify-center mb-3">
                <span className="material-symbols-outlined text-2xl">inbox</span>
              </div>
              <h3 className="font-semibold text-text-main text-sm">No items found</h3>
              <p className="text-xs text-text-muted max-w-sm mt-1">
                {activeTab === 'PRACTICE'
                  ? 'There are currently no practice problems authored in this view.'
                  : 'No assignments match the selected filters.'}
              </p>
              {activeTab === 'PRACTICE' && (
                <div className="mt-4">
                  <Link href="/professor/assignments/new?type=practice">
                    <Button size="sm" variant="primary" icon="fitness_center">
                      Author Practice Problem (0 Marks)
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredAssignments.map((asg) => {
                const course = courses.find((c) => c.id === asg.courseId);
                const isPracticeItem = Boolean(asg.isPractice || asg.totalMarks === 0);

                return (
                  <Card
                    key={asg.id}
                    className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                      isPracticeItem
                        ? 'border-emerald-300/60 bg-emerald-50/10 hover:border-emerald-500'
                        : 'hover:border-primary/40'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container font-mono font-bold text-xs">
                          {course?.code || `Course #${asg.courseId}`}
                        </span>

                        {isPracticeItem ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                            <span className="material-symbols-outlined text-[13px]">fitness_center</span>
                            <span>Practice Problem (0 Marks)</span>
                          </span>
                        ) : (
                          <Badge variant={asg.status === 'ACTIVE' ? 'success' : 'neutral'}>
                            {asg.status}
                          </Badge>
                        )}

                        {asg.startDate && (
                          <span className="text-[11px] text-text-muted flex items-center gap-1">
                            <span className="material-symbols-outlined text-[13px]">calendar_today</span>
                            <span>Starts: {asg.startDate.includes('T') ? asg.startDate.replace('T', ' ') : asg.startDate}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-text-muted flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">alarm</span>
                          <span>Due: {asg.dueDate}</span>
                        </span>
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
                          <span>{asg.problemIds?.length || 1} Problem{asg.problemIds?.length !== 1 ? 's' : ''}</span>
                        </span>
                        <span>•</span>
                        {isPracticeItem ? (
                          <span className="flex items-center gap-1 font-semibold text-emerald-700">
                            <span className="material-symbols-outlined text-[16px]">verified</span>
                            <span>Ungraded / Self-Paced (0 Marks)</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 font-semibold text-text-main">
                            <span className="material-symbols-outlined text-[16px]">grade</span>
                            <span>{asg.totalMarks} Total Marks</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-outline-variant/30 shrink-0">
                      <Link href={`/professor/assignments/new?editId=${asg.id}`}>
                        <Button size="sm" variant="outline" icon="edit">
                          Edit
                        </Button>
                      </Link>
                      {!isPracticeItem && (
                        <Link href={`/professor/grading?assignmentId=${asg.id}`}>
                          <Button size="sm" variant="secondary" icon="fact_check">
                            Submissions & Grades
                          </Button>
                        </Link>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}