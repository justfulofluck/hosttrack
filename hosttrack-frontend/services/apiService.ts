const API_URL = 'http://localhost:5000/api';

export const api = {
    // Reminders
    getReminders: async () => {
        const res = await fetch(`${API_URL}/reminders`, {
            headers: { 'Content-Type': 'application/json' }
        });
        if (!res.ok) return [];
        return res.json();
    },

    createReminder: async (data: any) => {
        const res = await fetch(`${API_URL}/reminders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to create reminder');
        return res.json();
    },

    deleteReminder: async (id: string) => {
        await fetch(`${API_URL}/reminders/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });
    },

    updateReminder: async (id: string, data: any) => {
        const res = await fetch(`${API_URL}/reminders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to update reminder');
        return res.json();
    },

    // Email
    sendEmail: async (data: any) => {
        const res = await fetch(`${API_URL}/send-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to send email');
        return res.json();
    },

    // Companies
    getCompanies: async () => {
        const res = await fetch(`${API_URL}/companies`, {
            headers: { 'Content-Type': 'application/json' }
        });
        if (!res.ok) return [];
        return res.json();
    },

    createCompany: async (data: any) => {
        const isFormData = data instanceof FormData;
        const headers: any = {};
        if (!isFormData) {
            headers['Content-Type'] = 'application/json';
        }

        const res = await fetch(`${API_URL}/companies`, {
            method: 'POST',
            headers: headers,
            body: isFormData ? data : JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to create company');
        return res.json();
    }
};
