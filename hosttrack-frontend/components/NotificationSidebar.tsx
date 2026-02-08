import React, { useState, useMemo } from 'react';
import { X, ShieldAlert, RefreshCw, Box, CheckCircle2 } from 'lucide-react';
import { Reminder, Company } from '../types';

interface NotificationSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    reminders: Reminder[];
    companies: Company[];
}

const NotificationSidebar: React.FC<NotificationSidebarProps> = ({ isOpen, onClose, reminders, companies }) => {
    const [isCleared, setIsCleared] = useState(false);

    // Calculate Notifications
    const notifications = useMemo(() => {
        if (isCleared) return [];

        const alerts: any[] = [];
        const today = new Date();
        const tenDaysFromNow = new Date();
        tenDaysFromNow.setDate(today.getDate() + 10);

        // 1. Renewal Alerts (due within 10 days)
        reminders.forEach(reminder => {
            const endDate = new Date(reminder.endDate);
            if (endDate >= today && endDate <= tenDaysFromNow) {
                const diffTime = Math.abs(endDate.getTime() - today.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                alerts.push({
                    id: `renewal-${reminder.id}`,
                    type: 'renewal',
                    title: `${reminder.clientName} renewal due`,
                    time: `${diffDays}D`,
                    icon: RefreshCw,
                    color: 'text-amber-500',
                    bgColor: 'bg-amber-500',
                    shadow: 'shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                });
            }
        });

        // 2. New Client Alerts (created in last 48 hours)
        // Note: In a real app we'd compare against last login or a specific timestamp
        // For now, let's just show the 3 most recent companies as "New"
        const sortedCompanies = [...companies].sort((a, b) => b.createdAt - a.createdAt).slice(0, 3);
        sortedCompanies.forEach(company => {
            // Basic check to see if it's somewhat recent (e.g. within last 7 days for demo purposes)
            const createdDate = new Date(company.createdAt);
            const daysSince = Math.floor((today.getTime() - createdDate.getTime()) / (1000 * 3600 * 24));

            if (daysSince <= 7) {
                alerts.push({
                    id: `new-${company.id}`,
                    type: 'new',
                    title: `New client registered: ${company.name}`,
                    time: `${daysSince === 0 ? 'NOW' : daysSince + 'D'}`,
                    icon: Box,
                    color: 'text-indigo-500',
                    bgColor: 'bg-indigo-500',
                    shadow: 'shadow-[0_0_8px_rgba(99,102,241,0.5)]'
                });
            }
        });

        return alerts;
    }, [reminders, companies, isCleared]);

    const handleClear = () => {
        setIsCleared(true);
        // calculated notifications will become empty
    };

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Panel */}
            <aside
                className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-[#0a0a0a] border-l border-gray-800 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full text-gray-200 p-6">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-xs font-bold tracking-[0.2em] text-gray-500 uppercase">Intelligence</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Notification Stream */}
                    <div className="flex-1 space-y-4 overflow-y-auto pr-2">

                        {notifications.length === 0 && (
                            <div className="text-center text-gray-600 mt-10">
                                <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-20" />
                                <p className="text-xs font-medium uppercase tracking-widest">All Caught Up</p>
                            </div>
                        )}

                        {notifications.map(item => (
                            <div key={item.id} className="bg-[#111] border border-gray-800 rounded-xl p-4 flex gap-4 hover:bg-[#161616] transition-colors group cursor-pointer animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="flex-shrink-0 mt-1">
                                    <div className={`w-2 h-2 rounded-full ${item.bgColor} ${item.shadow}`}></div>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-sm font-medium text-white mb-1">{item.title}</h4>
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{item.time}</p>
                                </div>
                                <div className={`${item.color} opacity-60 group-hover:opacity-100 transition-opacity`}>
                                    <item.icon className="w-4 h-4" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="pt-6 mt-2 border-t border-gray-900">
                        <button
                            onClick={handleClear}
                            disabled={notifications.length === 0}
                            className={`w-full py-3 text-[10px] font-bold tracking-[0.2em] uppercase transition-colors flex items-center justify-center gap-2 ${notifications.length === 0 ? 'text-gray-700 cursor-not-allowed' : 'text-gray-500 hover:text-white'}`}
                        >
                            Clear Stream
                        </button>
                    </div>

                </div>
            </aside>
        </>
    );
};

export default NotificationSidebar;
