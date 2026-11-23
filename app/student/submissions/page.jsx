'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SubmissionTable } from '@/components/submissions/SubmissionTable';
import { LoadingState, EmptyState } from '@/components/ui/States';
// Assuming you have this Modal, or you can implement it later
import { RegradeModal } from '@/components/regrade/RegradeModal';

export default function StudentSubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [regrades, setRegrades] = useState([]);
  const [selectedRegradeSub, setSelectedRegradeSub] = useState(null);
  
  const [filterCourse, setFilterCourse] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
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
    async function loadData() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/submissions-list.php`, {
          headers: getAuthHeaders()
        });
        const data = await res.json();
        
        if (data.status === 'success') {
          setSubmissions(data.data.submissions || []);
          setRegrades(data.data.regrades || []);
        } else {
          console.error(data.message);
        }
      } catch (err) {
        console.error('Failed to load submissions', err);
      } finally {
        setIsLoading(false);
      }
    }
    
    loadData();
  }, []);

  const courses = Array.from(new Set(submissions.map((s) => s.courseCode)));

  const filtered = submissions.filter((s) => {
    const matchesCourse = filterCourse === 'ALL' || s.courseCode === filterCourse;
    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'GRADED' && s.status === 'VISIBLE_TO_STUDENT') ||
      (filterStatus === 'PENDING_APPROVAL' && s.status === 'GRADED_PENDING_APPROVAL') ||
      (filterStatus === 'INCOMPLETE' && s.executionStatus !== 'ACCEPTED');
      
    const matchesSearch =
      s.problemTitle.toLowerCase().includes(search.toLowerCase()) ||
      s.assignmentTitle.toLowerCase().includes(search.toLowerCase());

    return matchesCourse && matchesStatus && matchesSearch;
  });

  return (
    <AppShell
      title="Submissions & Results"
      subtitle="View execution reports, reviewer remarks, and official released grades."
    >
      <div className="flex flex-col gap-6">
        {/* Filters and Search Bar */}
        <div className="glass-card rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4 border border-outline-variant/30">
          <div className="relative w-full md:max-w-md">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-[20px]">
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by problem or assignment..."
              className="w-full pl-12 pr-4 py-2.5 bg-surface-container-low border border-outline-variant/30 rounded-full text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-xs"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full md:w-auto">
            {/* Course Filter */}
            <select
              value={filterCourse}
              onChange={(e) => setFilterCourse(e.target.value)}
              className="bg-surface-container-low border border-outline-variant/30 rounded-full px-4 py-2.5 text-xs font-medium text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-xs min-w-[130px]"
            >
              <option value="ALL">All Courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-surface-container-low border border-outline-variant/30 rounded-full px-4 py-2.5 text-xs font-medium text-text-main focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-xs min-w-[140px]"
            >
              <option value="ALL">All Statuses</option>
              <option value="GRADED">Released Grades</option>
              <option value="PENDING_APPROVAL">Awaiting Approval</option>
              <option value="INCOMPLETE">Needs Attention (Failed Tests)</option>
            </select>
          </div>
        </div>

        {/* Submissions Table / Empty State */}
        {isLoading ? (
          <LoadingState message="Fetching submission records and test reports..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="folder_open"
            title="No submissions match criteria"
            description="Try changing the filter options or searching for another problem title."
            actionLabel="Reset Filters"
            onAction={() => {
              setFilterCourse('ALL');
              setFilterStatus('ALL');
              setSearch('');
            }}
          />
        ) : (
          <SubmissionTable
            submissions={filtered}
            regrades={regrades}
            onRequestRegrade={(sub) => setSelectedRegradeSub(sub)}
          />
        )}
      </div>

      {selectedRegradeSub && RegradeModal && (
        <RegradeModal
          isOpen={Boolean(selectedRegradeSub)}
          onClose={() => setSelectedRegradeSub(null)}
          submissionId={selectedRegradeSub.id}
          studentId={selectedRegradeSub.studentId}
          problemTitle={selectedRegradeSub.problemTitle}
          onSubmitted={(newReg) => {
            setRegrades((prev) => [newReg, ...prev]);
            setSelectedRegradeSub(null);
          }}
        />
      )}
    </AppShell>
  );
}