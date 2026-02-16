'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';

// ============================================================================
// TypeScript Types
// ============================================================================

type UserRole = 'Admin' | 'HR' | 'Employee';
type DeviceType = 'mobile' | 'tablet' | 'desktop';
type ViewMode = 'table' | 'cards';
type StatusType = 'Active' | 'On Leave' | 'Remote' | 'Inactive';
type DepartmentType = 'Engineering' | 'HR' | 'Marketing' | 'Finance' | 'Operations' | 'Design';

interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: DepartmentType;
  status: StatusType;
  phone: string;
  joinDate: string;
  avatar: string;
  position: string;
}

interface ModalState {
  isOpen: boolean;
  mode: 'add' | 'edit';
  employee: Employee | null;
}

interface FilterState {
  search: string;
  department: DepartmentType | 'All';
  status: StatusType | 'All';
  role: UserRole | 'All';
}

interface BreakpointInfo {
  width: number;
  device: DeviceType;
  label: string;
}

// ============================================================================
// Mock Data
// ============================================================================

const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    name: 'Sarah Chen',
    email: 'sarah.chen@company.com',
    role: 'Admin',
    department: 'Engineering',
    status: 'Active',
    phone: '+1 (555) 101-2001',
    joinDate: '2022-03-15',
    avatar: 'SC',
    position: 'Senior Software Engineer',
  },
  {
    id: 'EMP-002',
    name: 'Marcus Johnson',
    email: 'marcus.j@company.com',
    role: 'HR',
    department: 'HR',
    status: 'Active',
    phone: '+1 (555) 102-2002',
    joinDate: '2021-07-22',
    avatar: 'MJ',
    position: 'HR Manager',
  },
  {
    id: 'EMP-003',
    name: 'Aisha Patel',
    email: 'aisha.p@company.com',
    role: 'Employee',
    department: 'Marketing',
    status: 'Remote',
    phone: '+1 (555) 103-2003',
    joinDate: '2023-01-10',
    avatar: 'AP',
    position: 'Marketing Specialist',
  },
  {
    id: 'EMP-004',
    name: 'David Kim',
    email: 'david.kim@company.com',
    role: 'Employee',
    department: 'Finance',
    status: 'On Leave',
    phone: '+1 (555) 104-2004',
    joinDate: '2022-11-05',
    avatar: 'DK',
    position: 'Financial Analyst',
  },
  {
    id: 'EMP-005',
    name: 'Elena Rodriguez',
    email: 'elena.r@company.com',
    role: 'Admin',
    department: 'Operations',
    status: 'Active',
    phone: '+1 (555) 105-2005',
    joinDate: '2020-06-18',
    avatar: 'ER',
    position: 'Operations Director',
  },
  {
    id: 'EMP-006',
    name: 'James Wright',
    email: 'james.w@company.com',
    role: 'Employee',
    department: 'Design',
    status: 'Active',
    phone: '+1 (555) 106-2006',
    joinDate: '2023-04-01',
    avatar: 'JW',
    position: 'UI/UX Designer',
  },
  {
    id: 'EMP-007',
    name: 'Fatima Al-Hassan',
    email: 'fatima.ah@company.com',
    role: 'HR',
    department: 'HR',
    status: 'Active',
    phone: '+1 (555) 107-2007',
    joinDate: '2021-09-12',
    avatar: 'FA',
    position: 'Recruitment Lead',
  },
  {
    id: 'EMP-008',
    name: 'Tom Bradley',
    email: 'tom.b@company.com',
    role: 'Employee',
    department: 'Engineering',
    status: 'Inactive',
    phone: '+1 (555) 108-2008',
    joinDate: '2019-12-01',
    avatar: 'TB',
    position: 'Backend Developer',
  },
];

const DEPARTMENTS: DepartmentType[] = ['Engineering', 'HR', 'Marketing', 'Finance', 'Operations', 'Design'];
const STATUSES: StatusType[] = ['Active', 'On Leave', 'Remote', 'Inactive'];
const ROLES: UserRole[] = ['Admin', 'HR', 'Employee'];

// ============================================================================
// Utility Functions
// ============================================================================

function getStatusColor(status: StatusType): string {
  switch (status) {
    case 'Active': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'On Leave': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Remote': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Inactive': return 'bg-gray-100 text-gray-600 border-gray-200';
  }
}

function getRoleColor(role: UserRole): string {
  switch (role) {
    case 'Admin': return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'HR': return 'bg-pink-100 text-pink-800 border-pink-200';
    case 'Employee': return 'bg-sky-100 text-sky-800 border-sky-200';
  }
}

function getAvatarColor(name: string): string {
  const colors = [
    'bg-indigo-500', 'bg-rose-500', 'bg-teal-500', 'bg-orange-500',
    'bg-cyan-500', 'bg-violet-500', 'bg-emerald-500', 'bg-fuchsia-500',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function getDeviceType(width: number): DeviceType {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function useWindowSize(): BreakpointInfo {
  const [info, setInfo] = useState<BreakpointInfo>({ width: 1024, device: 'desktop', label: 'Desktop' });

  useEffect(() => {
    function update() {
      const w = window.innerWidth;
      const device = getDeviceType(w);
      const label = device === 'mobile' ? 'Mobile' : device === 'tablet' ? 'Tablet' : 'Desktop';
      setInfo({ width: w, device, label });
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return info;
}

// ============================================================================
// Sub-Components
// ============================================================================

function Badge({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${className}`}>
      {children}
    </span>
  );
}

function BreakpointIndicator({ info }: { info: BreakpointInfo }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 text-white rounded-full font-mono">
        <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        {info.width}px
      </div>
      <div className="hidden sm:flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-full text-slate-600">
        {info.device === 'mobile' && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="7" y="2" width="10" height="20" rx="2" />
            <line x1="12" y1="18" x2="12" y2="18.01" strokeLinecap="round" />
          </svg>
        )}
        {info.device === 'tablet' && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <line x1="12" y1="18" x2="12" y2="18.01" strokeLinecap="round" />
          </svg>
        )}
        {info.device === 'desktop' && (
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
        )}
        {info.label}
      </div>
    </div>
  );
}

function MobileSidebar({ isOpen, onClose, currentRole, onRoleChange }: {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}) {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl z-50 lg:hidden overflow-y-auto">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <span className="font-bold text-slate-900">EMS</span>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <nav className="p-3">
          <div className="mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Switch Role</p>
            {ROLES.map((role) => (
              <button
                key={role}
                onClick={() => { onRoleChange(role); onClose(); }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
                  currentRole === role
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Badge className={getRoleColor(role)}>{role}</Badge>
                {role} View
              </button>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Navigation</p>
            {['Dashboard', 'Employees', 'Attendance', 'Leave Requests', 'Departments', 'Settings'].map((item, i) => (
              <button
                key={item}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
                  i === 1 ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}

function FilterPanel({ filters, onChange, isOpen, onToggle, breakpoint }: {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  isOpen: boolean;
  onToggle: () => void;
  breakpoint: BreakpointInfo;
}) {
  const selectBase = 'w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors appearance-none';

  const content = (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Department</label>
        <select
          value={filters.department}
          onChange={(e) => onChange({ ...filters, department: e.target.value as DepartmentType | 'All' })}
          className={selectBase}
        >
          <option value="All">All Departments</option>
          {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Status</label>
        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value as StatusType | 'All' })}
          className={selectBase}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Role</label>
        <select
          value={filters.role}
          onChange={(e) => onChange({ ...filters, role: e.target.value as UserRole | 'All' })}
          className={selectBase}
        >
          <option value="All">All Roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
    </div>
  );

  if (breakpoint.device === 'desktop') {
    return <div className="mb-4">{content}</div>;
  }

  return (
    <div className="mb-4">
      <button
        onClick={onToggle}
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors mb-3"
      >
        <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M19 9l-7 7-7-7" />
        </svg>
        {isOpen ? 'Hide Filters' : 'Show Filters'}
        {(filters.department !== 'All' || filters.status !== 'All' || filters.role !== 'All') && (
          <span className="inline-flex items-center justify-center w-5 h-5 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
            {[filters.department, filters.status, filters.role].filter((f) => f !== 'All').length}
          </span>
        )}
      </button>
      {isOpen && (
        <div className="animate-in slide-in-from-top-2">{content}</div>
      )}
    </div>
  );
}

function EmployeeCard({ employee, onEdit, onDelete, currentRole }: {
  employee: Employee;
  onEdit: (e: Employee) => void;
  onDelete: (id: string) => void;
  currentRole: UserRole;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${getAvatarColor(employee.name)} flex items-center justify-center text-white font-semibold text-sm flex-shrink-0`}>
          {employee.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900 truncate">{employee.name}</h3>
              <p className="text-xs text-slate-500 truncate">{employee.position}</p>
            </div>
            {(currentRole === 'Admin' || currentRole === 'HR') && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => onEdit(employee)}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                {currentRole === 'Admin' && (
                  <button
                    onClick={() => onDelete(employee.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Badge className={getStatusColor(employee.status)}>{employee.status}</Badge>
            <Badge className={getRoleColor(employee.role)}>{employee.role}</Badge>
          </div>

          <div className="mt-3 space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span className="truncate">{employee.department}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="truncate">{employee.email}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>{employee.phone}</span>
            </div>
          </div>

          {/* Mobile-only action buttons */}
          {(currentRole === 'Admin' || currentRole === 'HR') && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2 sm:hidden">
              <button
                onClick={() => onEdit(employee)}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
              {currentRole === 'Admin' && (
                <button
                  onClick={() => onDelete(employee.id)}
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmployeeTable({ employees, onEdit, onDelete, currentRole }: {
  employees: Employee[];
  onEdit: (e: Employee) => void;
  onDelete: (id: string) => void;
  currentRole: UserRole;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Employee</th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden md:table-cell">Department</th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden lg:table-cell">Role</th>
              <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3 hidden xl:table-cell">Contact</th>
              {(currentRole === 'Admin' || currentRole === 'HR') && (
                <th className="text-right text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-3">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full ${getAvatarColor(emp.name)} flex items-center justify-center text-white font-semibold text-xs flex-shrink-0`}>
                      {emp.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{emp.name}</p>
                      <p className="text-xs text-slate-500 truncate">{emp.position}</p>
                      <p className="text-xs text-slate-400 md:hidden">{emp.department}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="text-sm text-slate-700">{emp.department}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge className={getStatusColor(emp.status)}>{emp.status}</Badge>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  <Badge className={getRoleColor(emp.role)}>{emp.role}</Badge>
                </td>
                <td className="px-4 py-3 hidden xl:table-cell">
                  <div className="text-xs text-slate-500">
                    <p className="truncate">{emp.email}</p>
                    <p>{emp.phone}</p>
                  </div>
                </td>
                {(currentRole === 'Admin' || currentRole === 'HR') && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(emp)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      {currentRole === 'Admin' && (
                        <button
                          onClick={() => onDelete(emp.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmployeeModal({ modal, onClose, onSave }: {
  modal: ModalState;
  onClose: () => void;
  onSave: (employee: Employee) => void;
}) {
  const [form, setForm] = useState<Employee>(
    modal.employee || {
      id: `EMP-${String(Date.now()).slice(-3)}`,
      name: '',
      email: '',
      role: 'Employee',
      department: 'Engineering',
      status: 'Active',
      phone: '',
      joinDate: new Date().toISOString().split('T')[0],
      avatar: '',
      position: '',
    }
  );

  useEffect(() => {
    if (modal.employee) {
      setForm(modal.employee);
    } else {
      setForm({
        id: `EMP-${String(Date.now()).slice(-3)}`,
        name: '',
        email: '',
        role: 'Employee',
        department: 'Engineering',
        status: 'Active',
        phone: '',
        joinDate: new Date().toISOString().split('T')[0],
        avatar: '',
        position: '',
      });
    }
  }, [modal.employee]);

  if (!modal.isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const avatar = form.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    onSave({ ...form, avatar });
  };

  const inputBase = 'w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors';
  const selectBase = 'w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors appearance-none';

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
        <div
          className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl sm:rounded-t-xl">
            <h2 className="text-lg font-semibold text-slate-900">
              {modal.mode === 'add' ? 'Add Employee' : 'Edit Employee'}
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-slate-600"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Jane Doe"
                  className={inputBase}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Position *</label>
                <input
                  type="text"
                  required
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  placeholder="e.g. Software Engineer"
                  className={inputBase}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@company.com"
                  className={inputBase}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className={inputBase}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Department</label>
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value as DepartmentType })}
                  className={selectBase}
                >
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                  className={selectBase}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as StatusType })}
                  className={selectBase}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Join Date</label>
                <input
                  type="date"
                  value={form.joinDate}
                  onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
                  className={inputBase}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
              >
                {modal.mode === 'add' ? 'Add Employee' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

function StatsCards({ employees }: { employees: Employee[] }) {
  const stats = useMemo(() => [
    {
      label: 'Total Employees',
      value: employees.length,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Active',
      value: employees.filter((e) => e.status === 'Active').length,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'On Leave',
      value: employees.filter((e) => e.status === 'On Leave').length,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Remote',
      value: employees.filter((e) => e.status === 'Remote').length,
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-blue-50 text-blue-600',
    },
  ], [employees]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 hover:shadow-sm transition-shadow">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg ${stat.color} flex items-center justify-center flex-shrink-0`}>
              {stat.icon}
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">{stat.label}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Main Page Component
// ============================================================================

export default function ResponsiveDesignPage() {
  const breakpoint = useWindowSize();
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    department: 'All',
    status: 'All',
    role: 'All',
  });
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    mode: 'add',
    employee: null,
  });

  // Auto-switch view mode based on screen size
  useEffect(() => {
    if (breakpoint.device === 'mobile') {
      setViewMode('cards');
    }
  }, [breakpoint.device]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        emp.name.toLowerCase().includes(searchLower) ||
        emp.email.toLowerCase().includes(searchLower) ||
        emp.position.toLowerCase().includes(searchLower) ||
        emp.id.toLowerCase().includes(searchLower);
      const matchesDept = filters.department === 'All' || emp.department === filters.department;
      const matchesStatus = filters.status === 'All' || emp.status === filters.status;
      const matchesRole = filters.role === 'All' || emp.role === filters.role;
      return matchesSearch && matchesDept && matchesStatus && matchesRole;
    });
  }, [employees, filters]);

  const handleSave = useCallback((employee: Employee) => {
    setEmployees((prev) => {
      const exists = prev.find((e) => e.id === employee.id);
      if (exists) {
        return prev.map((e) => (e.id === employee.id ? employee : e));
      }
      return [...prev, employee];
    });
    setModal({ isOpen: false, mode: 'add', employee: null });
  }, []);

  const handleDelete = useCallback((id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handleEdit = useCallback((employee: Employee) => {
    setModal({ isOpen: true, mode: 'edit', employee });
  }, []);

  const activeFilterCount = [filters.department, filters.status, filters.role].filter((f) => f !== 'All').length + (filters.search ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Left: hamburger + logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 -ml-2 hover:bg-slate-100 rounded-lg transition-colors lg:hidden"
              >
                <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-sm font-bold text-slate-900 leading-tight">Employee Management</h1>
                  <p className="text-[10px] text-slate-500">Responsive Design Demo</p>
                </div>
              </div>
            </div>

            {/* Center: breakpoint indicator */}
            <BreakpointIndicator info={breakpoint} />

            {/* Right: role selector (desktop) + avatar */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop role switcher */}
              <div className="hidden lg:flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    onClick={() => setCurrentRole(role)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                      currentRole === role
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-indigo-700">
                  {currentRole[0]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
        {/* Page Title Section */}
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Employees</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                {filteredEmployees.length} of {employees.length} employees
                {activeFilterCount > 0 && (
                  <span className="text-indigo-600"> ({activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active)</span>
                )}
              </p>
            </div>
            {(currentRole === 'Admin' || currentRole === 'HR') && (
              <button
                onClick={() => setModal({ isOpen: true, mode: 'add', employee: null })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 4v16m8-8H4" />
                </svg>
                Add Employee
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <StatsCards employees={employees} />

        {/* Search + View Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, email, position, or ID..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
            {filters.search && (
              <button
                onClick={() => setFilters({ ...filters, search: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-100 rounded transition-colors"
              >
                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {/* View mode toggle - hidden on mobile (always cards) */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'cards' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Card View"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'table' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Table View"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filters */}
        <FilterPanel
          filters={filters}
          onChange={setFilters}
          isOpen={filtersOpen}
          onToggle={() => setFiltersOpen(!filtersOpen)}
          breakpoint={breakpoint}
        />

        {/* Clear Filters */}
        {activeFilterCount > 0 && (
          <div className="mb-4 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500">Active filters:</span>
            {filters.search && (
              <button
                onClick={() => setFilters({ ...filters, search: '' })}
                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs hover:bg-indigo-100 transition-colors"
              >
                Search: &ldquo;{filters.search}&rdquo;
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
            {filters.department !== 'All' && (
              <button
                onClick={() => setFilters({ ...filters, department: 'All' })}
                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs hover:bg-indigo-100 transition-colors"
              >
                {filters.department}
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
            {filters.status !== 'All' && (
              <button
                onClick={() => setFilters({ ...filters, status: 'All' })}
                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs hover:bg-indigo-100 transition-colors"
              >
                {filters.status}
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
            {filters.role !== 'All' && (
              <button
                onClick={() => setFilters({ ...filters, role: 'All' })}
                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs hover:bg-indigo-100 transition-colors"
              >
                {filters.role}
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
            <button
              onClick={() => setFilters({ search: '', department: 'All', status: 'All', role: 'All' })}
              className="text-xs text-red-600 hover:text-red-700 font-medium transition-colors"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Employee List */}
        {filteredEmployees.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-1">No employees found</h3>
            <p className="text-sm text-slate-500 mb-4">Try adjusting your search or filter criteria.</p>
            <button
              onClick={() => setFilters({ search: '', department: 'All', status: 'All', role: 'All' })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {filteredEmployees.map((emp) => (
              <EmployeeCard
                key={emp.id}
                employee={emp}
                onEdit={handleEdit}
                onDelete={handleDelete}
                currentRole={currentRole}
              />
            ))}
          </div>
        ) : (
          <EmployeeTable
            employees={filteredEmployees}
            onEdit={handleEdit}
            onDelete={handleDelete}
            currentRole={currentRole}
          />
        )}

        {/* Responsive Design Info Panel */}
        <div className="mt-8 bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Responsive Breakpoints
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Mobile', range: '320px - 767px', icon: '📱', active: breakpoint.device === 'mobile' },
              { label: 'Tablet', range: '768px - 1023px', icon: '📋', active: breakpoint.device === 'tablet' },
              { label: 'Desktop', range: '1024px+', icon: '🖥️', active: breakpoint.device === 'desktop' },
            ].map((bp) => (
              <div
                key={bp.label}
                className={`rounded-lg border-2 p-3 transition-all ${
                  bp.active
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-100 bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{bp.icon}</span>
                  <div>
                    <p className={`text-sm font-medium ${bp.active ? 'text-indigo-900' : 'text-slate-600'}`}>
                      {bp.label}
                      {bp.active && (
                        <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 bg-indigo-600 text-white rounded text-[10px] font-semibold">CURRENT</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{bp.range}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-600 leading-relaxed">
              <span className="font-semibold">Responsive features:</span> Mobile sidebar navigation, collapsible filters, auto card view on mobile,
              adaptive table columns (hidden on smaller screens), bottom-sheet modal on mobile, full-width buttons on small screens,
              responsive grid layouts (1→2→3→4 columns), touch-friendly action buttons, and breakpoint-aware stats cards.
            </p>
          </div>
        </div>
      </main>

      {/* Modal */}
      <EmployeeModal
        modal={modal}
        onClose={() => setModal({ isOpen: false, mode: 'add', employee: null })}
        onSave={handleSave}
      />
    </div>
  );
}
