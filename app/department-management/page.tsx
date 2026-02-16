'use client';

import React, { useState, useMemo, useCallback, Fragment } from 'react';

// ============ TypeScript Types ============

type UserRole = 'Admin' | 'HR' | 'Employee';

interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string | null;
}

interface Department {
  id: string;
  name: string;
  code: string;
  description: string;
  headId: string | null;
  parentId: string | null;
  budget: number;
  status: 'Active' | 'Inactive' | 'Restructuring';
  location: string;
  createdAt: string;
}

interface DepartmentFormData {
  name: string;
  code: string;
  description: string;
  headId: string | null;
  parentId: string | null;
  budget: number;
  status: 'Active' | 'Inactive' | 'Restructuring';
  location: string;
}

interface AssignEmployeeData {
  employeeId: string;
  departmentId: string;
}

// ============ Mock Data ============

const initialEmployees: Employee[] = [
  { id: 'emp-1', name: 'Alice Johnson', email: 'alice@company.com', role: 'Senior Engineer', departmentId: 'dept-1' },
  { id: 'emp-2', name: 'Bob Smith', email: 'bob@company.com', role: 'Marketing Lead', departmentId: 'dept-2' },
  { id: 'emp-3', name: 'Carol Davis', email: 'carol@company.com', role: 'HR Specialist', departmentId: 'dept-3' },
  { id: 'emp-4', name: 'David Wilson', email: 'david@company.com', role: 'Sales Rep', departmentId: 'dept-4' },
  { id: 'emp-5', name: 'Eva Martinez', email: 'eva@company.com', role: 'Finance Analyst', departmentId: 'dept-5' },
  { id: 'emp-6', name: 'Frank Lee', email: 'frank@company.com', role: 'DevOps Engineer', departmentId: 'dept-1' },
  { id: 'emp-7', name: 'Grace Kim', email: 'grace@company.com', role: 'Designer', departmentId: 'dept-2' },
  { id: 'emp-8', name: 'Henry Brown', email: 'henry@company.com', role: 'QA Engineer', departmentId: 'dept-1' },
  { id: 'emp-9', name: 'Ivy Chen', email: 'ivy@company.com', role: 'Recruiter', departmentId: 'dept-3' },
  { id: 'emp-10', name: 'Jack Taylor', email: 'jack@company.com', role: 'Junior Dev', departmentId: null },
  { id: 'emp-11', name: 'Karen White', email: 'karen@company.com', role: 'Content Writer', departmentId: null },
  { id: 'emp-12', name: 'Leo Garcia', email: 'leo@company.com', role: 'Operations Manager', departmentId: 'dept-6' },
];

const initialDepartments: Department[] = [
  {
    id: 'dept-1',
    name: 'Engineering',
    code: 'ENG',
    description: 'Software development and technical infrastructure team responsible for building and maintaining all products.',
    headId: 'emp-1',
    parentId: null,
    budget: 850000,
    status: 'Active',
    location: 'Building A, Floor 3',
    createdAt: '2023-01-15',
  },
  {
    id: 'dept-2',
    name: 'Marketing',
    code: 'MKT',
    description: 'Brand management, campaigns, digital marketing, and customer acquisition strategies.',
    headId: 'emp-2',
    parentId: null,
    budget: 420000,
    status: 'Active',
    location: 'Building A, Floor 2',
    createdAt: '2023-01-15',
  },
  {
    id: 'dept-3',
    name: 'Human Resources',
    code: 'HR',
    description: 'Employee relations, recruitment, benefits administration, and organizational development.',
    headId: 'emp-3',
    parentId: null,
    budget: 310000,
    status: 'Active',
    location: 'Building B, Floor 1',
    createdAt: '2023-02-01',
  },
  {
    id: 'dept-4',
    name: 'Sales',
    code: 'SAL',
    description: 'Revenue generation, client relationships, business development, and pipeline management.',
    headId: 'emp-4',
    parentId: null,
    budget: 560000,
    status: 'Active',
    location: 'Building A, Floor 1',
    createdAt: '2023-02-15',
  },
  {
    id: 'dept-5',
    name: 'Finance',
    code: 'FIN',
    description: 'Financial planning, accounting, budgeting, auditing, and compliance management.',
    headId: 'emp-5',
    parentId: null,
    budget: 280000,
    status: 'Active',
    location: 'Building B, Floor 2',
    createdAt: '2023-03-01',
  },
  {
    id: 'dept-6',
    name: 'Operations',
    code: 'OPS',
    description: 'Day-to-day business operations, facility management, and process optimization.',
    headId: 'emp-12',
    parentId: null,
    budget: 390000,
    status: 'Restructuring',
    location: 'Building C, Floor 1',
    createdAt: '2023-03-15',
  },
  {
    id: 'dept-7',
    name: 'Frontend Team',
    code: 'ENG-FE',
    description: 'User interface development, design system maintenance, and frontend architecture.',
    headId: null,
    parentId: 'dept-1',
    budget: 180000,
    status: 'Active',
    location: 'Building A, Floor 3',
    createdAt: '2023-06-01',
  },
  {
    id: 'dept-8',
    name: 'Legacy Systems',
    code: 'LEG',
    description: 'Maintenance of deprecated systems pending migration.',
    headId: null,
    parentId: null,
    budget: 50000,
    status: 'Inactive',
    location: 'Remote',
    createdAt: '2022-01-01',
  },
];

// ============ Utility Functions ============

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount);
};

const generateId = (): string => `dept-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

// ============ Icon Components ============

const IconPlus = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);

const IconEdit = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
);

const IconTrash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
);

const IconSearch = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
);

const IconUsers = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);

const IconBuilding = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/></svg>
);

const IconX = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const IconChevron = ({ direction = 'down' }: { direction?: 'up' | 'down' | 'right' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: direction === 'up' ? 'rotate(180deg)' : direction === 'right' ? 'rotate(-90deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"/></svg>
);

const IconUserPlus = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
);

const IconChart = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
);

const IconTree = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18"/><path d="M8 7h8"/><path d="M6 12h12"/><path d="M8 17h8"/></svg>
);

// ============ Status Badge Component ============

const StatusBadge = ({ status }: { status: Department['status'] }) => {
  const colors = {
    Active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    Inactive: 'bg-gray-100 text-gray-600 border-gray-200',
    Restructuring: 'bg-amber-100 text-amber-800 border-amber-200',
  };
  const dots = {
    Active: 'bg-emerald-500',
    Inactive: 'bg-gray-400',
    Restructuring: 'bg-amber-500',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots[status]}`} />
      {status}
    </span>
  );
};

// ============ Modal Component ============

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-2xl' }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className={`relative w-full ${maxWidth} bg-white rounded-2xl shadow-2xl transform transition-all`}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700">
              <IconX />
            </button>
          </div>
          <div className="px-6 py-4">{children}</div>
        </div>
      </div>
    </div>
  );
};

// ============ Confirm Dialog ============

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message }: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-md">
    <p className="text-gray-600 mb-6">{message}</p>
    <div className="flex justify-end gap-3">
      <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
        Cancel
      </button>
      <button onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">
        Delete
      </button>
    </div>
  </Modal>
);

// ============ Department Form ============

const DepartmentForm = ({ initialData, departments, employees, onSubmit, onCancel }: {
  initialData?: Department;
  departments: Department[];
  employees: Employee[];
  onSubmit: (data: DepartmentFormData) => void;
  onCancel: () => void;
}) => {
  const [formData, setFormData] = useState<DepartmentFormData>({
    name: initialData?.name ?? '',
    code: initialData?.code ?? '',
    description: initialData?.description ?? '',
    headId: initialData?.headId ?? null,
    parentId: initialData?.parentId ?? null,
    budget: initialData?.budget ?? 0,
    status: initialData?.status ?? 'Active',
    location: initialData?.location ?? '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const parentOptions = departments.filter(d => d.id !== initialData?.id);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Department name is required';
    if (!formData.code.trim()) newErrors.code = 'Department code is required';
    if (formData.code.length > 10) newErrors.code = 'Code must be 10 characters or less';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.budget < 0) newErrors.budget = 'Budget cannot be negative';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(formData);
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 ${
      errors[field] ? 'border-red-300 bg-red-50' : 'border-gray-300 bg-white'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Department Name *</label>
          <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className={inputClass('name')} placeholder="e.g. Engineering" />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Department Code *</label>
          <input type="text" value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} className={inputClass('code')} placeholder="e.g. ENG" maxLength={10} />
          {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
        <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className={`${inputClass('description')} resize-none`} rows={3} placeholder="Describe the department's responsibilities..." />
        {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Department Head</label>
          <select value={formData.headId ?? ''} onChange={e => setFormData({ ...formData, headId: e.target.value || null })} className={inputClass('headId')}>
            <option value="">-- Select Head --</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Parent Department</label>
          <select value={formData.parentId ?? ''} onChange={e => setFormData({ ...formData, parentId: e.target.value || null })} className={inputClass('parentId')}>
            <option value="">-- None (Top-level) --</option>
            {parentOptions.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Budget (USD)</label>
          <input type="number" value={formData.budget} onChange={e => setFormData({ ...formData, budget: Number(e.target.value) })} className={inputClass('budget')} min={0} step={1000} />
          {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as Department['status'] })} className={inputClass('status')}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Restructuring">Restructuring</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
          <input type="text" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className={inputClass('location')} placeholder="e.g. Building A" />
          {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
          Cancel
        </button>
        <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
          {initialData ? 'Update Department' : 'Create Department'}
        </button>
      </div>
    </form>
  );
};

// ============ Assign Employee Modal Content ============

const AssignEmployeeForm = ({ departments, employees, onSubmit, onCancel }: {
  departments: Department[];
  employees: Employee[];
  onSubmit: (data: AssignEmployeeData) => void;
  onCancel: () => void;
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');

  const unassignedEmployees = employees.filter(e => !e.departmentId);
  const activeDepartments = departments.filter(d => d.status === 'Active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedEmployee && selectedDepartment) {
      onSubmit({ employeeId: selectedEmployee, departmentId: selectedDepartment });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {unassignedEmployees.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <IconUsers />
          <p className="mt-2">All employees are already assigned to departments.</p>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Employee</label>
            <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" required>
              <option value="">-- Choose an employee --</option>
              {unassignedEmployees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name} - {emp.role}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign to Department</label>
            <select value={selectedDepartment} onChange={e => setSelectedDepartment(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" required>
              <option value="">-- Choose a department --</option>
              {activeDepartments.map(dept => (
                <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm" disabled={!selectedEmployee || !selectedDepartment}>
              Assign Employee
            </button>
          </div>
        </>
      )}
    </form>
  );
};

// ============ Hierarchy Tree Node ============

const HierarchyNode = ({ department, departments, employees, depth = 0 }: {
  department: Department;
  departments: Department[];
  employees: Employee[];
  depth?: number;
}) => {
  const [expanded, setExpanded] = useState(true);
  const children = departments.filter(d => d.parentId === department.id);
  const empCount = employees.filter(e => e.departmentId === department.id).length;
  const head = employees.find(e => e.id === department.headId);

  return (
    <div className={`${depth > 0 ? 'ml-6 border-l-2 border-gray-200 pl-4' : ''}`}>
      <div className="flex items-center gap-2 py-2">
        {children.length > 0 ? (
          <button onClick={() => setExpanded(!expanded)} className="p-0.5 hover:bg-gray-100 rounded transition-colors">
            <IconChevron direction={expanded ? 'down' : 'right'} />
          </button>
        ) : (
          <span className="w-5" />
        )}
        <div className="flex items-center gap-3 flex-1 bg-white border border-gray-200 rounded-lg px-4 py-2.5 hover:shadow-sm transition-shadow">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
            {department.code.substring(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-900 text-sm">{department.name}</span>
              <StatusBadge status={department.status} />
            </div>
            <div className="text-xs text-gray-500 flex items-center gap-3 mt-0.5">
              {head && <span>Head: {head.name}</span>}
              <span>{empCount} employee{empCount !== 1 ? 's' : ''}</span>
              <span>{formatCurrency(department.budget)}</span>
            </div>
          </div>
        </div>
      </div>
      {expanded && children.map(child => (
        <HierarchyNode key={child.id} department={child} departments={departments} employees={employees} depth={depth + 1} />
      ))}
    </div>
  );
};

// ============ Reports View ============

const ReportsView = ({ departments, employees }: { departments: Department[]; employees: Employee[] }) => {
  const stats = useMemo(() => {
    const totalBudget = departments.reduce((sum, d) => sum + d.budget, 0);
    const activeDepts = departments.filter(d => d.status === 'Active').length;
    const assignedEmps = employees.filter(e => e.departmentId).length;
    const unassignedEmps = employees.filter(e => !e.departmentId).length;

    const deptStats = departments.map(dept => {
      const empCount = employees.filter(e => e.departmentId === dept.id).length;
      const budgetPercent = totalBudget > 0 ? (dept.budget / totalBudget) * 100 : 0;
      return { ...dept, empCount, budgetPercent };
    }).sort((a, b) => b.empCount - a.empCount);

    return { totalBudget, activeDepts, assignedEmps, unassignedEmps, deptStats };
  }, [departments, employees]);

  const maxEmpCount = Math.max(...stats.deptStats.map(d => d.empCount), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Budget', value: formatCurrency(stats.totalBudget), color: 'bg-blue-50 text-blue-700' },
          { label: 'Active Departments', value: stats.activeDepts.toString(), color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Assigned Employees', value: stats.assignedEmps.toString(), color: 'bg-purple-50 text-purple-700' },
          { label: 'Unassigned Employees', value: stats.unassignedEmps.toString(), color: 'bg-amber-50 text-amber-700' },
        ].map(stat => (
          <div key={stat.label} className={`rounded-xl p-4 ${stat.color}`}>
            <p className="text-sm font-medium opacity-80">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Distribution by Department</h3>
        <div className="space-y-3">
          {stats.deptStats.map(dept => (
            <div key={dept.id} className="flex items-center gap-4">
              <div className="w-32 text-sm font-medium text-gray-700 truncate" title={dept.name}>{dept.name}</div>
              <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                  style={{ width: `${Math.max((dept.empCount / maxEmpCount) * 100, dept.empCount > 0 ? 8 : 0)}%` }}
                >
                  {dept.empCount > 0 && <span className="text-xs text-white font-medium">{dept.empCount}</span>}
                </div>
              </div>
              <div className="w-24 text-right text-sm text-gray-500">{formatCurrency(dept.budget)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Budget Allocation</h3>
        <div className="flex h-8 rounded-full overflow-hidden bg-gray-100">
          {stats.deptStats.filter(d => d.budget > 0).map((dept, i) => {
            const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500'];
            return (
              <div
                key={dept.id}
                className={`${colors[i % colors.length]} relative group transition-all hover:opacity-90`}
                style={{ width: `${dept.budgetPercent}%` }}
                title={`${dept.name}: ${formatCurrency(dept.budget)} (${dept.budgetPercent.toFixed(1)}%)`}
              >
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                  {dept.name}: {formatCurrency(dept.budget)} ({dept.budgetPercent.toFixed(1)}%)
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          {stats.deptStats.filter(d => d.budget > 0).map((dept, i) => {
            const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500'];
            return (
              <div key={dept.id} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className={`w-3 h-3 rounded-sm ${colors[i % colors.length]}`} />
                {dept.name} ({dept.budgetPercent.toFixed(1)}%)
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============ Main Page Component ============

export default function DepartmentManagementPage() {
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [currentRole] = useState<UserRole>('Admin');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'name' | 'code' | 'budget' | 'employees'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [activeTab, setActiveTab] = useState<'departments' | 'hierarchy' | 'reports'>('departments');

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<Department | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [expandedDeptId, setExpandedDeptId] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const canManage = currentRole === 'Admin' || currentRole === 'HR';

  const showNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const getEmployeeCount = useCallback((deptId: string): number => {
    return employees.filter(e => e.departmentId === deptId).length;
  }, [employees]);

  const filteredDepartments = useMemo(() => {
    let result = departments.filter(dept => {
      const matchesSearch = searchQuery === '' ||
        dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || dept.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'name': comparison = a.name.localeCompare(b.name); break;
        case 'code': comparison = a.code.localeCompare(b.code); break;
        case 'budget': comparison = a.budget - b.budget; break;
        case 'employees': comparison = getEmployeeCount(a.id) - getEmployeeCount(b.id); break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [departments, searchQuery, statusFilter, sortField, sortDirection, getEmployeeCount]);

  const handleCreateDepartment = useCallback((data: DepartmentFormData) => {
    const newDept: Department = {
      id: generateId(),
      ...data,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setDepartments(prev => [...prev, newDept]);
    setIsCreateModalOpen(false);
    showNotification(`Department "${data.name}" created successfully`);
  }, [showNotification]);

  const handleUpdateDepartment = useCallback((data: DepartmentFormData) => {
    if (!editingDepartment) return;
    setDepartments(prev => prev.map(d =>
      d.id === editingDepartment.id ? { ...d, ...data } : d
    ));
    setEditingDepartment(null);
    showNotification(`Department "${data.name}" updated successfully`);
  }, [editingDepartment, showNotification]);

  const handleDeleteDepartment = useCallback(() => {
    if (!deletingDepartment) return;
    const empCount = getEmployeeCount(deletingDepartment.id);
    if (empCount > 0) {
      setEmployees(prev => prev.map(e =>
        e.departmentId === deletingDepartment.id ? { ...e, departmentId: null } : e
      ));
    }
    setDepartments(prev => prev.map(d =>
      d.parentId === deletingDepartment.id ? { ...d, parentId: deletingDepartment.parentId } : d
    ));
    setDepartments(prev => prev.filter(d => d.id !== deletingDepartment.id));
    showNotification(`Department "${deletingDepartment.name}" deleted`);
  }, [deletingDepartment, getEmployeeCount, showNotification]);

  const handleAssignEmployee = useCallback((data: AssignEmployeeData) => {
    setEmployees(prev => prev.map(e =>
      e.id === data.employeeId ? { ...e, departmentId: data.departmentId } : e
    ));
    const emp = employees.find(e => e.id === data.employeeId);
    const dept = departments.find(d => d.id === data.departmentId);
    setIsAssignModalOpen(false);
    showNotification(`${emp?.name} assigned to ${dept?.name}`);
  }, [employees, departments, showNotification]);

  const handleRemoveEmployee = useCallback((empId: string) => {
    const emp = employees.find(e => e.id === empId);
    setEmployees(prev => prev.map(e =>
      e.id === empId ? { ...e, departmentId: null } : e
    ));
    showNotification(`${emp?.name} removed from department`);
  }, [employees, showNotification]);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortHeader = ({ field, label }: { field: typeof sortField; label: string }) => (
    <th
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:text-gray-700 select-none"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortField === field && <IconChevron direction={sortDirection === 'asc' ? 'up' : 'down'} />}
      </div>
    </th>
  );

  const topLevelDepartments = departments.filter(d => !d.parentId);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification Toast */}
      {notification && (
        <div className={`fixed top-4 right-4 z-[60] px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all animate-in slide-in-from-right ${
          notification.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
        }`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <IconBuilding />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Department Management</h1>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {departments.length} departments &middot; {employees.filter(e => e.departmentId).length} assigned employees
                    <span className="ml-2 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">Role: {currentRole}</span>
                  </p>
                </div>
              </div>
            </div>
            {canManage && (
              <div className="flex items-center gap-2">
                <button onClick={() => setIsAssignModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <IconUserPlus /> Assign Employee
                </button>
                <button onClick={() => setIsCreateModalOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                  <IconPlus /> New Department
                </button>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 -mb-px">
            {[
              { id: 'departments' as const, label: 'All Departments', icon: <IconBuilding /> },
              { id: 'hierarchy' as const, label: 'Hierarchy', icon: <IconTree /> },
              { id: 'reports' as const, label: 'Reports', icon: <IconChart /> },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'departments' && (
          <>
            {/* Search, Filters, View Toggle */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
              <div className="relative flex-1 w-full sm:max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <IconSearch />
                </div>
                <input
                  type="text"
                  placeholder="Search departments by name, code, or location..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                />
              </div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Restructuring">Restructuring</option>
              </select>
              <div className="flex items-center bg-white border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 text-sm ${viewMode === 'table' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  Table
                </button>
                <button
                  onClick={() => setViewMode('cards')}
                  className={`px-3 py-2 text-sm ${viewMode === 'cards' ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  Cards
                </button>
              </div>
            </div>

            {filteredDepartments.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                <IconBuilding />
                <p className="mt-3 text-gray-500 text-lg">No departments found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filter criteria</p>
              </div>
            ) : viewMode === 'table' ? (
              /* Table View */
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <SortHeader field="name" label="Department" />
                        <SortHeader field="code" label="Code" />
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Head</th>
                        <SortHeader field="employees" label="Employees" />
                        <SortHeader field="budget" label="Budget" />
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</th>
                        {canManage && <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredDepartments.map(dept => {
                        const empCount = getEmployeeCount(dept.id);
                        const head = employees.find(e => e.id === dept.headId);
                        const parent = departments.find(d => d.id === dept.parentId);
                        const deptEmployees = employees.filter(e => e.departmentId === dept.id);
                        const isExpanded = expandedDeptId === dept.id;

                        return (
                          <Fragment key={dept.id}>
                            <tr
                              className={`hover:bg-gray-50 transition-colors cursor-pointer ${isExpanded ? 'bg-blue-50/50' : ''}`}
                              onClick={() => setExpandedDeptId(isExpanded ? null : dept.id)}
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                                    {dept.code.substring(0, 2)}
                                  </div>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900">{dept.name}</p>
                                    {parent && <p className="text-xs text-gray-400">under {parent.name}</p>}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3"><span className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-0.5 rounded">{dept.code}</span></td>
                              <td className="px-4 py-3">
                                {head ? (
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600">
                                      {head.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <span className="text-sm text-gray-700">{head.name}</span>
                                  </div>
                                ) : (
                                  <span className="text-sm text-gray-400 italic">Unassigned</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-gray-700">{empCount}</span>
                                  <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min((empCount / 10) * 100, 100)}%` }} />
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-sm font-medium text-gray-700">{formatCurrency(dept.budget)}</td>
                              <td className="px-4 py-3"><StatusBadge status={dept.status} /></td>
                              <td className="px-4 py-3 text-sm text-gray-600">{dept.location}</td>
                              {canManage && (
                                <td className="px-4 py-3">
                                  <div className="flex items-center justify-end gap-1">
                                    <button
                                      onClick={e => { e.stopPropagation(); setEditingDepartment(dept); }}
                                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                      title="Edit department"
                                    >
                                      <IconEdit />
                                    </button>
                                    <button
                                      onClick={e => { e.stopPropagation(); setDeletingDepartment(dept); }}
                                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                      title="Delete department"
                                    >
                                      <IconTrash />
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                            {/* Expanded row showing employees */}
                            {isExpanded && (
                              <tr>
                                <td colSpan={canManage ? 8 : 7} className="px-4 py-4 bg-gray-50/80">
                                  <div className="pl-12">
                                    <div className="flex items-center justify-between mb-3">
                                      <p className="text-sm font-medium text-gray-700">
                                        {dept.description}
                                      </p>
                                    </div>
                                    {deptEmployees.length > 0 ? (
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {deptEmployees.map(emp => (
                                          <div key={emp.id} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2">
                                            <div className="flex items-center gap-2">
                                              <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[10px] font-bold">
                                                {emp.name.split(' ').map(n => n[0]).join('')}
                                              </div>
                                              <div>
                                                <p className="text-sm font-medium text-gray-800">{emp.name}</p>
                                                <p className="text-xs text-gray-500">{emp.role}</p>
                                              </div>
                                            </div>
                                            {canManage && (
                                              <button
                                                onClick={() => handleRemoveEmployee(emp.id)}
                                                className="text-xs text-red-500 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
                                              >
                                                Remove
                                              </button>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-sm text-gray-400 italic">No employees assigned to this department</p>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-500">
                  Showing {filteredDepartments.length} of {departments.length} departments
                </div>
              </div>
            ) : (
              /* Cards View */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredDepartments.map(dept => {
                  const empCount = getEmployeeCount(dept.id);
                  const head = employees.find(e => e.id === dept.headId);
                  const parent = departments.find(d => d.id === dept.parentId);

                  return (
                    <div key={dept.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
                              {dept.code.substring(0, 3)}
                            </div>
                            <div>
                              <h3 className="font-semibold text-gray-900">{dept.name}</h3>
                              <p className="text-xs text-gray-400 font-mono">{dept.code}{parent ? ` · ${parent.name}` : ''}</p>
                            </div>
                          </div>
                          <StatusBadge status={dept.status} />
                        </div>

                        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{dept.description}</p>

                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="bg-gray-50 rounded-lg px-3 py-2">
                            <p className="text-xs text-gray-400">Employees</p>
                            <p className="text-lg font-bold text-gray-800">{empCount}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg px-3 py-2">
                            <p className="text-xs text-gray-400">Budget</p>
                            <p className="text-lg font-bold text-gray-800">{formatCurrency(dept.budget)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                          <IconUsers />
                          <span>Head: {head ? head.name : <span className="italic text-gray-400">Unassigned</span>}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <IconBuilding />
                          <span>{dept.location}</span>
                        </div>
                      </div>

                      {canManage && (
                        <div className="flex items-center border-t border-gray-100">
                          <button
                            onClick={() => setEditingDepartment(dept)}
                            className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                          >
                            <IconEdit /> Edit
                          </button>
                          <div className="w-px h-8 bg-gray-100" />
                          <button
                            onClick={() => setDeletingDepartment(dept)}
                            className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                          >
                            <IconTrash /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === 'hierarchy' && (
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Organizational Hierarchy</h2>
            {topLevelDepartments.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No departments found.</p>
            ) : (
              <div className="space-y-1">
                {topLevelDepartments.map(dept => (
                  <HierarchyNode key={dept.id} department={dept} departments={departments} employees={employees} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <ReportsView departments={departments} employees={employees} />
        )}
      </div>

      {/* Modals */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Department">
        <DepartmentForm departments={departments} employees={employees} onSubmit={handleCreateDepartment} onCancel={() => setIsCreateModalOpen(false)} />
      </Modal>

      <Modal isOpen={!!editingDepartment} onClose={() => setEditingDepartment(null)} title="Edit Department">
        {editingDepartment && (
          <DepartmentForm initialData={editingDepartment} departments={departments} employees={employees} onSubmit={handleUpdateDepartment} onCancel={() => setEditingDepartment(null)} />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingDepartment}
        onClose={() => setDeletingDepartment(null)}
        onConfirm={handleDeleteDepartment}
        title="Delete Department"
        message={deletingDepartment ? `Are you sure you want to delete "${deletingDepartment.name}"? ${getEmployeeCount(deletingDepartment.id) > 0 ? `${getEmployeeCount(deletingDepartment.id)} employee(s) will be unassigned.` : ''} This action cannot be undone.` : ''}
      />

      <Modal isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title="Assign Employee to Department" maxWidth="max-w-md">
        <AssignEmployeeForm departments={departments} employees={employees} onSubmit={handleAssignEmployee} onCancel={() => setIsAssignModalOpen(false)} />
      </Modal>
    </div>
  );
}