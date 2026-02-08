import React, { useState } from 'react';
import { Reminder } from '../types';
import { Download, Search, FileText } from 'lucide-react';
import ReminderList from './ReminderList';

interface AllSubscriptionsViewProps {
    reminders: Reminder[];
    onRefresh: () => void;
    onEdit: (reminder: Reminder) => void;
}

const AllSubscriptionsView: React.FC<AllSubscriptionsViewProps> = ({ reminders, onRefresh, onEdit }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredReminders = reminders.filter(r =>
        r.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.serviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.email?.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());

    const handleExportCSV = () => {
        const headers = ['Client Name', 'Service Type', 'Amount', 'Start Date', 'End Date', 'Email', 'Description'];
        const rows = filteredReminders.map(r => [
            r.clientName,
            r.serviceType,
            r.amount,
            r.startDate,
            r.endDate,
            r.email,
            `"${r.description?.replace(/"/g, '""')}"` // Escape quotes
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `hosttrack_export_${new Date().toISOString().slice(0, 10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <FileText className="w-6 h-6 text-indigo-600" />
                        All Subscriptions
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                        Manage and track your entire subscription history.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search clients..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none w-full sm:w-64"
                        />
                    </div>

                    <button
                        onClick={handleExportCSV}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors font-medium text-sm border border-indigo-200 dark:border-indigo-800"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            <div className="flex-1">
                <ReminderList reminders={filteredReminders} onRefresh={onRefresh} onEdit={onEdit} />
            </div>
        </div>
    );
};

export default AllSubscriptionsView;
