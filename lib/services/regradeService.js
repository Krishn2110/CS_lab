import { INITIAL_REGRADE_REQUESTS } from '../mock-data/regrade';

let inMemoryRegrades = [...INITIAL_REGRADE_REQUESTS];
const REGRADE_STORAGE_KEY = 'cs_lab_regrade_requests_v1';

function getStoredRegrades() {
  if (typeof window === 'undefined') {
    return inMemoryRegrades;
  }
  try {
    const raw = localStorage.getItem(REGRADE_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load regrades', e);
  }
  return inMemoryRegrades;
}

function saveRegrades(regrades) {
  inMemoryRegrades = regrades;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(REGRADE_STORAGE_KEY, JSON.stringify(regrades));
    } catch (e) {
      console.error('Failed to save regrades', e);
    }
  }
}

export const regradeService = {
  async getRegradeBySubmissionId(submissionId) {
    const regrades = getStoredRegrades();
    return regrades.find((r) => r.submissionId === submissionId) || null;
  },

  async createRegradeRequest(data) {
    const newRequest = {
      id: `reg-${Date.now().toString(36)}`,
      submissionId: data.submissionId,
      studentId: data.studentId,
      subject: data.subject,
      comment: data.comment,
      status: 'OPEN',
      createdAt: 'Just now',
    };

    const current = getStoredRegrades();
    const updated = [newRequest, ...current];
    saveRegrades(updated);
    return newRequest;
  },
};
