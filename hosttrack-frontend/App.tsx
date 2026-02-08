import React, { useState, useEffect } from 'react';
import ReminderForm from './components/ReminderForm';
import DashboardView from './components/CalendarView';
import AllSubscriptionsView from './components/AllSubscriptionsView';
import RevenueReportView from './components/RevenueReportView';
import CompanyRegistrationForm from './components/CompanyRegistrationForm';
import NotificationSidebar from './components/NotificationSidebar';
import EditReminderModal from './components/EditReminderModal';
import { api } from './services/apiService';

import { Reminder, Company } from './types';
import { Server, LayoutDashboard, List, BarChart, Settings, Search, Bell, Sun, Moon, Building2 } from 'lucide-react';

type ViewMode = 'dashboard' | 'all' | 'revenue' | 'companies';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);

  // Initialize dark mode from local storage or system preference
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });



  // Apply dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const fetchData = async () => {
    try {
      const [remindersData, companiesData] = await Promise.all([
        api.getReminders(),
        api.getCompanies()
      ]);
      setReminders(remindersData);
      setCompanies(companiesData);
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);



  const handleUpdate = async (id: string, data: any) => {
    try {
      await api.updateReminder(id, data);
      await fetchData();
      setEditingReminder(null);
    } catch (e) {
      console.error("Failed to update reminder", e);
      throw e;
    }
  };

  // Render Auth Views


  // Render Dashboard
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 flex">

      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex-shrink-0 hidden lg:flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none">
              <Server className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">HostTrack</h1>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-1 mt-4">
          {/* Section Label */}
          <div className="px-4 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Main Menu
          </div>

          <button
            onClick={() => setCurrentView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${currentView === 'dashboard' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button
            onClick={() => setCurrentView('all')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${currentView === 'all' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'}`}
          >
            <List className="w-5 h-5" />
            All Subscriptions
          </button>

          <button
            onClick={() => setCurrentView('revenue')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${currentView === 'revenue' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'}`}
          >
            <BarChart className="w-5 h-5" />
            Revenue Report
          </button>

          <button
            onClick={() => setCurrentView('companies')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${currentView === 'companies' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'}`}
          >
            <Building2 className="w-5 h-5" />
            Client Registry
          </button>

          <button
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200`}
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </nav>

        <div className="p-6">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <div className="mt-4 text-xs text-gray-400">
            v2.4.0 (Stable)
          </div>
        </div>
      </aside>

      {/* Mobile Header (visible only on small screens) */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-50 h-16 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Server className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">HostTrack</h1>
        </div>
        <div className="flex gap-4 items-center">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            {isDarkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
          </button>
          <button onClick={() => setCurrentView('dashboard')} className={currentView === 'dashboard' ? 'text-indigo-600' : 'text-gray-500'}>
            <LayoutDashboard className="w-6 h-6" />
          </button>
          <button onClick={() => setCurrentView('all')} className={currentView === 'all' ? 'text-indigo-600' : 'text-gray-500'}>
            <List className="w-6 h-6" />
          </button>
        </div>
      </div>


      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* Desktop Header for Main Content */}
        <header className="hidden lg:flex h-20 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 items-center justify-between px-8 sticky top-0 z-10 transition-colors duration-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              Command Center
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
              Real-time subscription infrastructure monitoring.
            </p>
          </div>

          <div className="flex items-center gap-6">
            {/* Search Bar */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search infrastructure..."
                className="pl-10 pr-4 py-2 w-64 text-sm border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-gray-400"
              />
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotificationOpen(true)}
              className="relative p-2 text-gray-400 hover:text-indigo-600 transition-colors bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
            </button>
          </div>
        </header>

        <NotificationSidebar
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          reminders={reminders}
          companies={companies}
        />

        <EditReminderModal
          isOpen={!!editingReminder}
          reminder={editingReminder}
          onClose={() => setEditingReminder(null)}
          onSave={handleUpdate}
        />

        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 sm:p-8 pt-20 lg:pt-8">

          {currentView === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Form */}
              <div className="lg:col-span-4 space-y-6">
                <ReminderForm onSuccess={fetchData} />
              </div>

              {/* Right Column: Dashboard */}
              <div className="lg:col-span-8">
                <DashboardView reminders={reminders} onRefresh={fetchData} onEdit={setEditingReminder} />
              </div>
            </div>
          )}

          {currentView === 'all' && (
            <AllSubscriptionsView reminders={reminders} onRefresh={fetchData} onEdit={setEditingReminder} />
          )}

          {currentView === 'revenue' && (
            <RevenueReportView reminders={reminders} />
          )}

          {currentView === 'companies' && (
            <CompanyRegistrationForm onSuccess={() => setCurrentView('dashboard')} />
          )}

        </main>
      </div>

    </div>
  );
};

export default App;