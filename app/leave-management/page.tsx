'use client';

import React, { useState, useMemo, useCallback } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

type UserRole = 'Admin' | 'HR' | 'Employee';

type LeaveType = 'Annual' | 'Sick' | 'Personal' | 'Maternity' | 'Paternity' | 'Unpaid';

type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  reviewedBy?: string;
  reviewedOn?: string;
  remarks?: string;
}

interface LeaveBalance {
  type: LeaveType;
  total: number;
  used: number;
  pending: number;
  available: number;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  leaves: LeaveRequest[];
}

interface FormData {
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

// ─── Mock Data ───────────────────────────────────────────────────────────────

const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LR-001',
    employeeId: 'EMP-101',
    employeeName: 'Sarah Johnson',
    department: 'Engineering',
    leaveType: 'Annual',
    startDate: '2026-02-20',
    endDate: '2026-02-24',
    days: 3,
    reason: 'Family vacation planned for the long weekend.',
    status: 'Pending',
    appliedOn: '2026-02-10',
  },
  {
    id: 'LR-002',
    employeeId: 'EMP-102',
    employeeName: 'Michael Chen',
    department: 'Design',
    leaveType: 'Sick',
    startDate: '2026-02-12',
    endDate: '2026-02-13',
    days: 2,
    reason: 'Down with flu, doctor recommended rest.',
    status: 'Approved',
    appliedOn: '2026-02-11',
    reviewedBy: 'HR Admin',
    reviewedOn: '2026-02-11',
    remarks: 'Get well soon. Please submit medical certificate.',
  },
  {
    id: 'LR-003',
    employeeId: 'EMP-103',
    employeeName: 'Emily Rodriguez',
    department: 'Marketing',
    leaveType: 'Personal',
    startDate: '2026-02-18',
    endDate: '2026-02-18',
    days: 1,
    reason: 'Personal appointment that cannot be rescheduled.',
    status: 'Pending',
    appliedOn: '2026-02-14',
  },
  {
    id: 'LR-004',
    employeeId: 'EMP-104',
    employeeName: 'James Wilson',
    department: 'Engineering',
    leaveType: 'Paternity',
    startDate: '2026-03-01',
    endDate: '2026-03-14',
    days: 10,
    reason: 'Wife expecting delivery in early March.',
    status: 'Approved',
    appliedOn: '2026-02-01',
    reviewedBy: 'HR Admin',
    reviewedOn: '2026-02-03',
    remarks: 'Congratulations! Approved as per policy.',
  },
  {
    id: 'LR-005',
    employeeId: 'EMP-105',
    employeeName: 'Priya Patel',
    department: 'Finance',
    leaveType: 'Annual',
    startDate: '2026-02-25',
    endDate: '2026-02-27',
    days: 3,
    reason: 'Attending a friend\'s wedding out of state.',
    status: 'Rejected',
    appliedOn: '2026-02-09',
    reviewedBy: 'HR Admin',
    reviewedOn: '2026-02-10',
    remarks: 'Month-end closing period. Please reschedule.',
  },
  {
    id: 'LR-006',
    employeeId: 'EMP-106',
    employeeName: 'David Kim',
    department: 'Sales',
    leaveType: 'Sick',
    startDate: '2026-02-16',
    endDate: '2026-02-17',
    days: 2,
    reason: 'Dental surgery scheduled.',
    status: 'Pending',
    appliedOn: '2026-02-13',
  },
  {
    id: 'LR-007',
    employeeId: 'EMP-101',
    employeeName: 'Sarah Johnson',
    department: 'Engineering',
    leaveType: 'Sick',
    startDate: '2026-01-15',
    endDate: '2026-01-16',
    days: 2,
    reason: 'Migraine and general unwellness.',
    status: 'Approved',
    appliedOn: '2026-01-14',
    reviewedBy: 'HR Admin',
    reviewedOn: '2026-01-14',
  },
];

const INITIAL_LEAVE_BALANCES: LeaveBalance[] = [
  { type: 'Annual', total: 20, used: 5, pending: 3, available: 12 },
  { type: 'Sick', total: 12, used: 4, pending: 2, available: 6 },
  { type: 'Personal', total: 5, used: 1, pending: 1, available: 3 },
  { type: 'Maternity', total: 90, used: 0, pending: 0, available: 90 },
  { type: 'Paternity', total: 14, used: 0, pending: 0, available: 14 },
  { type: 'Unpaid', total: 30, used: 0, pending: 0, available: 30 },
];

const LEAVE_TYPES: LeaveType[] = ['Annual', 'Sick', 'Personal', 'Maternity', 'Paternity', 'Unpaid'];
const STATUSES: LeaveStatus[] = ['Pending', 'Approved', 'Rejected'];
const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Finance', 'Sales', 'HR'];

// ─── Utility Helpers ─────────────────────────────────────────────────────────

function calculateBusinessDays(start: string, end: string): number {
  const s = new Date(start);
  const e = new Date(end);
  let count = 0;
  const current = new Date(s);
  while (current <= e) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return Math.max(count, 1);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function generateId(): string {
  return 'LR-' + String(Math.floor(Math.random() * 9000) + 1000);
}

function getCalendarDays(year: number, month: number, leaves: LeaveRequest[]): CalendarDay[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const days: CalendarDay[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Previous month padding
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: d, isCurrentMonth: false, isToday: false, leaves: [] });
  }

  // Current month
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayLeaves = leaves.filter((l) => {
      return l.status !== 'Rejected' && dateStr >= l.startDate && dateStr <= l.endDate;
    });
    days.push({
      date,
      isCurrentMonth: true,
      isToday: date.getTime() === today.getTime(),
      leaves: dayLeaves,
    });
  }

  // Next month padding to fill 6 rows
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    const d = new Date(year, month + 1, i);
    days.push({ date: d, isCurrentMonth: false, isToday: false, leaves: [] });
  }

  return days;
}

// ─── Status / LeaveType Color Helpers ────────────────────────────────────────

function statusColor(status: LeaveStatus): string {
  switch (status) {
    case 'Pending':
      return 'bg-amber-100 text-amber-800 border border-amber-200';
    case 'Approved':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
    case 'Rejected':
      return 'bg-red-100 text-red-800 border border-red-200';
  }
}

function leaveTypeColor(type: LeaveType): string {
  const map: Record<LeaveType, string> = {
    Annual: 'bg-blue-100 text-blue-700',
    Sick: 'bg-orange-100 text-orange-700',
    Personal: 'bg-purple-100 text-purple-700',
    Maternity: 'bg-pink-100 text-pink-700',
    Paternity: 'bg-teal-100 text-teal-700',
    Unpaid: 'bg-gray-100 text-gray-700',
  };
  return map[type];
}

function leaveTypeCalendarColor(type: LeaveType): string {
  const map: Record<LeaveType, string> = {
    Annual: 'bg-blue-500',
    Sick: 'bg-orange-500',
    Personal: 'bg-purple-500',
    Maternity: 'bg-pink-500',
    Paternity: 'bg-teal-500',
    Unpaid: 'bg-gray-500',
  };
  return map[type];
}

// ─── Icon Components ─────────────────────────────────────────────────────────

function IconCalendar({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function IconPlus({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

function IconX({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconSearch({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
  );
}

function IconCheck({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function IconChevron({ direction, className = 'w-5 h-5' }: { direction: 'left' | 'right'; className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      {direction === 'left' ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      )}
    </svg>
  );
}

function IconEye({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconEdit({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
    </svg>
  );
}

// ─── Main Page Component ─────────────────────────────────────────────────────

export default function LeaveManagementPage() {
  // State
  const [currentRole, setCurrentRole] = useState<UserRole>('HR');
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [leaveBalances] = useState<LeaveBalance[]>(INITIAL_LEAVE_BALANCES);
  const [activeTab, setActiveTab] = useState<'requests' | 'balances' | 'calendar'>('requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<LeaveStatus | 'All'>('All');
  const [filterType, setFilterType] = useState<LeaveType | 'All'>('All');
  const [filterDepartment, setFilterDepartment] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view' | 'review'>('add');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date(2026, 1, 1)); // Feb 2026
  const [formData, setFormData] = useState<FormData>({
    employeeId: 'EMP-101',
    employeeName: 'Sarah Johnson',
    department: 'Engineering',
    leaveType: 'Annual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  // Derived data
  const filteredRequests = useMemo(() => {
    return leaveRequests.filter((r) => {
      const matchesSearch =
        searchQuery === '' ||
        r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'All' || r.status === filterStatus;
      const matchesType = filterType === 'All' || r.leaveType === filterType;
      const matchesDept = filterDepartment === 'All' || r.department === filterDepartment;
      return matchesSearch && matchesStatus && matchesType && matchesDept;
    });
  }, [leaveRequests, searchQuery, filterStatus, filterType, filterDepartment]);

  const calendarDays = useMemo(() => {
    return getCalendarDays(calendarDate.getFullYear(), calendarDate.getMonth(), leaveRequests);
  }, [calendarDate, leaveRequests]);

  const stats = useMemo(() => {
    const pending = leaveRequests.filter((r) => r.status === 'Pending').length;
    const approved = leaveRequests.filter((r) => r.status === 'Approved').length;
    const rejected = leaveRequests.filter((r) => r.status === 'Rejected').length;
    const totalDaysUsed = leaveRequests
      .filter((r) => r.status === 'Approved')
      .reduce((sum, r) => sum + r.days, 0);
    return { pending, approved, rejected, total: leaveRequests.length, totalDaysUsed };
  }, [leaveRequests]);

  // Handlers
  const resetForm = useCallback(() => {
    setFormData({
      employeeId: currentRole === 'Employee' ? 'EMP-101' : '',
      employeeName: currentRole === 'Employee' ? 'Sarah Johnson' : '',
      department: currentRole === 'Employee' ? 'Engineering' : '',
      leaveType: 'Annual',
      startDate: '',
      endDate: '',
      reason: '',
    });
    setFormErrors({});
  }, [currentRole]);

  const openAddModal = useCallback(() => {
    resetForm();
    setModalMode('add');
    setSelectedRequest(null);
    setShowModal(true);
  }, [resetForm]);

  const openEditModal = useCallback((request: LeaveRequest) => {
    setModalMode('edit');
    setSelectedRequest(request);
    setFormData({
      employeeId: request.employeeId,
      employeeName: request.employeeName,
      department: request.department,
      leaveType: request.leaveType,
      startDate: request.startDate,
      endDate: request.endDate,
      reason: request.reason,
    });
    setFormErrors({});
    setShowModal(true);
  }, []);

  const openViewModal = useCallback((request: LeaveRequest) => {
    setModalMode('view');
    setSelectedRequest(request);
    setShowModal(true);
  }, []);

  const openReviewModal = useCallback((request: LeaveRequest) => {
    setModalMode('review');
    setSelectedRequest(request);
    setReviewRemarks('');
    setShowModal(true);
  }, []);

  const validateForm = useCallback((): boolean => {
    const errors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.employeeName.trim()) errors.employeeName = 'Employee name is required';
    if (!formData.startDate) errors.startDate = 'Start date is required';
    if (!formData.endDate) errors.endDate = 'End date is required';
    if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
      errors.endDate = 'End date must be on or after start date';
    }
    if (!formData.reason.trim()) errors.reason = 'Reason is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleSubmit = useCallback(() => {
    if (!validateForm()) return;
    const days = calculateBusinessDays(formData.startDate, formData.endDate);
    if (modalMode === 'add') {
      const newRequest: LeaveRequest = {
        id: generateId(),
        employeeId: formData.employeeId || 'EMP-' + Math.floor(Math.random() * 900 + 100),
        employeeName: formData.employeeName,
        department: formData.department || 'Engineering',
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        days,
        reason: formData.reason,
        status: 'Pending',
        appliedOn: new Date().toISOString().split('T')[0],
      };
      setLeaveRequests((prev) => [newRequest, ...prev]);
    } else if (modalMode === 'edit' && selectedRequest) {
      setLeaveRequests((prev) =>
        prev.map((r) =>
          r.id === selectedRequest.id
            ? {
                ...r,
                leaveType: formData.leaveType,
                startDate: formData.startDate,
                endDate: formData.endDate,
                days,
                reason: formData.reason,
              }
            : r
        )
      );
    }
    setShowModal(false);
  }, [formData, modalMode, selectedRequest, validateForm]);

  const handleReview = useCallback(
    (action: 'Approved' | 'Rejected') => {
      if (!selectedRequest) return;
      setLeaveRequests((prev) =>
        prev.map((r) =>
          r.id === selectedRequest.id
            ? {
                ...r,
                status: action,
                reviewedBy: currentRole + ' Admin',
                reviewedOn: new Date().toISOString().split('T')[0],
                remarks: reviewRemarks || undefined,
              }
            : r
        )
      );
      setShowModal(false);
    },
    [selectedRequest, reviewRemarks, currentRole]
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (confirm('Are you sure you want to cancel this leave request?')) {
        setLeaveRequests((prev) => prev.filter((r) => r.id !== id));
      }
    },
    []
  );

  // ─── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 text-white">
                <IconCalendar className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Leave Management</h1>
                <p className="text-xs text-gray-500">Employee Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-500 font-medium">View as:</label>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                <option value="Admin">Admin</option>
                <option value="HR">HR</option>
                <option value="Employee">Employee</option>
              </select>
              <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-sm font-semibold text-indigo-600">
                  {currentRole[0]}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Requests', value: stats.total, color: 'bg-indigo-500', lightColor: 'bg-indigo-50 text-indigo-700' },
            { label: 'Pending', value: stats.pending, color: 'bg-amber-500', lightColor: 'bg-amber-50 text-amber-700' },
            { label: 'Approved', value: stats.approved, color: 'bg-emerald-500', lightColor: 'bg-emerald-50 text-emerald-700' },
            { label: 'Days Used', value: stats.totalDaysUsed, color: 'bg-blue-500', lightColor: 'bg-blue-50 text-blue-700' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500 font-medium">{stat.label}</span>
                <span className={`w-2.5 h-2.5 rounded-full ${stat.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-200 p-1 w-fit">
          {[
            { key: 'requests' as const, label: 'Leave Requests' },
            { key: 'balances' as const, label: 'Leave Balances' },
            { key: 'calendar' as const, label: 'Calendar View' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── Requests Tab ─────────────────────────────────────────────── */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {/* Filters & Actions Row */}
            <div className="flex flex-col lg:flex-row gap-3 items-start lg:items-center justify-between">
              <div className="flex flex-wrap gap-3 items-center">
                <div className="relative">
                  <IconSearch className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name, ID, department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                  />
                </div>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as LeaveStatus | 'All')}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="All">All Status</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as LeaveType | 'All')}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                  <option value="All">All Types</option>
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                {(currentRole === 'Admin' || currentRole === 'HR') && (
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  >
                    <option value="All">All Departments</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                )}
              </div>
              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <IconPlus className="w-4 h-4" />
                New Request
              </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">ID</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Employee</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Type</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Duration</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Days</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                      <th className="text-left px-4 py-3 font-semibold text-gray-600">Applied</th>
                      <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="text-center py-12 text-gray-400">
                          <div className="flex flex-col items-center gap-2">
                            <IconCalendar className="w-10 h-10 text-gray-300" />
                            <p className="font-medium">No leave requests found</p>
                            <p className="text-xs">Try adjusting your search or filters</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-gray-500">{request.id}</td>
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900">{request.employeeName}</p>
                              <p className="text-xs text-gray-500">{request.department}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${leaveTypeColor(request.leaveType)}`}>
                              {request.leaveType}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            <div className="text-xs">
                              <p>{formatDate(request.startDate)}</p>
                              {request.startDate !== request.endDate && (
                                <p className="text-gray-400">to {formatDate(request.endDate)}</p>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-900">{request.days}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(request.status)}`}>
                              {request.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">{formatDate(request.appliedOn)}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openViewModal(request)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                title="View details"
                              >
                                <IconEye />
                              </button>
                              {request.status === 'Pending' && (
                                <>
                                  {(currentRole === 'Employee' || currentRole === 'Admin') && (
                                    <button
                                      onClick={() => openEditModal(request)}
                                      className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                      title="Edit"
                                    >
                                      <IconEdit />
                                    </button>
                                  )}
                                  {(currentRole === 'HR' || currentRole === 'Admin') && (
                                    <button
                                      onClick={() => openReviewModal(request)}
                                      className="p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                      title="Review"
                                    >
                                      <IconCheck />
                                    </button>
                                  )}
                                  <button
                                    onClick={() => handleDelete(request.id)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                    title="Cancel request"
                                  >
                                    <IconX className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredRequests.length > 0 && (
                <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
                  Showing {filteredRequests.length} of {leaveRequests.length} request{leaveRequests.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ─── Balances Tab ─────────────────────────────────────────────── */}
        {activeTab === 'balances' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-1">Leave Balance Summary</h2>
              <p className="text-sm text-gray-500 mb-6">
                {currentRole === 'Employee' ? 'Your leave balance for the current year' : 'Leave balance overview for Sarah Johnson (EMP-101)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {leaveBalances.map((balance) => {
                  const usedPercent = balance.total > 0 ? ((balance.used / balance.total) * 100) : 0;
                  const pendingPercent = balance.total > 0 ? ((balance.pending / balance.total) * 100) : 0;
                  return (
                    <div
                      key={balance.type}
                      className="border border-gray-200 rounded-xl p-4 hover:border-indigo-200 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${leaveTypeColor(balance.type)}`}>
                          {balance.type}
                        </span>
                        <span className="text-xl font-bold text-gray-900">{balance.available}</span>
                      </div>
                      <p className="text-xs text-gray-400 mb-2">available of {balance.total} days</p>
                      {/* Progress bar */}
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                        <div className="h-full flex">
                          <div
                            className={`${leaveTypeCalendarColor(balance.type)} transition-all`}
                            style={{ width: `${usedPercent}%` }}
                          />
                          <div
                            className="bg-amber-400 transition-all"
                            style={{ width: `${pendingPercent}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className={`w-2 h-2 rounded-full ${leaveTypeCalendarColor(balance.type)}`} />
                          Used: {balance.used}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-amber-400" />
                          Pending: {balance.pending}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ─── Calendar Tab ─────────────────────────────────────────────── */}
        {activeTab === 'calendar' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                {calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <IconChevron direction="left" className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCalendarDate(new Date(2026, 1, 1))}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-sm font-medium text-gray-700 transition-colors"
                >
                  Today
                </button>
                <button
                  onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  <IconChevron direction="right" className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mb-4 text-xs">
              {LEAVE_TYPES.map((type) => (
                <span key={type} className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${leaveTypeCalendarColor(type)}`} />
                  {type}
                </span>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-lg overflow-hidden">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="bg-gray-50 px-2 py-2 text-center text-xs font-semibold text-gray-500">
                  {day}
                </div>
              ))}
              {calendarDays.map((day, idx) => (
                <div
                  key={idx}
                  className={`bg-white min-h-[80px] p-1.5 ${
                    !day.isCurrentMonth ? 'opacity-40' : ''
                  } ${day.isToday ? 'ring-2 ring-inset ring-indigo-500' : ''}`}
                >
                  <span
                    className={`text-xs font-medium ${
                      day.isToday
                        ? 'bg-indigo-600 text-white w-6 h-6 rounded-full inline-flex items-center justify-center'
                        : 'text-gray-700'
                    }`}
                  >
                    {day.date.getDate()}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {day.leaves.slice(0, 2).map((leave) => (
                      <div
                        key={leave.id}
                        className={`text-white text-[10px] leading-tight px-1 py-0.5 rounded truncate cursor-pointer ${leaveTypeCalendarColor(leave.leaveType)} ${leave.status === 'Pending' ? 'opacity-60' : ''}`}
                        title={`${leave.employeeName} - ${leave.leaveType} (${leave.status})`}
                        onClick={() => openViewModal(leave)}
                      >
                        {leave.employeeName.split(' ')[0]}
                      </div>
                    ))}
                    {day.leaves.length > 2 && (
                      <div className="text-[10px] text-gray-400 px-1">+{day.leaves.length - 2} more</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ─── Modal ──────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">
                {modalMode === 'add' && 'New Leave Request'}
                {modalMode === 'edit' && 'Edit Leave Request'}
                {modalMode === 'view' && 'Leave Request Details'}
                {modalMode === 'review' && 'Review Leave Request'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <IconX />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4">
              {/* ── Add / Edit Form ── */}
              {(modalMode === 'add' || modalMode === 'edit') && (
                <div className="space-y-4">
                  {currentRole !== 'Employee' && modalMode === 'add' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name *</label>
                        <input
                          type="text"
                          value={formData.employeeName}
                          onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
                          className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                            formErrors.employeeName ? 'border-red-300 bg-red-50' : 'border-gray-300'
                          }`}
                          placeholder="Enter name"
                        />
                        {formErrors.employeeName && <p className="mt-1 text-xs text-red-500">{formErrors.employeeName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <select
                          value={formData.department}
                          onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                  {currentRole === 'Employee' && modalMode === 'add' && (
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">{formData.employeeName}</span>
                        <span className="text-gray-400 mx-2">|</span>
                        <span className="text-gray-500">{formData.department}</span>
                      </p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type *</label>
                    <select
                      value={formData.leaveType}
                      onChange={(e) => setFormData({ ...formData, leaveType: e.target.value as LeaveType })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    >
                      {LEAVE_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                          formErrors.startDate ? 'border-red-300 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {formErrors.startDate && <p className="mt-1 text-xs text-red-500">{formErrors.startDate}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                          formErrors.endDate ? 'border-red-300 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {formErrors.endDate && <p className="mt-1 text-xs text-red-500">{formErrors.endDate}</p>}
                    </div>
                  </div>
                  {formData.startDate && formData.endDate && formData.startDate <= formData.endDate && (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2 text-sm text-indigo-700">
                      Total: <strong>{calculateBusinessDays(formData.startDate, formData.endDate)} business day(s)</strong>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                    <textarea
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      rows={3}
                      className={`w-full border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${
                        formErrors.reason ? 'border-red-300 bg-red-50' : 'border-gray-300'
                      }`}
                      placeholder="Provide a reason for your leave..."
                    />
                    {formErrors.reason && <p className="mt-1 text-xs text-red-500">{formErrors.reason}</p>}
                  </div>
                </div>
              )}

              {/* ── View Details ── */}
              {modalMode === 'view' && selectedRequest && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <DetailField label="Request ID" value={selectedRequest.id} />
                    <DetailField label="Status">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(selectedRequest.status)}`}>
                        {selectedRequest.status}
                      </span>
                    </DetailField>
                    <DetailField label="Employee" value={selectedRequest.employeeName} />
                    <DetailField label="Department" value={selectedRequest.department} />
                    <DetailField label="Leave Type">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${leaveTypeColor(selectedRequest.leaveType)}`}>
                        {selectedRequest.leaveType}
                      </span>
                    </DetailField>
                    <DetailField label="Days" value={String(selectedRequest.days)} />
                    <DetailField label="Start Date" value={formatDate(selectedRequest.startDate)} />
                    <DetailField label="End Date" value={formatDate(selectedRequest.endDate)} />
                    <DetailField label="Applied On" value={formatDate(selectedRequest.appliedOn)} />
                    {selectedRequest.reviewedBy && (
                      <DetailField label="Reviewed By" value={selectedRequest.reviewedBy} />
                    )}
                  </div>
                  <DetailField label="Reason" value={selectedRequest.reason} />
                  {selectedRequest.remarks && (
                    <DetailField label="Reviewer Remarks" value={selectedRequest.remarks} />
                  )}
                </div>
              )}

              {/* ── Review Form ── */}
              {modalMode === 'review' && selectedRequest && (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-gray-900">{selectedRequest.employeeName}</p>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${leaveTypeColor(selectedRequest.leaveType)}`}>
                        {selectedRequest.leaveType}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{selectedRequest.department}</p>
                    <p className="text-sm text-gray-700">
                      {formatDate(selectedRequest.startDate)} — {formatDate(selectedRequest.endDate)}
                      <span className="font-semibold ml-2">({selectedRequest.days} day{selectedRequest.days !== 1 ? 's' : ''})</span>
                    </p>
                    <p className="text-sm text-gray-600 italic">&ldquo;{selectedRequest.reason}&rdquo;</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (optional)</label>
                    <textarea
                      value={reviewRemarks}
                      onChange={(e) => setReviewRemarks(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      placeholder="Add any notes or instructions..."
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-100 transition-colors"
              >
                {modalMode === 'view' ? 'Close' : 'Cancel'}
              </button>
              {(modalMode === 'add' || modalMode === 'edit') && (
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  {modalMode === 'add' ? 'Submit Request' : 'Save Changes'}
                </button>
              )}
              {modalMode === 'review' && (
                <>
                  <button
                    onClick={() => handleReview('Rejected')}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleReview('Approved')}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Detail Field Sub-component ──────────────────────────────────────────────

function DetailField({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
      {children ?? <p className="text-sm text-gray-900">{value}</p>}
    </div>
  );
}
