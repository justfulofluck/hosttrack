import React from 'react';
import { Reminder } from '../types';
import { Trash2, Mail, Repeat, Server, Globe, Lock, Cpu, Wrench, IndianRupee, Clock, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { deleteReminder } from '../services/storageService';

interface ReminderListProps {
  reminders: Reminder[];
  onRefresh: () => void;
  onEdit: (reminder: Reminder) => void;
}

const ReminderList: React.FC<ReminderListProps> = ({ reminders, onRefresh, onEdit }) => {
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      deleteReminder(id);
      onRefresh();
    }
  };

  const calculateProgress = (startDateStr: string, endDateStr: string) => {
    const start = new Date(startDateStr).getTime();
    const end = new Date(endDateStr).getTime();
    const now = Date.now();
    const totalDuration = end - start;
    const elapsed = now - start;
    if (totalDuration <= 0) return 100;
    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  };

  const getUrgencyStatus = (endDateStr: string) => {
    const daysLeft = Math.ceil((new Date(endDateStr).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 10) return { label: 'URGENT', color: 'bg-red-50 text-red-600 border-red-200' };
    if (daysLeft <= 30) return { label: 'WARNING', color: 'bg-amber-50 text-amber-600 border-amber-200' };
    return { label: 'SAFE', color: 'bg-indigo-50 text-indigo-600 border-indigo-200' }; // Use Indigo for visual match to "SAFE" blue label
  };

  // Generate a pseudo-random percentage for the visual chart based on ID/Name if real progress isn't desired, 
  // but let's use real progress for utility.

  if (reminders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
        <p className="text-gray-400">No active deployments found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reminders.map((reminder) => {
        const progress = Math.round(calculateProgress(reminder.startDate, reminder.endDate));
        const status = getUrgencyStatus(reminder.endDate);
        const radius = 18;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (progress / 100) * circumference;

        return (
          <div key={reminder.id} className="relative bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center gap-6 group">

            {/* Progress Circle Visual */}
            <div className="relative w-12 h-12 flex-shrink-0 flex items-center justify-center">
              <svg className="transform -rotate-90 w-12 h-12">
                <circle cx="24" cy="24" r={radius} stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-100 dark:text-gray-700" />
                <circle cx="24" cy="24" r={radius} stroke="currentColor" strokeWidth="4" fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className={`${status.label === 'URGENT' ? 'text-red-500' : 'text-indigo-500'}`} />
              </svg>
              <span className="absolute text-[10px] font-bold text-gray-700 dark:text-gray-300">{progress}%</span>
            </div>

            {/* Main Content */}
            <div className="flex-1 w-full">
              <div className="flex flex-col gap-1 mb-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">
                    {reminder.clientName}
                  </h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${status.color}`}>
                    {status.label}
                  </span>
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                  {reminder.email}
                </div>
              </div>

              <div className="flex items-center gap-6 text-[10px] font-medium text-gray-400 uppercase tracking-wider">
                <div>
                  COMMENCED: <span className="text-gray-600 dark:text-gray-300">{new Date(reminder.startDate).toLocaleDateString()}</span>
                </div>
                <div>
                  RENEWAL: <span className={`${status.label === 'URGENT' ? 'text-red-500' : 'text-gray-600 dark:text-gray-300'}`}>{new Date(reminder.endDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Right Side Actions/Price */}
            <div className="flex flex-row md:flex-col items-center md:items-end gap-2 md:gap-0 h-full justify-between w-full md:w-auto">
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Monthly OPS</p>
                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  ₹{parseFloat(reminder.amount || '0').toFixed(2)}
                </p>
              </div>

              <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onEdit(reminder)} className="text-gray-400 hover:text-indigo-600 transition-colors">
                  <Wrench className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(reminder.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        );
      })}
    </div>
  );
};

export default ReminderList;