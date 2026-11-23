'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminRoleGuard } from '@/components/admin/layout/AdminRoleGuard';
import { AdminAppShell } from '@/components/admin/layout/AdminAppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/States';
import { parseStudentCSV, downloadStudentCSVTemplate } from '@/lib/utils/csvParser';

export default function AdminUsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [toastMsg, setToastMsg] = useState('');

  // Add User Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('STUDENT');
  const [newUserDept, setNewUserDept] = useState('Department of Computer Science');
  const [newUserStudentId, setNewUserStudentId] = useState('');
  const [newUserSem, setNewUserSem] = useState('1'); // New Semester state
  const [newUserOffice, setNewUserOffice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CSV Import State
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [parsedCsvStudents, setParsedCsvStudents] = useState([]);
  const [csvErrors, setCsvErrors] = useState([]);
  const [isCsvImporting, setIsCsvImporting] = useState(false);

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editRole, setEditRole] = useState('');
  const [editStatus, setEditStatus] = useState('ACTIVE');

  // Helper to attach JWT/Token
  const getAuthHeaders = () => {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php`, {
          method: 'GET',
          headers: getAuthHeaders()
        });
        if (response.status === 401 || response.status === 403) {
          router.push('/login');
          return;
        }
        const result = await response.json();
        if (result.status === 'success') {
          setUsers(result.data);
        }
      } catch (err) {
        console.error('Failed to load users', err);
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, [router]);

  const handleCsvFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        const result = parseStudentCSV(text);
        setParsedCsvStudents(result.students);
        setCsvErrors(result.errors);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmCsvImport = async () => {
    if (parsedCsvStudents.length === 0) return;
    setIsCsvImporting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php?action=bulk_import`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ students: parsedCsvStudents })
      });
      const result = await response.json();
      
      if (result.status === 'success') {
        setUsers(result.data.users);
        setShowCsvModal(false);
        setParsedCsvStudents([]);
        setCsvErrors([]);
        setToastMsg(`Successfully imported ${result.data.addedCount} students into the directory.`);
        setTimeout(() => setToastMsg(''), 4000);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error('CSV Import Error:', err);
    } finally {
      setIsCsvImporting(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    setIsSubmitting(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: newUserName.trim(),
          email: newUserEmail.trim(),
          role: newUserRole,
          department: newUserDept,
          studentId: newUserRole === 'STUDENT' ? newUserStudentId || undefined : undefined,
          sem: newUserRole === 'STUDENT' ? newUserSem || undefined : undefined,
          office: newUserRole !== 'STUDENT' ? newUserOffice || undefined : undefined,
        })
      });
      const result = await response.json();

      if (result.status === 'success') {
        setUsers((prev) => [result.data, ...prev]);
        setShowAddModal(false);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserStudentId('');
        setNewUserSem('1');
        setNewUserOffice('');
        setToastMsg(`User ${result.data.name} (${result.data.role}) created successfully.`);
        setTimeout(() => setToastMsg(''), 3500);
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEditUser = async () => {
    if (!editingUser) return;
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php?id=${editingUser.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ role: editRole, status: editStatus })
      });
      const result = await response.json();
      
      if (result.status === 'success') {
        setUsers((prev) => prev.map((u) => (u.id === result.data.id ? result.data : u)));
        setEditingUser(null);
        setToastMsg(`Updated permissions for ${result.data.name}.`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!confirm(`Are you sure you want to remove ${user.name} from the user directory?`)) {
      return;
    }
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php?id=${user.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      const result = await response.json();

      if (result.status === 'success') {
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        setToastMsg(`User ${user.name} removed.`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleStatus = async (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/users.php?id=${user.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      const result = await response.json();

      if (result.status === 'success') {
        setUsers((prev) => prev.map((u) => (u.id === result.data.id ? result.data : u)));
        setToastMsg(`${user.name} marked as ${newStatus}.`);
        setTimeout(() => setToastMsg(''), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <AdminRoleGuard>
        <AdminAppShell title="User Directory" subtitle="Loading users...">
          <LoadingState message="Fetching academic user directory..." />
        </AdminAppShell>
      </AdminRoleGuard>
    );
  }

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !search ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.department?.toLowerCase().includes(q) ||
      u.studentId?.toLowerCase().includes(q);

    const matchRole = selectedRole === 'ALL' || u.role === selectedRole;
    const matchStatus = selectedStatus === 'ALL' || u.status === selectedStatus;

    return matchSearch && matchRole && matchStatus;
  });

  return (
    <AdminRoleGuard>
      <AdminAppShell
        title="User & Identity Directory"
        subtitle="Manage faculty, student, TA, and administrator permissions and profiles."
        actions={
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              icon="upload_file"
              onClick={() => setShowCsvModal(true)}
            >
              Import Students (CSV)
            </Button>
            <Button
              size="sm"
              variant="primary"
              icon="person_add"
              onClick={() => setShowAddModal(true)}
            >
              Add New User
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-6 w-full">
          {/* Toast Notification */}
          {toastMsg && (
            <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-semibold flex items-center justify-between animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-700 text-lg">check_circle</span>
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg('')} className="text-purple-700">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          )}

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Total Directory</span>
                <span className="text-xl font-bold font-display text-text-main">{users.length}</span>
              </div>
              <span className="material-symbols-outlined text-text-muted/60 text-2xl">group</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Students</span>
                <span className="text-xl font-bold font-display text-primary">
                  {users.filter((u) => u.role === 'STUDENT').length}
                </span>
              </div>
              <span className="material-symbols-outlined text-primary/70 text-2xl">person</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Faculty Instructors</span>
                <span className="text-xl font-bold font-display text-primary">
                  {users.filter((u) => u.role === 'PROFESSOR').length}
                </span>
              </div>
              <span className="material-symbols-outlined text-primary/70 text-2xl">psychology</span>
            </div>
            <div className="p-3.5 rounded-xl bg-surface border border-outline-variant/30 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-text-muted block font-medium">Teaching Assistants</span>
                <span className="text-xl font-bold font-display text-secondary">
                  {users.filter((u) => u.role === 'TA').length}
                </span>
              </div>
              <span className="material-symbols-outlined text-secondary text-2xl">assignment_ind</span>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 sm:p-4 bg-surface rounded-2xl border border-outline-variant/30 shadow-2xs">
            <div className="w-full md:w-80">
              <Input
                placeholder="Search by name, email, department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon="search"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                aria-label="Filter users by role"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="PROFESSOR">Faculty</option>
                <option value="TA">Teaching Assistants</option>
                <option value="ADMIN">Administrators</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                aria-label="Filter users by status"
                className="px-3 py-2 text-xs font-medium rounded-xl bg-surface-container-low border border-outline-variant/40 text-text-main outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              <div className="text-xs text-text-muted font-medium ml-auto md:ml-2">
                {filtered.length} Users
              </div>
            </div>
          </div>

          {/* Users Table Card */}
          <Card className="overflow-hidden p-0 border border-outline-variant/30 shadow-2xs rounded-2xl">
            <div className="overflow-x-auto w-full">
              <table className="w-full min-w-[850px] text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/80 border-b border-outline-variant/30 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                    <th className="py-3.5 px-4 min-w-[220px]">User Profile</th>
                    <th className="py-3.5 px-4 min-w-[130px]">Role</th>
                    <th className="py-3.5 px-4 min-w-[180px]">Department</th>
                    <th className="py-3.5 px-4 min-w-[120px]">Status</th>
                    <th className="py-3.5 px-4 min-w-[140px]">Last Active</th>
                    <th className="py-3.5 px-4 min-w-[160px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-xs">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-text-muted">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <span className="material-symbols-outlined text-3xl text-text-muted/60">
                            person_search
                          </span>
                          <span className="font-medium">No users match the search filters.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filtered.map((user) => {
                      const isStudent = user.role === 'STUDENT';
                      const isProf = user.role === 'PROFESSOR';
                      const isTA = user.role === 'TA';
                      const isAdmin = user.role === 'ADMIN';

                      return (
                        <tr
                          key={user.id}
                          className="hover:bg-primary/5 transition-colors duration-150 group"
                        >
                          <td className="py-3.5 px-4 font-semibold text-text-main">
                            <div className="flex items-center gap-3">
                              <img
                                src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=250'}
                                alt={user.name}
                                className="w-8 h-8 rounded-full object-cover shrink-0 shadow-2xs border border-white"
                              />
                              <div className="min-w-0">
                                <span className="block font-medium truncate">{user.name}</span>
                                <span className="text-[11px] text-text-muted truncate block">
                                  {user.email}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            {isAdmin ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                                <span>Administrator</span>
                              </span>
                            ) : isProf ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container border border-primary/20">
                                <span>Faculty</span>
                              </span>
                            ) : isTA ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/20">
                                <span>TA</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-surface-container-high text-text-main border border-outline-variant/30">
                                <span>Student</span>
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-text-muted text-[11px] truncate max-w-[180px]">
                            <div className="flex flex-col">
                              <span className="font-semibold text-text-main">{user.department || 'Computer Science'}</span>
                              {isStudent && (
                                <span className="mt-0.5 opacity-80">
                                  ID: {user.studentId || 'N/A'} {user.sem ? `• Sem ${user.sem}` : ''}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(user)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                                user.status === 'ACTIVE'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                                  : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                              }`}
                              title="Click to toggle account status"
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-gray-400'
                                }`}
                              />
                              <span>{user.status || 'ACTIVE'}</span>
                            </button>
                          </td>

                          <td className="py-3.5 px-4 text-text-muted font-mono text-[11px]">
                            {user.lastActive || 'Never logged in'}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                icon="edit"
                                onClick={() => {
                                  setEditingUser(user);
                                  setEditRole(user.role);
                                  setEditStatus(user.status || 'ACTIVE');
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                icon="delete"
                                className="text-error hover:bg-error-container/20"
                                onClick={() => handleDeleteUser(user)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Add User Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-lg p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-xl">
                      person_add
                    </span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Add New Academic User
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Morgan"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      University Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@university.edu"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        System Role *
                      </label>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="STUDENT">Student</option>
                        <option value="PROFESSOR">Faculty Instructor</option>
                        <option value="TA">Teaching Assistant</option>
                        <option value="ADMIN">System Administrator</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Department
                      </label>
                      <input
                        type="text"
                        value={newUserDept}
                        onChange={(e) => setNewUserDept(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  {newUserRole === 'STUDENT' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-text-main mb-1">
                          Student ID
                        </label>
                        <input
                          type="text"
                          placeholder="CS-340"
                          value={newUserStudentId}
                          onChange={(e) => setNewUserStudentId(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-text-main mb-1">
                          Semester
                        </label>
                        <select
                          value={newUserSem}
                          onChange={(e) => setNewUserSem(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option value="1">1st Semester</option>
                          <option value="2">2nd Semester</option>
                          <option value="3">3rd Semester</option>
                          <option value="4">4th Semester</option>
                          <option value="5">5th Semester</option>
                          <option value="6">6th Semester</option>
                          <option value="7">7th Semester</option>
                          <option value="8">8th Semester</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block font-semibold text-text-main mb-1">
                        Office Location
                      </label>
                      <input
                        type="text"
                        placeholder="Turing Hall, Room 302"
                        value={newUserOffice}
                        onChange={(e) => setNewUserOffice(e.target.value)}
                        className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  )}

                  <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowAddModal(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      icon="save"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Creating...' : 'Create Account'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Edit User Modal */}
          {editingUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-md p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <h3 className="font-bold text-base text-text-main font-display">
                    Edit Permissions: {editingUser.name}
                  </h3>
                  <button
                    onClick={() => setEditingUser(null)}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Assigned Role
                    </label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="STUDENT">Student</option>
                      <option value="PROFESSOR">Faculty Instructor</option>
                      <option value="TA">Teaching Assistant</option>
                      <option value="ADMIN">System Administrator</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-text-main mb-1">
                      Account Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/40 rounded-xl text-xs font-medium text-text-main outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive (Suspended)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingUser(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveEditUser}
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* CSV Import Modal */}
          {showCsvModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="bg-surface rounded-2xl border border-outline-variant/40 shadow-2xl w-full max-w-xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-purple-700 text-xl">
                      upload_file
                    </span>
                    <h3 className="font-bold text-base text-text-main font-display">
                      Import Students to Directory via CSV
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setShowCsvModal(false);
                      setParsedCsvStudents([]);
                      setCsvErrors([]);
                    }}
                    className="p-1 rounded-lg text-text-muted hover:text-text-main hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-lg">close</span>
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
                    <div>
                      <span className="font-semibold text-text-main block">
                        Directory CSV File Format
                      </span>
                      <span className="text-[11px] text-text-muted">
                        Headers: Name, Email, StudentId, Department
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      icon="download"
                      onClick={() => downloadStudentCSVTemplate('admin_students_import_template.csv')}
                    >
                      Download Template
                    </Button>
                  </div>

                  {/* File Selector */}
                  <div className="p-4 border-2 border-dashed border-outline-variant/50 rounded-xl text-center bg-surface-container-lowest/60 hover:bg-surface-container-lowest transition-colors">
                    <input
                      type="file"
                      id="admin-csv-upload"
                      accept=".csv,text/csv"
                      onChange={handleCsvFileChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="admin-csv-upload"
                      className="flex flex-col items-center justify-center cursor-pointer gap-1.5"
                    >
                      <span className="material-symbols-outlined text-3xl text-purple-700">
                        cloud_upload
                      </span>
                      <span className="font-semibold text-text-main">
                        Choose CSV File to Upload
                      </span>
                      <span className="text-[11px] text-text-muted">
                        Accepts .csv with comma-separated values
                      </span>
                    </label>
                  </div>

                  {/* Errors if any */}
                  {csvErrors.length > 0 && (
                    <div className="p-3 rounded-xl bg-error-container/20 border border-error/30 text-error space-y-1">
                      <span className="font-bold block">Validation Warnings:</span>
                      {csvErrors.map((err, i) => (
                        <p key={i} className="text-[11px]">
                          • {err}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Parsed Preview Table */}
                  {parsedCsvStudents.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-text-main">
                          Parsed Students ({parsedCsvStudents.length})
                        </span>
                        <span className="text-[11px] text-emerald-700 font-semibold">
                          Validated &amp; Ready
                        </span>
                      </div>
                      <div className="max-h-48 overflow-y-auto border border-outline-variant/30 rounded-xl">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-surface-container-low text-[10px] text-text-muted uppercase font-bold sticky top-0">
                            <tr>
                              <th className="p-2">Name</th>
                              <th className="p-2">Email</th>
                              <th className="p-2">Student ID</th>
                              <th className="p-2">Department</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-outline-variant/20 font-mono text-[11px]">
                            {parsedCsvStudents.map((s, idx) => (
                              <tr key={idx} className="hover:bg-primary/5">
                                <td className="p-2 font-sans font-medium text-text-main">{s.name}</td>
                                <td className="p-2 text-text-muted">{s.email}</td>
                                <td className="p-2">{s.studentId}</td>
                                <td className="p-2 font-sans text-text-muted truncate max-w-[120px]">{s.department}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-outline-variant/20 flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowCsvModal(false);
                      setParsedCsvStudents([]);
                      setCsvErrors([]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    icon="group_add"
                    disabled={parsedCsvStudents.length === 0 || isCsvImporting}
                    onClick={handleConfirmCsvImport}
                  >
                    {isCsvImporting
                      ? 'Importing...'
                      : `Import ${parsedCsvStudents.length} Students`}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </AdminAppShell>
    </AdminRoleGuard>
  );
}