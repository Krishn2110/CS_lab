import { CURRENT_STUDENT } from '../mock-data/users';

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
    // Default to student if not logged out
    return CURRENT_STUDENT;
  },

  login(email) {
    const user = {
      ...CURRENT_STUDENT,
      email: email || CURRENT_STUDENT.email,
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
};
