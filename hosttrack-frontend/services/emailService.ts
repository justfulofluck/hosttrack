
export interface EmailDraft {
  subject: string;
  body: string;
}

export const generateReminderEmail = async (
  description: string,
  endDate: string,
  recipientEmail: string,
  clientName?: string,
  serviceType?: string,
  amount?: string
): Promise<EmailDraft> => {
  // Simulate async operation for compatibility with existing flow if needed, 
  // though strictly not necessary for simple strings.
  // We keep it async to match the previous interface's promise return.
  
  const subject = `Service Renewal: ${serviceType} - ${clientName}`;
  const body = `Hello ${clientName},

This is a friendly reminder that your ${serviceType} subscription is set to renew on ${endDate}.

Details:
- Service: ${serviceType}
- Renewal Date: ${endDate}
- Amount Due: ₹${amount}

${description ? `Note: ${description}\n` : ''}
Please ensure payment is made to avoid any service interruption.

Best regards,
Billing Team`;

  return Promise.resolve({
    subject,
    body
  });
};
