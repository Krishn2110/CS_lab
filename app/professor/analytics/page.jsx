'use client';

import React, { useEffect, useState } from 'react';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';

export default function ProfessorAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('ALL');

  useEffect(() => {
    async function loadData() {
      try {
        const cList = await courseService.getAllCourses();
        setCourses(cList);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <ProfessorRoleGuard>
        <ProfessorAppShell title="Class Analytics" subtitle="Loading telemetry...">
          <LoadingState message="Aggregating student performance telemetry and grading distributions..." />
        </ProfessorAppShell>
      </ProfessorRoleGuard>
    );
  }

  // Realistic mock analytics data
  const gradeDistribution = [
    { grade: 'A (90–100%)', count: 42, percentage: 48, color: 'bg-emerald-500' },
    { grade: 'B (80–89%)', count: 28, percentage: 32, color: 'bg-primary' },
    { grade: 'C (70–79%)', count: 12, percentage: 14, color: 'bg-amber-500' },
    { grade: 'D (60–69%)', count: 4, percentage: 4, color: 'bg-orange-500' },
    { grade: 'F (<60%)', count: 2, percentage: 2, color: 'bg-red-500' },
  ];

  const difficultProblems = [
    {
      title: 'Virtual Page Replacement (LRU & FIFO)',
      course: 'CS405',
      avgScore: '74%',
      failRate: '26%',
      primaryStumble: 'Corner cases with zero allocated frames',
    },
    {
      title: 'Validate Binary Search Tree',
      course: 'CS301',
      avgScore: '81%',
      failRate: '19%',
      primaryStumble: 'Integer overflow on INT_MAX bounds',
    },
    {
      title: 'Two Sum in Array',
      course: 'CS301',
      avgScore: '94%',
      failRate: '6%',
      primaryStumble: 'O(N^2) brute force timeout on stress tests',
    },
  ];

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Class Analytics & Telemetry"
        subtitle="Curriculum telemetry, grade distribution bell curves, and algorithmic difficulty insights"
        actions={
          <Button size="sm" variant="secondary" icon="file_download">
            Export Gradebook CSV
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">Overall Class Average</span>
              <div className="text-2xl font-bold font-display text-emerald-700 mt-2">
                88.6%
              </div>
              <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                <span>+3.2% compared to last semester</span>
              </span>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">Median IDE Solve Time</span>
              <div className="text-2xl font-bold font-display text-text-main mt-2">
                42 mins
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                Across 14 laboratory problems
              </span>
            </Card>

            <Card className="p-5">
              <span className="text-xs font-medium text-text-muted">On-Time Submission Rate</span>
              <div className="text-2xl font-bold font-display text-primary mt-2">
                93.8%
              </div>
              <span className="text-[11px] text-text-muted mt-1 block">
                Only 6.2% late or excused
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
                  Percentage and absolute distribution across all enrolled students.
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
                      <span className="font-bold text-text-main">{item.count} students</span> ({item.percentage}%)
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
              Identifies coding challenges where students frequently fail test cases or trigger time limit errors.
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
                  {difficultProblems.map((p) => (
                    <tr key={p.title} className="hover:bg-surface-container-high/30">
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
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}
