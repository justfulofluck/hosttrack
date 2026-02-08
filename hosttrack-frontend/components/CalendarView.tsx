import React, { useMemo, useState } from 'react';
import { Reminder } from '../types';
import { LayoutGrid, TrendingUp, AlertCircle, CheckCircle, Filter, X, Zap } from 'lucide-react';
import ReminderList from './ReminderList';

interface CalendarViewProps {
  reminders: Reminder[];
  onRefresh: () => void;
  onEdit: (reminder: Reminder) => void;
}

const DashboardView: React.FC<CalendarViewProps> = ({ reminders, onRefresh, onEdit }) => {
  const [filterService, setFilterService] = useState<string>('all');

  // Filter for Current Month Only
  const currentMonthReminders = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return reminders.filter(r => {
      const d = new Date(r.endDate);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });
  }, [reminders]);

  // Stats Calculations (Based on Current Month Content)
  const stats = useMemo(() => {
    const totalRevenue = currentMonthReminders.reduce((acc, r) => acc + (parseFloat(r.amount || '0') || 0), 0);
    const activeCount = currentMonthReminders.length;

    // For specific "Renewal" alert in dashboard, maybe we show how many are pending action? 
    // Since the whole list IS current month renewals, basically activeCount is the count.
    // Let's explicitly count "Pending" status if we had it, or just use active count.

    return { totalRevenue, activeCount };
  }, [currentMonthReminders]);

  const filteredReminders = useMemo(() => {
    let result = [...currentMonthReminders];
    if (filterService !== 'all') {
      result = result.filter(r => r.serviceType === filterService);
    }
    // Sort by end date (soonest renewal first)
    return result.sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
  }, [currentMonthReminders, filterService]);

  const uniqueServices = Array.from(new Set(currentMonthReminders.map(r => r.serviceType).filter(Boolean))).sort();

  return (
    <div className="flex flex-col h-full space-y-8">

      {/* High-Level Stats Cards */}
      {/* Command Center Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Card 1: Global Revenue (Blue) */}
        <div className="relative bg-white dark:bg-gray-800 p-6 rounded-2xl border-l-4 border-indigo-500 shadow-sm hover:shadow-lg transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-lg">
              +12.4%
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Global Revenue</p>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white">
              ₹{stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

        {/* Card 2: Expiring Soon (Green) */}
        <div className="relative bg-white dark:bg-gray-800 p-6 rounded-2xl border-l-4 border-emerald-500 shadow-sm hover:shadow-lg transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-emerald-600 dark:text-emerald-400">
              <Zap className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded-lg uppercase">
              Stable
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Expiring Soon</p>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-baseline gap-2">
              {stats.activeCount} <span className="text-sm font-medium text-gray-500">Services</span>
            </h3>
          </div>
        </div>

        {/* Card 3: Action Required (Red) */}
        <div className="relative bg-white dark:bg-gray-800 p-6 rounded-2xl border-l-4 border-red-500 shadow-sm hover:shadow-lg transition-all">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-600 dark:text-red-400">
              <AlertCircle className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded-lg uppercase">
              Critical
            </span>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Action Required</p>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-baseline gap-2">
              {currentMonthReminders.length} <span className="text-sm font-medium text-gray-500">Breaches</span>
            </h3>
          </div>
        </div>

      </div>

      {/* Main List Area */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-indigo-600"></div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Deployments</h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Filter className="h-4 w-4 text-gray-400" />
              </div>
              <select
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="pl-9 pr-8 py-2 text-sm font-medium border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
              >
                <option value="all">Filter: All Services</option>
                {uniqueServices.map(s => (
                  <option key={s} value={s as string}>{s}</option>
                ))}
              </select>
            </div>

            {filterService !== 'all' && (
              <button
                onClick={() => setFilterService('all')}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-transparent hover:border-red-100 dark:hover:border-red-900/30"
                title="Clear Filter"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <ReminderList reminders={filteredReminders} onRefresh={onRefresh} onEdit={onEdit} />
      </div>
    </div>
  );
};

export default DashboardView;