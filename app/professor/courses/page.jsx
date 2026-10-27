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

  // Single Student Enrollment Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentDept, setStudentDept] = useState('Computer Science & Engineering');
  const [studentStatus, setStudentStatus] = useState('ACTIVE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [cList, aList] = await Promise.all([
          courseService.getAllCourses(),
          assignmentService.getAllAssignments(),
        ]);
        setCourses(cList);
        setAssignments(aList);
        if (cList.length > 0) {
          setSelectedCourseId(cList[0].id);
        }
      } catch (err) {
        console.error('Failed to load courses', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleOpenAddStudent = (targetCourseId) => {
    if (targetCourseId) setSelectedCourseId(targetCourseId);
    setShowAddStudentModal(true);
  };

  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim() || !selectedCourseId) return;

    setIsSubmitting(true);
    try {
      const res = await courseService.addStudentToCourse(selectedCourseId, {
        name: studentName,
        email: studentEmail,
        studentId: studentId || undefined,
        department: studentDept,
        status: studentStatus,
        completedLabs: 0,
        totalLabs: 10,
        averageGrade: 0,
      });

      // Update local courses state with new count
      setCourses((prev) =>
        prev.map((c) =>
          c.id === selectedCourseId ? { ...c, enrolledCount: res.enrolledCount } : c
        )
      );

      const targetCourse = courses.find((c) => c.id === selectedCourseId);
      setShowAddStudentModal(false);
      setStudentName('');
      setStudentEmail('');
      setStudentId('');
      setToastMsg(`Successfully enrolled ${studentName} into ${targetCourse?.code || 'course'}!`);
      setTimeout(() => setToastMsg(''), 4000);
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
                  <div className="pt-4 border-t border-outline-variant/30 flex items-center justify-between gap-3 flex-wrap">
                    <div className="text-xs text-text-muted flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span>{activeLabs.length} Active Lab{activeLabs.length !== 1 ? 's' : ''}</span>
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

                <form onSubmit={handleEnrollStudent} className="space-y-3.5 text-xs">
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
                        <option key={c.id} value={c.id}>
                          {c.code} — {c.title} ({c.courseType === 'MINOR' ? 'Minor' : 'Major'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jordan Hayes"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      University Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. j.hayes@university.edu"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Student ID / Roll No.
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. CS-352"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono uppercase text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Standing Status
                      </label>
                      <select
                        value={studentStatus}
                        onChange={(e) => setStudentStatus(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="ACTIVE">Active (Good Standing)</option>
                        <option value="WARNING">Academic Warning</option>
                        <option value="AT_RISK">At Risk</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Academic Department
                    </label>
                    <select
                      value={studentDept}
                      onChange={(e) => setStudentDept(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                      <option value="Artificial Intelligence & Data Science">Artificial Intelligence &amp; Data Science</option>
                      <option value="Cyber Security & Systems">Cyber Security &amp; Systems</option>
                      <option value="Information Technology">Information Technology</option>
                    </select>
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
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Enrolling...' : 'Enroll Student'}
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

