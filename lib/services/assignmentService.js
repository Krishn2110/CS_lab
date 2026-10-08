import { MOCK_ASSIGNMENTS } from '../mock-data/assignments';
import { MOCK_PROBLEMS } from '../mock-data/problems';

let inMemoryAssignments = [...MOCK_ASSIGNMENTS];
let inMemoryProblems = { ...MOCK_PROBLEMS };

const ASSIGNMENTS_STORAGE_KEY = 'cs_lab_assignments_v1';
const PROBLEMS_STORAGE_KEY = 'cs_lab_problems_v1';

function getStoredAssignments() {
  if (typeof window === 'undefined') return inMemoryAssignments;
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load assignments', e);
  }
  return inMemoryAssignments;
}

function saveAssignments(list) {
  inMemoryAssignments = list;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ASSIGNMENTS_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save assignments', e);
    }
  }
}

function getStoredProblems() {
  if (typeof window === 'undefined') return inMemoryProblems;
  try {
    const raw = localStorage.getItem(PROBLEMS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load problems', e);
  }
  return inMemoryProblems;
}

function saveProblems(probs) {
  inMemoryProblems = probs;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PROBLEMS_STORAGE_KEY, JSON.stringify(probs));
    } catch (e) {
      console.error('Failed to save problems', e);
    }
  }
}

export const assignmentService = {
  async getAllAssignments() {
    return getStoredAssignments();
  },

  async getAssignmentsByCourseId(courseId) {
    const all = getStoredAssignments();
    return all.filter((a) => a.courseId === courseId);
  },

  async getAssignmentById(assignmentId) {
    const all = getStoredAssignments();
    return all.find((a) => a.id === assignmentId) || null;
  },

  async getProblemsForAssignment(assignmentId) {
    const asg = await this.getAssignmentById(assignmentId);
    if (!asg) return [];
    const problems = getStoredProblems();
    return (asg.problemIds || [])
      .map((pid) => problems[pid])
      .filter((p) => Boolean(p));
  },

  async getProblemById(problemId) {
    const problems = getStoredProblems();
    return problems[problemId] || null;
  },

  async createAssignment(data) {
    const current = getStoredAssignments();
    const isPractice = Boolean(data.isPractice || data.totalMarks === 0);
    const newAsg = {
      id: `asg-${Date.now().toString(36)}`,
      courseId: data.courseId,
      title: data.title,
      description: data.description,
      startDate: data.startDate || new Date().toISOString(),
      dueDate: isPractice ? (data.dueDate || 'Self-Paced (No Deadline)') : (data.dueDate || 'In 7 days'),
      status: data.status || 'ACTIVE',
      totalMarks: isPractice ? 0 : (Number(data.totalMarks) || 100),
      isPractice,
      assignmentType: isPractice ? 'PRACTICE' : 'GRADED',
      problemIds: data.problemIds || [],
    };
    const updated = [newAsg, ...current];
    saveAssignments(updated);
    return newAsg;
  },

  async updateAssignment(id, updates) {
    const current = getStoredAssignments();
    const updated = current.map((a) => (a.id === id ? { ...a, ...updates } : a));
    saveAssignments(updated);
    return updated.find((a) => a.id === id) || null;
  },

  async createProblem(problemData) {
    const problems = getStoredProblems();
    const id = problemData.id || `prob-${Date.now().toString(36)}`;
    const newProblem = {
      id,
      ...problemData,
    };
    problems[id] = newProblem;
    saveProblems(problems);

    // If attached to assignment, link problemId
    if (problemData.assignmentId) {
      const assignments = getStoredAssignments();
      const updatedAsgs = assignments.map((a) => {
        if (a.id === problemData.assignmentId && !a.problemIds?.includes(id)) {
          return {
            ...a,
            problemIds: [...(a.problemIds || []), id],
          };
        }
        return a;
      });
      saveAssignments(updatedAsgs);
    }

    return newProblem;
  },
};
