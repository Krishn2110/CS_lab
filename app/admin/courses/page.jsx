'use client';

import React, { useEffect, useState } from 'react';
import { AdminRoleGuard } from '@/components/admin/layout/AdminRoleGuard';
import { AdminAppShell } from '@/components/admin/layout/AdminAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { adminService } from '@/lib/services/adminService';
import { AVAILABLE_TAS } from '@/lib/mock-data/users';

const FACULTY_LIST = [
  'Prof. Arthur Vance',
  'Prof. Marcus Thorne',
  'Dr. Clara Sterling',
  'Prof. Jonathan Lin',
];

export default function AdminCoursesPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [editingStaffCourseId, setEditingStaffCourseId] = useState(null);
  const [selectedInstructor, setSelectedInstructor] = useState('');
  const [selectedTAs, setSelectedTAs] = useState([]);
  const [toastMsg, setToastMsg] = useState('');

  // Add Course Modal
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newInstructor, setNewInstructor] = useState('Prof. Arthur Vance');
  const [newDescription, setNewDescription] = useState('');
  const [newCapacity, setNewCapacity] = useState('60');
  const [newCourseType, setNewCourseType] = useState('MAJOR'); // 'MAJOR' | 'MINOR'
  const [newMinorTrack, setNewMinorTrack] = useState('Minor in Artificial Intelligence & Data');
  const [activeCourseTab, setActiveCourseTab] = useState('ALL'); // 'ALL' | 'MAJOR' | 'MINOR'

  useEffect(() => {
    async function loadData() {
      try {
        const cList = await courseService.getAllCourses();
        // Enrich with TA assignments default mapping if not present
        const enriched = cList.map((c) => ({
          ...c,
          assignedTAs:
            c.assignedTAs ||
            (c.code === 'CS301'
              ? ['Sarah Jenkins (TA)', 'Alex Chen (TA)']
              : c.code === 'CS405'
              ? ['Sarah Jenkins (TA)', 'Priya Patel (TA)']
              : c.code === 'CS210'
              ? ['David Kim (TA)']
              : ['Sarah Jenkins (TA)']),
        }));
        setCourses(enriched);
      } catch (err) {
        console.error('Failed to load courses', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleOpenStaffModal = (course) => {
    setEditingStaffCourseId(course.id);
    setSelectedInstructor(course.instructor);
    setSelectedTAs(course.assignedTAs || []);
  };

  const handleToggleTA = (taName) => {
    setSelectedTAs((prev) =>
      prev.includes(taName) ? prev.filter((t) => t !== taName) : [...prev, taName]
    );
  };

  const handleSaveStaffing = async () => {
    const targetCourse = courses.find((c) => c.id === editingStaffCourseId);
    if (!targetCourse) return;

    try {
      const updatedCourses = courses.map((c) => {
        if (c.id === editingStaffCourseId) {
          return {
            ...c,
            instructor: selectedInstructor,
            assignedTAs: selectedTAs,
          };
        }
        return c;
      });
      setCourses(updatedCourses);

      await adminService.logAuditEvent({
        action: 'Course Staff Updated',
        actor: 'Admin',
        category: 'COURSE',
        severity: 'INFO',
        details: `Updated staffing for ${targetCourse.code}: Lead ${selectedInstructor}, TAs: ${selectedTAs.join(', ')}.`,
      });

      setEditingStaffCourseId(null);
      setToastMsg(`Staffing updated for ${targetCourse.code}.`);
      setTimeout(() => setToastMsg(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCode.trim() || !newTitle.trim()) return;

    const newCourseObj = {
      id: `course-${newCode.toLowerCase().replace(/\s+/g, '')}`,
      code: newCode.trim().toUpperCase(),
      title: newTitle.trim(),
      instructor: newInstructor,
      term: 'Fall 2026',
      department: 'Department of Computer Science',
      enrolledCount: Number(newCapacity) || 45,
      description: newDescription.trim() || 'Laboratory course curriculum.',
      assignedTAs: ['Sarah Jenkins (TA)'],
      completedLabs: 0,
      totalLabs: 10,
      currentAverageGrade: 90,
      courseType: newCourseType,
      minorTrack: newCourseType === 'MINOR' ? newMinorTrack : undefined,
      colorVariant: newCourseType === 'MINOR' ? 'secondary' : 'primary',
    };

    // Save to courseService storage
    await courseService.createCourse(newCourseObj);

    setCourses((prev) => [newCourseObj, ...prev]);
    setShowAddCourse(false);
    setNewCode('');
    setNewTitle('');
    setNewDescription('');
    setNewCourseType('MAJOR');

    await adminService.logAuditEvent({
      action: `${newCourseType === 'MINOR' ? 'Minor' : 'Major'} Course Section Created`,
      actor: 'Admin',
      category: 'COURSE',
      severity: 'SUCCESS',
      details: `Created new ${newCourseType.toLowerCase()} course section ${newCourseObj.code}: ${newCourseObj.title}.`,
    });

    setToastMsg(`${newCourseType === 'MINOR' ? 'Minor' : 'Major'} course section ${newCourseObj.code} created.`);
    setTimeout(() => setToastMsg(''), 3500);
  };

  if (loading) {
    return (
      <AdminRoleGuard>
        <AdminAppShell title="Courses &amp; Staffing" subtitle="Loading sections...">
          <LoadingState message="Fetching academic course sections..." />
        </AdminAppShell>
      </AdminRoleGuard>
    );
  }

  const displayedCourses = courses.filter((c) => {
    if (activeCourseTab === 'MAJOR') return c.courseType !== 'MINOR';
    if (activeCourseTab === 'MINOR') return c.courseType === 'MINOR';
    return true;
  });

  return (
    <AdminRoleGuard>
      <AdminAppShell
        title="Courses &amp; Staff Allocations"
        subtitle="Assign lead faculty members, allocate teaching assistants, and manage enrollment scopes."
        actions={
          <Button
            size="sm"
            variant="primary"
            icon="add_circle"
            onClick={() => setShowAddCourse(true)}
          >
            Create Course Section
          </Button>
        }
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-700 text-lg">check_circle</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-purple-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Header Info Banner & Tab Filters */}
          <div className="p-5 rounded-2xl bg-surface border border-outline-variant/30 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold text-base sm:text-lg text-text-main font-display">
                  Curriculum &amp; Staff Allocations
                </h3>
                <p className="text-xs text-text-muted max-w-2xl">
                  Manage core major courses and minor degree specializations. Assign lead faculty members and teaching assistants.
                </p>
              </div>
              <div className="text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-xl shrink-0">
                {displayedCourses.length} of {courses.length} Sections
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/20 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveCourseTab('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeCourseTab === 'ALL'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-text-muted hover:text-text-main hover:bg-surface-container'
                }`}
              >
                All Sections ({courses.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCourseTab('MAJOR')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeCourseTab === 'MAJOR'
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-text-muted hover:text-text-main hover:bg-surface-container'
                }`}
              >
                Major Courses ({courses.filter((c) => c.courseType !== 'MINOR').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCourseTab('MINOR')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  activeCourseTab === 'MINOR'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-text-muted hover:text-purple-700 hover:bg-purple-50'
                }`}
              >
                Minor Specializations ({courses.filter((c) => c.courseType === 'MINOR').length})
              </button>
            </div>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedCourses.map((course) => (
              <Card
                key={course.id}
                className="p-5 flex flex-col justify-between border-outline-variant/30 bg-surface shadow-xs rounded-2xl gap-4 hover:border-primary/40 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-primary-container text-on-primary-container">
                          {course.code}
                        </span>
                        {course.courseType === 'MINOR' ? (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                            Minor Track
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-surface-container-high text-text-muted border border-outline-variant/30">
                            Major Core
                          </span>
                        )}
                        <span className="text-xs text-text-muted">{course.term}</span>
                      </div>
                      <h4 className="font-bold text-base text-text-main font-display">
                        {course.title}
                      </h4>
                      {course.minorTrack && (
                        <p className="text-[11px] text-purple-700 font-semibold mt-0.5">
                          {course.minorTrack}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-primary block">
                        {course.enrolledCount} Students
                      </span>
                      <span className="text-[11px] text-text-muted">
                        {course.completedLabs || 5}/{course.totalLabs || 10} Labs Done
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>

                  {/* Staff Info Strip */}
                  <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Lead Instructor:</span>
                      <span className="font-bold text-text-main flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px] text-primary">
                          psychology
                        </span>
                        <span>{course.instructor}</span>
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2 pt-2 border-t border-outline-variant/20">
                      <span className="text-text-muted shrink-0">Assigned TAs:</span>
                      <div className="flex flex-wrap gap-1 justify-end">
                        {course.assignedTAs && course.assignedTAs.length > 0 ? (
                          course.assignedTAs.map((ta) => (
                            <span
                              key={ta}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container"
                            >
                              {ta}
                            </span>
                          ))
                        ) : (
                          <span className="text-text-muted italic text-[11px]">None assigned</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-between">
                  <span className="text-[11px] text-text-muted">
                    Average Score: <strong className="text-text-main">{course.currentAverageGrade || 90}%</strong>
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon="manage_accounts"
                    onClick={() => handleOpenStaffModal(course)}
                  >
                    Edit Staffing
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Edit Staffing Modal */}
          {editingStaffCourseId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <h3 className="font-bold text-base text-text-main font-display">
                    Course Staffing &amp; Assignments
                  </h3>
                  <button
                    onClick={() => setEditingStaffCourseId(null)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1.5">
                      Lead Faculty Member
                    </label>
                    <select
                      value={selectedInstructor}
                      onChange={(e) => setSelectedInstructor(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {FACULTY_LIST.map((fac) => (
                        <option key={fac} value={fac}>
                          {fac}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1.5">
                      Assign Teaching Assistants (Check all that apply)
                    </label>
                    <div className="space-y-2 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20">
                      {AVAILABLE_TAS.filter((t) => t.name.includes('(TA)')).map((ta) => {
                        const isChecked = selectedTAs.includes(ta.name);
                        return (
                          <label
                            key={ta.id}
                            className="flex items-center gap-2 cursor-pointer select-none text-text-main"
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleTA(ta.name)}
                              className="w-4 h-4 rounded text-primary border-outline-variant/60 focus:ring-primary cursor-pointer"
                            />
                            <span>{ta.name}</span>
                            <span className="text-[10px] text-text-muted ml-auto font-mono">
                              {ta.department}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingStaffCourseId(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon="save"
                    onClick={handleSaveStaffing}
                  >
                    Save Allocations
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Add Course Modal */}
          {showAddCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-lg p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <h3 className="font-bold text-base text-text-main font-display">
                    Create New Course Section
                  </h3>
                  <button
                    onClick={() => setShowAddCourse(false)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleCreateCourse} className="space-y-3.5 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Course Code *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CS420 or CS-M101"
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono uppercase text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Max Student Capacity
                      </label>
                      <input
                        type="number"
                        value={newCapacity}
                        onChange={(e) => setNewCapacity(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  {/* Course Type / Classification */}
                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Academic Degree Classification *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewCourseType('MAJOR')}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all flex items-center gap-2 ${
                          newCourseType === 'MAJOR'
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">school</span>
                        <div>
                          <div className="font-bold">Major Core Course</div>
                          <div className="text-[10px] font-normal opacity-80">Primary CS degree</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewCourseType('MINOR')}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-left transition-all flex items-center gap-2 ${
                          newCourseType === 'MINOR'
                            ? 'bg-purple-100 border-purple-500 text-purple-900'
                            : 'bg-surface-container-low border-outline-variant/30 text-text-muted hover:text-text-main'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                        <div>
                          <div className="font-bold">Minor Specialization</div>
                          <div className="text-[10px] font-normal opacity-80">Secondary track/elective</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {newCourseType === 'MINOR' && (
                    <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 space-y-2">
                      <label className="block font-semibold text-purple-900 text-xs">
                        Minor Specialization Program / Track *
                      </label>
                      <select
                        value={newMinorTrack}
                        onChange={(e) => setNewMinorTrack(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-purple-300 rounded-xl text-xs font-medium text-purple-900 outline-none focus:ring-2 focus:ring-purple-400"
                      >
                        <option value="Minor in Artificial Intelligence & Data Science">
                          Minor in Artificial Intelligence & Data Science
                        </option>
                        <option value="Minor in Applied Cryptography & Cyber Security">
                          Minor in Applied Cryptography & Cyber Security
                        </option>
                        <option value="Minor in Cloud Computing & Distributed Systems">
                          Minor in Cloud Computing & Distributed Systems
                        </option>
                        <option value="Minor in Quantum Computing & Algorithms">
                          Minor in Quantum Computing & Algorithms
                        </option>
                        <option value="Minor in Robotics & Autonomous Systems">
                          Minor in Robotics & Autonomous Systems
                        </option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Distributed Cloud Computing"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Lead Instructor *
                    </label>
                    <select
                      value={newInstructor}
                      onChange={(e) => setNewInstructor(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      {FACULTY_LIST.map((fac) => (
                        <option key={fac} value={fac}>
                          {fac}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Course Syllabus Description
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Enter description of labs and course syllabus..."
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      className="w-full p-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                    />
                  </div>

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddCourse(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon="save"
                    >
                      Create Section
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminAppShell>
    </AdminRoleGuard>
  );
}
