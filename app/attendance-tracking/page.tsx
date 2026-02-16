'use client';

import React, { useState, useMemo } from 'react';

// ==================== TYPES ====================

type Role = 'Admin' | 'HR' | 'Employee';
type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Half Day' | 'On Leave';

interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
  hoursWorked: number | null;
  notes: string;
}

interface Employee {
  id: string;
  name: string;
  department: string;
}

interface DailySummary {
  present: number;
  absent: number;
  late: number;
  halfDay: number;
  onLeave: number;
  total: number;
}

interface MonthlyStats {
  employeeId: string;
  employeeName: string;
  department: string;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  totalHalfDay: number;
  totalOnLeave: number;
  totalHoursWorked: number;
  attendancePercentage: number;
}

// ==================== MOCK DATA ====================

const EMPLOYEES: Employee[] = [
  { id: 'EMP001', name: 'Sarah Johnson', department: 'Engineering' },
  { id: 'EMP002', name: 'Michael Chen', department: 'Marketing' },
  { id: 'EMP003', name: 'Priya Patel', department: 'Engineering' },
  { id: 'EMP004', name: 'James Wilson', department: 'HR' },
  { id: 'EMP005', name: 'Emily Rodriguez', department: 'Finance' },
  { id: 'EMP006', name: 'David Kim', department: 'Engineering' },
  { id: 'EMP007', name: 'Aisha Mohammed', department: 'Marketing' },
  { id: 'EMP008', name: 'Robert Taylor', department: 'Finance' },
];

const DEPARTMENTS = ['All', 'Engineering', 'Marketing', 'HR', 'Finance'];

const generateMockRecords = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const statuses: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Half Day', 'On Leave'];
  const today = new Date();

  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() - dayOffset);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    const dateStr = date.toISOString().split('T')[0];

    EMPLOYEES.forEach((emp) => {
      const rand = Math.random();
      let status: AttendanceStatus;
      let checkIn: string | null = null;
      let checkOut: string | null = null;
      let hoursWorked: number | null = null;

      if (rand < 0.6) {
        status = 'Present';
        checkIn = '09:00';
        checkOut = '18:00';
        hoursWorked = 9;
      } else if (rand < 0.72) {
        status = 'Late';
        const lateMin = Math.floor(Math.random() * 90) + 15;
        const h = 9 + Math.floor(lateMin / 60);
        const m = lateMin % 60;
        checkIn = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        checkOut = '18:00';
        hoursWorked = Math.round((18 - h - m / 60) * 10) / 10;
      } else if (rand < 0.82) {
        status = 'Half Day';
        checkIn = '09:00';
        checkOut = '13:00';
        hoursWorked = 4;
      } else if (rand < 0.92) {
        status = 'Absent';
      } else {
        status = 'On Leave';
      }

      records.push({
        id: `ATT-${dateStr}-${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        date: dateStr,
        checkIn,
        checkOut,
        status,
        hoursWorked,
        notes: '',
      });
    });
  }

  return records;
};

// ==================== HELPER COMPONENTS ====================

const StatusBadge = ({ status }: { status: AttendanceStatus }) => {
  const colors: Record<AttendanceStatus, string> = {
    Present: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Absent: 'bg-red-100 text-red-800 border-red-200',
    Late: 'bg-amber-100 text-amber-800 border-amber-200',
    'Half Day': 'bg-blue-100 text-blue-800 border-blue-200',
    'On Leave': 'bg-purple-100 text-purple-800 border-purple-200',
  };

  const icons: Record<AttendanceStatus, string> = {
    Present: '✓',
    Absent: '✗',
    Late: '⏰',
    'Half Day': '½',
    'On Leave': '🏖',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors[status]}`}
    >
      <span>{icons[status]}</span>
      {status}
    </span>
  );
};

const StatCard = ({
  title,
  value,
  subtitle,
  color,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
  icon: string;
}) => (
  <div className={`bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
      <div
        className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${
          color.replace('text-', 'bg-').replace('600', '50').replace('700', '50').replace('800', '50')
        }`}
      >
        {icon}
      </div>
    </div>
  </div>
);

// ==================== MAIN PAGE ====================

export default function AttendanceTrackingPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>(() => generateMockRecords());
  const [currentRole, setCurrentRole] = useState<Role>('Admin');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'mark' | 'reports'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('All');
  const [filterStatus, setFilterStatus] = useState<AttendanceStatus | 'All'>('All');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);

  // Modal form state
  const [formEmployee, setFormEmployee] = useState('');
  const [formStatus, setFormStatus] = useState<AttendanceStatus>('Present');
  const [formCheckIn, setFormCheckIn] = useState('09:00');
  const [formCheckOut, setFormCheckOut] = useState('18:00');
  const [formNotes, setFormNotes] = useState('');

  // ==================== COMPUTED DATA ====================

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchDate = r.date === selectedDate;
      const matchSearch =
        searchQuery === '' ||
        r.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = filterDepartment === 'All' || r.department === filterDepartment;
      const matchStatus = filterStatus === 'All' || r.status === filterStatus;
      return matchDate && matchSearch && matchDept && matchStatus;
    });
  }, [records, selectedDate, searchQuery, filterDepartment, filterStatus]);

  const dailySummary = useMemo((): DailySummary => {
    const dayRecords = records.filter((r) => r.date === selectedDate);
    return {
      present: dayRecords.filter((r) => r.status === 'Present').length,
      absent: dayRecords.filter((r) => r.status === 'Absent').length,
      late: dayRecords.filter((r) => r.status === 'Late').length,
      halfDay: dayRecords.filter((r) => r.status === 'Half Day').length,
      onLeave: dayRecords.filter((r) => r.status === 'On Leave').length,
      total: dayRecords.length,
    };
  }, [records, selectedDate]);

  const monthlyStats = useMemo((): MonthlyStats[] => {
    const [year, month] = selectedDate.split('-').map(Number);
    const monthRecords = records.filter((r) => {
      const [ry, rm] = r.date.split('-').map(Number);
      return ry === year && rm === month;
    });

    return EMPLOYEES.map((emp) => {
      const empRecords = monthRecords.filter((r) => r.employeeId === emp.id);
      const totalPresent = empRecords.filter((r) => r.status === 'Present').length;
      const totalAbsent = empRecords.filter((r) => r.status === 'Absent').length;
      const totalLate = empRecords.filter((r) => r.status === 'Late').length;
      const totalHalfDay = empRecords.filter((r) => r.status === 'Half Day').length;
      const totalOnLeave = empRecords.filter((r) => r.status === 'On Leave').length;
      const totalHoursWorked = empRecords.reduce((sum, r) => sum + (r.hoursWorked || 0), 0);
      const workingDays = empRecords.length || 1;
      const effectivePresent = totalPresent + totalLate + totalHalfDay * 0.5;
      const attendancePercentage = Math.round((effectivePresent / workingDays) * 100);

      return {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        totalPresent,
        totalAbsent,
        totalLate,
        totalHalfDay,
        totalOnLeave,
        totalHoursWorked: Math.round(totalHoursWorked * 10) / 10,
        attendancePercentage,
      };
    }).filter(
      (s) => filterDepartment === 'All' || s.department === filterDepartment
    );
  }, [records, selectedDate, filterDepartment]);

  const weeklyData = useMemo(() => {
    const selDate = new Date(selectedDate);
    const startOfWeek = new Date(selDate);
    startOfWeek.setDate(selDate.getDate() - selDate.getDay() + 1);
    const days: string[] = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      days.push(d.toISOString().split('T')[0]);
    }

    return EMPLOYEES.filter(
      (emp) => filterDepartment === 'All' || emp.department === filterDepartment
    ).map((emp) => ({
      ...emp,
      days: days.map((day) => {
        const rec = records.find((r) => r.employeeId === emp.id && r.date === day);
        return { date: day, status: rec?.status || null };
      }),
    }));
  }, [records, selectedDate, filterDepartment]);

  // ==================== HANDLERS ====================

  const openAddModal = () => {
    setEditingRecord(null);
    setFormEmployee('');
    setFormStatus('Present');
    setFormCheckIn('09:00');
    setFormCheckOut('18:00');
    setFormNotes('');
    setShowModal(true);
  };

  const openEditModal = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setFormEmployee(record.employeeId);
    setFormStatus(record.status);
    setFormCheckIn(record.checkIn || '09:00');
    setFormCheckOut(record.checkOut || '18:00');
    setFormNotes(record.notes);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formEmployee) return;

    const emp = EMPLOYEES.find((e) => e.id === formEmployee);
    if (!emp) return;

    const checkIn = formStatus === 'Absent' || formStatus === 'On Leave' ? null : formCheckIn;
    const checkOut = formStatus === 'Absent' || formStatus === 'On Leave' ? null : formCheckOut;
    let hoursWorked: number | null = null;
    if (checkIn && checkOut) {
      const [hIn, mIn] = checkIn.split(':').map(Number);
      const [hOut, mOut] = checkOut.split(':').map(Number);
      hoursWorked = Math.round((hOut + mOut / 60 - hIn - mIn / 60) * 10) / 10;
    }

    if (editingRecord) {
      setRecords((prev) =>
        prev.map((r) =>
          r.id === editingRecord.id
            ? { ...r, status: formStatus, checkIn, checkOut, hoursWorked, notes: formNotes }
            : r
        )
      );
    } else {
      const newRecord: AttendanceRecord = {
        id: `ATT-${selectedDate}-${formEmployee}`,
        employeeId: formEmployee,
        employeeName: emp.name,
        department: emp.department,
        date: selectedDate,
        checkIn,
        checkOut,
        status: formStatus,
        hoursWorked,
        notes: formNotes,
      };
      setRecords((prev) => {
        const existing = prev.findIndex(
          (r) => r.employeeId === formEmployee && r.date === selectedDate
        );
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = newRecord;
          return updated;
        }
        return [newRecord, ...prev];
      });
    }

    setShowModal(false);
  };

  const handleQuickMark = (employeeId: string, status: AttendanceStatus) => {
    const emp = EMPLOYEES.find((e) => e.id === employeeId)!;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const checkIn = status === 'Absent' || status === 'On Leave' ? null : timeStr;
    const checkOut = status === 'Absent' || status === 'On Leave' ? null : '18:00';

    const newRecord: AttendanceRecord = {
      id: `ATT-${todayStr}-${employeeId}`,
      employeeId,
      employeeName: emp.name,
      department: emp.department,
      date: todayStr,
      checkIn,
      checkOut,
      status,
      hoursWorked: null,
      notes: '',
    };

    setRecords((prev) => {
      const idx = prev.findIndex((r) => r.employeeId === employeeId && r.date === todayStr);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newRecord;
        return updated;
      }
      return [newRecord, ...prev];
    });
  };

  const getAttendancePercentageColor = (pct: number) => {
    if (pct >= 90) return 'text-emerald-600';
    if (pct >= 75) return 'text-amber-600';
    return 'text-red-600';
  };

  const getProgressBarColor = (pct: number) => {
    if (pct >= 90) return 'bg-emerald-500';
    if (pct >= 75) return 'bg-amber-500';
    return 'bg-red-500';
  };

  const weekDayStatusColor: Record<string, string> = {
    Present: 'bg-emerald-500',
    Absent: 'bg-red-500',
    Late: 'bg-amber-500',
    'Half Day': 'bg-blue-500',
    'On Leave': 'bg-purple-500',
  };

  // ==================== RENDER ====================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                A
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Attendance Tracking</h1>
                <p className="text-xs text-gray-500">Employee Management System</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Role Selector */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                {(['Admin', 'HR', 'Employee'] as Role[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => setCurrentRole(role)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                      currentRole === role
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <div className="flex items-center gap-1 bg-white rounded-xl border border-gray-200 p-1 mb-6 w-fit">
          {(
            [
              { key: 'dashboard', label: 'Dashboard', icon: '📊' },
              { key: 'mark', label: 'Mark Attendance', icon: '✅' },
              { key: 'reports', label: 'Reports', icon: '📈' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab.key
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ==================== DASHBOARD TAB ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Date selector and filters */}
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard
                title="Total"
                value={dailySummary.total}
                subtitle="employees"
                color="text-gray-700"
                icon="👥"
              />
              <StatCard
                title="Present"
                value={dailySummary.present}
                subtitle={`${dailySummary.total ? Math.round((dailySummary.present / dailySummary.total) * 100) : 0}%`}
                color="text-emerald-600"
                icon="✓"
              />
              <StatCard
                title="Absent"
                value={dailySummary.absent}
                subtitle={`${dailySummary.total ? Math.round((dailySummary.absent / dailySummary.total) * 100) : 0}%`}
                color="text-red-600"
                icon="✗"
              />
              <StatCard
                title="Late"
                value={dailySummary.late}
                subtitle={`${dailySummary.total ? Math.round((dailySummary.late / dailySummary.total) * 100) : 0}%`}
                color="text-amber-600"
                icon="⏰"
              />
              <StatCard
                title="Half Day"
                value={dailySummary.halfDay}
                subtitle={`${dailySummary.total ? Math.round((dailySummary.halfDay / dailySummary.total) * 100) : 0}%`}
                color="text-blue-600"
                icon="½"
              />
              <StatCard
                title="On Leave"
                value={dailySummary.onLeave}
                subtitle={`${dailySummary.total ? Math.round((dailySummary.onLeave / dailySummary.total) * 100) : 0}%`}
                color="text-purple-600"
                icon="🏖"
              />
            </div>

            {/* Visual Attendance Bar */}
            {dailySummary.total > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Attendance Distribution</h3>
                <div className="flex h-8 rounded-lg overflow-hidden">
                  {dailySummary.present > 0 && (
                    <div
                      className="bg-emerald-500 flex items-center justify-center text-white text-xs font-medium transition-all"
                      style={{ width: `${(dailySummary.present / dailySummary.total) * 100}%` }}
                      title={`Present: ${dailySummary.present}`}
                    >
                      {dailySummary.present}
                    </div>
                  )}
                  {dailySummary.late > 0 && (
                    <div
                      className="bg-amber-500 flex items-center justify-center text-white text-xs font-medium transition-all"
                      style={{ width: `${(dailySummary.late / dailySummary.total) * 100}%` }}
                      title={`Late: ${dailySummary.late}`}
                    >
                      {dailySummary.late}
                    </div>
                  )}
                  {dailySummary.halfDay > 0 && (
                    <div
                      className="bg-blue-500 flex items-center justify-center text-white text-xs font-medium transition-all"
                      style={{ width: `${(dailySummary.halfDay / dailySummary.total) * 100}%` }}
                      title={`Half Day: ${dailySummary.halfDay}`}
                    >
                      {dailySummary.halfDay}
                    </div>
                  )}
                  {dailySummary.onLeave > 0 && (
                    <div
                      className="bg-purple-500 flex items-center justify-center text-white text-xs font-medium transition-all"
                      style={{ width: `${(dailySummary.onLeave / dailySummary.total) * 100}%` }}
                      title={`On Leave: ${dailySummary.onLeave}`}
                    >
                      {dailySummary.onLeave}
                    </div>
                  )}
                  {dailySummary.absent > 0 && (
                    <div
                      className="bg-red-500 flex items-center justify-center text-white text-xs font-medium transition-all"
                      style={{ width: `${(dailySummary.absent / dailySummary.total) * 100}%` }}
                      title={`Absent: ${dailySummary.absent}`}
                    >
                      {dailySummary.absent}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-4 mt-3">
                  {[
                    { label: 'Present', color: 'bg-emerald-500' },
                    { label: 'Late', color: 'bg-amber-500' },
                    { label: 'Half Day', color: 'bg-blue-500' },
                    { label: 'On Leave', color: 'bg-purple-500' },
                    { label: 'Absent', color: 'bg-red-500' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-1.5">
                      <div className={`w-3 h-3 rounded-sm ${item.color}`} />
                      <span className="text-xs text-gray-600">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attendance Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search employee..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm w-64 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                    <svg
                      className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as AttendanceStatus | 'All')}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  >
                    <option value="All">All Status</option>
                    {(['Present', 'Absent', 'Late', 'Half Day', 'On Leave'] as AttendanceStatus[]).map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </div>
                {(currentRole === 'Admin' || currentRole === 'HR') && (
                  <button
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    <span>+</span> Add Record
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Department
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Check In
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Check Out
                      </th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Hours
                      </th>
                      {(currentRole === 'Admin' || currentRole === 'HR') && (
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-gray-400">
                          <div className="text-4xl mb-2">📋</div>
                          <p className="text-sm">No attendance records found for this date.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((record) => (
                        <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{record.employeeName}</p>
                              <p className="text-xs text-gray-500">{record.employeeId}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-600">{record.department}</span>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={record.status} />
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-700">{record.checkIn || '—'}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm text-gray-700">{record.checkOut || '—'}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm font-medium text-gray-700">
                              {record.hoursWorked != null ? `${record.hoursWorked}h` : '—'}
                            </span>
                          </td>
                          {(currentRole === 'Admin' || currentRole === 'HR') && (
                            <td className="px-4 py-3">
                              <button
                                onClick={() => openEditModal(record)}
                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                              >
                                Edit
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-gray-100 text-xs text-gray-500">
                Showing {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        )}

        {/* ==================== MARK ATTENDANCE TAB ==================== */}
        {activeTab === 'mark' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Mark Attendance — {new Date(todayStr).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h2>
                {currentRole === 'Employee' && (
                  <span className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1 rounded-full">
                    You can only mark your own attendance
                  </span>
                )}
              </div>

              <div className="grid gap-3">
                {EMPLOYEES.filter(
                  (emp) =>
                    currentRole !== 'Employee' || emp.id === 'EMP001'
                ).map((emp) => {
                  const existing = records.find(
                    (r) => r.employeeId === emp.id && r.date === todayStr
                  );
                  return (
                    <div
                      key={emp.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-semibold text-sm">
                          {emp.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                          <p className="text-xs text-gray-500">
                            {emp.id} · {emp.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {existing && <StatusBadge status={existing.status} />}
                        {(currentRole === 'Admin' || currentRole === 'HR' || !existing) && (
                          <div className="flex items-center gap-1">
                            {(['Present', 'Late', 'Half Day', 'Absent', 'On Leave'] as AttendanceStatus[]).map(
                              (status) => {
                                const btnColors: Record<AttendanceStatus, string> = {
                                  Present:
                                    'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
                                  Late: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
                                  'Half Day': 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
                                  Absent: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
                                  'On Leave':
                                    'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
                                };
                                const isActive = existing?.status === status;
                                return (
                                  <button
                                    key={status}
                                    onClick={() => handleQuickMark(emp.id, status)}
                                    className={`px-2.5 py-1.5 text-xs font-medium border rounded-md transition-all ${
                                      isActive
                                        ? btnColors[status].replace('50', '200').replace('hover:bg-', 'bg-')
                                        : btnColors[status]
                                    }`}
                                  >
                                    {status === 'Half Day' ? '½ Day' : status === 'On Leave' ? 'Leave' : status}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== REPORTS TAB ==================== */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            {/* View Mode & Filters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 bg-white rounded-lg border border-gray-200 p-1">
                {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${
                      viewMode === mode
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d === 'All' ? 'All Departments' : d}
                  </option>
                ))}
              </select>
            </div>

            {/* Weekly View */}
            {viewMode === 'weekly' && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-700">Weekly Attendance Overview</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Employee
                        </th>
                        {weeklyData[0]?.days.map((d) => (
                          <th
                            key={d.date}
                            className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                          >
                            {new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {weeklyData.map((emp) => (
                        <tr key={emp.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-gray-900">{emp.name}</p>
                            <p className="text-xs text-gray-500">{emp.department}</p>
                          </td>
                          {emp.days.map((d) => (
                            <td key={d.date} className="px-4 py-3 text-center">
                              {d.status ? (
                                <div
                                  className={`w-8 h-8 rounded-lg mx-auto flex items-center justify-center text-white text-xs font-bold ${
                                    weekDayStatusColor[d.status] || 'bg-gray-300'
                                  }`}
                                  title={d.status}
                                >
                                  {d.status[0]}
                                </div>
                              ) : (
                                <div className="w-8 h-8 rounded-lg mx-auto flex items-center justify-center bg-gray-100 text-gray-400 text-xs">
                                  —
                                </div>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 border-t border-gray-100 flex flex-wrap gap-4">
                  {Object.entries(weekDayStatusColor).map(([label, color]) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <div className={`w-3 h-3 rounded-sm ${color}`} />
                      <span className="text-xs text-gray-600">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Monthly View */}
            {viewMode === 'monthly' && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-700">
                    Monthly Summary —{' '}
                    {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Employee
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Present
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Late
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Half Day
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Absent
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          On Leave
                        </th>
                        <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Hours
                        </th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-48">
                          Attendance %
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {monthlyStats.map((stat) => (
                        <tr key={stat.employeeId} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-gray-900">{stat.employeeName}</p>
                            <p className="text-xs text-gray-500">{stat.department}</p>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-emerald-600">{stat.totalPresent}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-amber-600">{stat.totalLate}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-blue-600">{stat.totalHalfDay}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-red-600">{stat.totalAbsent}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-purple-600">{stat.totalOnLeave}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="text-sm font-medium text-gray-700">{stat.totalHoursWorked}h</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${getProgressBarColor(
                                    stat.attendancePercentage
                                  )}`}
                                  style={{ width: `${Math.min(stat.attendancePercentage, 100)}%` }}
                                />
                              </div>
                              <span
                                className={`text-sm font-bold min-w-[40px] text-right ${getAttendancePercentageColor(
                                  stat.attendancePercentage
                                )}`}
                              >
                                {stat.attendancePercentage}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Daily Report (same as dashboard table but in reports context) */}
            {viewMode === 'daily' && (
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-700">
                    Daily Report —{' '}
                    {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>
                      <strong className="text-emerald-600">{dailySummary.present}</strong> Present
                    </span>
                    <span>
                      <strong className="text-red-600">{dailySummary.absent}</strong> Absent
                    </span>
                    <span>
                      <strong className="text-amber-600">{dailySummary.late}</strong> Late
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
                  {records
                    .filter((r) => r.date === selectedDate)
                    .filter((r) => filterDepartment === 'All' || r.department === filterDepartment)
                    .map((record) => (
                      <div
                        key={record.id}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          record.status === 'Present'
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : record.status === 'Absent'
                            ? 'border-red-200 bg-red-50/50'
                            : record.status === 'Late'
                            ? 'border-amber-200 bg-amber-50/50'
                            : record.status === 'Half Day'
                            ? 'border-blue-200 bg-blue-50/50'
                            : 'border-purple-200 bg-purple-50/50'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{record.employeeName}</p>
                            <p className="text-xs text-gray-500">{record.department}</p>
                          </div>
                          <StatusBadge status={record.status} />
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-600 mt-2">
                          {record.checkIn && (
                            <span>
                              In: <strong>{record.checkIn}</strong>
                            </span>
                          )}
                          {record.checkOut && (
                            <span>
                              Out: <strong>{record.checkOut}</strong>
                            </span>
                          )}
                          {record.hoursWorked != null && (
                            <span>
                              <strong>{record.hoursWorked}h</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ==================== ADD/EDIT MODAL ==================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingRecord ? 'Edit Attendance' : 'Add Attendance Record'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Employee Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                <select
                  value={formEmployee}
                  onChange={(e) => setFormEmployee(e.target.value)}
                  disabled={!!editingRecord}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-100"
                >
                  <option value="">Select Employee</option>
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  disabled={!!editingRecord}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-gray-100"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Present', 'Late', 'Half Day', 'Absent', 'On Leave'] as AttendanceStatus[]).map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => setFormStatus(status)}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border-2 transition-all ${
                          formStatus === status
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Time Fields */}
              {formStatus !== 'Absent' && formStatus !== 'On Leave' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check In</label>
                    <input
                      type="time"
                      value={formCheckIn}
                      onChange={(e) => setFormCheckIn(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check Out</label>
                    <input
                      type="time"
                      value={formCheckOut}
                      onChange={(e) => setFormCheckOut(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Optional notes..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!formEmployee}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingRecord ? 'Update Record' : 'Save Record'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}