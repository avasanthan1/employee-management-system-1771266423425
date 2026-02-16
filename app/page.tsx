'use client';

import React, { useState } from 'react';

const statCards = [
  {
    title: 'Total Employees',
    value: '1,284',
    change: '+12',
    changeLabel: 'this month',
    trend: 'up',
    color: 'indigo',
    icon: 'people',
  },
  {
    title: 'Departments',
    value: '16',
    change: '+2',
    changeLabel: 'new added',
    trend: 'up',
    color: 'blue',
    icon: 'building',
  },
  {
    title: 'Present Today',
    value: '1,147',
    change: '89.3%',
    changeLabel: 'attendance rate',
    trend: 'up',
    color: 'emerald',
    icon: 'check',
  },
  {
    title: 'Pending Leaves',
    value: '23',
    change: '-5',
    changeLabel: 'from yesterday',
    trend: 'down',
    color: 'amber',
    icon: 'calendar',
  },
];

const recentEmployees = [
  { id: 1, name: 'Alice Johnson', role: 'Software Engineer', department: 'Engineering', status: 'Active', avatar: 'AJ', joinDate: 'Feb 10, 2026' },
  { id: 2, name: 'Robert Chen', role: 'Product Manager', department: 'Product', status: 'Active', avatar: 'RC', joinDate: 'Feb 8, 2026' },
  { id: 3, name: 'Maria Garcia', role: 'UX Designer', department: 'Design', status: 'Active', avatar: 'MG', joinDate: 'Feb 5, 2026' },
  { id: 4, name: 'James Wilson', role: 'HR Specialist', department: 'Human Resources', status: 'On Leave', avatar: 'JW', joinDate: 'Feb 3, 2026' },
  { id: 5, name: 'Emily Davis', role: 'Data Analyst', department: 'Analytics', status: 'Active', avatar: 'ED', joinDate: 'Jan 28, 2026' },
];

const pendingLeaves = [
  { id: 1, name: 'David Park', type: 'Annual Leave', days: 5, from: 'Feb 20', to: 'Feb 24', status: 'Pending' },
  { id: 2, name: 'Lisa Thompson', type: 'Sick Leave', days: 2, from: 'Feb 17', to: 'Feb 18', status: 'Pending' },
  { id: 3, name: 'Omar Hassan', type: 'Personal Leave', days: 1, from: 'Feb 19', to: 'Feb 19', status: 'Pending' },
  { id: 4, name: 'Sophie Martinez', type: 'Annual Leave', days: 3, from: 'Feb 22', to: 'Feb 24', status: 'Pending' },
];

const departmentData = [
  { name: 'Engineering', count: 342, percentage: 26.6, color: 'bg-indigo-500' },
  { name: 'Sales', count: 218, percentage: 17.0, color: 'bg-blue-500' },
  { name: 'Marketing', count: 156, percentage: 12.1, color: 'bg-purple-500' },
  { name: 'Human Resources', count: 89, percentage: 6.9, color: 'bg-emerald-500' },
  { name: 'Finance', count: 124, percentage: 9.7, color: 'bg-amber-500' },
  { name: 'Design', count: 97, percentage: 7.6, color: 'bg-pink-500' },
  { name: 'Operations', count: 145, percentage: 11.3, color: 'bg-cyan-500' },
  { name: 'Other', count: 113, percentage: 8.8, color: 'bg-slate-400' },
];

const announcements = [
  { id: 1, title: 'Office Closed for Holiday', date: 'Feb 20, 2026', priority: 'high', content: 'The office will be closed on February 20th for Presidents Day.' },
  { id: 2, title: 'Annual Performance Review Cycle', date: 'Feb 15, 2026', priority: 'medium', content: 'Performance review submissions are due by March 1st.' },
  { id: 3, title: 'New Health Benefits Plan', date: 'Feb 12, 2026', priority: 'low', content: 'Updated health benefits are now available. Check the benefits portal.' },
];

const attendanceWeekly = [
  { day: 'Mon', present: 92, absent: 8 },
  { day: 'Tue', present: 89, absent: 11 },
  { day: 'Wed', present: 94, absent: 6 },
  { day: 'Thu', present: 87, absent: 13 },
  { day: 'Fri', present: 78, absent: 22 },
];

function StatIcon({ type, className }: { type: string; className?: string }) {
  const cls = className || 'w-6 h-6';
  switch (type) {
    case 'people':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      );
    case 'building':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
        </svg>
      );
    case 'check':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'calendar':
      return (
        <svg className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
      );
    default:
      return null;
  }
}

const colorMap: Record<string, { bg: string; iconBg: string; text: string; badge: string }> = {
  indigo: { bg: 'bg-indigo-50', iconBg: 'bg-indigo-600', text: 'text-indigo-600', badge: 'bg-indigo-100 text-indigo-700' },
  blue: { bg: 'bg-blue-50', iconBg: 'bg-blue-600', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
  emerald: { bg: 'bg-emerald-50', iconBg: 'bg-emerald-600', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  amber: { bg: 'bg-amber-50', iconBg: 'bg-amber-600', text: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'activity'>('overview');

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Welcome back! Here is your workforce overview.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex bg-white rounded-lg border border-slate-200 p-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'overview'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'activity'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                Activity
              </button>
            </div>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        {statCards.map((card) => {
          const colors = colorMap[card.color];
          return (
            <div
              key={card.title}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{card.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${colors.iconBg} text-white shadow-lg shadow-${card.color}-200 group-hover:scale-110 transition-transform`}>
                  <StatIcon type={card.icon} />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}>
                  {card.trend === 'up' ? (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                    </svg>
                  ) : (
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 4.5l15 15m0 0V8.25m0 11.25H8.25" />
                    </svg>
                  )}
                  {card.change}
                </span>
                <span className="text-xs text-slate-500">{card.changeLabel}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Employees - Takes 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Recent Employees</h2>
              <p className="text-sm text-slate-500">Newly joined team members</p>
            </div>
            <a
              href="/employee-directory"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View All
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Join Date</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                          {emp.avatar}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{emp.name}</p>
                          <p className="text-xs text-slate-500">{emp.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600 hidden sm:table-cell">{emp.department}</td>
                    <td className="px-6 py-4 text-sm text-slate-500 hidden md:table-cell">{emp.joinDate}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                          emp.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            emp.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        ></span>
                        {emp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Departments</h2>
            <p className="text-sm text-slate-500">Employee distribution</p>
          </div>
          <div className="p-6 space-y-4">
            {departmentData.map((dept) => (
              <div key={dept.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">{dept.name}</span>
                  <span className="text-xs text-slate-500">{dept.count} ({dept.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`${dept.color} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${dept.percentage * 3}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Weekly Attendance Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Weekly Attendance</h2>
              <p className="text-sm text-slate-500">Attendance rate this week</p>
            </div>
            <a
              href="/attendance-tracking"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Details
            </a>
          </div>
          <div className="p-6">
            <div className="flex items-end gap-4 sm:gap-8 justify-between h-48">
              {attendanceWeekly.map((day) => (
                <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full flex flex-col items-center gap-1 flex-1 justify-end">
                    <span className="text-xs font-semibold text-emerald-600">{day.present}%</span>
                    <div
                      className="w-full max-w-[48px] bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg transition-all duration-500 relative group"
                      style={{ height: `${day.present * 1.5}px` }}
                    >
                      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-t-lg transition-opacity"></div>
                    </div>
                    <div
                      className="w-full max-w-[48px] bg-gradient-to-t from-red-400 to-red-300 rounded-b-lg transition-all duration-500"
                      style={{ height: `${day.absent * 1.5}px` }}
                    ></div>
                  </div>
                  <span className="text-xs font-medium text-slate-500">{day.day}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-emerald-500"></div>
                <span className="text-xs text-slate-600">Present</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-red-400"></div>
                <span className="text-xs text-slate-600">Absent</span>
              </div>
            </div>
          </div>
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Announcements</h2>
            <p className="text-sm text-slate-500">Latest updates</p>
          </div>
          <div className="p-4 space-y-3">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-lg border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-slate-800 leading-tight">{item.title}</h3>
                  <span
                    className={`shrink-0 w-2 h-2 rounded-full mt-1.5 ${
                      item.priority === 'high'
                        ? 'bg-red-500'
                        : item.priority === 'medium'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                  ></span>
                </div>
                <p className="text-xs text-slate-500 mb-2 line-clamp-2">{item.content}</p>
                <p className="text-xs text-slate-400">{item.date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Leave Requests */}
      <div className="bg-white rounded-xl border border-slate-200 mb-8">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Pending Leave Requests</h2>
            <p className="text-sm text-slate-500">Requests awaiting approval</p>
          </div>
          <a
            href="/leave-management"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            Manage All
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Leave Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Dates</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingLeaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold">
                        {leave.name.split(' ').map((n) => n[0]).join('')}
                      </div>
                      <span className="text-sm font-medium text-slate-800">{leave.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                      leave.type === 'Annual Leave'
                        ? 'bg-blue-50 text-blue-700'
                        : leave.type === 'Sick Leave'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-purple-50 text-purple-700'
                    }`}>
                      {leave.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 hidden sm:table-cell">{leave.days} day{leave.days > 1 ? 's' : ''}</td>
                  <td className="px-6 py-4 text-sm text-slate-500 hidden md:table-cell">{leave.from} - {leave.to}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-lg hover:bg-emerald-100 transition-colors">
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                        Approve
                      </button>
                      <button className="inline-flex items-center px-3 py-1.5 bg-red-50 text-red-700 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors">
                        <svg className="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Deny
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-slate-200 mb-8">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
          <p className="text-sm text-slate-500">Common tasks and shortcuts</p>
        </div>
        <div className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Add Employee', href: '/employee-record-management', icon: 'M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z', color: 'from-indigo-500 to-indigo-600' },
            { label: 'New Department', href: '/department-management', icon: 'M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21', color: 'from-blue-500 to-blue-600' },
            { label: 'Leave Request', href: '/leave-management', icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5', color: 'from-emerald-500 to-emerald-600' },
            { label: 'Mark Attendance', href: '/attendance-tracking', icon: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z', color: 'from-amber-500 to-amber-600' },
            { label: 'Export Data', href: '/data-export', icon: 'M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3', color: 'from-purple-500 to-purple-600' },
            { label: 'Settings', href: '/settings-page', icon: 'M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z', color: 'from-slate-500 to-slate-600' },
          ].map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all duration-300 group"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={action.icon} />
                </svg>
              </div>
              <span className="text-xs font-medium text-slate-700 text-center">{action.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-6 text-xs text-slate-400">
        Employee Management System v1.0 &middot; Built with Next.js, TypeScript &amp; Tailwind CSS
      </div>
    </div>
  );
}
