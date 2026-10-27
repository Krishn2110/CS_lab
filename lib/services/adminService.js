import { MOCK_USERS } from '../mock-data/users';

const USERS_STORAGE_KEY = 'cs_lab_users_v1';
const ENV_STORAGE_KEY = 'cs_lab_admin_env_v1';
const LOGS_STORAGE_KEY = 'cs_lab_audit_logs_v1';

const INITIAL_ENV_CONFIG = {
  maintenanceMode: false,
  regradeLimit: 1,
  maxSubmissionFileSizeKb: 250,
  defaultContainerMemoryMb: 512,
  defaultExecutionTimeoutMs: 3000,
  sandboxNetworkAccess: false,
  runtimes: [
    {
      id: 'cpp',
      name: 'C++ (G++ 13.2 / Clang 17)',
      version: '13.2.0',
      command: 'g++ -O3 -std=c++20 solution.cpp',
      timeoutMs: 2000,
      memoryMb: 256,
      enabled: true,
    },
    {
      id: 'python',
      name: 'Python 3 (CPython 3.12)',
      version: '3.12.3',
      command: 'python3 solution.py',
      timeoutMs: 3000,
      memoryMb: 512,
      enabled: true,
    },
    {
      id: 'java',
      name: 'Java (OpenJDK 21 LTS)',
      version: '21.0.2',
      command: 'javac Solution.java && java Solution',
      timeoutMs: 4000,
      memoryMb: 512,
      enabled: true,
    },
    {
      id: 'rust',
      name: 'Rust (Rustc 1.76)',
      version: '1.76.0',
      command: 'rustc -O solution.rs',
      timeoutMs: 2500,
      memoryMb: 256,
      enabled: false,
    },
  ],
};

const INITIAL_AUDIT_LOGS = [
  {
    id: 'log-01',
    timestamp: 'Today at 4:15 PM',
    actor: 'Dr. Evelyn Reed (Admin)',
    action: 'Container Sandbox Health Check',
    category: 'SYSTEM',
    severity: 'INFO',
    details: 'Cluster node runner-01 through runner-04 operating at nominal 18% CPU load.',
  },
  {
    id: 'log-02',
    timestamp: 'Today at 2:30 PM',
    actor: 'Prof. Arthur Vance',
    action: 'Assignment Created',
    category: 'COURSE',
    severity: 'SUCCESS',
    details: 'Published Lab 4: Binary Trees & Search Structures for course CS301.',
  },
  {
    id: 'log-03',
    timestamp: 'Today at 1:40 PM',
    actor: 'Sarah Jenkins (TA)',
    action: 'Submission Graded',
    category: 'GRADING',
    severity: 'INFO',
    details: 'Graded submission sub-devon-two-sum-pending (25/25 pts awarded). Awaiting approval.',
  },
  {
    id: 'log-04',
    timestamp: 'Yesterday at 5:10 PM',
    actor: 'Dr. Evelyn Reed (Admin)',
    action: 'Staff Allocation Updated',
    category: 'USERS',
    severity: 'INFO',
    details: 'Assigned Sarah Jenkins as Teaching Assistant for course CS405 (Operating Systems).',
  },
  {
    id: 'log-05',
    timestamp: 'Yesterday at 3:15 PM',
    actor: 'Alex Mercer',
    action: 'Regrade Appeal Submitted',
    category: 'STUDENT',
    severity: 'WARNING',
    details: 'Requested regrade review for Lab 3: Hash Tables & Collisions.',
  },
  {
    id: 'log-06',
    timestamp: '2 days ago',
    actor: 'System Daemon',
    action: 'Docker Engine Prune',
    category: 'SYSTEM',
    severity: 'INFO',
    details: 'Reclaimed 4.2 GB of temporary compilation cache and exited containers.',
  },
];

let inMemoryUsers = [...MOCK_USERS];
let inMemoryEnv = { ...INITIAL_ENV_CONFIG };
let inMemoryLogs = [...INITIAL_AUDIT_LOGS];

function getStoredUsers() {
  if (typeof window === 'undefined') return inMemoryUsers;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load users from storage', e);
  }
  return inMemoryUsers;
}

function saveUsers(users) {
  inMemoryUsers = users;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users', e);
    }
  }
}

function getStoredEnv() {
  if (typeof window === 'undefined') return inMemoryEnv;
  try {
    const raw = localStorage.getItem(ENV_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load env config', e);
  }
  return inMemoryEnv;
}

function saveEnv(env) {
  inMemoryEnv = env;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ENV_STORAGE_KEY, JSON.stringify(env));
    } catch (e) {
      console.error('Failed to save env config', e);
    }
  }
}

function getStoredLogs() {
  if (typeof window === 'undefined') return inMemoryLogs;
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load logs', e);
  }
  return inMemoryLogs;
}

function saveLogs(logs) {
  inMemoryLogs = logs;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      console.error('Failed to save logs', e);
    }
  }
}

export const adminService = {
  // Users API
  async getAllUsers() {
    return getStoredUsers();
  },

  async getUserById(id) {
    const users = getStoredUsers();
    return users.find((u) => u.id === id) || null;
  },

  async createUser(userData) {
    const users = getStoredUsers();
    const newUser = {
      id: `usr-${Date.now().toString(36)}`,
      name: userData.name,
      email: userData.email,
      role: userData.role || 'STUDENT',
      department: userData.department || 'Department of Computer Science',
      status: userData.status || 'ACTIVE',
      title: userData.title || (userData.role === 'PROFESSOR' ? 'Faculty Instructor' : userData.role === 'TA' ? 'Teaching Assistant' : 'Undergraduate Student'),
      studentId: userData.studentId || (userData.role === 'STUDENT' ? `CS-${Math.floor(100 + Math.random() * 899)}` : undefined),
      office: userData.office,
      joinedDate: 'Just now',
      lastActive: 'Never',
      avatarUrl: userData.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250',
      assignedCourses: userData.assignedCourses || [],
    };

    const updated = [newUser, ...users];
    saveUsers(updated);

    this.logAuditEvent({
      action: 'User Created',
      actor: 'Admin',
      category: 'USERS',
      severity: 'SUCCESS',
      details: `Created user ${newUser.name} with role ${newUser.role} (${newUser.email}).`,
    });

    return newUser;
  },

  async bulkCreateStudents(studentsList) {
    const users = getStoredUsers();
    const createdList = [];
    for (let i = 0; i < studentsList.length; i++) {
      const s = studentsList[i];
      if (users.some((u) => u.email?.toLowerCase() === s.email?.toLowerCase())) {
        continue;
      }
      const newUser = {
        id: s.id || `usr-student-${Date.now().toString(36)}-${i}`,
        name: s.name,
        email: s.email,
        role: 'STUDENT',
        department: s.department || 'Computer Science & Engineering',
        status: 'ACTIVE',
        title: 'Undergraduate Student',
        studentId: s.studentId || `CS-${Math.floor(300 + Math.random() * 699)}`,
        joinedDate: 'Today',
        lastActive: 'Just registered',
        avatarUrl: s.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
        assignedCourses: [],
      };
      createdList.push(newUser);
    }

    const updated = [...createdList, ...users];
    saveUsers(updated);

    this.logAuditEvent({
      action: 'Bulk Student CSV Import',
      actor: 'Admin',
      category: 'USERS',
      severity: 'SUCCESS',
      details: `Imported ${createdList.length} new student accounts via CSV batch upload.`,
    });

    return {
      addedCount: createdList.length,
      users: updated,
    };
  },

  async updateUser(id, updates) {
    const users = getStoredUsers();
    let updatedUser = null;
    const updated = users.map((u) => {
      if (u.id === id) {
        updatedUser = { ...u, ...updates };
        return updatedUser;
      }
      return u;
    });
    saveUsers(updated);

    if (updatedUser) {
      this.logAuditEvent({
        action: 'User Profile Updated',
        actor: 'Admin',
        category: 'USERS',
        severity: 'INFO',
        details: `Updated details for ${updatedUser.name} (${updatedUser.email}).`,
      });
    }

    return updatedUser;
  },

  async deleteUser(id) {
    const users = getStoredUsers();
    const target = users.find((u) => u.id === id);
    const updated = users.filter((u) => u.id !== id);
    saveUsers(updated);

    if (target) {
      this.logAuditEvent({
        action: 'User Deleted',
        actor: 'Admin',
        category: 'USERS',
        severity: 'WARNING',
        details: `Deleted user ${target.name} (${target.email}) from directory.`,
      });
    }
    return true;
  },

  // Environment & Sandbox API
  async getEnvironmentConfig() {
    return getStoredEnv();
  },

  async updateEnvironmentConfig(updates) {
    const current = getStoredEnv();
    const updated = { ...current, ...updates };
    saveEnv(updated);

    this.logAuditEvent({
      action: 'Lab Environment Config Updated',
      actor: 'Admin',
      category: 'SYSTEM',
      severity: 'INFO',
      details: 'Updated compiler sandbox limits or system maintenance policies.',
    });

    return updated;
  },

  // Audit Logs API
  async getAuditLogs() {
    return getStoredLogs();
  },

  async logAuditEvent({ action, actor = 'Admin', category = 'SYSTEM', severity = 'INFO', details }) {
    const logs = getStoredLogs();
    const newLog = {
      id: `log-${Date.now().toString(36)}`,
      timestamp: 'Just now',
      actor,
      action,
      category,
      severity,
      details,
    };
    const updated = [newLog, ...logs];
    saveLogs(updated);
    return newLog;
  },
};
