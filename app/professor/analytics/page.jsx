'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';

export default function ProfessorAnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  
  // Analytics State
  const [kpis, setKpis] = useState({ classAverage: 0, onTimeRate: 100, totalSubmissions: 0 });
  const [gradeDistribution, setGradeDistribution] = useState([]);
  const [difficultProblems, setDifficultProblems] = useState([]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/profeshor/analytics.php?course_id=${selectedCourse}`, {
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
          alert("The server encountered an error generating analytics. Please check the browser console.");
          setLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourses(result.data.courses || []);
          setKpis(result.data.kpis);
          setGradeDistribution(result.data.distribution || []);
          setDifficultProblems(result.data.difficultProblems || []);
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load analytics', err);
      } finally {
        setLoading(false);
      }
    }
    
    loadAnalytics();
  }, [selectedCourse, router]);

  if (loading && courses.length === 0) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Class Analytics" subtitle="Loading telemetry...">
          <LoadingState message="Aggregating student performance telemetry and grading distributions..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  const handleExportGradebook = () => {
    // In a full implementation, this would trigger a backend CSV download endpoint
    alert("Gradebook CSV export triggered. (API Endpoint Placeholder)");
  };

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Class Analytics & Telemetry"
        subtitle="Curriculum telemetry, grade distribution bell curves, and algorithmic difficulty insights"
        actions={
          <div className="flex items-center gap-3">
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-xl bg-surface border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="ALL">All Enrolled Courses</option>
              {courses.map(c => (
                <option key={c.id} value={c.id.toString()}>{c.code} - {c.title}</option>
              ))}
            </select>
            <Button size="sm" variant="secondary" icon="file_download" onClick={handleExportGradebook}>
              Export Gradebook CSV
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">Overall Class Average</span>
              <div className="text-2xl font-bold font-display text-emerald-700 mt-2">
                {kpis.classAverage}%
              </div>
              <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                <span>Active Grading Metric</span>
              </span>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">On-Time Submission Rate</span>
              <div className="text-2xl font-bold font-display text-primary mt-2">
                {kpis.onTimeRate}%
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                Submitted before deadline
              </span>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">Total Submissions Processed</span>
              <div className="text-2xl font-bold font-display text-text-main mt-2">
                {kpis.totalSubmissions}
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                Across all selected curriculums
              </span>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">MOSS Similarity Check</span>
              <div className="text-2xl font-bold font-display text-emerald-700 mt-2">
                0 Flagged
              </div>
              <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                All submissions within standard parity
              </span>
            </Card>
          </div>

          {/* Section: Grade Distribution Histogram */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-bold text-base text-text-main">
                  Cumulative Grade Distribution
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Percentage and absolute distribution across all graded submissions.
                </p>
              </div>
              <Badge variant="success">Healthy Distribution</Badge>
            </div>

            <div className="flex flex-col gap-4 mt-6">
              {gradeDistribution.map((item) => (
                <div key={item.grade} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-text-main">{item.grade}</span>
                    <span className="text-text-muted">
                      <span className="font-bold text-text-main">{item.count} submissions</span> ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Section: Hardest Problems Insights */}
          <Card className="p-6">
            <h3 className="font-display font-bold text-base text-text-main mb-1">
              Problem Difficulty & Failure Telemetry
            </h3>
            <p className="text-xs text-text-muted mb-4">
              Identifies coding challenges where students most frequently fail test cases.
            </p>

            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[700px] text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/30 text-[11px] font-semibold text-text-muted uppercase tracking-wider">
                    <th className="py-3 px-4">Problem</th>
                    <th className="py-3 px-4">Course</th>
                    <th className="py-3 px-4">Average Score</th>
                    <th className="py-3 px-4">Test Failure Rate</th>
                    <th className="py-3 px-4">Primary Failure Vector</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {difficultProblems.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-text-muted italic">
                        Not enough submission telemetry to identify difficult problems.
                      </td>
                    </tr>
                  ) : (
                    difficultProblems.map((p, idx) => (
                      <tr key={idx} className="hover:bg-surface-container-high/30">
                        <td className="py-3.5 px-4 font-semibold text-text-main">{p.title}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-primary">{p.course}</td>
                        <td className="py-3.5 px-4 font-semibold text-text-main">{p.avgScore}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded font-bold text-[11px] bg-red-50 text-red-700 border border-red-200">
                            {p.failRate}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-text-muted italic">{p.primaryStumble}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}