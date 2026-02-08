export interface Reminder {
  id: string;
  startDate: string; // ISO Date string YYYY-MM-DD
  endDate: string;   // ISO Date string YYYY-MM-DD
  description: string;
  email: string;
  generatedEmailSubject?: string;
  generatedEmailBody?: string;
  status: 'scheduled' | 'sent' | 'pending';
  createdAt: number;
  recurrence?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

  // Client Specific Fields
  clientName?: string;
  serviceType?: 'Hosting' | 'Hosting Renewal' | 'Domain' | 'Domain Renewal' | 'SSL' | 'VPS' | 'Maintenance' | 'Other';
  amount?: string;
}

export interface Company {
  id: string;
  name: string;
  ownerName: string;
  email: string;
  taxId: string;
  phone: string;
  category: string;
  createdAt: number;
}

export interface ReminderFormInputs {
  startDate: string;
  endDate: string;
  description: string;
  email: string;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

  // Client Specific Inputs
  clientName: string;
  serviceType: 'Hosting' | 'Hosting Renewal' | 'Domain' | 'Domain Renewal' | 'SSL' | 'VPS' | 'Maintenance' | 'Other';
  amount: string;
  duration?: number;
}