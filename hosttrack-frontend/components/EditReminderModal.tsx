import React, { useState, useEffect } from 'react';
import { Reminder } from '../types';
import { X, Save, Calendar, DollarSign, Mail, Server } from 'lucide-react';

interface EditReminderModalProps {
    reminder: Reminder | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (id: string, data: any) => Promise<void>;
}

const EditReminderModal: React.FC<EditReminderModalProps> = ({ reminder, isOpen, onClose, onSave }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        clientName: '',
        serviceType: '',
        amount: '',
        email: '',
        startDate: '',
        endDate: '',
        description: ''
    });

    useEffect(() => {
        if (reminder) {
            setFormData({
                clientName: reminder.clientName,
                serviceType: reminder.serviceType,
                amount: reminder.amount,
                email: reminder.email,
                startDate: reminder.startDate,
                endDate: reminder.endDate,
                description: reminder.description || ''
            });
        }
    }, [reminder]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reminder) return;

        setLoading(true);
        try {
            await onSave(reminder.id, formData);
            onClose();
        } catch (error) {
            console.error(error);
            alert("Failed to update subscription");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !reminder) return null;

    return (
        <>
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity" onClick={onClose} />

            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 p-6 animate-in fade-in zoom-in-95 duration-200">

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Server className="w-5 h-5 text-indigo-500" />
                        Edit Subscription
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Client Name</label>
                        <input
                            type="text" name="clientName" required
                            value={formData.clientName} onChange={handleInputChange}
                            className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Service Type</label>
                            <select
                                name="serviceType" value={formData.serviceType} onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option>Cloud Hosting</option>
                                <option>VPS</option>
                                <option>Dedicated Server</option>
                                <option>SSL Certificate</option>
                                <option>Domain Registration</option>
                                <option>Maintenance</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Monthly Cost</label>
                            <div className="relative">
                                <input
                                    type="number" name="amount" required
                                    value={formData.amount} onChange={handleInputChange}
                                    className="w-full pl-8 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                                <DollarSign className="absolute left-2.5 top-2.5 w-4 h-4 text-gray-400" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Client Email</label>
                        <div className="relative">
                            <input
                                type="email" name="email" required
                                value={formData.email} onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                            <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Start Date</label>
                            <input
                                type="date" name="startDate" required
                                value={formData.startDate} onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">End Date</label>
                            <input
                                type="date" name="endDate" required
                                value={formData.endDate} onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-lg shadow-lg shadow-indigo-200 dark:shadow-none transition-all flex items-center gap-2"
                        >
                            {loading ? 'Saving...' : <><Save className="w-4 h-4" /> Save Changes</>}
                        </button>
                    </div>

                </form>
            </div>
        </>
    );
};

export default EditReminderModal;
