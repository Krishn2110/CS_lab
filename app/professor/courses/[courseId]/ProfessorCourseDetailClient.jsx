'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';

export default function ProfessorCourseDetailClient() {
  const router = useRouter();
  const params = useParams();

  const [courseId, setCourseId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [staffList, setStaffList] = useState([]); 
  const [activeTab, setActiveTab] = useState('assignments'); // 'assignments' | 'roster' | 'staff'

  // Single Student Addition Modal States
  const [showAddSingleStudentModal, setShowAddSingleStudentModal] = useState(false);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [filterDept, setFilterDept] = useState('ALL');
  const [filterSem, setFilterSem] = useState('ALL');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [isSubmittingSingleStudent, setIsSubmittingSingleStudent] = useState(false);
  
  // TA Addition Modal States
  const [showAddTAModal, setShowAddTAModal] = useState(false);
  const [availableTAs, setAvailableTAs] = useState([]);
  const [selectedTAId, setSelectedTAId] = useState('');
  const [isSubmittingTA, setIsSubmittingTA] = useState(false);

  const [importNotification, setImportNotification] = useState('');

  // Resolve the real course ID from the browser URL when Apache serves the static "shell" page
  useEffect(() => {
    const segments = window.location.pathname.replace(/\/+$/, '').split('/');
    const urlId = segments[segments.length - 1];
    const paramId = params?.courseId || params?.id;

    const resolvedId = urlId && urlId !== 'shell' ? urlId : paramId;

    if (resolvedId && resolvedId !== 'shell') {
      setCourseId(resolvedId);
    } else {
      setLoading(false);
    }
  }, [params?.courseId, params?.id]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchCourseData = useCallback(async () => {
    if (!courseId || courseId === 'shell') return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/course-detail.php?course_id=${courseId}`, {
        headers: getAuthHeaders()
      });
      
      if (res.status === 401 || res.status === 403) {
        router.push('/login');
        return;
      }
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        setCourse(result.data.course);
        setAssignments(result.data.assignments || []);
        setStudents(result.data.students || []);
        setAvailableStudents(result.data.availableStudents || []);
        setStaffList(result.data.staff || []);
        setAvailableTAs(result.data.availableTAs || []);
      } else {
        console.error(result.message);
      }
    } catch (err) {
      console.error('Failed to load course details', err);
    } finally {
      setLoading(false);
    }
  }, [courseId, router]);

  useEffect(() => {
    fetchCourseData();
  }, [fetchCourseData]);

  // --- Student Management ---
  const handleOpenAddStudent = () => {
    setSelectedStudentId('');
    setFilterDept('ALL');
    setFilterSem('ALL');
    setShowAddSingleStudentModal(true);
  };

  const handleAddSingleStudent = async (e) => {
    e.preventDefault();
    if (!selectedStudentId || !course) return;

    setIsSubmittingSingleStudent(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/course-detail.php?action=enroll&course_id=${course.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ student_id: parseInt(selectedStudentId) })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        const targetStudent = availableStudents.find((s) => s.id.toString() === selectedStudentId);
        await fetchCourseData();
        setShowAddSingleStudentModal(false);
        setImportNotification(`Successfully enrolled ${targetStudent?.name || 'student'} into ${course.code}!`);
        setTimeout(() => setImportNotification(''), 4500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to add student to course', err);
    } finally {
      setIsSubmittingSingleStudent(false);
    }
  };

  const handleRemoveStudent = async (stuId, stuName) => {
    if (!course) return;
    if (!confirm(`Are you sure you want to remove ${stuName} from ${course.code}?`)) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/course-detail.php?action=remove_student&course_id=${course.id}&student_id=${stuId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        await fetchCourseData();
        setImportNotification(`Removed ${stuName} from ${course.code}.`);
        setTimeout(() => setImportNotification(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to remove student', err);
    }
  };

  // --- TA Management ---
  const handleOpenAddTA = () => {
    setSelectedTAId('');
    setShowAddTAModal(true);
  };

  const handleAssignTA = async (e) => {
    e.preventDefault();
    if (!selectedTAId || !course) return;

    setIsSubmittingTA(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/course-detail.php?action=assign_ta&course_id=${course.id}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ta_id: parseInt(selectedTAId) })
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        const targetTA = availableTAs.find((t) => t.id.toString() === selectedTAId);
        await fetchCourseData();
        setShowAddTAModal(false);
        setImportNotification(`Successfully assigned ${targetTA?.name || 'TA'} to ${course.code}!`);
        setTimeout(() => setImportNotification(''), 4500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to assign TA', err);
    } finally {
      setIsSubmittingTA(false);
    }
  };

  const handleRemoveTA = async (taId, taName) => {
    if (!course) return;
    if (!confirm(`Are you sure you want to remove ${taName} from the teaching staff of ${course.code}?`)) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/course-detail.php?action=remove_ta&course_id=${course.id}&ta_id=${taId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      
      const textResponse = await res.text();
      const result = JSON.parse(textResponse);

      if (result.status === 'success') {
        await fetchCourseData();
        setImportNotification(`Removed ${taName} from ${course.code} staff.`);
        setTimeout(() => setImportNotification(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('Failed to remove TA', err);
    }
  };

  const handleExportRoster = () => {
    if (students.length === 0) return;
    const header = 'Name,Email,StudentId,CompletedLabs,TotalLabs,AverageGrade,Status\n';
    const rows = students
      .map(
        (s) =>
          `"${s.name}","${s.email}","${s.studentId}",${s.completedLabs || 0},${s.totalLabs || 10},${s.averageGrade || 0},"${s.status || 'ACTIVE'}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${course?.code || 'course'}_student_roster.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Course Hub" subtitle="Loading course information...">
          <LoadingState message="Fetching course data and enrolled student roster..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  if (!course) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Course Not Found" subtitle="Course could not be loaded">
          <Card className="p-8 text-center">
            <h2 className="text-lg font-bold text-text-main">Course not found</h2>
            <p className="text-sm text-text-muted mt-2">
              The requested course ID &quot;{courseId || ''}&quot; does not exist.
            </p>
            <div className="mt-4">
              <Link href="/professor/courses">
                <Button variant="primary">Return to Courses</Button>
              </Link>
            </div>
          </Card>
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  // Filter students based on modal selections
  const filteredAvailableStudents = availableStudents.filter((s) => {
    const matchDept = filterDept === 'ALL' || s.department === filterDept;
    const matchSem = filterSem === 'ALL' || s.sem?.toString() === filterSem;
    return matchDept && matchSem;
  });

  const uniqueDepartments = [...new Set(availableStudents.map(s => s.department).filter(Boolean))];

  // Filter TAs to exclude ones already assigned to this course
  const unassignedTAs = availableTAs.filter((ta) => !staffList.some(staff => staff.id === ta.id));

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title={`${course.code}: ${course.title}`}
        subtitle={`${course.term} • ${course.department}`}
        actions={
          <div className="flex items-center gap-2">
            <Link href={`/professor/assignments/new?courseId=${course.id}`}>
              <Button size="sm" variant="primary" icon="add_circle">
                Add Lab Assignment
              </Button>
            </Link>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Notification Banner */}
          {importNotification && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-lg">check_circle</span>
                <span>{importNotification}</span>
              </div>
              <button onClick={() => setImportNotification('')} className="text-emerald-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Course Overview Card */}
          <Card className="p-6 bg-surface-container-lowest border border-outline-variant/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-primary-container text-on-primary-container font-mono font-bold text-xs">
                    {course.code}
                  </span>
                  <span className="text-xs text-text-muted font-medium">{course.term}</span>
                </div>
                <h1 className="font-display font-bold text-2xl text-text-main mb-2">
                  {course.title}
                </h1>
                <p className="text-xs text-text-muted leading-relaxed max-w-3xl">
                  {course.description}
                </p>
              </div>

              <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-xl border border-outline-variant/30 shrink-0">
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Enrolled</span>
                  <span className="text-xl font-bold text-text-main mt-0.5">
                    {course.enrolledCount}
                  </span>
                </div>
                <div className="h-8 w-px bg-outline-variant/30" />
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Total Labs</span>
                  <span className="text-xl font-bold text-primary mt-0.5">
                    {assignments.length}
                  </span>
                </div>
                <div className="h-8 w-px bg-outline-variant/30" />
                <div className="flex flex-col items-center px-3">
                  <span className="text-[11px] text-text-muted">Class Avg</span>
                  <span className="text-xl font-bold text-emerald-700 mt-0.5">
                    {course.currentAverageGrade}%
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-4 border-t border-outline-variant/30">
              <button
                onClick={() => setActiveTab('assignments')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'assignments'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">assignment</span>
                <span>Labs &amp; Assignments ({assignments.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('roster')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'roster'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">groups</span>
                <span>Student Roster ({students.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('staff')}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer border ${
                  activeTab === 'staff'
                    ? 'bg-primary text-on-primary border-primary shadow-xs'
                    : 'bg-surface text-text-muted hover:text-text-main hover:bg-surface-container-high border-outline-variant/40'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">support_agent</span>
                <span>TAs &amp; Staff ({staffList.length})</span>
              </button>
            </div>
          </Card>

          {/* TAB 1: Labs & Assignments */}
          {activeTab === 'assignments' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-text-main">
                  Course Lab Assignments &amp; Practice Problems
                </h3>
                <div className="flex items-center gap-2">
                  <Link href={`/professor/assignments/new?courseId=${course.id}&type=practice`}>
                    <Button size="sm" variant="outline" icon="fitness_center">
                      New Practice Problem
                    </Button>
                  </Link>
                  <Link href={`/professor/assignments/new?courseId=${course.id}`}>
                    <Button size="sm" variant="primary" icon="add">
                      New Graded Lab
                    </Button>
                  </Link>
                </div>
              </div>

              {assignments.length === 0 ? (
                <Card className="p-8 text-center text-xs text-text-muted">
                  No assignments created for this course yet. Click &quot;New Graded Lab&quot; or &quot;New Practice Problem&quot; to author curriculum.
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignments.map((asg) => {
                    return (
                      <Card
                        key={asg.id}
                        className={`p-5 flex flex-col justify-between transition-colors ${
                          asg.isPractice
                            ? 'border-emerald-300/60 bg-emerald-50/10 hover:border-emerald-500'
                            : 'hover:border-primary/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            {asg.isPractice ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <span className="material-symbols-outlined text-[13px]">fitness_center</span>
                                <span>Practice (0 Marks)</span>
                              </span>
                            ) : (
                              <Badge variant={asg.status === 'ACTIVE' ? 'success' : 'neutral'}>
                                {asg.status}
                              </Badge>
                            )}
                            <span className="text-xs text-text-muted font-medium">
                              Due: {asg.dueDate}
                            </span>
                          </div>
                          <h4 className="font-semibold text-sm text-text-main">{asg.title}</h4>
                          <p className="text-xs text-text-muted mt-1 line-clamp-2">
                            {asg.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-text-muted">
                            {asg.isPractice ? (
                              <span className="font-semibold text-emerald-700">0 Marks (Ungraded)</span>
                            ) : (
                              <span className="font-semibold text-text-main">{asg.totalMarks} Marks</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!asg.isPractice && (
                              <Link href={`/professor/grading?assignmentId=${asg.id}`}>
                                <Button size="sm" variant="secondary" icon="fact_check">
                                  Submissions
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Student Roster */}
          {activeTab === 'roster' && (
            <Card className="overflow-hidden p-0 border border-outline-variant/30">
              <div className="p-4 bg-surface-container-low border-b border-outline-variant/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-sm text-text-main">Enrolled Students Roster</h3>
                  <p className="text-xs text-text-muted">
                    Individual lab completion metrics and calculated weighted grades ({students.length} students enrolled).
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="primary"
                    icon="person_add"
                    onClick={handleOpenAddStudent}
                  >
                    Add Student
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon="download"
                    onClick={handleExportRoster}
                  >
                    Export CSV
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto w-full max-h-[500px]">
                <table className="w-full min-w-[700px] text-left border-collapse relative">
                  <thead className="sticky top-0 bg-surface z-10">
                    <tr className="bg-surface-container-low/50 border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Labs Completed</th>
                      <th className="py-3 px-4">Average Grade</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Last Active</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/20 text-xs">
                    {students.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center p-8 text-text-muted">
                          No students are currently enrolled in this course.
                        </td>
                      </tr>
                    ) : (
                      students.map((stu) => (
                        <tr key={stu.id} className="hover:bg-surface-container-high/40 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-text-main">
                            <div className="flex flex-col">
                              <span>{stu.name}</span>
                              <span className="text-[10px] text-text-muted font-normal">
                                {stu.email}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-text-muted">{stu.studentId}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-text-main">
                                {stu.completedLabs} / {stu.totalLabs}
                              </span>
                              <div className="w-16 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary rounded-full"
                                  style={{
                                    width: `${stu.totalLabs > 0 ? (stu.completedLabs / stu.totalLabs) * 100 : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-primary">
                            {stu.averageGrade}%
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge
                              variant={
                                stu.status === 'ACTIVE'
                                  ? 'success'
                                  : stu.status === 'WARNING'
                                  ? 'warning'
                                  : 'error'
                              }
                            >
                              {stu.status}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 text-text-muted">{stu.lastActive}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveStudent(stu.id, stu.name)}
                              className="p-1.5 rounded-lg text-text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title={`Remove ${stu.name} from course`}
                            >
                              <span className="material-symbols-outlined text-[17px]">person_remove</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* TAB 3: Staff & Teaching Assistants */}
          {activeTab === 'staff' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staffList.length === 0 ? (
                <Card className="p-8 text-center text-xs text-text-muted col-span-full">
                  No staff members or TAs are assigned to this course.
                </Card>
              ) : (
                staffList.map((staffMember) => {
                  const initials = staffMember.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
                  const isProf = staffMember.courseRole === 'PROFESSOR';
                  
                  return (
                    <Card key={staffMember.id} className="p-5 flex items-start gap-4 relative group">
                      <div className={`w-12 h-12 rounded-xl text-white flex items-center justify-center font-bold text-lg shrink-0 ${isProf ? 'bg-primary' : 'bg-secondary'}`}>
                        {initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm text-text-main">{staffMember.name}</h4>
                          <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${isProf ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-sky-100 text-sky-800'}`}>
                            {isProf ? 'Instructor' : 'Teaching Assistant'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted mt-0.5">{staffMember.email}</p>
                      </div>

                      {/* Remove TA Button (appears on hover, prevents removing professors) */}
                      {!isProf && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTA(staffMember.id, staffMember.name)}
                          className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100"
                          title={`Remove ${staffMember.name}`}
                        >
                          <span className="material-symbols-outlined text-[17px]">person_remove</span>
                        </button>
                      )}
                    </Card>
                  );
                })
              )}

              <Card 
                onClick={handleOpenAddTA}
                className="p-5 flex items-start gap-4 border-dashed bg-surface-container-lowest/50 text-center flex-col justify-center text-text-muted cursor-pointer hover:bg-surface-container-low transition-colors min-h-[100px]"
              >
                <span className="material-symbols-outlined text-3xl mx-auto">add</span>
                <span className="text-sm font-semibold mx-auto">Assign a Teaching Assistant</span>
              </Card>
            </div>
          )}

          {/* Add Single Student Modal */}
          {showAddSingleStudentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">person_add</span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Enroll Student in {course.code}
                    </h3>
                  </div>
                  <button onClick={() => setShowAddSingleStudentModal(false)} className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container">
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleAddSingleStudent} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-3 rounded-xl border border-outline-variant/30">
                    <div>
                      <label className="block font-semibold text-text-main mb-1">Filter by Department</label>
                      <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="w-full px-2 py-1.5 bg-white border border-outline-variant/40 rounded-lg text-xs font-medium text-text-main outline-none focus:ring-1 focus:ring-primary/40">
                        <option value="ALL">All Departments</option>
                        {uniqueDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-text-main mb-1">Filter by Semester</label>
                      <select value={filterSem} onChange={(e) => setFilterSem(e.target.value)} className="w-full px-2 py-1.5 bg-white border border-outline-variant/40 rounded-lg text-xs font-medium text-text-main outline-none focus:ring-1 focus:ring-primary/40">
                        <option value="ALL">All Semesters</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s.toString()}>Semester {s}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">Select Student *</label>
                    <select required value={selectedStudentId} onChange={(e) => setSelectedStudentId(e.target.value)} size={5} className="w-full px-2 py-2 bg-white border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="" disabled className="text-text-muted italic bg-surface p-1">-- Select a student --</option>
                      {filteredAvailableStudents.length === 0 && <option disabled className="text-error p-1">No students match filters</option>}
                      {filteredAvailableStudents.map((student) => {
                        const isEnrolled = students.some(s => s.id === student.id);
                        return (
                          <option key={student.id} value={student.id.toString()} disabled={isEnrolled} className={`p-1 border-b border-outline-variant/10 ${isEnrolled ? 'bg-gray-50 text-gray-400' : 'hover:bg-primary/5 cursor-pointer'}`}>
                            {student.name} ({student.rollNo || 'No ID'}) {isEnrolled ? '- Already Enrolled' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddSingleStudentModal(false)}>Cancel</Button>
                    <Button type="submit" variant="primary" size="sm" icon="person_add" disabled={isSubmittingSingleStudent || !selectedStudentId}>
                      {isSubmittingSingleStudent ? 'Enrolling...' : 'Enroll Selected Student'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Add TA Modal */}
          {showAddTAModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-xl">assignment_ind</span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Assign TA to {course.code}
                    </h3>
                  </div>
                  <button onClick={() => setShowAddTAModal(false)} className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container">
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleAssignTA} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1">Select Teaching Assistant *</label>
                    <select required value={selectedTAId} onChange={(e) => setSelectedTAId(e.target.value)} size={5} className="w-full px-2 py-2 bg-white border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20">
                      <option value="" disabled className="text-text-muted italic bg-surface p-1">-- Select an available TA --</option>
                      {unassignedTAs.length === 0 && <option disabled className="text-error p-1">No available TAs left to assign</option>}
                      {unassignedTAs.map((ta) => (
                        <option key={ta.id} value={ta.id.toString()} className="p-1.5 border-b border-outline-variant/10 hover:bg-primary/5 cursor-pointer">
                          {ta.name} ({ta.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddTAModal(false)}>Cancel</Button>
                    <Button type="submit" variant="primary" size="sm" icon="check_circle" disabled={isSubmittingTA || !selectedTAId}>
                      {isSubmittingTA ? 'Assigning...' : 'Assign Selected TA'}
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