'use client';

import React, { useState, useMemo, useCallback } from 'react';

// ─── TypeScript Types ───────────────────────────────────────────────────────

type SettingCategory = 'General' | 'Notifications' | 'Security' | 'Attendance' | 'Leave' | 'Departments' | 'Integrations';
type SettingType = 'toggle' | 'text' | 'number' | 'select' | 'email';
type UserRole = 'Admin' | 'HR' | 'Employee';

interface Setting {
  id: string;
  name: string;
  description: string;
  category: SettingCategory;
  type: SettingType;
  value: string | number | boolean;
  options?: string[];
  requiredRole: UserRole;
  updatedAt: string;
  updatedBy: string;
}

interface AuditLogEntry {
  id: string;
  settingId: string;
  settingName: string;
  oldValue: string;
  newValue: string;
  changedBy: string;
  changedAt: string;
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const initialSettings: Setting[] = [
  {
    id: 's1',
    name: 'Company Name',
    description: 'The official company name displayed across the application',
    category: 'General',
    type: 'text',
    value: 'Acme Corporation',
    requiredRole: 'Admin',
    updatedAt: '2026-02-10T09:00:00Z',
    updatedBy: 'Admin User',
  },
  {
    id: 's2',
    name: 'Default Timezone',
    description: 'Default timezone for attendance tracking and scheduling',
    category: 'General',
    type: 'select',
    value: 'Asia/Kolkata',
    options: ['UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'],
    requiredRole: 'Admin',
    updatedAt: '2026-02-08T14:30:00Z',
    updatedBy: 'Admin User',
  },
  {
    id: 's3',
    name: 'Email Notifications',
    description: 'Send email notifications for leave approvals, attendance alerts, and announcements',
    category: 'Notifications',
    type: 'toggle',
    value: true,
    requiredRole: 'Employee',
    updatedAt: '2026-02-12T11:15:00Z',
    updatedBy: 'HR Manager',
  },
  {
    id: 's4',
    name: 'Two-Factor Authentication',
    description: 'Require 2FA for all users when logging in to the system',
    category: 'Security',
    type: 'toggle',
    value: false,
    requiredRole: 'Admin',
    updatedAt: '2026-01-28T16:45:00Z',
    updatedBy: 'Admin User',
  },
  {
    id: 's5',
    name: 'Session Timeout (minutes)',
    description: 'Automatically log out inactive users after the specified duration',
    category: 'Security',
    type: 'number',
    value: 30,
    requiredRole: 'Admin',
    updatedAt: '2026-02-05T10:20:00Z',
    updatedBy: 'Admin User',
  },
  {
    id: 's6',
    name: 'Work Start Time',
    description: 'Default work start time for attendance tracking',
    category: 'Attendance',
    type: 'select',
    value: '09:00',
    options: ['07:00', '08:00', '09:00', '09:30', '10:00'],
    requiredRole: 'HR',
    updatedAt: '2026-02-14T08:00:00Z',
    updatedBy: 'HR Manager',
  },
  {
    id: 's7',
    name: 'Annual Leave Quota',
    description: 'Default number of annual leave days allocated per employee per year',
    category: 'Leave',
    type: 'number',
    value: 24,
    requiredRole: 'HR',
    updatedAt: '2026-01-15T13:00:00Z',
    updatedBy: 'HR Manager',
  },
  {
    id: 's8',
    name: 'HR Contact Email',
    description: 'Primary HR contact email displayed to employees for support',
    category: 'General',
    type: 'email',
    value: 'hr@acmecorp.com',
    requiredRole: 'HR',
    updatedAt: '2026-02-01T09:30:00Z',
    updatedBy: 'HR Manager',
  },
];

const initialAuditLog: AuditLogEntry[] = [
  { id: 'a1', settingId: 's3', settingName: 'Email Notifications', oldValue: 'false', newValue: 'true', changedBy: 'HR Manager', changedAt: '2026-02-12T11:15:00Z' },
  { id: 'a2', settingId: 's5', settingName: 'Session Timeout (minutes)', oldValue: '60', newValue: '30', changedBy: 'Admin User', changedAt: '2026-02-05T10:20:00Z' },
  { id: 'a3', settingId: 's7', settingName: 'Annual Leave Quota', oldValue: '20', newValue: '24', changedBy: 'HR Manager', changedAt: '2026-01-15T13:00:00Z' },
];

const categories: SettingCategory[] = ['General', 'Notifications', 'Security', 'Attendance', 'Leave', 'Departments', 'Integrations'];
const roles: UserRole[] = ['Admin', 'HR', 'Employee'];

// ─── Icon Components ────────────────────────────────────────────────────────

function IconSearch() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function IconSettings() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconEdit() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}

function IconPlus() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );
}

function IconX() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function IconHistory() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

function IconBell() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  );
}

function IconClock() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function IconCalendar() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function IconBuilding() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
}

function IconLink() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}

function IconGlobe() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

const categoryIcons: Record<SettingCategory, React.ReactNode> = {
  General: <IconGlobe />,
  Notifications: <IconBell />,
  Security: <IconShield />,
  Attendance: <IconClock />,
  Leave: <IconCalendar />,
  Departments: <IconBuilding />,
  Integrations: <IconLink />,
};

const categoryColors: Record<SettingCategory, string> = {
  General: 'bg-blue-100 text-blue-700',
  Notifications: 'bg-amber-100 text-amber-700',
  Security: 'bg-red-100 text-red-700',
  Attendance: 'bg-emerald-100 text-emerald-700',
  Leave: 'bg-purple-100 text-purple-700',
  Departments: 'bg-cyan-100 text-cyan-700',
  Integrations: 'bg-orange-100 text-orange-700',
};

const roleColors: Record<UserRole, string> = {
  Admin: 'bg-red-50 text-red-700 ring-red-600/20',
  HR: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Employee: 'bg-green-50 text-green-700 ring-green-600/20',
};

// ─── Utility Functions ──────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ─── Toggle Switch Component ────────────────────────────────────────────────

function ToggleSwitch({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${
        checked ? 'bg-indigo-600' : 'bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

// ─── Main Page Component ────────────────────────────────────────────────────

export default function SettingsPage() {
  const [settings, setSettings] = useState<Setting[]>(initialSettings);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(initialAuditLog);
  const [currentRole, setCurrentRole] = useState<UserRole>('Admin');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SettingCategory | 'All'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Modal form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formCategory, setFormCategory] = useState<SettingCategory>('General');
  const [formType, setFormType] = useState<SettingType>('text');
  const [formValue, setFormValue] = useState<string | number | boolean>('');
  const [formOptions, setFormOptions] = useState('');
  const [formRequiredRole, setFormRequiredRole] = useState<UserRole>('Admin');

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const roleHierarchy: Record<UserRole, number> = { Admin: 3, HR: 2, Employee: 1 };

  const canEdit = useCallback(
    (setting: Setting) => roleHierarchy[currentRole] >= roleHierarchy[setting.requiredRole],
    [currentRole]
  );

  const filteredSettings = useMemo(() => {
    return settings.filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || s.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [settings, searchQuery, activeCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: settings.length };
    categories.forEach((cat) => {
      counts[cat] = settings.filter((s) => s.category === cat).length;
    });
    return counts;
  }, [settings]);

  const openAddModal = () => {
    setEditingSetting(null);
    setFormName('');
    setFormDescription('');
    setFormCategory('General');
    setFormType('text');
    setFormValue('');
    setFormOptions('');
    setFormRequiredRole('Admin');
    setIsModalOpen(true);
  };

  const openEditModal = (setting: Setting) => {
    setEditingSetting(setting);
    setFormName(setting.name);
    setFormDescription(setting.description);
    setFormCategory(setting.category);
    setFormType(setting.type);
    setFormValue(setting.value);
    setFormOptions(setting.options?.join(', ') || '');
    setFormRequiredRole(setting.requiredRole);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formName.trim() || !formDescription.trim()) {
      showToast('Name and description are required', 'error');
      return;
    }

    const now = new Date().toISOString();
    const currentUser = currentRole === 'Admin' ? 'Admin User' : currentRole === 'HR' ? 'HR Manager' : 'Employee';

    if (editingSetting) {
      const oldValue = String(editingSetting.value);
      const newValue = String(formValue);

      setSettings((prev) =>
        prev.map((s) =>
          s.id === editingSetting.id
            ? {
                ...s,
                name: formName,
                description: formDescription,
                category: formCategory,
                type: formType,
                value: formType === 'number' ? Number(formValue) : formType === 'toggle' ? formValue === true || formValue === 'true' : formValue,
                options: formType === 'select' ? formOptions.split(',').map((o) => o.trim()).filter(Boolean) : undefined,
                requiredRole: formRequiredRole,
                updatedAt: now,
                updatedBy: currentUser,
              }
            : s
        )
      );

      if (oldValue !== newValue) {
        setAuditLog((prev) => [
          {
            id: `a${Date.now()}`,
            settingId: editingSetting.id,
            settingName: formName,
            oldValue,
            newValue,
            changedBy: currentUser,
            changedAt: now,
          },
          ...prev,
        ]);
      }

      showToast(`Setting "${formName}" updated successfully`);
    } else {
      const newSetting: Setting = {
        id: `s${Date.now()}`,
        name: formName,
        description: formDescription,
        category: formCategory,
        type: formType,
        value: formType === 'number' ? Number(formValue) || 0 : formType === 'toggle' ? formValue === true || formValue === 'true' : String(formValue),
        options: formType === 'select' ? formOptions.split(',').map((o) => o.trim()).filter(Boolean) : undefined,
        requiredRole: formRequiredRole,
        updatedAt: now,
        updatedBy: currentUser,
      };
      setSettings((prev) => [...prev, newSetting]);
      showToast(`Setting "${formName}" created successfully`);
    }

    setIsModalOpen(false);
  };

  const handleInlineToggle = (setting: Setting, newVal: boolean) => {
    const now = new Date().toISOString();
    const currentUser = currentRole === 'Admin' ? 'Admin User' : currentRole === 'HR' ? 'HR Manager' : 'Employee';

    setSettings((prev) =>
      prev.map((s) =>
        s.id === setting.id ? { ...s, value: newVal, updatedAt: now, updatedBy: currentUser } : s
      )
    );

    setAuditLog((prev) => [
      {
        id: `a${Date.now()}`,
        settingId: setting.id,
        settingName: setting.name,
        oldValue: String(!newVal),
        newValue: String(newVal),
        changedBy: currentUser,
        changedAt: now,
      },
      ...prev,
    ]);

    showToast(`${setting.name} ${newVal ? 'enabled' : 'disabled'}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2">
          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg text-sm font-medium ${
              toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {toast.type === 'success' ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {toast.message}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600 text-white">
                <IconSettings />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Settings</h1>
                <p className="text-xs text-gray-500">Application configuration</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* Role Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">Viewing as:</span>
                <select
                  value={currentRole}
                  onChange={(e) => setCurrentRole(e.target.value as UserRole)}
                  className="text-sm font-medium rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-gray-700 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setShowAuditLog(!showAuditLog)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  showAuditLog
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <IconHistory />
                Audit Log
              </button>
              {currentRole === 'Admin' && (
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  <IconPlus />
                  Add Setting
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Settings</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{settings.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Categories</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{new Set(settings.map((s) => s.category)).size}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Your Access</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{settings.filter((s) => canEdit(s)).length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Recent Changes</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{auditLog.length}</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar - Categories */}
          <aside className="w-full lg:w-56 flex-shrink-0">
            <nav className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Categories</h3>
              </div>
              <ul className="p-2">
                <li>
                  <button
                    onClick={() => setActiveCategory('All')}
                    className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      activeCategory === 'All'
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <IconSettings />
                      All Settings
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      activeCategory === 'All' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {categoryCounts['All']}
                    </span>
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat}>
                    <button
                      onClick={() => setActiveCategory(cat)}
                      className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        activeCategory === cat
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {categoryIcons[cat]}
                        {cat}
                      </span>
                      {(categoryCounts[cat] || 0) > 0 && (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          activeCategory === cat ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {categoryCounts[cat]}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Search Bar */}
            <div className="mb-4">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <IconSearch />
                </div>
                <input
                  type="text"
                  placeholder="Search settings by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {showAuditLog ? (
              /* Audit Log View */
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-lg font-semibold text-gray-900">Audit Log</h2>
                  <p className="text-sm text-gray-500 mt-0.5">History of all setting changes</p>
                </div>
                {auditLog.length === 0 ? (
                  <div className="px-6 py-12 text-center text-sm text-gray-500">No changes recorded yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Setting</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Old Value</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">New Value</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Changed By</th>
                          <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {auditLog.map((entry) => (
                          <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900 whitespace-nowrap">{entry.settingName}</td>
                            <td className="px-6 py-4 text-sm whitespace-nowrap">
                              <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                                {entry.oldValue}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm whitespace-nowrap">
                              <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                                {entry.newValue}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">{entry.changedBy}</td>
                            <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">{formatDate(entry.changedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* Settings Cards */
              <div className="space-y-3">
                {filteredSettings.length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-200 px-6 py-16 text-center">
                    <div className="mx-auto w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                      <IconSearch />
                    </div>
                    <p className="text-sm font-medium text-gray-900">No settings found</p>
                    <p className="text-sm text-gray-500 mt-1">Try adjusting your search or category filter.</p>
                  </div>
                ) : (
                  filteredSettings.map((setting) => {
                    const editable = canEdit(setting);
                    return (
                      <div
                        key={setting.id}
                        className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-all hover:shadow-sm"
                      >
                        <div className="px-5 py-4 flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 min-w-0 flex-1">
                            <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${categoryColors[setting.category]}`}>
                              {categoryIcons[setting.category]}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-sm font-semibold text-gray-900">{setting.name}</h3>
                                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${roleColors[setting.requiredRole]}`}>
                                  {setting.requiredRole}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{setting.description}</p>
                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-xs text-gray-400">Updated {formatDate(setting.updatedAt)}</span>
                                <span className="text-xs text-gray-400">by {setting.updatedBy}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0">
                            {setting.type === 'toggle' ? (
                              <ToggleSwitch
                                checked={setting.value as boolean}
                                onChange={(val) => handleInlineToggle(setting, val)}
                                disabled={!editable}
                              />
                            ) : (
                              <div className="text-right">
                                <span className="inline-flex items-center rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-mono font-medium text-gray-700">
                                  {String(setting.value)}
                                </span>
                              </div>
                            )}

                            {editable && (
                              <button
                                onClick={() => openEditModal(setting)}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                title="Edit setting"
                              >
                                <IconEdit />
                              </button>
                            )}
                            {!editable && (
                              <div className="w-8 h-8 flex items-center justify-center" title={`Requires ${setting.requiredRole} role`}>
                                <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)} />

            {/* Modal */}
            <div className="relative w-full max-w-lg transform rounded-2xl bg-white shadow-2xl transition-all">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingSetting ? 'Edit Setting' : 'Add New Setting'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors"
                >
                  <IconX />
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    placeholder="Setting name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    rows={2}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none"
                    placeholder="Describe what this setting controls"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as SettingCategory)}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Required Role</label>
                    <select
                      value={formRequiredRole}
                      onChange={(e) => setFormRequiredRole(e.target.value as UserRole)}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      {roles.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                      value={formType}
                      onChange={(e) => {
                        const newType = e.target.value as SettingType;
                        setFormType(newType);
                        if (newType === 'toggle') setFormValue(false);
                        else if (newType === 'number') setFormValue(0);
                        else setFormValue('');
                      }}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="toggle">Toggle</option>
                      <option value="select">Select</option>
                      <option value="email">Email</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
                    {formType === 'toggle' ? (
                      <div className="flex items-center h-[38px]">
                        <ToggleSwitch
                          checked={formValue === true || formValue === 'true'}
                          onChange={(val) => setFormValue(val)}
                        />
                        <span className="ml-2 text-sm text-gray-600">{formValue === true || formValue === 'true' ? 'Enabled' : 'Disabled'}</span>
                      </div>
                    ) : formType === 'number' ? (
                      <input
                        type="number"
                        value={formValue as number}
                        onChange={(e) => setFormValue(Number(e.target.value))}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      />
                    ) : (
                      <input
                        type={formType === 'email' ? 'email' : 'text'}
                        value={String(formValue)}
                        onChange={(e) => setFormValue(e.target.value)}
                        className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        placeholder={formType === 'email' ? 'example@company.com' : 'Enter value'}
                      />
                    )}
                  </div>
                </div>

                {formType === 'select' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Options (comma-separated)</label>
                    <input
                      type="text"
                      value={formOptions}
                      onChange={(e) => setFormOptions(e.target.value)}
                      className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                      placeholder="Option 1, Option 2, Option 3"
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  {editingSetting ? 'Save Changes' : 'Create Setting'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
