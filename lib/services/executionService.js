import { submissionService } from './submissionService';

export const executionService = {
  /**
   * Mock execution of student code against sample test cases (Run action)
   */
  async runCode(problem, language, code, customInput) {
    // Artificial slight delay for realistic UX (500ms)
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Basic heuristic: check if code is empty or has minimal content
    if (!code || code.trim().length < 20) {
      return {
        executionStatus: 'COMPILE_ERROR',
        executionTimeMs: 12,
        memoryKb: 4096,
        totalTests: problem.sampleTestCases?.length || 1,
        passedTests: 0,
        consoleOutput: `Error: Source code is empty or missing required solution structure.\nCompilation failed with exit code 1.`,
        failedTestCases: [
          {
            testCaseNumber: 1,
            isHidden: false,
            diffExplanation: 'Compilation failed before test cases could be executed.',
          },
        ],
      };
    }

    // Two Sum specific Stitch fidelity demonstration:
    if (problem.id === 'prob-two-sum') {
      const isComplete =
        code.includes('unordered_map') ||
        code.includes('seen') ||
        code.includes('HashMap');

      if (isComplete && !code.includes('// intentional-fail')) {
        return {
          executionStatus: 'ACCEPTED',
          executionTimeMs: 28,
          memoryKb: 10420,
          totalTests: 3,
          passedTests: 3,
          consoleOutput: `Compilation successful (gcc 13.2 -O3).\n[Test 1] Passed (8ms)\n[Test 2] Passed (9ms)\n[Test 3] Passed (11ms)\n\nAll 3 sample test cases passed successfully.`,
          failedTestCases: [],
        };
      } else {
        // Faithful recreation of Stitch "Wrong Answer" terminal screen:
        return {
          executionStatus: 'WRONG_ANSWER',
          executionTimeMs: 32,
          memoryKb: 11200,
          totalTests: 3,
          passedTests: 2,
          consoleOutput: `Compilation successful.\n[Test 1] Passed (9ms)\n[Test 2] Passed (10ms)\n[Test 3] Failed (13ms)\n\nTerminated with status: Wrong Answer`,
          failedTestCases: [
            {
              testCaseNumber: 3,
              isHidden: false,
              input: 'nums = [3, 2, 4]\ntarget = 6',
              studentOutput: '[0, 2]',
              expectedOutput: '[1, 2]',
              diffExplanation: 'Expected 1, got 0',
            },
          ],
        };
      }
    }

    // Default simulation for any other problem
    return {
      executionStatus: 'ACCEPTED',
      executionTimeMs: 36,
      memoryKb: 9800,
      totalTests: problem.sampleTestCases?.length || 1,
      passedTests: problem.sampleTestCases?.length || 1,
      consoleOutput: `Program compiled and executed successfully with ${language}.\nAll sample tests passed.`,
      failedTestCases: [],
    };
  },

  /**
   * Mock submission of student code against all test cases (Submit action)
   */
  async submitCode(problem, assignmentTitle, courseCode, language, code) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const totalTests =
      (problem.sampleTestCases?.length || 1) + (problem.hiddenTestCaseCount || 5);
    const isSuccess = code.length > 50 && !code.includes('// intentional-fail');

    const passedTests = isSuccess ? totalTests : totalTests - 1;
    const executionStatus = isSuccess ? 'ACCEPTED' : 'WRONG_ANSWER';

    const newSub = {
      id: `sub-${Date.now().toString(36)}`,
      problemId: problem.id,
      problemTitle: problem.title,
      assignmentId: problem.assignmentId,
      assignmentTitle: assignmentTitle,
      courseId: problem.courseId,
      courseCode: courseCode,
      studentId: 'usr-student-01',
      language,
      code,
      submittedAt: 'Just now',
      status: 'PENDING',
      executionStatus,
      executionTimeMs: 34,
      memoryKb: 11450,
      totalTests,
      passedTests,
      failedTestCases: isSuccess
        ? []
        : [
            {
              testCaseNumber: totalTests,
              isHidden: true,
              diffExplanation: `Test case ${totalTests} failed (Hidden evaluation test).`,
            },
          ],
      maxMarks: problem.marks,
    };

    await submissionService.addSubmission(newSub);
    return newSub;
  },
};
