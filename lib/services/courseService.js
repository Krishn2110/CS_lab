import { MOCK_COURSES } from '../mock-data/courses';
import { ENROLLED_STUDENTS } from '../mock-data/users';

export const courseService = {
  async getAllCourses() {
    return [...MOCK_COURSES];
  },

  async getCourseById(courseId) {
    const course = MOCK_COURSES.find(
      (c) => c.id === courseId || c.code.toLowerCase() === courseId?.toLowerCase()
    );
    return course || null;
  },

  async getCourseStudents(courseId) {
    // Return student roster for course
    return [...ENROLLED_STUDENTS];
  },
};
