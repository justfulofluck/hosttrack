import React, { useState } from 'react';
import { ReminderFormInputs, Reminder } from '../types';
import { generateReminderEmail } from '../services/emailService';
import { api } from '../services/apiService';
import { Sparkles, Send, Loader2, Calendar, FileText, Mail, Repeat, User, Server, IndianRupee } from 'lucide-react';

interface ReminderFormProps {
  onSuccess: () => void;
}

const ReminderForm: React.FC<ReminderFormProps> = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<any[]>([]); // Store fetched companies

  // Fetch companies on mount
  React.useEffect(() => {
    api.getCompanies().then(setCompanies).catch(console.error);
  }, []);

  const [formData, setFormData] = useState<ReminderFormInputs>({
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    description: '',
    email: '',
    recurrence: 'none', // Will be set automatically based on duration
    duration: 1, // Default 1 month
    clientName: '',
    serviceType: 'Hosting',
    amount: ''
  });

  const calculateDateOffset = (baseDateStr: string, type: string, multiplier: number) => {
    const parts = baseDateStr.split('-');
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    if (type === 'daily') d.setDate(d.getDate() + multiplier);
    if (type === 'weekly') d.setDate(d.getDate() + (multiplier * 7));
    if (type === 'monthly') d.setMonth(d.getMonth() + multiplier);
    if (type === 'yearly') d.setFullYear(d.getFullYear() + multiplier);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate date logic
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);

    if (end < start) {
      alert("Renewal date cannot be before subscription start.");
      setLoading(false);
      return;
    }

    try {
      // 1. Generate the email draft using Gemini (once for the series)
      const draft = await generateReminderEmail(
        formData.description,
        formData.endDate,
        formData.email,
        formData.clientName,
        formData.serviceType,
        formData.amount
      );

      // 2. Determine how many occurrences to create
      const occurrences = formData.duration || 1;
      const recurrenceType = occurrences > 1 ? 'monthly' : 'none'; // Auto-determine type


      // 3. Loop and create reminders
      for (let i = 0; i < occurrences; i++) {
        const currentStartDate = i === 0 ? formData.startDate : calculateDateOffset(formData.startDate, 'monthly', i);
        const currentEndDate = i === 0 ? formData.endDate : calculateDateOffset(formData.endDate, 'monthly', i);

        const newReminder: Reminder = {
          id: Date.now().toString(), // Use Date.now() instead of crypto.randomUUID() for non-secure context compatibility
          startDate: currentStartDate,
          endDate: currentEndDate,
          description: formData.description,
          email: formData.email,
          generatedEmailSubject: draft.subject,
          generatedEmailBody: draft.body,
          status: 'scheduled',
          createdAt: Date.now(),
          recurrence: recurrenceType,
          clientName: formData.clientName,
          serviceType: formData.serviceType,
          amount: formData.amount
        };

        if (recurrenceType === 'none') {
          // Create single
          await api.createReminder(newReminder);
        } else {
          // Send to API (API should ideally handle recurrence loop, but for now we loop here)
          await api.createReminder(newReminder);
        }
      }

      // 4. Reset and notify
      setFormData({
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        description: '',
        email: '',
        recurrence: 'none',
        duration: 1,
        clientName: '',
        serviceType: 'Hosting',
        amount: ''
      });
      onSuccess();

    } catch (error) {
      console.error(error);
      alert("Failed to create subscription record.");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8 transition-colors duration-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
          <Server className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">New Subscription</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Add a client service. The system will auto-draft the renewal notice.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Client Info Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Client Name
            </label>
            <div className="relative">
              <select
                name="clientName"
                required
                value={formData.clientName}
                onChange={(e) => {
                  const selectedCompany = companies.find(c => c.name === e.target.value);
                  setFormData(prev => ({
                    ...prev,
                    clientName: e.target.value,
                    email: selectedCompany ? selectedCompany.email : prev.email
                  }));
                }}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
              >
                <option value="">Select Client...</option>
                {companies.map(company => (
                  <option key={company.id} value={company.name}>
                    {company.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Client Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="billing@cyberdyne.io"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
        </div>

        {/* Service Details Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Service Type
            </label>
            <div className="relative">
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
              >
                <option value="Hosting">Web Hosting</option>
                <option value="Hosting Renewal">Hosting Renewal</option>
                <option value="Domain">Domain Name</option>
                <option value="Domain Renewal">Domain Renewal</option>
                <option value="SSL">SSL Certificate</option>
                <option value="VPS">VPS / Dedicated Server</option>
                <option value="Maintenance">Maintenance Plan</option>
                <option value="Other">Other</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Monthly Amount
            </label>
            <input
              type="number"
              name="amount"
              required
              placeholder="0.00"
              value={formData.amount}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
        </div>

        {/* Dates Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              required
              value={formData.startDate}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
              Renewal Date (Optional)
            </label>
            <input
              type="date"
              name="endDate"
              required
              value={formData.endDate}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all [color-scheme:light] dark:[color-scheme:dark]"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Duration
          </label>
          <div className="relative">
            <select
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>
                  {num} Month{num > 1 ? 's' : ''}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
            Resource Allocation
          </label>
          <textarea
            name="description"
            required
            rows={2}
            placeholder="Describe specific resource tiers..."
            value={formData.description}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none placeholder-gray-400 dark:placeholder-gray-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98]"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Neural Contract
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ReminderForm;