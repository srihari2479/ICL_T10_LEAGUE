import { http } from '../http';

export interface EnquiryInput {
  name: string;
  company: string;
  email: string;
  mobile?: string;
  interest: 'package' | 'custom' | 'league_partner' | 'media' | 'other';
  packageId?: string;
  budgetRange?: string;
  message: string;
  consentToContact: boolean;
}
export interface SupportTicketInput {
  category: 'registration' | 'payment' | 'kit' | 'account' | 'match' | 'brand' | 'other';
  subject: string;
  message: string;
  contactEmail?: string;
  contactMobile?: string;
  registrationId?: string;
}

export const engagementApi = {
  /** Public brand/sponsor enquiry form. */
  enquiry: (input: EnquiryInput) => http.post<{ _id: string }>('/enquiries', input),
  /** Open a help-desk ticket; backend requires at least one of contactEmail / contactMobile. */
  supportTicket: (input: SupportTicketInput) => http.post<{ _id: string }>('/support/tickets', input),
};
