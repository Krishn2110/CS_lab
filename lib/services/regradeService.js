import { INITIAL_REGRADE_REQUESTS } from '../mock-data/regrade';
import { submissionService } from './submissionService';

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

export const REGRADE_THRESHOLD = 1;

export const regradeService = {
  getRegradeThreshold() {
    return REGRADE_THRESHOLD;
  },

  async getAllRegradeRequests() {
    return getStoredRegrades();
  },

  async getRegradeById(id) {
    const regrades = getStoredRegrades();
    return regrades.find((r) => r.id === id) || null;
  },

  async getRegradeBySubmissionId(submissionId) {
    const regrades = getStoredRegrades();
    return regrades.find((r) => r.submissionId === submissionId) || null;
  },

  async getRegradeCountForSubmission(submissionId) {
    const regrades = getStoredRegrades();
    return regrades.filter((r) => r.submissionId === submissionId).length;
  },

  async createRegradeRequest(data) {
    const current = getStoredRegrades();
    if (data.submissionId) {
      const existing = current.filter((r) => r.submissionId === data.submissionId);
      if (existing.length >= REGRADE_THRESHOLD) {
        throw new Error(
          `Regrade threshold reached. Maximum allowed is ${REGRADE_THRESHOLD} regrade request per submission.`
        );
      }
    }

    let sub = null;
    if (data.submissionId) {
      try {
        sub = await submissionService.getSubmissionById(data.submissionId);
      } catch (e) {
        console.error('Failed to lookup submission for regrade', e);
      }
    }

    const newRequest = {
      id: `reg-${Date.now().toString(36)}`,
      submissionId: data.submissionId,
      studentId: data.studentId || (sub ? sub.studentId : 'usr-student-01'),
      studentName: data.studentName || (sub ? sub.studentName : 'Alex Mercer'),
      studentEmail: data.studentEmail || (sub ? sub.studentEmail : 'alex.mercer@university.edu'),
      courseCode: data.courseCode || (sub ? sub.courseCode : 'CS301'),
      assignmentTitle: data.assignmentTitle || (sub ? sub.assignmentTitle : 'Assignment'),
      problemTitle: data.problemTitle || (sub ? sub.problemTitle : 'Problem'),
      currentMarks: data.currentMarks !== undefined ? data.currentMarks : (sub ? sub.marksAwarded : 0),
      maxMarks: data.maxMarks !== undefined ? data.maxMarks : (sub ? sub.maxMarks : 100),
      subject: data.subject,
      comment: data.comment,
      status: 'OPEN',
      createdAt: 'Just now',
      response: null,
    };

    const updated = [newRequest, ...current];
    saveRegrades(updated);
    return newRequest;
  },

  async resolveRegradeRequest(regradeId, { status, response, marksAdjustment, resolvedBy = 'Prof. Vance' }) {
    const current = getStoredRegrades();
    const target = current.find((r) => r.id === regradeId);
    if (!target) return null;

    const updated = current.map((r) => {
      if (r.id === regradeId) {
        return {
          ...r,
          status, // 'RESOLVED' or 'REJECTED'
          response,
          resolvedBy,
          resolvedAt: new Date().toLocaleString(),
          marksAdjustment: marksAdjustment || 0,
        };
      }
      return r;
    });

    saveRegrades(updated);

    // If marks adjusted, update corresponding submission
    if (target.submissionId && marksAdjustment) {
      const sub = await submissionService.getSubmissionById(target.submissionId);
      if (sub) {
        const newMarks = Math.min(sub.maxMarks, Math.max(0, (sub.marksAwarded || 0) + Number(marksAdjustment)));
        await submissionService.updateSubmission(target.submissionId, {
          marksAwarded: newMarks,
          reviewerRemarks: `${sub.reviewerRemarks || ''}\n[Professor Regrade Resolution]: ${response} (Adjusted by ${marksAdjustment > 0 ? '+' : ''}${marksAdjustment})`,
        });
      }
    }

    return updated.find((r) => r.id === regradeId);
  },

  async addTAReviewNote(regradeId, { taNotes, recommendation, taName = 'Sarah Jenkins (TA)' }) {
    const current = getStoredRegrades();
    const updated = current.map((r) => {
      if (r.id === regradeId) {
        return {
          ...r,
          status: 'IN_REVIEW',
          taNotes,
          taRecommendation: recommendation,
          taReviewedBy: taName,
          taReviewedAt: new Date().toLocaleString(),
        };
      }
      return r;
    });
    saveRegrades(updated);
    return updated.find((r) => r.id === regradeId);
  },
};
