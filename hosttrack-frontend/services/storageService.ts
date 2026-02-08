import { Reminder } from "../types";

const STORAGE_KEY = 'remindai_reminders';

export const getReminders = (): Reminder[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error("Failed to parse reminders", e);
    return [];
  }
};

export const saveReminder = (reminder: Reminder): void => {
  const reminders = getReminders();
  const updated = [reminder, ...reminders];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const deleteReminder = (id: string): void => {
  const reminders = getReminders();
  const updated = reminders.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const updateReminderStatus = (id: string, status: Reminder['status']): void => {
  const reminders = getReminders();
  const updated = reminders.map(r => r.id === id ? { ...r, status } : r);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};
