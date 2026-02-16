'use client';

import React, { useState, useMemo } from 'react';

// ==================== TYPES ====================

type UserRole = 'Admin' | 'HR' | 'Employee';

interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  joinDate: string;
  avatar: string;
}

interface LeaveRequest {
  id: string;
  employeeName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface ActivityItem {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  type: 'leave' | 'attendance' | 'employee' | 'department' | 'system';
}

interface DepartmentStat {
  name: string;
  count: number;
  color: string;
}

interface MetricCard {
  title: string;
  value: string | number;
  change: number;
  icon: string;
  color: string;
}

interface QuickAction {
  label: string;
  icon: string;
  description: string;
  roles: UserRole[];
}

interface AttendanceTrend {
  month: string;
  present: number;
  absent: number;
  late: number;
}

interface ModalState {
  isOpen: boolean;
  type: 'addEmployee' | 'editEmployee' | 'quickAction' | null;
  data?: Employee | null;
}

// ==================== MOCK DATA ====================

const mockEmployees: Employee[] = [
  { id: 'EMP001', name: 'Sarah Johnson', email: 'sarah.johnson@company.com', department: 'Engineering', position: 'Senior Developer', status: 'Active', joinDate: '2023-03-15', avatar: 'SJ' },
  { id: 'EMP002', name: 'Michael Chen', email: 'michael.chen@company.com', department: 'Design', position: 'UI/UX Lead', status: 'Active', joinDate: '2023-06-01', avatar: 'MC' },
  { id: 'EMP003', name: 'Emily Rodriguez', email: 'emily.rodriguez@company.com', department: 'Marketing', position: 'Marketing Manager', status: 'On Leave', joinDate: '2022-11-20', avatar: 'ER' },
  { id: 'EMP004', name: 'David Kim', email: 'david.kim@company.com', department: 'Engineering', position: 'DevOps Engineer', status: 'Active', joinDate: '2024-01-10', avatar: 'DK' },
  { id: 'EMP005', name: 'Lisa Thompson', email: 'lisa.thompson@company.com', department: 'HR', position: 'HR Specialist', status: 'Active', joinDate: '2023-08-22', avatar: 'LT' },
  { id: 'EMP006', name: 'James Wilson', email: 'james.wilson@company.com', department: 'Finance', position: 'Financial Analyst', status: 'Active', joinDate: '2023-05-14', avatar: 'JW' },
  { id: 'EMP007', name: 'Anna Petrova', email: 'anna.petrova@company.com', department: 'Engineering', position: 'QA Engineer', status: 'Inactive', joinDate: '2022-09-03', avatar: 'AP' },
  { id: 'EMP008', name: 'Robert Brown', email: 'robert.brown@company.com', department: 'Sales', position: 'Sales Director', status: 'Active', joinDate: '2022-04-18', avatar: 'RB' },
];

const mockLeaveRequests: LeaveRequest[] = [
  { id: 'LR001', employeeName: 'Emily Rodriguez', type: 'Annual Leave', startDate: '2026-02-20', endDate: '2026-02-25', status: 'Pending' },
  { id: 'LR002', employeeName: 'David Kim', type: 'Sick Leave', startDate: '2026-02-18', endDate: '2026-02-19', status: 'Approved' },
  { id: 'LR003', employeeName: 'Sarah Johnson', type: 'Personal Leave', startDate: '2026-03-01', endDate: '2026-03-02', status: 'Pending' },
  { id: 'LR004', employeeName: 'James Wilson', type: 'Annual Leave', startDate: '2026-02-28', endDate: '2026-03-05', status: 'Rejected' },
  { id: 'LR005', employeeName: 'Lisa Thompson', type: 'Work From Home', startDate: '2026-02-17', endDate: '2026-02-17', status: 'Approved' },
];

const mockActivities: ActivityItem[] = [
  { id: 'ACT001', action: 'Leave request submitted', user: 'Emily Rodriguez', timestamp: '2026-02-16T14:30:00', type: 'leave' },
  { id: 'ACT002', action: 'Checked in at 9:02 AM', user: 'Sarah Johnson', timestamp: '2026-02-16T09:02:00', type: 'attendance' },
  { id: 'ACT003', action: 'New employee onboarded', user: 'David Kim', timestamp: '2026-02-15T11:00:00', type: 'employee' },
  { id: 'ACT004', action: 'Department budget updated', user: 'Robert Brown', timestamp: '2026-02-15T16:45:00', type: 'department' },
  { id: 'ACT005', action: 'Leave request approved', user: 'Lisa Thompson', timestamp: '2026-02-15T10:15:00', type: 'leave' },
  { id: 'ACT006', action: 'Performance review completed', user: 'Michael Chen', timestamp: '2026-02-14T13:20:00', type: 'employee' },
  { id: 'ACT007', action: 'System maintenance scheduled', user: 'System', timestamp: '2026-02-14T08:00:00', type: 'system' },
];

const departmentStats: DepartmentStat[] = [
  { name: 'Engineering', count: 45, color: '#3B82F6' },
  { name: 'Design', count: 12, color: '#8B5CF6' },
  { name: 'Marketing', count: 18, color: '#F59E0B' },
  { name: 'HR', count: 8, color: '#10B981' },
  { name: 'Finance', count: 15, color: '#EF4444' },
  { name: 'Sales', count: 22, color: '#EC4899' },
];

const attendanceTrends: AttendanceTrend[] = [
  { month: 'Sep', present: 92, absent: 5, late: 3 },
  { month: 'Oct', present: 89, absent: 7, late: 4 },
  { month: 'Nov', present: 94, absent: 3, late: 3 },
  { month: 'Dec', present: 85, absent: 10, late: 5 },
  { month: 'Jan', present: 91, absent: 6, late: 3 },
  { month: 'Feb', present: 93, absent: 4, late: 3 },
];

const quickActions: QuickAction[] = [
  { label: 'Add Employee', icon: '👤+', description: 'Register a new employee', roles: ['Admin', 'HR'] },
  { label: 'Request Leave', icon: '🏖️', description: 'Submit a leave request', roles: ['Admin', 'HR', 'Employee'] },
  { label: 'Mark Attendance', icon: '✅', description: 'Record daily attendance', roles: ['Admin', 'HR', 'Employee'] },
  { label: 'Generate Report', icon: '📊', description: 'Create workforce report', roles: ['Admin', 'HR'] },
  { label: 'Manage Departments', icon: '🏢', description: 'Edit department structure', roles: ['Admin'] },
  { label: 'View Payroll', icon: '💰', description: 'Access payroll details', roles: ['Admin', 'HR'] },
];

// ==================== SUB-COMPONENTS ====================

function MetricCardComponent({ metric }: { metric: MetricCard }) {
  const isPositive = metric.change >= 0;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl">{metric.icon}</span>
        <span className={`text-sm font-medium px-2.5 py-1 rounded-full ${
          isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {isPositive ? '↑' : '↓'} {Math.abs(metric.change)}%
        </span>
      </div>
      <p className="text-sm text-gray-500 font-medium">{metric.title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-1">{metric.value}</p>
    </div>
  );
}

function BarChart({ data }: { data: AttendanceTrend[] }) {
  const maxValue = 100;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">Attendance Trends</h3>
      <p className="text-sm text-gray-500 mb-6">Monthly attendance percentage over 6 months</p>
      <div className="flex items-end justify-between gap-3 h-52">
        {data.map((item) => (
          <div key={item.month} className="flex-1 flex flex-col items-center gap-2">
            <div className="w-full flex flex-col items-center gap-1 h-44 justify-end">
              <span className="text-xs font-semibold text-gray-700">{item.present}%</span>
              <div
                className="w-full rounded-t-md transition-all duration-500"
                style={{
                  height: `${(item.present / maxValue) * 100}%`,
                  background: `linear-gradient(to top, #3B82F6, #60A5FA)`,
                }}
              />
            </div>
            <span className="text-xs font-medium text-gray-500">{item.month}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-6 mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-xs text-gray-600">Present</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <span className="text-xs text-gray-600">Absent</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <span className="text-xs text-gray-600">Late</span>
        </div>
      </div>
    </div>
  );
}

function DepartmentDonut({ stats }: { stats: DepartmentStat[] }) {
  const total = stats.reduce((sum, d) => sum + d.count, 0);
  let cumulativePercent = 0;

  const segments = stats.map((dept) => {
    const percent = (dept.count / total) * 100;
    const startAngle = (cumulativePercent / 100) * 360;
    const endAngle = ((cumulativePercent + percent) / 100) * 360;
    cumulativePercent += percent;

    const startRad = ((startAngle - 90) * Math.PI) / 180;
    const endRad = ((endAngle - 90) * Math.PI) / 180;
    const largeArc = percent > 50 ? 1 : 0;

    const x1 = 50 + 40 * Math.cos(startRad);
    const y1 = 50 + 40 * Math.sin(startRad);
    const x2 = 50 + 40 * Math.cos(endRad);
    const y2 = 50 + 40 * Math.sin(endRad);

    return (
      <path
        key={dept.name}
        d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={dept.color}
        stroke="white"
        strokeWidth="1"
        className="hover:opacity-80 transition-opacity cursor-pointer"
      />
    );
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">Department Distribution</h3>
      <p className="text-sm text-gray-500 mb-4">Employees across departments</p>
      <div className="flex items-center gap-6">
        <div className="relative w-40 h-40 flex-shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {segments}
            <circle cx="50" cy="50" r="22" fill="white" />
            <text x="50" y="47" textAnchor="middle" className="text-xs font-bold fill-gray-900" fontSize="10">{total}</text>
            <text x="50" y="57" textAnchor="middle" className="text-xs fill-gray-500" fontSize="6">Total</text>
          </svg>
        </div>
        <div className="flex flex-col gap-2 flex-1">
          {stats.map((dept) => (
            <div key={dept.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dept.color }} />
                <span className="text-sm text-gray-700">{dept.name}</span>
              </div>
              <span className="text-sm font-semibold text-gray-900">{dept.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LeaveStatusBadge({ status }: { status: LeaveRequest['status'] }) {
  const styles = {
    Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    Approved: 'bg-green-50 text-green-700 border-green-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
  };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${styles[status]}`}>
      {status}
    </span>
  );
}

function EmployeeStatusBadge({ status }: { status: Employee['status'] }) {
  const styles = {
    Active: 'bg-green-50 text-green-700',
    'On Leave': 'bg-yellow-50 text-yellow-700',
    Inactive: 'bg-gray-100 text-gray-500',
  };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[status]}`}>
      {status}
    </span>
  );
}

function ActivityIcon({ type }: { type: ActivityItem['type'] }) {
  const icons: Record<ActivityItem['type'], { icon: string; bg: string }> = {
    leave: { icon: '🏖️', bg: 'bg-blue-50' },
    attendance: { icon: '✅', bg: 'bg-green-50' },
    employee: { icon: '👤', bg: 'bg-purple-50' },
    department: { icon: '🏢', bg: 'bg-orange-50' },
    system: { icon: '⚙️', bg: 'bg-gray-50' },
  };
  const { icon, bg } = icons[type];
  return (
    <div className={`w-9 h-9 rounded-full ${bg} flex items-center justify-center text-sm flex-shrink-0`}>
      {icon}
    </div>
  );
}

function formatTimestamp(ts: string): string {
  const date = new Date(ts);
  const now = new Date('2026-02-16T15:00:00');
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

// ==================== MODAL ====================

function EmployeeModal({
  modal,
  onClose,
  onSave,
}: {
  modal: ModalState;
  onClose: () => void;
  onSave: (employee: Employee) => void;
}) {
  const isEdit = modal.type === 'editEmployee';
  const [form, setForm] = useState<Omit<Employee, 'id' | 'avatar'>>({
    name: modal.data?.name || '',
    email: modal.data?.email || '',
    department: modal.data?.department || 'Engineering',
    position: modal.data?.position || '',
    status: modal.data?.status || 'Active',
    joinDate: modal.data?.joinDate || new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = form.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const employee: Employee = {
      id: isEdit && modal.data ? modal.data.id : `EMP${String(Math.floor(Math.random() * 900) + 100)}`,
      avatar: initials || 'XX',
      ...form,
    };
    onSave(employee);
  };

  if (!modal.isOpen || (modal.type !== 'addEmployee' && modal.type !== 'editEmployee')) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {isEdit ? 'Edit Employee' : 'Add New Employee'}
            </h2>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors">
              ✕
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
              placeholder="Enter full name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
              placeholder="email@company.com"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 bg-white"
              >
                {departmentStats.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Employee['status'] })}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900 bg-white"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Position</label>
            <input
              type="text"
              required
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
              placeholder="Job title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Join Date</label>
            <input
              type="date"
              value={form.joinDate}
              onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-gray-900"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              {isEdit ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function QuickActionModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
        <div className="text-4xl mb-3">✅</div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">Action Initiated</h2>
        <p className="text-sm text-gray-500 mb-6">This quick action has been triggered successfully. In a production environment, this would navigate to the relevant workflow.</p>
        <button
          onClick={onClose}
          className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ==================== MAIN PAGE ====================

export default function DashboardAndAnalyticsPage() {
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [modal, setModal] = useState<ModalState>({ isOpen: false, type: null, data: null });
  const [activeTab, setActiveTab] = useState<'overview' | 'employees' | 'leaves'>('overview');

  const metrics: MetricCard[] = [
    { title: 'Total Employees', value: 120, change: 4.2, icon: '👥', color: 'blue' },
    { title: 'Present Today', value: 108, change: 2.1, icon: '✅', color: 'green' },
    { title: 'On Leave', value: 7, change: -12.5, icon: '🏖️', color: 'yellow' },
    { title: 'Open Positions', value: 5, change: 25, icon: '💼', color: 'purple' },
  ];

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.position.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter]);

  const filteredQuickActions = quickActions.filter((a) => a.roles.includes(currentRole));

  const handleSaveEmployee = (employee: Employee) => {
    if (modal.type === 'editEmployee') {
      setEmployees((prev) => prev.map((e) => (e.id === employee.id ? employee : e)));
    } else {
      setEmployees((prev) => [...prev, employee]);
    }
    setModal({ isOpen: false, type: null, data: null });
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">EMS</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Dashboard & Analytics</h1>
                <p className="text-xs text-gray-500">Employee Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                {(['Admin', 'HR', 'Employee'] as UserRole[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => setCurrentRole(role)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                      currentRole === role
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-600">
                {currentRole[0]}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
          {(['overview', 'employees', 'leaves'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                activeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.map((metric) => (
                <MetricCardComponent key={metric.title} metric={metric} />
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChart data={attendanceTrends} />
              <DepartmentDonut stats={departmentStats} />
            </div>

            {/* Quick Actions + Activity Feed */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Quick Actions</h3>
                <p className="text-sm text-gray-500 mb-4">Shortcuts for {currentRole}</p>
                <div className="grid grid-cols-2 gap-3">
                  {filteredQuickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={() => {
                        if (action.label === 'Add Employee') {
                          setModal({ isOpen: true, type: 'addEmployee', data: null });
                        } else {
                          setModal({ isOpen: true, type: 'quickAction', data: null });
                        }
                      }}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all group"
                    >
                      <span className="text-2xl group-hover:scale-110 transition-transform">{action.icon}</span>
                      <span className="text-xs font-medium text-gray-700 text-center leading-tight">{action.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Feed */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Recent Activity</h3>
                <p className="text-sm text-gray-500 mb-4">Latest updates across the organization</p>
                <div className="space-y-4">
                  {mockActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <ActivityIcon type={activity.type} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">
                          <span className="font-semibold">{activity.user}</span>{' '}
                          <span className="text-gray-600">{activity.action.toLowerCase()}</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatTimestamp(activity.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Employees Tab */}
        {activeTab === 'employees' && (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                  <input
                    type="text"
                    placeholder="Search by name, email, ID, or position..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-gray-900"
                  />
                </div>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm text-gray-700 bg-white"
                >
                  <option value="All">All Departments</option>
                  {departmentStats.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm text-gray-700 bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select>
                {(currentRole === 'Admin' || currentRole === 'HR') && (
                  <button
                    onClick={() => setModal({ isOpen: true, type: 'addEmployee', data: null })}
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors whitespace-nowrap"
                  >
                    + Add Employee
                  </button>
                )}
              </div>
            </div>

            {/* Employee Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Position</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                      {(currentRole === 'Admin' || currentRole === 'HR') && (
                        <th className="text-right py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center">
                          <div className="text-4xl mb-2">🔍</div>
                          <p className="text-sm text-gray-500">No employees found matching your criteria</p>
                        </td>
                      </tr>
                    ) : (
                      filteredEmployees.map((emp) => (
                        <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold text-blue-700">
                                {emp.avatar}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-900">{emp.name}</p>
                                <p className="text-xs text-gray-500">{emp.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-sm text-gray-700">{emp.department}</td>
                          <td className="py-4 px-6 text-sm text-gray-700">{emp.position}</td>
                          <td className="py-4 px-6">
                            <EmployeeStatusBadge status={emp.status} />
                          </td>
                          <td className="py-4 px-6 text-sm text-gray-500">{emp.joinDate}</td>
                          {(currentRole === 'Admin' || currentRole === 'HR') && (
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setModal({ isOpen: true, type: 'editEmployee', data: emp })}
                                  className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"
                                  title="Edit"
                                >
                                  ✏️
                                </button>
                                {currentRole === 'Admin' && (
                                  <button
                                    onClick={() => handleDeleteEmployee(emp.id)}
                                    className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                                    title="Delete"
                                  >
                                    🗑️
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 text-sm text-gray-500">
                Showing {filteredEmployees.length} of {employees.length} employees
              </div>
            </div>
          </div>
        )}

        {/* Leaves Tab */}
        {activeTab === 'leaves' && (
          <div className="space-y-4">
            {/* Leave Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Pending Requests</p>
                    <p className="text-2xl font-bold text-yellow-600 mt-1">
                      {mockLeaveRequests.filter((l) => l.status === 'Pending').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center text-xl">⏳</div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Approved This Month</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                      {mockLeaveRequests.filter((l) => l.status === 'Approved').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-xl">✅</div>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Rejected</p>
                    <p className="text-2xl font-bold text-red-600 mt-1">
                      {mockLeaveRequests.filter((l) => l.status === 'Rejected').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center text-xl">❌</div>
                </div>
              </div>
            </div>

            {/* Leave Requests Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Leave Requests</h3>
                <p className="text-sm text-gray-500 mt-0.5">Manage and review all leave applications</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                      <th className="text-left py-3.5 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {mockLeaveRequests.map((leave) => (
                      <tr key={leave.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-4 px-6 text-sm font-mono text-gray-500">{leave.id}</td>
                        <td className="py-4 px-6 text-sm font-semibold text-gray-900">{leave.employeeName}</td>
                        <td className="py-4 px-6 text-sm text-gray-700">{leave.type}</td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {leave.startDate === leave.endDate
                            ? leave.startDate
                            : `${leave.startDate} → ${leave.endDate}`}
                        </td>
                        <td className="py-4 px-6">
                          <LeaveStatusBadge status={leave.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal.isOpen && (modal.type === 'addEmployee' || modal.type === 'editEmployee') && (
        <EmployeeModal
          modal={modal}
          onClose={() => setModal({ isOpen: false, type: null, data: null })}
          onSave={handleSaveEmployee}
        />
      )}
      {modal.isOpen && modal.type === 'quickAction' && (
        <QuickActionModal onClose={() => setModal({ isOpen: false, type: null, data: null })} />
      )}
    </div>
  );
}