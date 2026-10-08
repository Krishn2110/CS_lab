import { CURRENT_STUDENT, CURRENT_PROFESSOR, CURRENT_TA, CURRENT_ADMIN } from '../mock-data/users';

const AUTH_STORAGE_KEY = 'cs_lab_auth_user_v1';

export const authService = {
  getCurrentUser() {
    if (typeof window === 'undefined') return CURRENT_STUDENT;
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to get auth user', e);
    }
    return CURRENT_STUDENT;
  },

  login(email, role = 'STUDENT') {
    let baseUser = CURRENT_STUDENT;
    const lowerEmail = (email || '').toLowerCase();
    if (role === 'ADMIN' || lowerEmail.includes('admin') || lowerEmail.includes('evelyn')) {
      baseUser = CURRENT_ADMIN;
    } else if (role === 'PROFESSOR' || lowerEmail.includes('vance') || lowerEmail.includes('prof')) {
      baseUser = CURRENT_PROFESSOR;
    } else if (role === 'TA' || lowerEmail.includes('jenkins') || lowerEmail.includes('ta')) {
      baseUser = CURRENT_TA;
    }

    const user = {
      ...baseUser,
      email: email || baseUser.email,
    };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } catch (e) {
        console.error('Failed to store auth user', e);
      }
    }
    return user;
  },

  loginAsProfessor() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(CURRENT_PROFESSOR));
      } catch (e) {
        console.error('Failed to set professor auth', e);
      }
    }
    return CURRENT_PROFESSOR;
  },

  loginAsTA() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(CURRENT_TA));
      } catch (e) {
        console.error('Failed to set TA auth', e);
      }
    }
    return CURRENT_TA;
  },

  loginAsStudent() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(CURRENT_STUDENT));
      } catch (e) {
        console.error('Failed to set student auth', e);
      }
    }
    return CURRENT_STUDENT;
  },

  logout() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch (e) {
        console.error('Failed to clear auth user', e);
      }
    }
  },

  isAuthenticated() {
    return Boolean(this.getCurrentUser());
  },

  loginAsAdmin() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(CURRENT_ADMIN));
      } catch (e) {
        console.error('Failed to set admin auth', e);
      }
    }
    return CURRENT_ADMIN;
  },

  isProfessor() {
    const user = this.getCurrentUser();
    return user && user.role === 'PROFESSOR';
  },

  isTA() {
    const user = this.getCurrentUser();
    return user && user.role === 'TA';
  },

  isAdmin() {
    const user = this.getCurrentUser();
    return user && user.role === 'ADMIN';
  },
};
