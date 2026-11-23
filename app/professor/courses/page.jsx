'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';

export default function ProfessorCoursesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Single Student Enrollment Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  
  // Filtering states for the student list
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterSem, setFilterSem] = useState('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function fetchCoursesAndStudents() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/courses.php`, {
          headers: getAuthHeaders()
        });
        
        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }

        const textResponse = await res.text();
        const result = JSON.parse(textResponse);

        if (result.status === 'success') {
          setCourses(result.data.courses || []);
          setAllStudents(result.data.students || []);
          if (result.data.courses?.length > 0) {
            setSelectedCourseId(result.data.courses[0].id.toString());
          }
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load courses', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCoursesAndStudents();
  }, [router]);

  const handleOpenAddStudent = (targetCourseId) => {
    if (targetCourseId) setSelectedCourseId(targetCourseId.toString());
    setSelectedStudentId('');
    setFilterDept('ALL');
    setFilterSem('ALL');
    setShowAddStudentModal(true);
  };

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId) {
      alert("Please select a valid course and student.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/courses.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          course_id: parseInt(selectedCourseId),
          student_id: parseInt(selectedStudentId)
        })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        // Update local courses state with new count
        setCourses((prev) =>
          prev.map((c) =>
            c.id.toString() === selectedCourseId ? { ...c, enrolledCount: result.data.enrolledCount } : c
          )
        );

        const targetCourse = courses.find((c) => c.id.toString() === selectedCourseId);
        const targetStudent = allStudents.find((s) => s.id.toString() === selectedStudentId);
        
        setShowAddStudentModal(false);
        setToastMsg(`Successfully enrolled ${targetStudent?.name || 'student'} into ${targetCourse?.code || 'course'}!`);
        setTimeout(() => setToastMsg(''), 4000);
      } else {
        alert(result.message); // Will show "already enrolled" if applicable
      }
    } catch (err) {
      console.error('Failed to enroll student', err);
    } finally {
      setIsSubmitting(false);
    }
  };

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

  // Filter students based on modal selections
  const filteredStudents = allStudents.filter((s) => {
    const matchDept = filterDept === 'ALL' || s.department === filterDept;
    const matchSem = filterSem === 'ALL' || s.sem?.toString() === filterSem;
    return matchDept && matchSem;
  });

  // Generate unique department list for the filter dropdown
  const availableDepartments = [...new Set(allStudents.map(s => s.department).filter(Boolean))];

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Course Management"
        subtitle="Manage assigned course sections, laboratory curricula, and student rosters"
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon="person_add"
              onClick={() => handleOpenAddStudent(courses[0]?.id)}
              disabled={courses.length === 0}
            >
              Enroll Student
            </Button>
            <Link href="/professor/assignments/new">
              <Button size="sm" variant="primary" icon="add">
                New Lab Assignment
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-700 text-lg">check_circle</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-emerald-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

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

          {courses.length === 0 ? (
            <Card className="p-12 text-center text-text-muted flex flex-col items-center">
              <span className="material-symbols-outlined text-4xl mb-3 text-text-muted/50">school</span>
              <p>You are not currently assigned to any active courses.</p>
            </Card>
          ) : (
            /* Courses Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCourses.map((course) => {
                return (
                  <Card
                    key={course.id}
                    className="p-6 flex flex-col justify-between hover:border-primary/40 transition-all hover:shadow-md"
                  >
                    <div>
                      {/* Header Pill & Term */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-3 py-1 rounded-lg bg-primary-container text-on-primary-container font-mono font-bold text-xs tracking-wider">
                            {course.code}
                          </span>
                          {course.courseType === 'MINOR' && (
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                              Minor Track
                            </span>
                          )}
                          <span className="text-xs font-semibold text-text-muted">
                            {course.term}
                          </span>
                        </div>
                      </div>

                      {/* Course Title & Description */}
                      <h3 className="font-display font-bold text-lg text-text-main">
                        {course.title}
                      </h3>
                      {course.minorTrack && (
                        <p className="text-xs text-purple-700 font-semibold mt-0.5">
                          {course.minorTrack}
                        </p>
                      )}
                      <p className="text-xs text-text-muted mt-2 leading-relaxed line-clamp-2">
                        {course.description}
                      </p>

                      {/* Statistics Row */}
                      <div className="grid grid-cols-2 gap-3 my-5 py-4 px-3 bg-surface-container-low rounded-xl border border-outline-variant/30">
                        <div className="flex flex-col items-center text-center">
                          <span className="text-[11px] text-text-muted">Enrolled</span>
                          <span className="text-base font-bold text-text-main mt-0.5">
                            {course.enrolledCount} / {course.capacity}
                          </span>
                        </div>
                        <div className="flex flex-col items-center text-center border-l border-outline-variant/30">
                          <span className="text-[11px] text-text-muted">Class Avg</span>
                          <span className="text-base font-bold text-emerald-700 mt-0.5">
                            {course.currentAverageGrade}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3 flex-wrap">
                      <div className="text-xs text-text-muted flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>Active Course</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="person_add"
                          onClick={() => handleOpenAddStudent(course.id)}
                          title={`Enroll student into ${course.code}`}
                        >
                          Add Student
                        </Button>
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
          )}

          {/* Add Student to Course Modal */}
          {showAddStudentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">
                      person_add
                    </span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Enroll Student in Course
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowAddStudentModal(false)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleEnrollStudent} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Target Course *
                    </label>
                    <select
                      value={selectedCourseId}
                      onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-semibold text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id.toString()}>
                          {c.code} — {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-3 rounded-xl border border-outline-variant/30">
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Filter by Department
                      </label>
                      <select
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-outline-variant/40 rounded-lg text-xs font-medium text-text-main outline-none focus:ring-1 focus:ring-primary/40"
                      >
                        <option value="ALL">All Departments</option>
                        {availableDepartments.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Filter by Semester
                      </label>
                      <select
                        value={filterSem}
                        onChange={(e) => setFilterSem(e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-outline-variant/40 rounded-lg text-xs font-medium text-text-main outline-none focus:ring-1 focus:ring-primary/40"
                      >
                        <option value="ALL">All Semesters</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                          <option key={s} value={s.toString()}>Semester {s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Select Student *
                    </label>
                    <select
                      required
                      value={selectedStudentId}
                      onChange={(e) => setSelectedStudentId(e.target.value)}
                      size={5}
                      className="w-full px-2 py-2 bg-white border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="" disabled className="text-text-muted italic bg-surface p-1">
                        -- Select a student from the list below --
                      </option>
                      {filteredStudents.length === 0 && (
                        <option disabled className="text-error p-1">No students match filters</option>
                      )}
                      {filteredStudents.map((student) => (
                        <option key={student.id} value={student.id.toString()} className="p-1 border-b border-outline-variant/10 hover:bg-primary/5 cursor-pointer">
                          {student.name} ({student.rollNo || 'No ID'}) - Sem {student.sem || '?'}
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-text-muted mt-1 text-right">
                      Showing {filteredStudents.length} students
                    </p>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddStudentModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon="person_add"
                      disabled={isSubmitting || !selectedStudentId}
                    >
                      {isSubmitting ? 'Enrolling...' : 'Enroll Selected Student'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}