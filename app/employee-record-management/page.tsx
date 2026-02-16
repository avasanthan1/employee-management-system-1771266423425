'use client';

import React, { useState, useMemo, useCallback, Fragment } from 'react';

// ─── TypeScript Types ───────────────────────────────────────────────────────

type Role = 'Admin' | 'HR' | 'Employee';
type EmployeeStatus = 'Active' | 'On Leave' | 'Terminated' | 'Probation';
type Department = 'Engineering' | 'Human Resources' | 'Marketing' | 'Finance' | 'Operations' | 'Sales';
type Gender = 'Male' | 'Female' | 'Other';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  designation: string;
  gender: Gender;
  dateOfBirth: string;
  dateOfJoining: string;
  salary: number;
  status: EmployeeStatus;
  address: string;
  emergencyContact: string;
  avatarColor: string;
}

interface ModalState {
  open: boolean;
  mode: 'add' | 'edit' | 'view';
  employee: Employee | null;
}

interface DeleteConfirmState {
  open: boolean;
  employee: Employee | null;
}

// ─── Constants ──────────────────────────────────────────────────────────────

const DEPARTMENTS: Department[] = ['Engineering', 'Human Resources', 'Marketing', 'Finance', 'Operations', 'Sales'];
const STATUSES: EmployeeStatus[] = ['Active', 'On Leave', 'Terminated', 'Probation'];
const GENDERS: Gender[] = ['Male', 'Female', 'Other'];
const ROLES: Role[] = ['Admin', 'HR', 'Employee'];

const AVATAR_COLORS = [
  'bg-blue-500', 'bg-emerald-500', 'bg-violet-500', 'bg-amber-500',
  'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-teal-500',
];

const STATUS_STYLES: Record<EmployeeStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  'On Leave': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Terminated: 'bg-red-50 text-red-700 ring-red-600/20',
  Probation: 'bg-blue-50 text-blue-700 ring-blue-600/20',
};

// ─── Mock Data ──────────────────────────────────────────────────────────────

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    firstName: 'Arjun',
    lastName: 'Mehta',
    email: 'arjun.mehta@company.com',
    phone: '+91 98765 43210',
    department: 'Engineering',
    designation: 'Senior Software Engineer',
    gender: 'Male',
    dateOfBirth: '1992-03-15',
    dateOfJoining: '2020-06-01',
    salary: 1200000,
    status: 'Active',
    address: '42 MG Road, Bangalore, Karnataka 560001',
    emergencyContact: '+91 98765 43211',
    avatarColor: AVATAR_COLORS[0],
  },
  {
    id: 'EMP-002',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@company.com',
    phone: '+91 87654 32109',
    department: 'Human Resources',
    designation: 'HR Manager',
    gender: 'Female',
    dateOfBirth: '1988-07-22',
    dateOfJoining: '2019-01-15',
    salary: 1500000,
    status: 'Active',
    address: '15 Park Street, Mumbai, Maharashtra 400001',
    emergencyContact: '+91 87654 32110',
    avatarColor: AVATAR_COLORS[1],
  },
  {
    id: 'EMP-003',
    firstName: 'Rahul',
    lastName: 'Verma',
    email: 'rahul.verma@company.com',
    phone: '+91 76543 21098',
    department: 'Marketing',
    designation: 'Marketing Specialist',
    gender: 'Male',
    dateOfBirth: '1995-11-08',
    dateOfJoining: '2022-03-10',
    salary: 800000,
    status: 'Probation',
    address: '28 Nehru Place, New Delhi, Delhi 110019',
    emergencyContact: '+91 76543 21099',
    avatarColor: AVATAR_COLORS[2],
  },
  {
    id: 'EMP-004',
    firstName: 'Sneha',
    lastName: 'Patel',
    email: 'sneha.patel@company.com',
    phone: '+91 65432 10987',
    department: 'Finance',
    designation: 'Financial Analyst',
    gender: 'Female',
    dateOfBirth: '1990-01-30',
    dateOfJoining: '2021-08-20',
    salary: 1000000,
    status: 'On Leave',
    address: '7 SG Highway, Ahmedabad, Gujarat 380015',
    emergencyContact: '+91 65432 10988',
    avatarColor: AVATAR_COLORS[3],
  },
  {
    id: 'EMP-005',
    firstName: 'Vikram',
    lastName: 'Singh',
    email: 'vikram.singh@company.com',
    phone: '+91 54321 09876',
    department: 'Operations',
    designation: 'Operations Lead',
    gender: 'Male',
    dateOfBirth: '1987-09-12',
    dateOfJoining: '2018-04-05',
    salary: 1350000,
    status: 'Active',
    address: '33 Civil Lines, Jaipur, Rajasthan 302006',
    emergencyContact: '+91 54321 09877',
    avatarColor: AVATAR_COLORS[4],
  },
  {
    id: 'EMP-006',
    firstName: 'Ananya',
    lastName: 'Iyer',
    email: 'ananya.iyer@company.com',
    phone: '+91 43210 98765',
    department: 'Engineering',
    designation: 'Frontend Developer',
    gender: 'Female',
    dateOfBirth: '1994-05-18',
    dateOfJoining: '2023-01-09',
    salary: 900000,
    status: 'Active',
    address: '12 Anna Nagar, Chennai, Tamil Nadu 600040',
    emergencyContact: '+91 43210 98766',
    avatarColor: AVATAR_COLORS[5],
  },
  {
    id: 'EMP-007',
    firstName: 'Deepak',
    lastName: 'Nair',
    email: 'deepak.nair@company.com',
    phone: '+91 32109 87654',
    department: 'Sales',
    designation: 'Sales Executive',
    gender: 'Male',
    dateOfBirth: '1993-12-25',
    dateOfJoining: '2021-11-01',
    salary: 750000,
    status: 'Terminated',
    address: '5 Marine Drive, Kochi, Kerala 682001',
    emergencyContact: '+91 32109 87655',
    avatarColor: AVATAR_COLORS[6],
  },
];

// ─── Helper ─────────────────────────────────────────────────────────────────

function generateId(employees: Employee[]): string {
  const maxNum = employees.reduce((max, emp) => {
    const num = parseInt(emp.id.replace('EMP-', ''), 10);
    return num > max ? num : max;
  }, 0);
  return `EMP-${String(maxNum + 1).padStart(3, '0')}`;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getInitials(first: string, last: string): string {
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function createBlankEmployee(): Omit<Employee, 'id'> {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    department: 'Engineering',
    designation: '',
    gender: 'Male',
    dateOfBirth: '',
    dateOfJoining: '',
    salary: 0,
    status: 'Active',
    address: '',
    emergencyContact: '',
    avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
  };
}

// ─── Icons (inline SVG components) ──────────────────────────────────────────

function IconSearch() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function IconX() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconEdit() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function IconEye() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
}

function IconChevron({ direction }: { direction: 'up' | 'down' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      {direction === 'up' ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      )}
    </svg>
  );
}

function IconUsers() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function IconWarning() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  );
}

// ─── Sub-Components ─────────────────────────────────────────────────────────

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${color}`}>
          <IconUsers />
        </div>
      </div>
    </div>
  );
}

function Badge({ status }: { status: EmployeeStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

function Avatar({ firstName, lastName, color, size = 'md' }: { firstName: string; lastName: string; color: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-20 w-20 text-2xl' };
  return (
    <div className={`${sizeClasses[size]} ${color} flex items-center justify-center rounded-full font-bold text-white shadow-sm`}>
      {getInitials(firstName, lastName)}
    </div>
  );
}

// ─── Delete Confirmation Modal ──────────────────────────────────────────────

function DeleteConfirmModal({
  state,
  onClose,
  onConfirm,
}: {
  state: DeleteConfirmState;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!state.open || !state.employee) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center">
          <IconWarning />
          <h3 className="mt-4 text-lg font-semibold text-gray-900">Delete Employee Record</h3>
          <p className="mt-2 text-sm text-gray-500">
            Are you sure you want to delete the record for{' '}
            <span className="font-semibold text-gray-700">
              {state.employee.firstName} {state.employee.lastName}
            </span>
            ? This action cannot be undone.
          </p>
          <div className="mt-6 flex w-full gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Employee Form / Profile Modal ──────────────────────────────────────────

function EmployeeModal({
  state,
  onClose,
  onSave,
  currentRole,
}: {
  state: ModalState;
  onClose: () => void;
  onSave: (employee: Employee) => void;
  currentRole: Role;
}) {
  const [form, setForm] = useState<Omit<Employee, 'id'> & { id?: string }>(createBlankEmployee());
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (state.open) {
      if (state.employee) {
        setForm({ ...state.employee });
      } else {
        setForm(createBlankEmployee());
      }
      setErrors({});
    }
  }, [state.open, state.employee]);

  const isViewMode = state.mode === 'view';
  const canEdit = currentRole === 'Admin' || currentRole === 'HR';

  function handleChange(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim()) e.lastName = 'Last name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
    if (!form.phone.trim()) e.phone = 'Phone is required';
    if (!form.designation.trim()) e.designation = 'Designation is required';
    if (!form.dateOfBirth) e.dateOfBirth = 'Date of birth is required';
    if (!form.dateOfJoining) e.dateOfJoining = 'Joining date is required';
    if (form.salary <= 0) e.salary = 'Salary must be greater than 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSave(form as Employee);
  }

  if (!state.open) return null;

  const title = state.mode === 'add' ? 'Add New Employee' : state.mode === 'edit' ? 'Edit Employee' : 'Employee Profile';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-10" onClick={onClose}>
      <div
        className="relative mb-10 w-full max-w-3xl rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1 transition hover:bg-gray-100">
            <IconX />
          </button>
        </div>

        {/* View Mode - Profile Card */}
        {isViewMode && state.employee ? (
          <div className="p-6">
            <div className="flex flex-col items-center border-b border-gray-100 pb-6 sm:flex-row sm:items-start sm:gap-6">
              <Avatar firstName={state.employee.firstName} lastName={state.employee.lastName} color={state.employee.avatarColor} size="lg" />
              <div className="mt-4 text-center sm:mt-0 sm:text-left">
                <h3 className="text-2xl font-bold text-gray-900">
                  {state.employee.firstName} {state.employee.lastName}
                </h3>
                <p className="text-gray-500">{state.employee.designation}</p>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <Badge status={state.employee.status} />
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                    {state.employee.department}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
                    {state.employee.id}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[
                ['Email', state.employee.email],
                ['Phone', state.employee.phone],
                ['Gender', state.employee.gender],
                ['Date of Birth', formatDate(state.employee.dateOfBirth)],
                ['Date of Joining', formatDate(state.employee.dateOfJoining)],
                ['Salary', formatCurrency(state.employee.salary)],
                ['Address', state.employee.address],
                ['Emergency Contact', state.employee.emergencyContact],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-gray-50 p-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">{value || '—'}</p>
                </div>
              ))}
            </div>
            {canEdit && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={onClose}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Add / Edit Form */
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {/* First Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">First Name *</label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.firstName ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Enter first name"
                />
                {errors.firstName && <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>}
              </div>
              {/* Last Name */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Last Name *</label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.lastName ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Enter last name"
                />
                {errors.lastName && <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>}
              </div>
              {/* Email */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Email *</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="email@company.com"
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>
              {/* Phone */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Phone *</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="+91 XXXXX XXXXX"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>
              {/* Department */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Department</label>
                <select
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              {/* Designation */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Designation *</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => handleChange('designation', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.designation ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="Job title"
                />
                {errors.designation && <p className="mt-1 text-xs text-red-500">{errors.designation}</p>}
              </div>
              {/* Gender */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
                >
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              {/* Status */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {/* Date of Birth */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Date of Birth *</label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.dateOfBirth ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.dateOfBirth && <p className="mt-1 text-xs text-red-500">{errors.dateOfBirth}</p>}
              </div>
              {/* Date of Joining */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Date of Joining *</label>
                <input
                  type="date"
                  value={form.dateOfJoining}
                  onChange={(e) => handleChange('dateOfJoining', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.dateOfJoining ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {errors.dateOfJoining && <p className="mt-1 text-xs text-red-500">{errors.dateOfJoining}</p>}
              </div>
              {/* Salary */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Annual Salary (INR) *</label>
                <input
                  type="number"
                  value={form.salary || ''}
                  onChange={(e) => handleChange('salary', Number(e.target.value))}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500 ${
                    errors.salary ? 'border-red-400 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  min={0}
                />
                {errors.salary && <p className="mt-1 text-xs text-red-500">{errors.salary}</p>}
              </div>
              {/* Emergency Contact */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Emergency Contact</label>
                <input
                  type="text"
                  value={form.emergencyContact}
                  onChange={(e) => handleChange('emergencyContact', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              {/* Address */}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
                <textarea
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:ring-2 focus:ring-blue-500"
                  placeholder="Full address"
                />
              </div>
            </div>
            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
              >
                {state.mode === 'add' ? 'Add Employee' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ─── Toast Notification ─────────────────────────────────────────────────────

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-[60] animate-[slideUp_0.3s_ease-out]">
      <div
        className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
          type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
        }`}
      >
        <span>{message}</span>
        <button onClick={onClose} className="ml-2 rounded p-0.5 transition hover:bg-white/20">
          <IconX />
        </button>
      </div>
    </div>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────────

export default function EmployeeRecordManagementPage() {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<Department | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<EmployeeStatus | 'All'>('All');
  const [sortField, setSortField] = useState<'name' | 'department' | 'dateOfJoining' | 'salary'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentRole, setCurrentRole] = useState<Role>('Admin');
  const [modal, setModal] = useState<ModalState>({ open: false, mode: 'add', employee: null });
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({ open: false, employee: null });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canEdit = currentRole === 'Admin' || currentRole === 'HR';
  const canDelete = currentRole === 'Admin';

  // Stats
  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter((e) => e.status === 'Active').length,
    onLeave: employees.filter((e) => e.status === 'On Leave').length,
    departments: new Set(employees.map((e) => e.department)).size,
  }), [employees]);

  // Filtered & sorted list
  const filteredEmployees = useMemo(() => {
    let list = [...employees];

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.firstName.toLowerCase().includes(q) ||
          e.lastName.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.id.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q) ||
          e.department.toLowerCase().includes(q)
      );
    }

    // Department filter
    if (filterDepartment !== 'All') {
      list = list.filter((e) => e.department === filterDepartment);
    }

    // Status filter
    if (filterStatus !== 'All') {
      list = list.filter((e) => e.status === filterStatus);
    }

    // Sort
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name':
          cmp = `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
          break;
        case 'department':
          cmp = a.department.localeCompare(b.department);
          break;
        case 'dateOfJoining':
          cmp = new Date(a.dateOfJoining).getTime() - new Date(b.dateOfJoining).getTime();
          break;
        case 'salary':
          cmp = a.salary - b.salary;
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [employees, searchQuery, filterDepartment, filterStatus, sortField, sortDir]);

  // Handlers
  const handleSort = useCallback((field: typeof sortField) => {
    setSortField((prev) => {
      if (prev === field) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        return prev;
      }
      setSortDir('asc');
      return field;
    });
  }, []);

  const openAdd = useCallback(() => {
    setModal({ open: true, mode: 'add', employee: null });
  }, []);

  const openEdit = useCallback((employee: Employee) => {
    setModal({ open: true, mode: 'edit', employee });
  }, []);

  const openView = useCallback((employee: Employee) => {
    setModal({ open: true, mode: 'view', employee });
  }, []);

  const closeModal = useCallback(() => {
    setModal({ open: false, mode: 'add', employee: null });
  }, []);

  const handleSave = useCallback(
    (employee: Employee) => {
      if (modal.mode === 'add') {
        const newEmp: Employee = { ...employee, id: generateId(employees) };
        setEmployees((prev) => [...prev, newEmp]);
        setToast({ message: `Employee ${newEmp.firstName} ${newEmp.lastName} added successfully.`, type: 'success' });
      } else {
        setEmployees((prev) => prev.map((e) => (e.id === employee.id ? employee : e)));
        setToast({ message: `Employee ${employee.firstName} ${employee.lastName} updated successfully.`, type: 'success' });
      }
      closeModal();
    },
    [modal.mode, employees, closeModal]
  );

  const openDeleteConfirm = useCallback((employee: Employee) => {
    setDeleteConfirm({ open: true, employee });
  }, []);

  const handleDelete = useCallback(() => {
    if (deleteConfirm.employee) {
      const emp = deleteConfirm.employee;
      setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
      setToast({ message: `Employee ${emp.firstName} ${emp.lastName} has been deleted.`, type: 'success' });
    }
    setDeleteConfirm({ open: false, employee: null });
  }, [deleteConfirm.employee]);

  function SortButton({ field, label }: { field: typeof sortField; label: string }) {
    const isActive = sortField === field;
    return (
      <button
        onClick={() => handleSort(field)}
        className={`flex items-center gap-1 text-xs font-semibold uppercase tracking-wider ${
          isActive ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        {label}
        {isActive && <IconChevron direction={sortDir === 'asc' ? 'up' : 'down'} />}
      </button>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Global style for animation */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Employee Records</h1>
            <p className="mt-0.5 text-sm text-gray-500">Manage and view all employee information</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Role Switcher */}
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5">
              <span className="text-xs font-medium text-gray-500">Role:</span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as Role)}
                className="border-none bg-transparent text-sm font-semibold text-gray-900 outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            {canEdit && (
              <button
                onClick={openAdd}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
              >
                <IconPlus />
                Add Employee
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Stats */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Total Employees" value={stats.total} color="bg-blue-100 text-blue-600" />
          <StatCard label="Active" value={stats.active} color="bg-emerald-100 text-emerald-600" />
          <StatCard label="On Leave" value={stats.onLeave} color="bg-amber-100 text-amber-600" />
          <StatCard label="Departments" value={stats.departments} color="bg-violet-100 text-violet-600" />
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <IconSearch />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, email, ID, designation, or department..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value as Department | 'All')}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as EmployeeStatus | 'All')}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Results count */}
        <div className="mb-3 text-sm text-gray-500">
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>

        {/* Data Table */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-4 py-3 text-left">
                    <SortButton field="name" label="Employee" />
                  </th>
                  <th className="px-4 py-3 text-left">
                    <SortButton field="department" label="Department" />
                  </th>
                  <th className="px-4 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Designation</span>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Status</span>
                  </th>
                  <th className="px-4 py-3 text-left">
                    <SortButton field="dateOfJoining" label="Joined" />
                  </th>
                  <th className="px-4 py-3 text-right">
                    <SortButton field="salary" label="Salary" />
                  </th>
                  <th className="px-4 py-3 text-right">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center text-gray-400">
                        <IconUsers />
                        <p className="mt-3 text-sm font-medium">No employees found</p>
                        <p className="mt-1 text-xs">Try adjusting your search or filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="transition hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar firstName={emp.firstName} lastName={emp.lastName} color={emp.avatarColor} size="sm" />
                          <div>
                            <button
                              onClick={() => openView(emp)}
                              className="text-sm font-semibold text-gray-900 hover:text-blue-600 hover:underline"
                            >
                              {emp.firstName} {emp.lastName}
                            </button>
                            <p className="text-xs text-gray-500">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-700">{emp.department}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-700">{emp.designation}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={emp.status} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-600">{formatDate(emp.dateOfJoining)}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(emp.salary)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openView(emp)}
                            title="View profile"
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <IconEye />
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => openEdit(emp)}
                              title="Edit employee"
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-amber-50 hover:text-amber-600"
                            >
                              <IconEdit />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => openDeleteConfirm(emp)}
                              title="Delete employee"
                              className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <IconTrash />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Role-based hint */}
        <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
          <p className="text-xs text-blue-700">
            <span className="font-semibold">Current role: {currentRole}</span>
            {' — '}
            {currentRole === 'Admin' && 'Full access: view, add, edit, and delete employee records.'}
            {currentRole === 'HR' && 'HR access: view, add, and edit employee records. Delete requires Admin role.'}
            {currentRole === 'Employee' && 'Read-only access: view employee profiles only. Editing requires HR or Admin role.'}
          </p>
        </div>
      </main>

      {/* Modals */}
      <EmployeeModal state={modal} onClose={closeModal} onSave={handleSave} currentRole={currentRole} />
      <DeleteConfirmModal
        state={deleteConfirm}
        onClose={() => setDeleteConfirm({ open: false, employee: null })}
        onConfirm={handleDelete}
      />

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
