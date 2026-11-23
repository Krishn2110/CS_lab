'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { TARoleGuard } from '@/components/ta/layout/TARoleGuard';
import { TAAppShell } from '@/components/ta/layout/TAAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';

export default function TACoursesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  
  // Extract TA info from session
  const [taProfile, setTaProfile] = useState({ 
    department: 'Computer Science',
    office: 'Turing Hall, Room 302'
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    // 1. Get TA Profile from localStorage
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setTaProfile({ 
          department: user.department || 'Computer Science',
          office: user.office || 'Turing Hall, Room 302'
        });
      } catch (e) {
        console.error("Failed to parse TA profile from storage.");
      }
    }

    // 2. Fetch Course Data
    async function loadData() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/ta/courses.php`, {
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
          alert("The server encountered an error loading assigned courses.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourses(result.data.courses || []);
          setAssignments(result.data.assignments || []);
          setSubmissions(result.data.submissions || []);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load TA courses', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router]);

  if (loading) {
    return (
      <TARoleGuard>
        <TAAppShell title="Assigned Courses" subtitle="Loading course sections...">
          <LoadingState message="Fetching assigned courses and curriculum data..." />
        </TAAppShell>
      </TARoleGuard>
    );
  }

  return (
    <TARoleGuard>
      <TAAppShell
        title="Assigned Courses & Staff"
        subtitle="Sections and laboratories where you serve as Teaching Assistant."
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Header Description */}
          <div className="p-5 rounded-2xl bg-surface border border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-bold text-base sm:text-lg text-text-main font-display">
                Teaching Assistant Roster & Curriculum Scope
              </h2>
              <p className="text-xs text-text-muted max-w-2xl">
                As a Graduate Teaching Assistant, you are officially assigned to conduct code reviews, evaluate lab submissions, and assist students in the courses below for {taProfile.department}.
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-secondary-container/20 border border-secondary/30 text-xs shrink-0">
              <span className="text-[10px] text-text-muted block uppercase tracking-wider font-semibold">Office Location</span>
              <span className="font-bold text-text-main">{taProfile.office}</span>
            </div>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.length === 0 ? (
              <Card className="p-8 text-center text-text-muted md:col-span-2">
                You are not currently assigned to any active courses.
              </Card>
            ) : (
              courses.map((course) => {
                const courseAssignments = assignments.filter((a) => a.courseId === course.id);
                const courseSubs = submissions.filter((s) => s.courseCode === course.code);
                const pendingSubs = courseSubs.filter(
                  (s) => s.status === 'PENDING' || Boolean(s.recheckNote)
                );

                return (
                  <Card
                    key={course.id}
                    className="p-6 flex flex-col justify-between border-outline-variant/30 shadow-xs hover:border-primary/40 transition-all bg-surface rounded-2xl"
                  >
                    <div className="space-y-4">
                      {/* Course Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-primary-container text-on-primary-container">
                              {course.code}
                            </span>
                            <span className="text-xs text-text-muted font-medium">
                              {course.term}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-text-main font-display">
                            {course.title}
                          </h3>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-primary block">
                            Lead: {course.instructor}
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {course.enrolledCount} Students Enrolled
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-text-muted leading-relaxed">
                        {course.description}
                      </p>

                      {/* Stats Metric Strip */}
                      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 text-center">
                        <div>
                          <span className="text-[10px] text-text-muted block">Enrolled</span>
                          <span className="font-bold text-text-main text-sm">{course.enrolledCount}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-text-muted block">Labs in Term</span>
                          <span className="font-bold text-text-main text-sm">{course.totalLabs}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-text-muted block">Needs Grading</span>
                          <span className="font-bold text-amber-700 text-sm">{pendingSubs.length}</span>
                        </div>
                      </div>

                      {/* Active Lab Assignments list */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-text-main flex items-center justify-between">
                          <span>Laboratory Modules:</span>
                          <span className="text-[10px] text-text-muted font-normal">
                            {courseAssignments.length} Assignments
                          </span>
                        </h4>
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                          {courseAssignments.length === 0 ? (
                            <p className="text-xs text-text-muted italic">No active lab modules.</p>
                          ) : (
                            courseAssignments.map((asg) => (
                              <div
                                key={asg.id}
                                className="p-2 rounded-lg bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-between text-xs"
                              >
                                <div className="min-w-0 pr-2">
                                  <span className="font-semibold text-text-main block truncate">
                                    {asg.title}
                                  </span>
                                  <span className="text-[10px] text-text-muted">
                                    Max: {asg.totalMarks} pts • {asg.problemIds?.length || 1} Problem(s)
                                  </span>
                                </div>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                    asg.status === 'ACTIVE'
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {asg.status}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-5 pt-4 border-t border-outline-variant/20 flex items-center justify-between gap-2">
                      <Link href={`/ta/grading?courseId=${course.id}`} className="flex-1">
                        <Button
                          size="sm"
                          variant="primary"
                          className="w-full justify-center"
                          icon="fact_check"
                        >
                          Grading Queue ({pendingSubs.length})
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </TAAppShell>
    </TARoleGuard>
  );
}