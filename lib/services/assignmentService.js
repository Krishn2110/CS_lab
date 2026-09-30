import { MOCK_ASSIGNMENTS } from '../mock-data/assignments';
import { MOCK_PROBLEMS } from '../mock-data/problems';

export const assignmentService = {
  async getAssignmentsByCourseId(courseId) {
    return MOCK_ASSIGNMENTS.filter((a) => a.courseId === courseId);
  },

  async getAssignmentById(assignmentId) {
    const asg = MOCK_ASSIGNMENTS.find((a) => a.id === assignmentId);
    return asg || null;
  },

  async getProblemsForAssignment(assignmentId) {
    const asg = await this.getAssignmentById(assignmentId);
    if (!asg) return [];
    return asg.problemIds
      .map((pid) => MOCK_PROBLEMS[pid])
      .filter((p) => Boolean(p));
  },

  async getProblemById(problemId) {
    return MOCK_PROBLEMS[problemId] || null;
  },
};
