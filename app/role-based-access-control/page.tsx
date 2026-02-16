'use client';

import React, { useState, useMemo, useCallback } from 'react';

// ============ TypeScript Types ============

type Role = 'Admin' | 'HR' | 'Employee';

interface Permission {
  id: string;
  name: string;
  description: string;
  module: string;
}

interface RoleConfig {
  role: Role;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: string;
  description: string;
  permissions: string[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  avatar: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  module: string;
  requiredRoles: Role[];
}

// ============ Mock Data ============

const allPermissions: Permission[] = [
  { id: 'p1', name: 'View Employees', description: 'View employee directory and profiles', module: 'Employees' },
  { id: 'p2', name: 'Create Employee', description: 'Add new employees to the system', module: 'Employees' },
  { id: 'p3', name: 'Edit Employee', description: 'Modify employee information', module: 'Employees' },
  { id: 'p4', name: 'Delete Employee', description: 'Remove employees from the system', module: 'Employees' },
  { id: 'p5', name: 'View Attendance', description: 'View attendance records', module: 'Attendance' },
  { id: 'p6', name: 'Manage Attendance', description: 'Mark and edit attendance records', module: 'Attendance' },
  { id: 'p7', name: 'View Leave Requests', description: 'View leave applications', module: 'Leave' },
  { id: 'p8', name: 'Approve Leave', description: 'Approve or reject leave requests', module: 'Leave' },
  { id: 'p9', name: 'Apply Leave', description: 'Submit leave applications', module: 'Leave' },
  { id: 'p10', name: 'View Departments', description: 'View department structure', module: 'Departments' },
  { id: 'p11', name: 'Manage Departments', description: 'Create and edit departments', module: 'Departments' },
  { id: 'p12', name: 'View Reports', description: 'Access analytics and reports', module: 'Reports' },
  { id: 'p13', name: 'Export Data', description: 'Export system data', module: 'Reports' },
  { id: 'p14', name: 'System Settings', description: 'Configure system preferences', module: 'Settings' },
  { id: 'p15', name: 'Manage Roles', description: 'Create and assign roles', module: 'Settings' },
  { id: 'p16', name: 'Audit Logs', description: 'View system audit trail', module: 'Settings' },
  { id: 'p17', name: 'View Own Profile', description: 'View personal profile information', module: 'Self-Service' },
  { id: 'p18', name: 'Edit Own Profile', description: 'Update personal information', module: 'Self-Service' },
  { id: 'p19', name: 'View Payslips', description: 'Access personal payslip records', module: 'Self-Service' },
  { id: 'p20', name: 'View Own Attendance', description: 'View personal attendance history', module: 'Self-Service' },
];

const roleConfigs: RoleConfig[] = [
  {
    role: 'Admin',
    label: 'Administrator',
    color: 'text-red-700',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    icon: '🛡️',
    description: 'Full system access with configuration and management capabilities',
    permissions: allPermissions.map(p => p.id),
  },
  {
    role: 'HR',
    label: 'HR Manager',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    icon: '👥',
    description: 'Employee and leave management with reporting access',
    permissions: ['p1', 'p2', 'p3', 'p5', 'p6', 'p7', 'p8', 'p10', 'p12', 'p17', 'p18', 'p19', 'p20'],
  },
  {
    role: 'Employee',
    label: 'Employee',
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    icon: '👤',
    description: 'Self-service portal with personal information access',
    permissions: ['p1', 'p5', 'p7', 'p9', 'p10', 'p17', 'p18', 'p19', 'p20'],
  },
];

const menuItems: MenuItem[] = [
  { id: 'm1', label: 'Dashboard', icon: '📊', module: 'Dashboard', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm2', label: 'Employee Directory', icon: '👥', module: 'Employees', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm3', label: 'Add Employee', icon: '➕', module: 'Employees', requiredRoles: ['Admin', 'HR'] },
  { id: 'm4', label: 'Attendance Tracker', icon: '📅', module: 'Attendance', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm5', label: 'Manage Attendance', icon: '✏️', module: 'Attendance', requiredRoles: ['Admin', 'HR'] },
  { id: 'm6', label: 'Leave Requests', icon: '🏖️', module: 'Leave', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm7', label: 'Approve Leaves', icon: '✅', module: 'Leave', requiredRoles: ['Admin', 'HR'] },
  { id: 'm8', label: 'Departments', icon: '🏢', module: 'Departments', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm9', label: 'Manage Departments', icon: '⚙️', module: 'Departments', requiredRoles: ['Admin'] },
  { id: 'm10', label: 'Reports & Analytics', icon: '📈', module: 'Reports', requiredRoles: ['Admin', 'HR'] },
  { id: 'm11', label: 'Export Data', icon: '📤', module: 'Reports', requiredRoles: ['Admin'] },
  { id: 'm12', label: 'System Settings', icon: '🔧', module: 'Settings', requiredRoles: ['Admin'] },
  { id: 'm13', label: 'Role Management', icon: '🔑', module: 'Settings', requiredRoles: ['Admin'] },
  { id: 'm14', label: 'Audit Logs', icon: '📋', module: 'Settings', requiredRoles: ['Admin'] },
  { id: 'm15', label: 'My Profile', icon: '🙍', module: 'Self-Service', requiredRoles: ['Admin', 'HR', 'Employee'] },
  { id: 'm16', label: 'My Payslips', icon: '💰', module: 'Self-Service', requiredRoles: ['Admin', 'HR', 'Employee'] },
];

const initialUsers: User[] = [
  { id: 'u1', name: 'Rajesh Kumar', email: 'rajesh.kumar@company.com', role: 'Admin', department: 'IT', avatar: 'RK', status: 'Active', lastLogin: '2026-02-16 09:15' },
  { id: 'u2', name: 'Priya Sharma', email: 'priya.sharma@company.com', role: 'HR', department: 'Human Resources', avatar: 'PS', status: 'Active', lastLogin: '2026-02-16 08:45' },
  { id: 'u3', name: 'Amit Patel', email: 'amit.patel@company.com', role: 'Employee', department: 'Engineering', avatar: 'AP', status: 'Active', lastLogin: '2026-02-15 17:30' },
  { id: 'u4', name: 'Sneha Reddy', email: 'sneha.reddy@company.com', role: 'HR', department: 'Human Resources', avatar: 'SR', status: 'Active', lastLogin: '2026-02-16 10:00' },
  { id: 'u5', name: 'Vikram Singh', email: 'vikram.singh@company.com', role: 'Employee', department: 'Marketing', avatar: 'VS', status: 'Inactive', lastLogin: '2026-02-10 14:20' },
  { id: 'u6', name: 'Ananya Gupta', email: 'ananya.gupta@company.com', role: 'Employee', department: 'Finance', avatar: 'AG', status: 'Active', lastLogin: '2026-02-16 07:55' },
  { id: 'u7', name: 'Deepak Joshi', email: 'deepak.joshi@company.com', role: 'Admin', department: 'IT', avatar: 'DJ', status: 'Active', lastLogin: '2026-02-15 22:10' },
];

// ============ Helper Functions ============

function getRoleConfig(role: Role): RoleConfig {
  return roleConfigs.find(r => r.role === role)!;
}

function hasPermission(role: Role, permissionId: string): boolean {
  const config = getRoleConfig(role);
  return config.permissions.includes(permissionId);
}

function canAccessMenuItem(role: Role, item: MenuItem): boolean {
  return item.requiredRoles.includes(role);
}

// ============ Main Page Component ============

export default function RoleBasedAccessControlPage() {
  const [activeRole, setActiveRole] = useState<Role>('Admin');
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<Role | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'permissions' | 'navigation'>('users');
  const [permissionFilter, setPermissionFilter] = useState<string>('All');

  // Form state
  const [formData, setFormData] = useState<Omit<User, 'id' | 'avatar' | 'lastLogin'>>({
    name: '',
    email: '',
    role: 'Employee',
    department: '',
    status: 'Active',
  });

  const activeRoleConfig = getRoleConfig(activeRole);

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = filterRole === 'All' || user.role === filterRole;
      const matchesStatus = filterStatus === 'All' || user.status === filterStatus;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, filterRole, filterStatus]);

  const permissionModules = useMemo(() => {
    const modules = Array.from(new Set(allPermissions.map(p => p.module)));
    return ['All', ...modules];
  }, []);

  const filteredPermissions = useMemo(() => {
    if (permissionFilter === 'All') return allPermissions;
    return allPermissions.filter(p => p.module === permissionFilter);
  }, [permissionFilter]);

  const accessibleMenuItems = useMemo(() => {
    return menuItems.filter(item => canAccessMenuItem(activeRole, item));
  }, [activeRole]);

  const restrictedMenuItems = useMemo(() => {
    return menuItems.filter(item => !canAccessMenuItem(activeRole, item));
  }, [activeRole]);

  const openAddModal = useCallback(() => {
    setEditingUser(null);
    setFormData({ name: '', email: '', role: 'Employee', department: '', status: 'Active' });
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((user: User) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, role: user.role, department: user.department, status: user.status });
    setIsModalOpen(true);
  }, []);

  const handleSave = useCallback(() => {
    if (!formData.name.trim() || !formData.email.trim() || !formData.department.trim()) return;
    if (editingUser) {
      setUsers(prev =>
        prev.map(u =>
          u.id === editingUser.id
            ? { ...u, ...formData, avatar: formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) }
            : u
        )
      );
    } else {
      const newUser: User = {
        id: `u${Date.now()}`,
        ...formData,
        avatar: formData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2),
        lastLogin: 'Never',
      };
      setUsers(prev => [...prev, newUser]);
    }
    setIsModalOpen(false);
  }, [formData, editingUser]);

  const handleDelete = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  }, []);

  const roleCounts = useMemo(() => ({
    Admin: users.filter(u => u.role === 'Admin').length,
    HR: users.filter(u => u.role === 'HR').length,
    Employee: users.filter(u => u.role === 'Employee').length,
  }), [users]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Role-Based Access Control</h1>
              <p className="text-sm text-gray-500 mt-1">Employee Management System — Manage roles, permissions, and user access</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 font-medium">Viewing as:</span>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${activeRoleConfig.bgColor} ${activeRoleConfig.color} border ${activeRoleConfig.borderColor}`}>
                <span>{activeRoleConfig.icon}</span>
                <span>{activeRoleConfig.label}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Role Switcher */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Switch Active Role (Demo)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {roleConfigs.map(config => (
              <button
                key={config.role}
                onClick={() => setActiveRole(config.role)}
                className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                  activeRole === config.role
                    ? `${config.borderColor} ${config.bgColor} shadow-md ring-2 ring-offset-1 ${
                        config.role === 'Admin' ? 'ring-red-300' : config.role === 'HR' ? 'ring-blue-300' : 'ring-green-300'
                      }`
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                {activeRole === config.role && (
                  <span className="absolute top-3 right-3 w-3 h-3 rounded-full bg-current animate-pulse" style={{ color: config.role === 'Admin' ? '#dc2626' : config.role === 'HR' ? '#2563eb' : '#16a34a' }} />
                )}
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{config.icon}</span>
                  <div>
                    <h3 className={`font-bold ${activeRole === config.role ? config.color : 'text-gray-900'}`}>{config.label}</h3>
                    <span className="text-xs text-gray-400">{roleCounts[config.role]} user{roleCounts[config.role] !== 1 ? 's' : ''}</span>
                  </div>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{config.description}</p>
                <div className="mt-2 text-xs font-medium text-gray-400">
                  {config.permissions.length} / {allPermissions.length} permissions
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { key: 'users' as const, label: 'User Management', icon: '👥' },
                { key: 'permissions' as const, label: 'Permission Matrix', icon: '🔐' },
                { key: 'navigation' as const, label: 'Navigation Access', icon: '🗺️' },
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Tab: User Management */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                {/* Controls */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full sm:w-auto">
                    <div className="relative flex-1 sm:max-w-xs">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <select
                      value={filterRole}
                      onChange={e => setFilterRole(e.target.value as Role | 'All')}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                    >
                      <option value="All">All Roles</option>
                      <option value="Admin">Admin</option>
                      <option value="HR">HR</option>
                      <option value="Employee">Employee</option>
                    </select>
                    <select
                      value={filterStatus}
                      onChange={e => setFilterStatus(e.target.value as 'All' | 'Active' | 'Inactive')}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                    >
                      <option value="All">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                  {activeRole === 'Admin' && (
                    <button
                      onClick={openAddModal}
                      className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm whitespace-nowrap"
                    >
                      + Add User
                    </button>
                  )}
                </div>

                {activeRole === 'Employee' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800 flex items-start gap-2">
                    <span className="text-lg leading-none">⚠️</span>
                    <span>As an Employee, you have read-only access to the user directory. Contact your Admin or HR manager to request changes.</span>
                  </div>
                )}

                {/* Users Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">User</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Role</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden md:table-cell">Department</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden lg:table-cell">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden lg:table-cell">Last Login</th>
                        {(activeRole === 'Admin' || activeRole === 'HR') && (
                          <th className="text-right py-3 px-4 font-semibold text-gray-600">Actions</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-gray-400">
                            <div className="text-4xl mb-2">🔍</div>
                            <p>No users found matching your criteria</p>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map(user => {
                          const userRoleConfig = getRoleConfig(user.role);
                          return (
                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold ${userRoleConfig.bgColor} ${userRoleConfig.color}`}>
                                    {user.avatar}
                                  </div>
                                  <div>
                                    <div className="font-medium text-gray-900">{user.name}</div>
                                    <div className="text-xs text-gray-400">{user.email}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${userRoleConfig.bgColor} ${userRoleConfig.color}`}>
                                  {userRoleConfig.icon} {user.role}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-600 hidden md:table-cell">{user.department}</td>
                              <td className="py-3 px-4 hidden lg:table-cell">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                                  user.status === 'Active' ? 'text-emerald-600' : 'text-gray-400'
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    user.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-300'
                                  }`} />
                                  {user.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-gray-500 text-xs hidden lg:table-cell">{user.lastLogin}</td>
                              {(activeRole === 'Admin' || activeRole === 'HR') && (
                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      onClick={() => openEditModal(user)}
                                      className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                      title="Edit user"
                                    >
                                      ✏️
                                    </button>
                                    {activeRole === 'Admin' && (
                                      <button
                                        onClick={() => handleDelete(user.id)}
                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                        title="Delete user"
                                      >
                                        🗑️
                                      </button>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="text-xs text-gray-400 pt-2">
                  Showing {filteredUsers.length} of {users.length} users
                </div>
              </div>
            )}

            {/* Tab: Permission Matrix */}
            {activeTab === 'permissions' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <p className="text-sm text-gray-500">View which permissions are granted to each role. Green indicates access, red indicates restricted.</p>
                  <select
                    value={permissionFilter}
                    onChange={e => setPermissionFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                  >
                    {permissionModules.map(mod => (
                      <option key={mod} value={mod}>{mod === 'All' ? 'All Modules' : mod}</option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-600">Permission</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-600 hidden sm:table-cell">Module</th>
                        {roleConfigs.map(config => (
                          <th key={config.role} className="text-center py-3 px-4 font-semibold">
                            <span className={config.color}>{config.icon} {config.role}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredPermissions.map(perm => (
                        <tr key={perm.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900">{perm.name}</div>
                            <div className="text-xs text-gray-400 mt-0.5">{perm.description}</div>
                          </td>
                          <td className="py-3 px-4 hidden sm:table-cell">
                            <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">
                              {perm.module}
                            </span>
                          </td>
                          {roleConfigs.map(config => {
                            const granted = hasPermission(config.role, perm.id);
                            const isActive = config.role === activeRole;
                            return (
                              <td key={config.role} className="py-3 px-4 text-center">
                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm ${
                                  granted
                                    ? isActive
                                      ? 'bg-emerald-100 text-emerald-600 ring-2 ring-emerald-300'
                                      : 'bg-emerald-50 text-emerald-500'
                                    : isActive
                                      ? 'bg-red-100 text-red-500 ring-2 ring-red-300'
                                      : 'bg-red-50 text-red-400'
                                }`}>
                                  {granted ? '✓' : '✕'}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  {roleConfigs.map(config => {
                    const grantedCount = config.permissions.length;
                    const percentage = Math.round((grantedCount / allPermissions.length) * 100);
                    return (
                      <div key={config.role} className={`p-4 rounded-lg border ${config.borderColor} ${config.bgColor}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className={`font-semibold ${config.color}`}>{config.icon} {config.label}</span>
                          <span className={`text-lg font-bold ${config.color}`}>{percentage}%</span>
                        </div>
                        <div className="w-full bg-white/50 rounded-full h-2 mb-1">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${
                              config.role === 'Admin' ? 'bg-red-400' : config.role === 'HR' ? 'bg-blue-400' : 'bg-green-400'
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500">{grantedCount} of {allPermissions.length} permissions</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab: Navigation Access */}
            {activeTab === 'navigation' && (
              <div className="space-y-6">
                <p className="text-sm text-gray-500">Preview which navigation items are visible for the currently selected role.</p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Accessible */}
                  <div>
                    <h3 className="text-sm font-semibold text-emerald-700 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Accessible ({accessibleMenuItems.length})
                    </h3>
                    <div className="space-y-2">
                      {accessibleMenuItems.map(item => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-200 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{item.icon}</span>
                            <div>
                              <div className="font-medium text-gray-900 text-sm">{item.label}</div>
                              <div className="text-xs text-gray-400">{item.module}</div>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {item.requiredRoles.map(role => {
                              const rc = getRoleConfig(role);
                              return (
                                <span key={role} className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${rc.bgColor} ${rc.color}`}>
                                  {role}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Restricted */}
                  <div>
                    <h3 className="text-sm font-semibold text-red-700 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      Restricted ({restrictedMenuItems.length})
                    </h3>
                    {restrictedMenuItems.length === 0 ? (
                      <div className="p-8 text-center bg-gray-50 border border-gray-200 rounded-lg">
                        <div className="text-3xl mb-2">🎉</div>
                        <p className="text-sm text-gray-500">This role has access to all navigation items</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {restrictedMenuItems.map(item => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg opacity-75"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-lg grayscale">{item.icon}</span>
                              <div>
                                <div className="font-medium text-gray-500 text-sm line-through">{item.label}</div>
                                <div className="text-xs text-gray-400">{item.module}</div>
                              </div>
                            </div>
                            <span className="text-xs text-red-500 font-medium">🔒 Locked</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Simulated Sidebar Preview */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 mb-3">Sidebar Preview — {activeRoleConfig.label}</h3>
                  <div className="bg-gray-900 rounded-xl p-4 max-w-xs">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${activeRoleConfig.bgColor} ${activeRoleConfig.color}`}>
                        {activeRoleConfig.icon}
                      </div>
                      <div>
                        <div className="text-white text-sm font-medium">{activeRoleConfig.label}</div>
                        <div className="text-gray-400 text-xs">EMS Portal</div>
                      </div>
                    </div>
                    <nav className="space-y-1">
                      {accessibleMenuItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                            idx === 0
                              ? 'bg-indigo-600 text-white'
                              : 'text-gray-300 hover:bg-gray-800'
                          }`}
                        >
                          <span className="text-base">{item.icon}</span>
                          <span>{item.label}</span>
                        </div>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Role Comparison Summary Footer */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Quick Role Comparison</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {roleConfigs.map(config => {
              const menuCount = menuItems.filter(m => canAccessMenuItem(config.role, m)).length;
              return (
                <div key={config.role} className={`p-4 rounded-lg border-2 transition-all ${
                  activeRole === config.role
                    ? `${config.borderColor} ${config.bgColor} shadow-sm`
                    : 'border-gray-100 bg-gray-50'
                }`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{config.icon}</span>
                    <span className={`font-bold ${activeRole === config.role ? config.color : 'text-gray-700'}`}>{config.label}</span>
                  </div>
                  <div className="space-y-2 text-xs text-gray-500">
                    <div className="flex justify-between"><span>Permissions</span><span className="font-semibold text-gray-700">{config.permissions.length}</span></div>
                    <div className="flex justify-between"><span>Menu Items</span><span className="font-semibold text-gray-700">{menuCount}</span></div>
                    <div className="flex justify-between"><span>Users</span><span className="font-semibold text-gray-700">{roleCounts[config.role]}</span></div>
                    <div className="flex justify-between">
                      <span>Access Level</span>
                      <span className={`font-semibold ${
                        config.role === 'Admin' ? 'text-red-600' : config.role === 'HR' ? 'text-blue-600' : 'text-green-600'
                      }`}>
                        {config.role === 'Admin' ? 'Full' : config.role === 'HR' ? 'Elevated' : 'Standard'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
              <h3 className="text-lg font-bold text-white">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h3>
              <p className="text-indigo-200 text-xs mt-0.5">
                {editingUser ? 'Update user information and role assignment' : 'Create a new user account with role assignment'}
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter full name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="user@company.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData(prev => ({ ...prev, role: e.target.value as Role }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                  >
                    <option value="Admin">Admin</option>
                    <option value="HR">HR</option>
                    <option value="Employee">Employee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as 'Active' | 'Inactive' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={e => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  placeholder="e.g. Engineering, Marketing"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Role Preview */}
              {formData.role && (
                <div className={`p-3 rounded-lg border ${getRoleConfig(formData.role).borderColor} ${getRoleConfig(formData.role).bgColor}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span>{getRoleConfig(formData.role).icon}</span>
                    <span className={`text-sm font-semibold ${getRoleConfig(formData.role).color}`}>
                      {getRoleConfig(formData.role).label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{getRoleConfig(formData.role).description}</p>
                  <p className="text-xs text-gray-400 mt-1">{getRoleConfig(formData.role).permissions.length} permissions will be granted</p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 px-6 py-4 flex justify-end gap-3 bg-gray-50">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!formData.name.trim() || !formData.email.trim() || !formData.department.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {editingUser ? 'Update User' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
