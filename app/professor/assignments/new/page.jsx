'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ProfessorRoleGuard } from '@/components/professor/layout/ProfessorRoleGuard';
import { ProfessorAppShell } from '@/components/professor/layout/ProfessorAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { courseService } from '@/lib/services/courseService';
import { assignmentService } from '@/lib/services/assignmentService';

function parseCSV(text) {
  const rows = [];
  let currentRow = [];
  let currentField = '';
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentField.trim());
      currentField = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentRow.push(currentField.trim());
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.toLowerCase().replace(/[\s_-]/g, ''));
  const inputIdx = headers.findIndex((h) => h === 'input');
  const outputIdx = headers.findIndex((h) => h.includes('output') || h.includes('expected'));
  const typeIdx = headers.findIndex(
    (h) => h === 'type' || h.includes('hidden') || h.includes('visibility')
  );
  const explanationIdx = headers.findIndex(
    (h) => h.includes('explain') || h.includes('desc') || h.includes('note')
  );
  const weightIdx = headers.findIndex(
    (h) => h.includes('weight') || h.includes('mark') || h.includes('point')
  );

  const parsedTestCases = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const rawInput = inputIdx !== -1 ? row[inputIdx] : row[0] || '';
    const rawOutput = outputIdx !== -1 ? row[outputIdx] : row[1] || '';
    const rawType = typeIdx !== -1 ? (row[typeIdx] || '').toLowerCase() : 'shown';
    const explanation = explanationIdx !== -1 ? row[explanationIdx] || '' : '';
    const weight = weightIdx !== -1 ? Number(row[weightIdx]) || 10 : 10;

    const isHidden =
      rawType.includes('hide') ||
      rawType.includes('priv') ||
      rawType === 'true' ||
      rawType === '1';

    if (rawInput || rawOutput) {
      parsedTestCases.push({
        id: `tc-csv-${r}-${Date.now().toString(36)}`,
        input: rawInput,
        expectedOutput: rawOutput,
        isHidden,
        explanation,
        weight,
      });
    }
  }

  return parsedTestCases;
}

function NewAssignmentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCourse = searchParams.get('courseId') || 'course-cs301';
  const initialIsPractice = searchParams.get('type') === 'practice';

  const fileInputRef = useRef(null);

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(preselectedCourse);
  const [isPractice, setIsPractice] = useState(initialIsPractice);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // 1. Scheduling (Start Date & Due Date)
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const formatDateTime = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

  const [startDate, setStartDate] = useState(formatDateTime(now));
  const weekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const [dueDate, setDueDate] = useState(formatDateTime(weekLater));
  const [totalMarks, setTotalMarks] = useState(100);

  // Problem configuration
  const [probTitle, setProbTitle] = useState('');
  const [probDifficulty, setProbDifficulty] = useState('MEDIUM');
  const [probMarks, setProbMarks] = useState(50);
  const [probStatement, setProbStatement] = useState('');
  const [probInputFormat, setProbInputFormat] = useState('Standard input formatted array/string');
  const [probOutputFormat, setProbOutputFormat] = useState('Single integer or formatted list result');
  const [probConstraints, setProbConstraints] = useState('1 <= N <= 10^5\nTime limit: 2.0s');

  // 3. Test Cases with CSV support
  const [testCases, setTestCases] = useState([
    {
      id: 'tc-init-1',
      input: '4\n2 7 11 15\n9',
      expectedOutput: '0 1',
      explanation: 'nums[0] + nums[1] == 9, return [0, 1]',
      isHidden: false,
      weight: 15,
    },
    {
      id: 'tc-init-2',
      input: '3\n3 2 4\n6',
      expectedOutput: '1 2',
      explanation: 'nums[1] + nums[2] == 6',
      isHidden: false,
      weight: 15,
    },
    {
      id: 'tc-init-3',
      input: '10000\n[Large stress test array]\n9999',
      expectedOutput: '42 9958',
      explanation: 'Stress test case for algorithmic complexity',
      isHidden: true,
      weight: 35,
    },
  ]);

  const [csvUploadSuccess, setCsvUploadSuccess] = useState('');
  const [csvError, setCsvError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadCourses() {
      const list = await courseService.getAllCourses();
      setCourses(list);
    }
    loadCourses();
  }, []);

  // When practice mode is enabled, total marks is locked to 0
  useEffect(() => {
    if (isPractice) {
      setTotalMarks(0);
      setProbMarks(0);
    } else {
      if (totalMarks === 0) setTotalMarks(100);
      if (probMarks === 0) setProbMarks(50);
    }
  }, [isPractice]);

  // Handle CSV file upload
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvError('');
    setCsvUploadSuccess('');

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== 'string') return;
        const parsed = parseCSV(text);
        if (parsed.length === 0) {
          setCsvError('No valid test cases found in CSV. Please verify column headers: input, expected_output, type.');
          return;
        }

        setTestCases(parsed);
        const hiddenCount = parsed.filter((t) => t.isHidden).length;
        const shownCount = parsed.length - hiddenCount;
        setCsvUploadSuccess(
          `Successfully loaded ${parsed.length} test cases (${shownCount} Shown / Public, ${hiddenCount} Hidden / Secret) from "${file.name}"!`
        );
      } catch (err) {
        console.error(err);
        setCsvError('Failed to parse CSV file. Ensure standard CSV formatting.');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const csvContent = `input,expected_output,type,weight,explanation
"4\n2 7 11 15\n9","0 1",shown,15,"nums[0] + nums[1] == 9, return [0, 1]"
"3\n3 2 4\n6","1 2",shown,15,"nums[1] + nums[2] == 6"
"2\n3 3\n6","0 1",shown,10,"Duplicate values"
"10000\n[Large stress test array]\n9999","42 9958",hidden,30,"Performance stress test with 10k items"
"50000\n[Worst-case reversed array]\n12345","100 48201",hidden,30,"Extreme boundary and timeout security case"`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'test_cases_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleToggleTestCaseType = (id) => {
    setTestCases((prev) =>
      prev.map((tc) => (tc.id === id ? { ...tc, isHidden: !tc.isHidden } : tc))
    );
  };

  const handleDeleteTestCase = (id) => {
    setTestCases((prev) => prev.filter((tc) => tc.id !== id));
  };

  const handleAddManualTestCase = () => {
    setTestCases((prev) => [
      ...prev,
      {
        id: `tc-manual-${Date.now().toString(36)}`,
        input: 'New input sample',
        expectedOutput: 'Expected output',
        explanation: '',
        isHidden: false,
        weight: 10,
      },
    ]);
  };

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
    if (testCases.length === 0) {
      setErrorMsg('Please provide at least one evaluation test case (or upload via CSV).');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const sampleTestCases = testCases
        .filter((tc) => !tc.isHidden)
        .map((tc, idx) => ({
          id: `tc-s-${idx + 1}`,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          explanation: tc.explanation || '',
          isHidden: false,
        }));

      const hiddenTestCases = testCases
        .filter((tc) => tc.isHidden)
        .map((tc, idx) => ({
          id: `tc-h-${idx + 1}`,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          marks: isPractice ? 0 : Number(tc.weight) || 10,
          isHidden: true,
        }));

      // 1. Create Problem
      const newProb = await assignmentService.createProblem({
        courseId,
        problemNumber: 1,
        title: probTitle,
        description:
          probStatement || 'Implement the requested algorithm according to specification.',
        inputFormat: probInputFormat,
        outputFormat: probOutputFormat,
        constraints: probConstraints.split('\n').filter(Boolean),
        difficulty: probDifficulty,
        marks: isPractice ? 0 : Number(probMarks),
        isPractice,
        allowedLanguages: ['C++', 'Python 3', 'Java'],
        starterCode: {
          'C++': `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Implement solution\n    return 0;\n}`,
          'Python 3': `def solution():\n    # Implement solution\n    pass\n`,
          'Java': `public class Solution {\n    public static void main(String[] args) {\n        // Implement solution\n    }\n}`,
        },
        sampleTestCases,
        hiddenTestCases,
        hiddenTestCaseCount: hiddenTestCases.length,
      });

      // 2. Create Assignment linking problem with scheduling and practice flags
      await assignmentService.createAssignment({
        courseId,
        title,
        description,
        startDate,
        dueDate: isPractice ? dueDate || 'Self-Paced (No Deadline)' : dueDate,
        status: new Date(startDate) > new Date() ? 'SCHEDULED' : 'ACTIVE',
        totalMarks: isPractice ? 0 : Number(totalMarks),
        isPractice,
        problemIds: [newProb.id],
      });

      router.push('/professor/assignments');
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to publish assignment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const shownCount = testCases.filter((t) => !t.isHidden).length;
  const hiddenCount = testCases.filter((t) => t.isHidden).length;

  return (
    <ProfessorRoleGuard>
      <ProfessorAppShell
        title={isPractice ? 'Author Practice Problem' : 'Author Lab Assignment'}
        subtitle={
          isPractice
            ? 'Create an ungraded self-paced practice problem with 0 marks and automated evaluation'
            : 'Schedule lab curriculum with start & due dates, configure CSV test cases, and publish to students'
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-8 max-w-4xl mx-auto">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Section 0: Problem Category / Type Selector */}
          <Card className="p-6 border-primary/20 bg-primary-fixed/5">
            <h2 className="font-display font-bold text-base text-text-main flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-[20px]">category</span>
              <span>Assignment Category & Grading Mode</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsPractice(false)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  !isPractice
                    ? 'border-primary bg-primary/10 ring-2 ring-primary/20 shadow-xs'
                    : 'border-outline-variant/40 bg-surface hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-text-main flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">grade</span>
                    <span>Graded Lab Assignment</span>
                  </span>
                  {!isPractice && (
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      check_circle
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-text-muted">
                  Carries marks towards course grade (e.g. 100 marks). Strict deadlines and TA grading queue.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setIsPractice(true)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  isPractice
                    ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'border-outline-variant/40 bg-surface hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-emerald-900 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-emerald-600">fitness_center</span>
                    <span>Practice Problem (Ungraded / 0 Marks)</span>
                  </span>
                  {isPractice && (
                    <span className="material-symbols-outlined text-emerald-600 text-[18px]">
                      check_circle
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-700">
                  Does not contain marks (0 marks). For self-paced student skill building without grade penalties.
                </p>
              </button>
            </div>
          </Card>

          {/* Section 1: Assignment Scheduling & Metadata */}
          <Card className="p-6">
            <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary text-[22px]">event_available</span>
              <span>1. Scheduling & Curriculum Metadata</span>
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
                  Total Marks
                </label>
                {isPractice ? (
                  <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center justify-between">
                    <span>0 Marks (Ungraded Practice)</span>
                    <span className="material-symbols-outlined text-[16px] text-emerald-600">verified</span>
                  </div>
                ) : (
                  <Input
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    placeholder="100"
                  />
                )}
              </div>

              {/* Scheduling Inputs */}
              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">calendar_month</span>
                  <span>Schedule Start Date & Time</span>
                </label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20 shadow-xs"
                  required
                />
                <span className="text-[10px] text-text-muted mt-1 block">
                  Students will gain access starting from this scheduled timestamp.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-main mb-1.5 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-rose-600">alarm</span>
                  <span>Due Date & Time (Deadline)</span>
                </label>
                <input
                  type="datetime-local"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20 shadow-xs"
                  required={!isPractice}
                />
                <span className="text-[10px] text-text-muted mt-1 block">
                  {isPractice ? 'Optional for practice exercises.' : 'Submissions locked after this deadline.'}
                </span>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  {isPractice ? 'Practice Problem Title' : 'Lab Assignment Title'}
                </label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isPractice
                      ? 'e.g. Practice: Invert Binary Tree & Symmetry Check'
                      : 'e.g. Lab 5: Graph Shortest Path & Dijkstra Algorithm'
                  }
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-text-main mb-1.5">
                  Description & Learning Objectives
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what concepts students will implement and practice..."
                  className="w-full p-3 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main placeholder:text-text-muted/50 outline-none focus:ring-2 focus:ring-primary/20"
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
                  Problem Name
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
                  Difficulty Level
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
                  Constraints & Limits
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

          {/* Section 3: CSV Test Case Upload & Manager */}
          <Card className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-text-main flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">upload_file</span>
                  <span>3. Evaluation Test Cases (CSV Upload or Manual)</span>
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Upload a CSV file containing test cases with their visibility type (shown / public vs hidden / secret). No manual typing required.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon="download"
                  onClick={handleDownloadTemplate}
                  title="Download standard CSV test cases format template"
                >
                  Download CSV Template
                </Button>
              </div>
            </div>

            {/* CSV Dropzone / Upload Box */}
            <div className="border-2 border-dashed border-primary/40 bg-primary-fixed/5 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center gap-3 transition-colors hover:border-primary/60 mb-6">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">table_chart</span>
              </div>

              <div>
                <h4 className="font-semibold text-sm text-text-main">
                  Upload Test Cases CSV File
                </h4>
                <p className="text-xs text-text-muted mt-1 max-w-md">
                  Upload any spreadsheet with columns <code>input, expected_output, type</code>. The parser will automatically sort test cases into <strong>Shown (Public)</strong> and <strong>Hidden (Secret)</strong>.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon="upload"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose CSV File
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon="add"
                  onClick={handleAddManualTestCase}
                >
                  Add Test Case Manually
                </Button>
              </div>
            </div>

            {/* Alerts */}
            {csvUploadSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-emerald-600">check_circle</span>
                <span>{csvUploadSuccess}</span>
              </div>
            )}

            {csvError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-rose-600">error</span>
                <span>{csvError}</span>
              </div>
            )}

            {/* Test Cases Counter & Summary Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text-main">Configured Test Cases:</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary text-on-primary">
                  {testCases.length} Total
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {shownCount} Shown (Public)
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  {hiddenCount} Hidden (Secret)
                </span>
              </div>
            </div>

            {/* Test Cases List */}
            <div className="flex flex-col gap-3">
              {testCases.map((tc, index) => (
                <div
                  key={tc.id}
                  className={`p-3.5 rounded-xl border flex flex-col gap-2.5 transition-all ${
                    tc.isHidden
                      ? 'border-amber-300 bg-amber-50/20'
                      : 'border-emerald-300 bg-emerald-50/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-text-main">
                        #{index + 1}
                      </span>
                      {tc.isHidden ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          <span className="material-symbols-outlined text-[13px]">lock</span>
                          <span>Hidden (Faculty Secret Test)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                          <span className="material-symbols-outlined text-[13px]">visibility</span>
                          <span>Shown (Public Sample Test)</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleTestCaseType(tc.id)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-surface border border-outline-variant/40 hover:bg-surface-container-high transition-colors cursor-pointer text-text-main"
                        title="Toggle visibility between Hidden and Shown"
                      >
                        {tc.isHidden ? 'Switch to Shown (Public)' : 'Switch to Hidden (Secret)'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteTestCase(tc.id)}
                        className="p-1 rounded-lg text-text-muted hover:text-rose-600 transition-colors cursor-pointer"
                        title="Remove test case"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 bg-surface rounded-lg border border-outline-variant/30">
                      <span className="text-[10px] font-sans font-semibold text-text-muted block mb-0.5">
                        Input:
                      </span>
                      <pre className="whitespace-pre-wrap text-[11px]">{tc.input}</pre>
                    </div>
                    <div className="p-2 bg-surface rounded-lg border border-outline-variant/30">
                      <span className="text-[10px] font-sans font-semibold text-text-muted block mb-0.5">
                        Expected Output:
                      </span>
                      <pre className="whitespace-pre-wrap text-[11px] text-emerald-700 font-bold">
                        {tc.expectedOutput}
                      </pre>
                    </div>
                  </div>

                  {tc.explanation && (
                    <p className="text-[10px] text-text-muted italic">
                      Note: {tc.explanation}
                    </p>
                  )}
                </div>
              ))}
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
              {isSubmitting
                ? 'Publishing...'
                : isPractice
                ? 'Publish Practice Problem'
                : 'Publish Lab Assignment'}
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
