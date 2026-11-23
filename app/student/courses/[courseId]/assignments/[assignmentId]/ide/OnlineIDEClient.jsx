'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/Sidebar';
import { IDETopBar } from '@/components/ide/IDETopBar';
import { ProblemDescriptionPanel } from '@/components/ide/ProblemDescriptionPanel';
import { MonacoCodeEditor } from '@/components/ide/MonacoCodeEditor';
import { TerminalPanel } from '@/components/ide/TerminalPanel';
import { LoadingState, ErrorState } from '@/components/ui/States';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export default function OnlineIDEClient() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [courseId, setCourseId] = useState(null);
  const [assignmentId, setAssignmentId] = useState(null);

  const [course, setCourse] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('C++');
  const [code, setCode] = useState('');

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [newSubmissionId, setNewSubmissionId] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(true);

  // Resolve real courseId and assignmentId from browser URL when Apache serves the static "shell" page
  useEffect(() => {
    const segments = window.location.pathname.replace(/\/+$/, '').split('/');
    const coursesIdx = segments.indexOf('courses');
    const assignmentsIdx = segments.indexOf('assignments');

    const urlCourseId = coursesIdx !== -1 ? segments[coursesIdx + 1] : null;
    const urlAssignmentId = assignmentsIdx !== -1 ? segments[assignmentsIdx + 1] : null;

    const resolvedCourseId = urlCourseId && urlCourseId !== 'shell' ? urlCourseId : params?.courseId;
    const resolvedAssignmentId = urlAssignmentId && urlAssignmentId !== 'shell' ? urlAssignmentId : params?.assignmentId;

    if (
      resolvedCourseId &&
      resolvedCourseId !== 'shell' &&
      resolvedAssignmentId &&
      resolvedAssignmentId !== 'shell'
    ) {
      setCourseId(resolvedCourseId);
      setAssignmentId(resolvedAssignmentId);
    } else {
      setIsLoading(false);
    }
  }, [params?.courseId, params?.assignmentId]);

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
      if (!courseId || !assignmentId || courseId === 'shell' || assignmentId === 'shell') return;
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/student/ide-init.php?course_id=${courseId}&assignment_id=${assignmentId}`,
          { headers: getAuthHeaders() }
        );

        if (res.status === 401 || res.status === 403) {
          router.push('/login');
          return;
        }

        const textResponse = await res.text();
        let result;
        try {
          result = JSON.parse(textResponse);
        } catch (e) {
          console.error("CRITICAL PHP ERROR:", textResponse);
          alert("The server encountered an error loading the IDE workspace.");
          setIsLoading(false);
          return;
        }

        if (result.status === 'success') {
          setCourse(result.data.course);
          setAssignment(result.data.assignment);
          
          const pList = result.data.problems || [];
          setProblems(pList);

          const targetProblemId = parseInt(searchParams.get('problemId'), 10);
          const activeProblem = pList.find((p) => p.id === targetProblemId) || pList[0] || null;

          setCurrentProblem(activeProblem);
          if (activeProblem) {
            const defaultLang = activeProblem.allowedLanguages?.[0] || 'C++';
            setSelectedLanguage(defaultLang);
            setCode(activeProblem.starterCode?.[defaultLang] || '');
          }
        } else {
          console.error(result.message);
        }
      } catch (err) {
        console.error('Failed to load IDE data', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [courseId, assignmentId, searchParams, router]);

  const handleProblemChange = (prob) => {
    setCurrentProblem(prob);
    const lang = prob.allowedLanguages?.includes(selectedLanguage)
      ? selectedLanguage
      : prob.allowedLanguages?.[0] || 'C++';
    setSelectedLanguage(lang);
    setCode(prob.starterCode?.[lang] || '');
    setExecutionResult(null);
    
    router.replace(`/student/courses/${courseId}/assignments/${assignmentId}/ide?problemId=${prob.id}`, { scroll: false });
  };

  const handleLanguageChange = (newLang) => {
    setSelectedLanguage(newLang);
    if (currentProblem && currentProblem.starterCode?.[newLang]) {
      setCode(currentProblem.starterCode[newLang]);
    }
  };

  const handleRun = async () => {
    if (!currentProblem) return;
    setIsRunning(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/execute-code.php?action=run`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          problemId: currentProblem.id,
          language: selectedLanguage,
          code: code
        })
      });
      
      const textResponse = await res.text();
      console.log(textResponse);
      let data;
      try {
        data = JSON.parse(textResponse);
      } catch (parseError) {
        console.error("PHP CRITICAL ERROR:", textResponse);
        alert("Execution encountered a system error. Please check the browser console.");
        setIsRunning(false);
        return;
      }

      if (data.status === 'success') {
        setExecutionResult(data.data);
      } else {
        alert(data.message);
      }
    } catch (e) {
      console.error('Run failed', e);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!currentProblem || !assignment || !course) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/student/execute-code.php?action=submit`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          problemId: currentProblem.id,
          problemTitle: currentProblem.title,
          assignmentId: assignment.id,
          language: selectedLanguage,
          code: code
        })
      });
      
      const textResponse = await res.text();
      let data;
      try {
        data = JSON.parse(textResponse);
      } catch (parseError) {
        console.error("PHP CRITICAL ERROR:", textResponse);
        alert("Submission encountered a system error. Please check the browser console.");
        setIsSubmitting(false);
        return;
      }
      
      if (data.status === 'success') {
        setExecutionResult(data.data);
        setNewSubmissionId(data.data.submissionId);
        setShowSubmitModal(true);
      } else {
        alert(data.message);
      }
    } catch (e) {
      console.error('Submit failed', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingState message="Configuring Online IDE workspace and compiler toolchain..." />
      </div>
    );
  }

  if (!course || !assignment || !currentProblem) {
    return (
      <div className="p-8">
        <ErrorState
          title="Problem Not Found"
          message="Unable to load the requested programming problem workspace."
        />
        <div className="flex justify-center mt-4">
          <Button variant="secondary" onClick={() => router.back()}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-background text-text-main font-body w-full overflow-x-hidden">
      <div className="hidden md:flex fixed left-0 top-0 h-screen w-64 z-30">
        <Sidebar />
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-surface h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <main className="flex-1 ml-0 md:ml-64 flex flex-col min-h-screen lg:h-screen bg-background overflow-y-auto lg:overflow-hidden p-3 sm:p-4 md:p-6 gap-3 sm:gap-4 w-full min-w-0">
        <div className="flex md:hidden items-center justify-between pb-2 border-b border-outline-variant/30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <span className="font-display font-bold text-sm text-primary">
              {course.code} IDE
            </span>
          </div>
          <Link
            href={`/student/courses/${course.id}`}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
          >
            <span>Exit IDE</span>
            <span className="material-symbols-outlined text-[14px]">logout</span>
          </Link>
        </div>

        {problems.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 select-none w-full">
            <span className="text-xs font-semibold text-text-muted mr-1 shrink-0">Problems:</span>
            {problems.map((prob, index) => {
              const isSelected = prob.id === currentProblem.id;
              return (
                <button
                  key={`prob-${prob.id}-${index}`}
                  onClick={() => handleProblemChange(prob)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-xs font-semibold'
                      : 'bg-surface hover:bg-surface-container-high text-text-muted border border-outline-variant/30'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
                    {prob.problemNumber}
                  </span>
                  <span>{prob.title}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 flex flex-col lg:flex-row gap-4 min-h-0">
          <section className="flex-1 min-h-[280px] lg:min-h-0 h-auto lg:h-full overflow-hidden">
            <ProblemDescriptionPanel problem={currentProblem} />
          </section>

          <section className="flex-1 min-h-[360px] lg:min-h-0 flex flex-col h-auto lg:h-full bg-surface rounded-xl shadow-xs border border-surface-variant/70 overflow-hidden relative">
            <IDETopBar
              courseId={course.id}
              assignmentId={assignment.id}
              allowedLanguages={currentProblem.allowedLanguages}
              selectedLanguage={selectedLanguage}
              onLanguageChange={handleLanguageChange}
              onRun={handleRun}
              onSubmit={handleSubmit}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
            />
            <div className="flex-1 min-h-[280px] lg:min-h-0 relative">
              <MonacoCodeEditor
                language={selectedLanguage}
                code={code}
                onChange={setCode}
              />
            </div>
          </section>
        </div>

        <TerminalPanel result={executionResult} isRunning={isRunning} />
      </main>

      <Modal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Code Submitted Successfully"
        description="Your solution has been evaluated and recorded."
        maxWidth="md"
      >
        <div className="flex flex-col items-center justify-center py-4 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-[32px]">verified</span>
          </div>
          <h4 className="font-display font-bold text-lg text-text-main mb-1">
            Submission Received
          </h4>
          <p className="text-xs text-text-muted max-w-sm mb-6">
            Your code for <strong>{currentProblem.title}</strong> was submitted and evaluated.
            View the detailed execution log and grade status in your submissions ledger.
          </p>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="md" onClick={() => setShowSubmitModal(false)}>
              Continue Working
            </Button>
            {newSubmissionId && (
              <Button variant="primary" size="md" onClick={() => router.push(`/student/submissions/${newSubmissionId}`)}>
                View Submission
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}