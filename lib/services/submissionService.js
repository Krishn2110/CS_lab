import { INITIAL_SUBMISSIONS } from '../mock-data/submissions';

let inMemorySubmissions = [...INITIAL_SUBMISSIONS];

const STORAGE_KEY = 'cs_lab_submissions_v1';

function getStoredSubmissions() {
  if (typeof window === 'undefined') {
    return inMemorySubmissions;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load submissions from storage', e);
  }
  return inMemorySubmissions;
}

function saveSubmissions(subs) {
  inMemorySubmissions = subs;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subs));
    } catch (e) {
      console.error('Failed to save submissions to storage', e);
    }
  }
}

export const submissionService = {
  async getAllSubmissions() {
    return getStoredSubmissions();
  },

  async getSubmissionById(submissionId) {
    const subs = getStoredSubmissions();
    return subs.find((s) => s.id === submissionId) || null;
  },

  async getSubmissionsByStudent(studentId) {
    const subs = getStoredSubmissions();
    return subs.filter((s) => s.studentId === studentId);
  },

  async getSubmissionsForProblem(problemId) {
    const subs = getStoredSubmissions();
    return subs.filter((s) => s.problemId === problemId);
  },

  async getSubmissionsByCourse(courseId) {
    const subs = getStoredSubmissions();
    if (!courseId || courseId === 'all') return subs;
    return subs.filter((s) => s.courseId === courseId);
  },

  async getSubmissionsByAssignment(assignmentId) {
    const subs = getStoredSubmissions();
    return subs.filter((s) => s.assignmentId === assignmentId);
  },

  async getPendingApprovalSubmissions(courseId) {
    const subs = getStoredSubmissions();
    return subs.filter((s) => {
      const isPending = s.status === 'GRADED_PENDING_APPROVAL';
      if (!isPending) return false;
      if (courseId && courseId !== 'all') {
        return s.courseId === courseId;
      }
      return true;
    });
  },

  async addSubmission(newSub) {
    const current = getStoredSubmissions();
    const updated = [newSub, ...current];
    saveSubmissions(updated);
    return newSub;
  },

  async updateSubmission(submissionId, updates) {
    const current = getStoredSubmissions();
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        return { ...s, ...updates };
      }
      return s;
    });
    saveSubmissions(updated);
    return updated.find((s) => s.id === submissionId) || null;
  },

  async approveSubmission(submissionId, marksAwarded, remarks, approverName = 'Prof. Vance') {
    const current = getStoredSubmissions();
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        return {
          ...s,
          status: 'VISIBLE_TO_STUDENT',
          marksAwarded: marksAwarded !== undefined ? marksAwarded : s.marksAwarded,
          reviewerRemarks: remarks !== undefined ? remarks : s.reviewerRemarks,
          approvedBy: approverName,
          approvedAt: new Date().toLocaleString(),
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return updated.find((s) => s.id === submissionId) || null;
  },

  async batchApprovePending(courseId, approverName = 'Prof. Vance') {
    const current = getStoredSubmissions();
    let count = 0;
    const updated = current.map((s) => {
      const matchCourse = !courseId || courseId === 'all' || s.courseId === courseId;
      if (s.status === 'GRADED_PENDING_APPROVAL' && matchCourse) {
        count++;
        return {
          ...s,
          status: 'VISIBLE_TO_STUDENT',
          approvedBy: approverName,
          approvedAt: new Date().toLocaleString(),
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return { count, updated };
  },

  async requestTARecheck(submissionId, note) {
    const current = getStoredSubmissions();
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        return {
          ...s,
          status: 'PENDING',
          recheckNote: note,
          reviewerRemarks: `[Professor Recheck Requested]: ${note}`,
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return updated.find((s) => s.id === submissionId) || null;
  },

  async assignTAGrader(submissionId, taName) {
    const current = getStoredSubmissions();
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        return {
          ...s,
          gradedBy: taName,
          assignedTA: taName,
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return updated.find((s) => s.id === submissionId) || null;
  },

  async submitTAGrade(submissionId, marksAwarded, remarks, taName = 'Sarah Jenkins (TA)') {
    const current = getStoredSubmissions();
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        return {
          ...s,
          status: 'GRADED_PENDING_APPROVAL',
          marksAwarded: Number(marksAwarded),
          reviewerRemarks: remarks,
          gradedBy: taName,
          gradedAt: new Date().toLocaleString(),
          recheckNote: null, // Clear recheck note once TA grades
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return updated.find((s) => s.id === submissionId) || null;
  },

  async getSubmissionsForTA(taName = 'Sarah Jenkins (TA)', courseCodes = ['CS301', 'CS405']) {
    const subs = getStoredSubmissions();
    return subs.filter((s) => {
      const isAssignedDirectly = s.gradedBy === taName || s.assignedTA === taName;
      const isAssignedCourse = courseCodes.includes(s.courseCode);
      return isAssignedDirectly || isAssignedCourse;
    });
  },

  async autoGradeSubmission(submissionId, releaseDirectly = false) {
    const current = getStoredSubmissions();
    let updatedSub = null;
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        const max = s.maxMarks || 100;
        const total = s.totalTests && s.totalTests > 0 ? s.totalTests : 1;
        const passed = s.passedTests !== undefined ? s.passedTests : total;
        const autoScore = Math.round((passed / total) * max);

        updatedSub = {
          ...s,
          marksAwarded: autoScore,
          gradingMethod: 'AUTOMATIC',
          status: releaseDirectly ? 'VISIBLE_TO_STUDENT' : 'GRADED_PENDING_APPROVAL',
          gradedBy: 'Automated Suite Engine',
          gradedAt: new Date().toLocaleString(),
          reviewerRemarks: `[Auto-Grader]: Evaluated test suite. ${passed}/${total} test cases passed (${Math.round((passed / total) * 100)}%). Execution telemetry nominal.`,
          recheckNote: null,
        };
        return updatedSub;
      }
      return s;
    });
    saveSubmissions(updated);
    return updatedSub;
  },

  async batchAutoGradePending(courseId = 'ALL') {
    const current = getStoredSubmissions();
    let gradedCount = 0;
    const updated = current.map((s) => {
      const matchCourse = courseId === 'ALL' || s.courseId === courseId || s.courseCode === courseId;
      const isPending = s.status === 'PENDING' || s.marksAwarded === null || s.marksAwarded === undefined;

      if (matchCourse && isPending) {
        gradedCount++;
        const max = s.maxMarks || 100;
        const total = s.totalTests && s.totalTests > 0 ? s.totalTests : 1;
        const passed = s.passedTests !== undefined ? s.passedTests : total;
        const autoScore = Math.round((passed / total) * max);

        return {
          ...s,
          marksAwarded: autoScore,
          gradingMethod: 'AUTOMATIC',
          status: 'GRADED_PENDING_APPROVAL',
          gradedBy: 'Automated Suite Engine',
          gradedAt: new Date().toLocaleString(),
          reviewerRemarks: `[Auto-Grader Batch]: Evaluated test suite. ${passed}/${total} test cases passed (${Math.round((passed / total) * 100)}%).`,
          recheckNote: null,
        };
      }
      return s;
    });
    saveSubmissions(updated);
    return { gradedCount, updated };
  },

  async manualGradeSubmission(submissionId, { marksAwarded, remarks, rubricBreakdown, graderName = 'Prof. Arthur Vance', releaseDirectly = false }) {
    const current = getStoredSubmissions();
    let updatedSub = null;
    const updated = current.map((s) => {
      if (s.id === submissionId) {
        updatedSub = {
          ...s,
          marksAwarded: Number(marksAwarded),
          gradingMethod: 'MANUAL',
          manualRubric: rubricBreakdown || null,
          reviewerRemarks: remarks,
          status: releaseDirectly ? 'VISIBLE_TO_STUDENT' : 'GRADED_PENDING_APPROVAL',
          gradedBy: graderName,
          gradedAt: new Date().toLocaleString(),
          recheckNote: null,
        };
        return updatedSub;
      }
      return s;
    });
    saveSubmissions(updated);
    return updatedSub;
  },
};

