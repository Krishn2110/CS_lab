'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';

function NewAssignmentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCourse = searchParams.get('courseId') || 'course-cs301';

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(preselectedCourse);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('In 7 days, 11:59 PM');
  const [totalMarks, setTotalMarks] = useState(100);

  // Problem configuration
  const [probTitle, setProbTitle] = useState('');
  const [probDifficulty, setProbDifficulty] = useState('MEDIUM');
  const [probMarks, setProbMarks] = useState(50);
  const [probStatement, setProbStatement] = useState('');
  const [probInputFormat, setProbInputFormat] = useState('Standard input formatted array/string');
  const [probOutputFormat, setProbOutputFormat] = useState('Single integer or formatted list result');
  const [probConstraints, setProbConstraints] = useState('1 <= N <= 10^5\nTime limit: 2.0s');

  // Test cases
  const [sampleInput, setSampleInput] = useState('4\n2 7 11 15\n9');
  const [sampleOutput, setSampleOutput] = useState('0 1');
  const [sampleExplanation, setSampleExplanation] = useState('nums[0] + nums[1] == 9, return [0, 1]');

  const [hiddenInput, setHiddenInput] = useState('10000\n[Large stress test]\n9999');
  const [hiddenOutput, setHiddenOutput] = useState('42 9958');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadCourses() {
      const list = await courseService.getAllCourses();
      setCourses(list);
    }
    loadCourses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please specify an assignment title.');
      return;
    }
    if (!probTitle.trim()) {
      setErrorMsg('Please specify at least one problem title.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      // 1. Create Problem
      const newProb = await assignmentService.createProblem({
        courseId,
        problemNumber: 1,
        title: probTitle,
        description: probStatement || 'Implement the requested algorithm according to specification.',
        inputFormat: probInputFormat,
        outputFormat: probOutputFormat,
        constraints: probConstraints.split('\n').filter(Boolean),
        difficulty: probDifficulty,
        marks: Number(probMarks),
        allowedLanguages: ['C++', 'Python 3', 'Java'],
        starterCode: {
          'C++': `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Implement solution\n    return 0;\n}`,
          'Python 3': `def solution():\n    # Implement solution\n    pass\n`,
          'Java': `public class Solution {\n    public static void main(String[] args) {\n        // Implement solution\n    }\n}`,
        },
        sampleTestCases: [
          {
            input: sampleInput,
            expectedOutput: sampleOutput,
            explanation: sampleExplanation,
          },
        ],
        hiddenTestCases: [
          {
            input: hiddenInput,
            expectedOutput: hiddenOutput,
            marks: Number(probMarks) * 0.7,
          },
        ],
      });

      // 2. Create Assignment linking problem
      await assignmentService.createAssignment({
        courseId,
        title,
        description,
        dueDate,
        status: 'ACTIVE',
        totalMarks: Number(totalMarks),
        problemIds: [newProb.id],
      });

      router.push('/professor/assignments');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to publish lab assignment. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title="Author Lab Assignment"
        subtitle="Create coding problems, configure hidden evaluation test cases, and publish to course curriculum"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-4xl mx-auto">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Section 1: Assignment Overview */}
          <Card className="p-6">
            <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-[22px]">assignment</span>
              <span>1. Assignment Metadata</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Target Course
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Due Date & Time
                </label>
                <Input
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder="e.g. Next Tuesday at 11:59 PM"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Lab Assignment Title
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Lab 5: Graph Shortest Path & Dijkstra Algorithm"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Assignment Description & Learning Objectives
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what concepts students will implement and practice in this lab..."
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main placeholder:text-text-muted/50 outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Total Marks
                </label>
                <Input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(e.target.value)}
                  placeholder="100"
                />
              </div>
            </div>
          </Card>

          {/* Section 2: Problem Definition */}
          <Card className="p-6">
            <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-[22px]">code</span>
              <span>2. Problem Specification</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Problem Title
                </label>
                <Input
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  placeholder="e.g. Dijkstra Single Source Shortest Path"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Difficulty
                </label>
                <select
                  value={probDifficulty}
                  onChange={(e) => setProbDifficulty(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Problem Statement (Markdown Supported)
                </label>
                <textarea
                  rows={4}
                  value={probStatement}
                  onChange={(e) => setProbStatement(e.target.value)}
                  placeholder="Given an undirected weighted graph with V vertices and E edges..."
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main placeholder:text-text-muted/50 outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1.5">
                    Input Format
                  </label>
                  <Input
                    value={probInputFormat}
                    onChange={(e) => setProbInputFormat(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-main mb-1.5">
                    Output Format
                  </label>
                  <Input
                    value={probOutputFormat}
                    onChange={(e) => setProbOutputFormat(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Constraints
                </label>
                <textarea
                  rows={2}
                  value={probConstraints}
                  onChange={(e) => setProbConstraints(e.target.value)}
                  placeholder="1 <= V <= 10^4&#10;1 <= Weight <= 10^6"
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-mono text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </Card>

          {/* Section 3: Test Cases (Sample vs Hidden) */}
          <Card className="p-6">
            <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-primary text-[22px]">verified</span>
              <span>3. Evaluation Test Cases & Security</span>
            </h2>
            <p className="text-xs text-text-muted mb-4">
              Configure sample tests visible to students during testing, and private hidden test cases used for final grading.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sample Case */}
              <div className="p-4 rounded-xl border border-outline-variant/30 bg-surface-container-low/50 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-main flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">visibility</span>
                    <span>Sample Test Case (Public)</span>
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Visible to Student
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-text-muted mb-1">
                    Sample Input
                  </label>
                  <textarea
                    rows={2}
                    value={sampleInput}
                    onChange={(e) => setSampleInput(e.target.value)}
                    className="w-full p-2 bg-surface rounded-lg font-mono text-xs border border-outline-variant/30 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-text-muted mb-1">
                    Expected Output
                  </label>
                  <textarea
                    rows={2}
                    value={sampleOutput}
                    onChange={(e) => setSampleOutput(e.target.value)}
                    className="w-full p-2 bg-surface rounded-lg font-mono text-xs border border-outline-variant/30 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-text-muted mb-1">
                    Explanation
                  </label>
                  <Input
                    value={sampleExplanation}
                    onChange={(e) => setSampleExplanation(e.target.value)}
                  />
                </div>
              </div>

              {/* Hidden Case */}
              <div className="p-4 rounded-xl border border-primary/30 bg-primary-fixed/10 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px]">lock</span>
                    <span>Hidden Test Case (Private)</span>
                  </span>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                    Protected / Secret
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-text-muted mb-1">
                    Hidden Test Input
                  </label>
                  <textarea
                    rows={2}
                    value={hiddenInput}
                    onChange={(e) => setHiddenInput(e.target.value)}
                    className="w-full p-2 bg-surface rounded-lg font-mono text-xs border border-outline-variant/30 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-text-muted mb-1">
                    Expected Output
                  </label>
                  <textarea
                    rows={2}
                    value={hiddenOutput}
                    onChange={(e) => setHiddenOutput(e.target.value)}
                    className="w-full p-2 bg-surface rounded-lg font-mono text-xs border border-outline-variant/30 outline-none"
                  />
                </div>

                <div className="text-[11px] text-text-muted bg-surface/70 p-2 rounded-lg border border-outline-variant/20">
                  <span className="font-semibold text-primary">Security Note:</span> Students will never be shown the input, output, or diff for this test case even if their submission fails.
                </div>
              </div>
            </div>
          </Card>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pb-8">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              icon="rocket_launch"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Publishing Lab...' : 'Publish Lab Assignment'}
            </Button>
          </div>
        </form>
      </ProfessorAppShell>
    </ProfessorRoleGuard>
  );
}

export default function NewAssignmentPage() {
  return (
    <Suspense
      fallback={
        <ProfessorRoleGuard>
          <ProfessorAppShell title="Author Lab Assignment" subtitle="Loading editor...">
            <LoadingState message="Loading assignment authoring studio..." />
          </ProfessorAppShell>
        </ProfessorRoleGuard>
      }
    >
      <NewAssignmentForm />
    </Suspense>
  );
}
