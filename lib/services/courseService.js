import { MOCK_COURSES } from '../mock-data/courses';
import { ENROLLED_STUDENTS } from '../mock-data/users';

const COURSES_STORAGE_KEY = 'cs_lab_courses_v2';
const ROSTER_STORAGE_KEY = 'cs_lab_course_rosters_v2';

let inMemoryCourses = [...MOCK_COURSES];
let inMemoryRosters = {};

function getStoredCourses() {
  if (typeof window === 'undefined') return inMemoryCourses;
  try {
    const raw = localStorage.getItem(COURSES_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load courses from storage', e);
  }
  return inMemoryCourses;
}

function saveCourses(courses) {
  inMemoryCourses = courses;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses));
    } catch (e) {
      console.error('Failed to save courses', e);
    }
  }
}

function getStoredRosters() {
  if (typeof window === 'undefined') return inMemoryRosters;
  try {
    const raw = localStorage.getItem(ROSTER_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load course rosters', e);
  }
  return inMemoryRosters;
}

function saveRosters(rosters) {
  inMemoryRosters = rosters;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(rosters));
    } catch (e) {
      console.error('Failed to save course rosters', e);
    }
  }
}

export const courseService = {
  async getAllCourses() {
    return getStoredCourses();
  },

  async getMajorCourses() {
    const courses = getStoredCourses();
    return courses.filter((c) => (c.courseType || 'MAJOR') === 'MAJOR');
  },

  async getMinorCourses() {
    const courses = getStoredCourses();
    return courses.filter((c) => c.courseType === 'MINOR');
  },

  async getCourseById(courseId) {
    const courses = getStoredCourses();
    const course = courses.find(
      (c) => c.id === courseId || c.code?.toLowerCase() === courseId?.toLowerCase()
    );
    return course || null;
  },

  async createCourse(courseData) {
    const courses = getStoredCourses();
    const newCourse = {
      id: courseData.id || `course-${courseData.code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      code: courseData.code.toUpperCase().trim(),
      title: courseData.title.trim(),
      instructor: courseData.instructor || 'Prof. Arthur Vance',
      term: courseData.term || 'Fall 2026',
      department: courseData.department || 'Department of Computer Science',
      courseType: courseData.courseType || 'MAJOR', // 'MAJOR' | 'MINOR'
      minorProgram: courseData.courseType === 'MINOR' ? courseData.minorProgram || 'Minor in Computer Science' : undefined,
      enrolledCount: Number(courseData.enrolledCount) || 30,
      description: courseData.description || 'Course laboratory curriculum.',
      colorVariant: courseData.colorVariant || (courseData.courseType === 'MINOR' ? 'secondary' : 'primary'),
      progressPercentage: 0,
      currentAverageGrade: 90,
      completedLabs: 0,
      totalLabs: courseData.totalLabs || 8,
      assignedTAs: courseData.assignedTAs || ['Sarah Jenkins (TA)'],
    };

    const updated = [newCourse, ...courses];
    saveCourses(updated);
    return newCourse;
  },

  async getCourseStudents(courseId) {
    const rosters = getStoredRosters();
    const courseSpecific = rosters[courseId] || [];
    // Combine baseline enrolled students with custom uploaded students for this course
    const combined = [...courseSpecific];
    for (const base of ENROLLED_STUDENTS) {
      if (!combined.some((s) => s.id === base.id || s.email === base.email)) {
        combined.push(base);
      }
    }
    return combined;
  },

  async bulkEnrollStudents(courseId, newStudents) {
    const rosters = getStoredRosters();
    const currentRoster = rosters[courseId] || [...ENROLLED_STUDENTS];

    const deduplicatedNew = newStudents.filter(
      (ns) => !currentRoster.some((es) => es.email?.toLowerCase() === ns.email?.toLowerCase())
    );

    const updatedRoster = [...deduplicatedNew, ...currentRoster];
    rosters[courseId] = updatedRoster;
    saveRosters(rosters);

    // Update course enrolled count
    const courses = getStoredCourses();
    const updatedCourses = courses.map((c) => {
      if (c.id === courseId || c.code?.toLowerCase() === courseId?.toLowerCase()) {
        return {
          ...c,
          enrolledCount: updatedRoster.length,
        };
      }
      return c;
    });
    saveCourses(updatedCourses);

    return {
      enrolledCount: updatedRoster.length,
      addedCount: deduplicatedNew.length,
      roster: updatedRoster,
    };
  },

  async addStudentToCourse(courseId, studentData) {
    const newStudent = {
      id: studentData.id || `stu-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: studentData.name.trim(),
      email: studentData.email.trim().toLowerCase(),
      studentId: studentData.studentId?.trim().toUpperCase() || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      department: studentData.department || 'Computer Science & Engineering',
      completedLabs: Number(studentData.completedLabs) || 0,
      totalLabs: Number(studentData.totalLabs) || 10,
      averageGrade: Number(studentData.averageGrade) || 0,
      status: studentData.status || 'ACTIVE',
      lastActive: 'Just enrolled',
    };

    const res = await this.bulkEnrollStudents(courseId, [newStudent]);
    return {
      student: newStudent,
      enrolledCount: res.enrolledCount,
      roster: res.roster,
    };
  },

  async removeStudentFromCourse(courseId, studentIdentifier) {
    const rosters = getStoredRosters();
    const currentRoster = rosters[courseId] || [...ENROLLED_STUDENTS];
    const filtered = currentRoster.filter(
      (s) => s.id !== studentIdentifier && s.studentId !== studentIdentifier && s.email !== studentIdentifier
    );
    rosters[courseId] = filtered;
    saveRosters(rosters);

    const courses = getStoredCourses();
    const updatedCourses = courses.map((c) => {
      if (c.id === courseId || c.code?.toLowerCase() === courseId?.toLowerCase()) {
        return {
          ...c,
          enrolledCount: filtered.length,
        };
      }
      return c;
    });
    saveCourses(updatedCourses);

    return {
      enrolledCount: filtered.length,
      roster: filtered,
    };
  },
};

