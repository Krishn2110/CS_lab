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

  async addSubmission(newSub) {
    const current = getStoredSubmissions();
    const updated = [newSub, ...current];
    saveSubmissions(updated);
    return newSub;
  },
};
