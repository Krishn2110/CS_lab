'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';
import { parseStudentCSV, downloadStudentCSVTemplate } from '@/lib/utils/csvParser';

export default function ProfessorCourseDetailClient() {
  const params = useParams();
  const courseId = params?.courseId;

  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [activeTab, setActiveTab] = useState('assignments'); // 'assignments' | 'roster' | 'staff'

  // CSV Upload Modal States
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [parsedStudents, setParsedStudents] = useState([]);
  const [uploadErrors, setUploadErrors] = useState([]);
  const [isImporting, setIsImporting] = useState(false);
  const [importNotification, setImportNotification] = useState('');

  // Single Student Addition Modal States
  const [showAddSingleStudentModal, setShowAddSingleStudentModal] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentId, setNewStudentId] = useState('');
  const [newStudentDept, setNewStudentDept] = useState('Computer Science & Engineering');
  const [newStudentStatus, setNewStudentStatus] = useState('ACTIVE');
  const [isSubmittingSingleStudent, setIsSubmittingSingleStudent] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        const result = parseStudentCSV(text);
        setParsedStudents(result.students);
        setUploadErrors(result.errors);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmBulkEnrollment = async () => {
    if (parsedStudents.length === 0 || !course) return;
    setIsImporting(true);
    try {
      const res = await courseService.bulkEnrollStudents(course.id, parsedStudents);
      setStudents(res.roster);
      setCourse((prev) => ({ ...prev, enrolledCount: res.enrolledCount }));
      setShowUploadModal(false);
      setParsedStudents([]);
      setUploadErrors([]);
      setImportNotification(`Successfully enrolled ${res.addedCount} students into ${course.code}!`);
      setTimeout(() => setImportNotification(''), 4500);
    } catch (err) {
      console.error('Failed to enroll students', err);
    } finally {
      setIsImporting(false);
    }
  };

  const handleAddSingleStudent = async (e) => {
    e.preventDefault();
    if (!newStudentName.trim() || !newStudentEmail.trim() || !course) return;

    setIsSubmittingSingleStudent(true);
    try {
      const res = await courseService.addStudentToCourse(course.id, {
        name: newStudentName,
        email: newStudentEmail,
        studentId: newStudentId || undefined,
        department: newStudentDept,
        status: newStudentStatus,
        completedLabs: 0,
        totalLabs: course.totalLabs || 10,
        averageGrade: 0,
      });

      setStudents(res.roster);
      setCourse((prev) => ({ ...prev, enrolledCount: res.enrolledCount }));
      setShowAddSingleStudentModal(false);
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentId('');
      setImportNotification(`Successfully added ${newStudentName} to ${course.code}!`);
      setTimeout(() => setImportNotification(''), 4500);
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
      const res = await courseService.removeStudentFromCourse(course.id, stuId);
      setStudents(res.roster);
      setCourse((prev) => ({ ...prev, enrolledCount: res.enrolledCount }));
      setImportNotification(`Removed ${stuName} from ${course.code}.`);
      setTimeout(() => setImportNotification(''), 3500);
    } catch (err) {
      console.error('Failed to remove student', err);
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

  useEffect(() => {
    async function loadData() {
      if (!courseId) return;
      try {
        const [c, asgList, studentList] = await Promise.all([
          courseService.getCourseById(courseId),
          assignmentService.getAssignmentsByCourseId(courseId),
          courseService.getCourseStudents(courseId),
        ]);
        setCourse(c);
        setAssignments(asgList || []);
        setStudents(studentList || []);
      } catch (err) {
        console.error('Failed to load course details', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [courseId]);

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
                <span>TAs &amp; Staff</span>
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
                    const isPractice = Boolean(asg.isPractice || asg.totalMarks === 0);

                    return (
                      <Card
                        key={asg.id}
                        className={`p-5 flex flex-col justify-between transition-colors ${
                          isPractice
                            ? 'border-emerald-300/60 bg-emerald-50/10 hover:border-emerald-500'
                            : 'hover:border-primary/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            {isPractice ? (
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
                            <span>{asg.problemIds?.length || 1} Problems</span>
                            <span>•</span>
                            {isPractice ? (
                              <span className="font-semibold text-emerald-700">0 Marks (Ungraded)</span>
                            ) : (
                              <span className="font-semibold text-text-main">{asg.totalMarks} Marks</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {!isPractice && (
                              <Link href={`/professor/grading?assignmentId=${asg.id}`}>
                                <Button size="sm" variant="secondary" icon="fact_check">
                                  Submissions
                                </Button>
                              </Link>
                            )}
                            <Link href={`/student/courses/${course.id}/assignments/${asg.id}/ide?problemId=${asg.problemIds?.[0] || 'prob-two-sum'}`}>
                              <Button size="sm" variant="outline" icon="terminal">
                                Preview IDE
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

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
                    onClick={() => setShowAddSingleStudentModal(true)}
                  >
                    Add Student
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon="upload_file"
                    onClick={() => setShowUploadModal(true)}
                  >
                    Upload CSV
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

              <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[700px] text-left border-collapse">
                  <thead>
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
                    {students.map((stu) => (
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
                                  width: `${(stu.completedLabs / stu.totalLabs) * 100}%`,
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
                            onClick={() => handleRemoveStudent(stu.id || stu.studentId, stu.name)}
                            className="p-1.5 rounded-lg text-text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title={`Remove ${stu.name} from course`}
                          >
                            <span className="material-symbols-outlined text-[17px]">person_remove</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* TAB 3: Staff & Teaching Assistants */}
          {activeTab === 'staff' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-lg shrink-0">
                  SJ
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-text-main">Sarah Jenkins</h4>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                      Lead TA
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">s.jenkins@cs.edu</p>
                  <p className="text-xs text-text-muted mt-2">
                    Responsible for grading sections A &amp; B, automated test verification, and office hours on Tuesdays &amp; Thursdays 3-5 PM.
                  </p>
                </div>
              </Card>

              <Card className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-bold text-lg shrink-0">
                  AV
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-text-main">Prof. Arthur Vance</h4>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed">
                      Instructor
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">vance@cs.edu</p>
                  <p className="text-xs text-text-muted mt-2">
                    Primary course instructor. Office: Turing Hall 412. Office hours Wednesdays 2-4 PM.
                  </p>
                </div>
              </Card>
            </div>
          )}

          {/* Upload Students CSV Modal */}
          {showUploadModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">
                      upload_file
                    </span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Add Students to {course.code} via CSV
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setShowUploadModal(false);
                      setParsedStudents([]);
                      setUploadErrors([]);
                    }}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
                    <div>
                      <span className="font-semibold text-text-main block">
                        Need the standardized CSV structure?
                      </span>
                      <span className="text-[11px] text-text-muted">
                        Headers: Name, Email, StudentId, Department
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon="download"
                      onClick={() => downloadStudentCSVTemplate(`${course.code}_student_template.csv`)}
                    >
                      Download Template
                    </Button>
                  </div>

                  {/* File Selector */}
                  <div className="p-4 border-2 border-dashed border-outline-variant/50 rounded-xl text-center bg-surface-container-lowest/60 hover:bg-surface-container-lowest transition-colors">
                    <input
                      type="file"
                      id="roster-csv-upload"
                      accept=".csv,text/csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="roster-csv-upload"
                      className="flex flex-col items-center justify-center cursor-pointer gap-1.5"
                    >
                      <span className="material-symbols-outlined text-3xl text-primary">
                        cloud_upload
                      </span>
                      <span className="font-semibold text-text-main">
                        Click to select CSV roster file
                      </span>
                      <span className="text-[11px] text-text-muted">
                        Supported file format: .csv
                      </span>
                    </label>
                  </div>

                  {/* Errors if any */}
                  {uploadErrors.length > 0 && (
                    <div className="p-3 rounded-xl bg-error-container/20 border border-error/30 text-error space-y-1">
                      <span className="font-bold block">CSV Parsing Warnings:</span>
                      {uploadErrors.map((err, i) => (
                        <p key={i} className="text-[11px]">
                          • {err}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Parsed Preview Table */}
                  {parsedStudents.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text-main">
                          Parsed Student Candidates ({parsedStudents.length})
                        </span>
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          Ready for Enrollment
                        </span>
                      </div>
                      <div className="max-h-48 overflow-y-auto border border-outline-variant/30 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface-container-low text-[10px] text-text-muted uppercase font-bold sticky top-0">
                            <tr>
                              <th className="p-2">Name</th>
                              <th className="p-2">Email</th>
                              <th className="p-2">Student ID</th>
                              <th className="p-2">Department</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant/20 font-mono text-[11px]">
                            {parsedStudents.map((s, idx) => (
                              <tr key={idx} className="hover:bg-primary/5">
                                <td className="p-2 font-sans font-medium text-text-main">{s.name}</td>
                                <td className="p-2 text-text-muted">{s.email}</td>
                                <td className="p-2">{s.studentId}</td>
                                <td className="p-2 font-sans text-text-muted truncate max-w-[120px]">{s.department}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowUploadModal(false);
                      setParsedStudents([]);
                      setUploadErrors([]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon="group_add"
                    disabled={parsedStudents.length === 0 || isImporting}
                    onClick={handleConfirmBulkEnrollment}
                  >
                    {isImporting
                      ? 'Enrolling...'
                      : `Enroll ${parsedStudents.length} Students`}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Add Single Student Modal */}
          {showAddSingleStudentModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">
                      person_add
                    </span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Add Student to {course.code}
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowAddSingleStudentModal(false)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleAddSingleStudent} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Maya Lin"
                      value={newStudentName}
                      onChange={(e) => setNewStudentName(e.target.value)}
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
                      placeholder="e.g. m.lin@university.edu"
                      value={newStudentEmail}
                      onChange={(e) => setNewStudentEmail(e.target.value)}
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
                        placeholder="e.g. CS-340"
                        value={newStudentId}
                        onChange={(e) => setNewStudentId(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono uppercase text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Initial Standing
                      </label>
                      <select
                        value={newStudentStatus}
                        onChange={(e) => setNewStudentStatus(e.target.value)}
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
                      value={newStudentDept}
                      onChange={(e) => setNewStudentDept(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="Computer Science & Engineering">Computer Science &amp; Engineering</option>
                      <option value="Artificial Intelligence & Data Science">Artificial Intelligence &amp; Data Science</option>
                      <option value="Cyber Security & Systems">Cyber Security &amp; Systems</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Electrical & Computer Engineering">Electrical &amp; Computer Engineering</option>
                    </select>
                  </div>

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddSingleStudentModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon="person_add"
                      disabled={isSubmittingSingleStudent}
                    >
                      {isSubmittingSingleStudent ? 'Enrolling...' : 'Enroll Student'}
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
