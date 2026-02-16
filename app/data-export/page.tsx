'use client';

import { useState, useMemo, useCallback } from 'react';

// ==================== TYPES ====================

type Department = 'Engineering' | 'Marketing' | 'Sales' | 'HR' | 'Finance' | 'Operations';
type EmploymentStatus = 'Active' | 'On Leave' | 'Terminated' | 'Probation';
type Role = 'Admin' | 'HR' | 'Employee';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: Department;
  position: string;
  employmentStatus: EmploymentStatus;
  joinDate: string;
  salary: number;
  managerId: string | null;
  role: Role;
}

interface ExportField {
  key: keyof Employee;
  label: string;
  selected: boolean;
}

interface ExportPreset {
  id: string;
  name: string;
  fields: (keyof Employee)[];
  filters: ExportFilters;
}

interface ExportFilters {
  department: Department | 'All';
  status: EmploymentStatus | 'All';
  role: Role | 'All';
  searchQuery: string;
  dateFrom: string;
  dateTo: string;
}

// ==================== MOCK DATA ====================

const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    email: 'sarah.mitchell@company.com',
    phone: '+1 (555) 234-5678',
    department: 'Engineering',
    position: 'Senior Software Engineer',
    employmentStatus: 'Active',
    joinDate: '2021-03-15',
    salary: 125000,
    managerId: null,
    role: 'Employee',
  },
  {
    id: 'EMP-002',
    firstName: 'James',
    lastName: 'Rodriguez',
    email: 'james.rodriguez@company.com',
    phone: '+1 (555) 345-6789',
    department: 'Marketing',
    position: 'Marketing Director',
    employmentStatus: 'Active',
    joinDate: '2019-07-22',
    salary: 140000,
    managerId: null,
    role: 'Admin',
  },
  {
    id: 'EMP-003',
    firstName: 'Priya',
    lastName: 'Sharma',
    email: 'priya.sharma@company.com',
    phone: '+1 (555) 456-7890',
    department: 'HR',
    position: 'HR Manager',
    employmentStatus: 'Active',
    joinDate: '2020-01-10',
    salary: 95000,
    managerId: null,
    role: 'HR',
  },
  {
    id: 'EMP-004',
    firstName: 'Marcus',
    lastName: 'Chen',
    email: 'marcus.chen@company.com',
    phone: '+1 (555) 567-8901',
    department: 'Sales',
    position: 'Sales Representative',
    employmentStatus: 'Probation',
    joinDate: '2024-11-01',
    salary: 65000,
    managerId: 'EMP-002',
    role: 'Employee',
  },
  {
    id: 'EMP-005',
    firstName: 'Elena',
    lastName: 'Volkov',
    email: 'elena.volkov@company.com',
    phone: '+1 (555) 678-9012',
    department: 'Finance',
    position: 'Financial Analyst',
    employmentStatus: 'On Leave',
    joinDate: '2022-05-18',
    salary: 88000,
    managerId: null,
    role: 'Employee',
  },
  {
    id: 'EMP-006',
    firstName: 'David',
    lastName: 'Okafor',
    email: 'david.okafor@company.com',
    phone: '+1 (555) 789-0123',
    department: 'Engineering',
    position: 'DevOps Engineer',
    employmentStatus: 'Active',
    joinDate: '2023-02-28',
    salary: 115000,
    managerId: 'EMP-001',
    role: 'Employee',
  },
  {
    id: 'EMP-007',
    firstName: 'Lisa',
    lastName: 'Tanaka',
    email: 'lisa.tanaka@company.com',
    phone: '+1 (555) 890-1234',
    department: 'Operations',
    position: 'Operations Coordinator',
    employmentStatus: 'Terminated',
    joinDate: '2020-09-05',
    salary: 72000,
    managerId: null,
    role: 'Employee',
  },
  {
    id: 'EMP-008',
    firstName: 'Ahmed',
    lastName: 'Hassan',
    email: 'ahmed.hassan@company.com',
    phone: '+1 (555) 901-2345',
    department: 'Engineering',
    position: 'Junior Developer',
    employmentStatus: 'Probation',
    joinDate: '2025-01-06',
    salary: 70000,
    managerId: 'EMP-001',
    role: 'Employee',
  },
];

const ALL_DEPARTMENTS: Department[] = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations'];
const ALL_STATUSES: EmploymentStatus[] = ['Active', 'On Leave', 'Terminated', 'Probation'];
const ALL_ROLES: Role[] = ['Admin', 'HR', 'Employee'];

const DEFAULT_EXPORT_FIELDS: ExportField[] = [
  { key: 'id', label: 'Employee ID', selected: true },
  { key: 'firstName', label: 'First Name', selected: true },
  { key: 'lastName', label: 'Last Name', selected: true },
  { key: 'email', label: 'Email Address', selected: true },
  { key: 'phone', label: 'Phone Number', selected: true },
  { key: 'department', label: 'Department', selected: true },
  { key: 'position', label: 'Position', selected: true },
  { key: 'employmentStatus', label: 'Employment Status', selected: true },
  { key: 'joinDate', label: 'Join Date', selected: true },
  { key: 'salary', label: 'Salary', selected: false },
  { key: 'managerId', label: 'Manager ID', selected: false },
  { key: 'role', label: 'System Role', selected: false },
];

const DEFAULT_PRESETS: ExportPreset[] = [
  {
    id: 'preset-1',
    name: 'Basic Contact Info',
    fields: ['id', 'firstName', 'lastName', 'email', 'phone'],
    filters: { department: 'All', status: 'All', role: 'All', searchQuery: '', dateFrom: '', dateTo: '' },
  },
  {
    id: 'preset-2',
    name: 'Department Report',
    fields: ['id', 'firstName', 'lastName', 'department', 'position', 'employmentStatus'],
    filters: { department: 'All', status: 'Active', role: 'All', searchQuery: '', dateFrom: '', dateTo: '' },
  },
  {
    id: 'preset-3',
    name: 'Payroll Export',
    fields: ['id', 'firstName', 'lastName', 'department', 'position', 'salary', 'employmentStatus'],
    filters: { department: 'All', status: 'Active', role: 'All', searchQuery: '', dateFrom: '', dateTo: '' },
  },
];

// ==================== UTILITY FUNCTIONS ====================

function escapeCSVField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function generateCSV(employees: Employee[], fields: ExportField[]): string {
  const selectedFields = fields.filter((f) => f.selected);
  const header = selectedFields.map((f) => escapeCSVField(f.label)).join(',');
  const rows = employees.map((emp) =>
    selectedFields
      .map((f) => {
        const val = emp[f.key];
        if (val === null) return '';
        if (typeof val === 'number') return String(val);
        return escapeCSVField(String(val));
      })
      .join(',')
  );
  return [header, ...rows].join('\n');
}

function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
}

// ==================== SUB-COMPONENTS ====================

function StatusBadge({ status }: { status: EmploymentStatus }) {
  const colorMap: Record<EmploymentStatus, string> = {
    Active: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20',
    'On Leave': 'bg-amber-100 text-amber-800 ring-amber-600/20',
    Terminated: 'bg-red-100 text-red-800 ring-red-600/20',
    Probation: 'bg-blue-100 text-blue-800 ring-blue-600/20',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorMap[status]}`}>
      {status}
    </span>
  );
}

function RoleBadge({ role }: { role: Role }) {
  const colorMap: Record<Role, string> = {
    Admin: 'bg-purple-100 text-purple-800 ring-purple-600/20',
    HR: 'bg-indigo-100 text-indigo-800 ring-indigo-600/20',
    Employee: 'bg-gray-100 text-gray-700 ring-gray-600/20',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colorMap[role]}`}>
      {role}
    </span>
  );
}

// ==================== MODAL COMPONENTS ====================

function PresetModal({
  isOpen,
  onClose,
  onSave,
  editingPreset,
  currentFields,
  currentFilters,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (preset: ExportPreset) => void;
  editingPreset: ExportPreset | null;
  currentFields: ExportField[];
  currentFilters: ExportFilters;
}) {
  const [name, setName] = useState(editingPreset?.name || '');

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name.trim()) return;
    const preset: ExportPreset = {
      id: editingPreset?.id || `preset-${Date.now()}`,
      name: name.trim(),
      fields: currentFields.filter((f) => f.selected).map((f) => f.key),
      filters: { ...currentFilters },
    };
    onSave(preset);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {editingPreset ? 'Edit Export Preset' : 'Save Export Preset'}
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Save the current field selection and filters as a reusable preset.
        </p>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Preset Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Monthly Payroll Report"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            autoFocus
          />
        </div>
        <div className="mb-4 rounded-lg bg-gray-50 p-3">
          <p className="text-xs font-medium text-gray-500 mb-1">Selected Fields</p>
          <div className="flex flex-wrap gap-1">
            {currentFields
              .filter((f) => f.selected)
              .map((f) => (
                <span key={f.key} className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  {f.label}
                </span>
              ))}
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {editingPreset ? 'Update Preset' : 'Save Preset'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ExportConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  recordCount,
  fieldCount,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  recordCount: number;
  fieldCount: number;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100">
          <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">Export to CSV</h3>
        <p className="text-sm text-gray-500 mb-4">
          You are about to export <strong className="text-gray-700">{recordCount}</strong> employee records with{' '}
          <strong className="text-gray-700">{fieldCount}</strong> fields.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors">
            Download CSV
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== MAIN PAGE COMPONENT ====================

export default function DataExportPage() {
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [exportFields, setExportFields] = useState<ExportField[]>(DEFAULT_EXPORT_FIELDS);
  const [presets, setPresets] = useState<ExportPreset[]>(DEFAULT_PRESETS);
  const [filters, setFilters] = useState<ExportFilters>({
    department: 'All',
    status: 'All',
    role: 'All',
    searchQuery: '',
    dateFrom: '',
    dateTo: '',
  });
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [editingPreset, setEditingPreset] = useState<ExportPreset | null>(null);
  const [exportHistory, setExportHistory] = useState<{ date: string; records: number; fields: number }[]>([]);
  const [activeTab, setActiveTab] = useState<'configure' | 'preview'>('configure');

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (filters.department !== 'All' && emp.department !== filters.department) return false;
      if (filters.status !== 'All' && emp.employmentStatus !== filters.status) return false;
      if (filters.role !== 'All' && emp.role !== filters.role) return false;
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const searchable = `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.id} ${emp.position}`.toLowerCase();
        if (!searchable.includes(q)) return false;
      }
      if (filters.dateFrom && emp.joinDate < filters.dateFrom) return false;
      if (filters.dateTo && emp.joinDate > filters.dateTo) return false;
      return true;
    });
  }, [employees, filters]);

  const selectedFieldCount = useMemo(() => exportFields.filter((f) => f.selected).length, [exportFields]);

  const toggleField = useCallback((key: keyof Employee) => {
    setExportFields((prev) => prev.map((f) => (f.key === key ? { ...f, selected: !f.selected } : f)));
  }, []);

  const selectAllFields = useCallback(() => {
    setExportFields((prev) => prev.map((f) => ({ ...f, selected: true })));
  }, []);

  const deselectAllFields = useCallback(() => {
    setExportFields((prev) => prev.map((f) => ({ ...f, selected: false })));
  }, []);

  const applyPreset = useCallback((preset: ExportPreset) => {
    setExportFields((prev) =>
      prev.map((f) => ({ ...f, selected: preset.fields.includes(f.key) }))
    );
    setFilters({ ...preset.filters });
  }, []);

  const deletePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleSavePreset = useCallback((preset: ExportPreset) => {
    setPresets((prev) => {
      const idx = prev.findIndex((p) => p.id === preset.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = preset;
        return updated;
      }
      return [...prev, preset];
    });
  }, []);

  const handleExport = useCallback(() => {
    const csv = generateCSV(filteredEmployees, exportFields);
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadCSV(csv, `employee-export-${timestamp}.csv`);
    setExportHistory((prev) => [
      { date: new Date().toISOString(), records: filteredEmployees.length, fields: selectedFieldCount },
      ...prev,
    ]);
    setShowExportModal(false);
  }, [filteredEmployees, exportFields, selectedFieldCount]);

  const csvPreview = useMemo(() => {
    const previewData = filteredEmployees.slice(0, 5);
    return generateCSV(previewData, exportFields);
  }, [filteredEmployees, exportFields]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Data Export</h1>
              <p className="mt-1 text-sm text-gray-500">
                Export employee data to CSV with configurable fields and filters
              </p>
            </div>
            <button
              onClick={() => {
                if (selectedFieldCount === 0) return;
                setShowExportModal(true);
              }}
              disabled={selectedFieldCount === 0 || filteredEmployees.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Employees</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{employees.length}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Filtered Results</p>
            <p className="mt-1 text-2xl font-bold text-indigo-600">{filteredEmployees.length}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Selected Fields</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{selectedFieldCount}</p>
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Exports Made</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{exportHistory.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Filters & Field Selection */}
          <div className="lg:col-span-1 space-y-6">
            {/* Presets */}
            <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Export Presets</h2>
                <button
                  onClick={() => {
                    setEditingPreset(null);
                    setShowPresetModal(true);
                  }}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  + Save Current
                </button>
              </div>
              <div className="space-y-2">
                {presets.map((preset) => (
                  <div
                    key={preset.id}
                    className="group flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2.5 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors cursor-pointer"
                    onClick={() => applyPreset(preset)}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{preset.name}</p>
                      <p className="text-xs text-gray-500">{preset.fields.length} fields</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePreset(preset.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
              <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">Filters</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Search</label>
                  <input
                    type="text"
                    value={filters.searchQuery}
                    onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
                    placeholder="Name, email, ID, position..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                  <select
                    value={filters.department}
                    onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value as Department | 'All' }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="All">All Departments</option>
                    {ALL_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value as EmploymentStatus | 'All' }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="All">All Statuses</option>
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                  <select
                    value={filters.role}
                    onChange={(e) => setFilters((prev) => ({ ...prev, role: e.target.value as Role | 'All' }))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="All">All Roles</option>
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Join Date From</label>
                    <input
                      type="date"
                      value={filters.dateFrom}
                      onChange={(e) => setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Join Date To</label>
                    <input
                      type="date"
                      value={filters.dateTo}
                      onChange={(e) => setFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() =>
                    setFilters({ department: 'All', status: 'All', role: 'All', searchQuery: '', dateFrom: '', dateTo: '' })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>

            {/* Field Selection */}
            <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Export Fields</h2>
                <div className="flex gap-2">
                  <button onClick={selectAllFields} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                    All
                  </button>
                  <span className="text-xs text-gray-300">|</span>
                  <button onClick={deselectAllFields} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                    None
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                {exportFields.map((field) => (
                  <label
                    key={field.key}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${
                      field.selected ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={field.selected}
                      onChange={() => toggleField(field.key)}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className={`text-sm ${field.selected ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Export History */}
            {exportHistory.length > 0 && (
              <div className="rounded-xl bg-white p-5 shadow-sm border border-gray-200">
                <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">Export History</h2>
                <div className="space-y-2">
                  {exportHistory.slice(0, 5).map((entry, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{new Date(entry.date).toLocaleTimeString()}</span>
                      <span className="text-gray-700">
                        {entry.records} records, {entry.fields} fields
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Data Table & Preview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => setActiveTab('configure')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === 'configure'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Employee Data ({filteredEmployees.length})
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === 'preview'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                CSV Preview
              </button>
            </div>

            {activeTab === 'configure' ? (
              <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                {filteredEmployees.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <svg className="h-12 w-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25-2.25M12 13.875V7.5M3.75 7.5h16.5" />
                    </svg>
                    <p className="text-sm font-medium text-gray-900">No employees match your filters</p>
                    <p className="text-xs text-gray-500 mt-1">Try adjusting your filter criteria</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 bg-gray-50/80">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Department</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Join Date</th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Salary</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredEmployees.map((emp) => (
                          <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                                  {emp.firstName[0]}{emp.lastName[0]}
                                </div>
                                <div>
                                  <p className="text-sm font-medium text-gray-900">
                                    {emp.firstName} {emp.lastName}
                                  </p>
                                  <p className="text-xs text-gray-500">{emp.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="text-sm text-gray-900">{emp.department}</p>
                              <p className="text-xs text-gray-500">{emp.position}</p>
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={emp.employmentStatus} />
                            </td>
                            <td className="px-4 py-3.5">
                              <RoleBadge role={emp.role} />
                            </td>
                            <td className="px-4 py-3.5 text-sm text-gray-600">
                              {formatDate(emp.joinDate)}
                            </td>
                            <td className="px-4 py-3.5 text-sm text-gray-900 text-right font-mono">
                              {formatCurrency(emp.salary)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50/80 px-5 py-3">
                    <div className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700">CSV Preview</span>
                    </div>
                    <span className="text-xs text-gray-500">
                      Showing first {Math.min(5, filteredEmployees.length)} of {filteredEmployees.length} records
                    </span>
                  </div>
                  {selectedFieldCount === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <p className="text-sm text-gray-500">Select at least one field to see the CSV preview</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <pre className="p-5 text-xs text-gray-700 font-mono leading-relaxed whitespace-pre overflow-x-auto">
                        {csvPreview}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4">
                  <div className="flex items-start gap-3">
                    <svg className="h-5 w-5 text-indigo-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-indigo-900">Export Summary</p>
                      <p className="text-xs text-indigo-700 mt-1">
                        The full export will contain {filteredEmployees.length} employee records with {selectedFieldCount} data fields.
                        {filteredEmployees.length > 0 && selectedFieldCount > 0 && (
                          <> Estimated file size: ~{Math.round((filteredEmployees.length * selectedFieldCount * 20) / 1024 * 10) / 10} KB</>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <PresetModal
        isOpen={showPresetModal}
        onClose={() => {
          setShowPresetModal(false);
          setEditingPreset(null);
        }}
        onSave={handleSavePreset}
        editingPreset={editingPreset}
        currentFields={exportFields}
        currentFilters={filters}
      />
      <ExportConfirmModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onConfirm={handleExport}
        recordCount={filteredEmployees.length}
        fieldCount={selectedFieldCount}
      />
    </div>
  );
}
