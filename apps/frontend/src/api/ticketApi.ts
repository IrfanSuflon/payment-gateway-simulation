import apiClient from './apiClient';

export interface SupportTicket {
  id: number;
  ticketRef: string;
  transactionId: number;
  userId: number;
  subject: string;
  description: string | null;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  createdAt: string;
  updatedAt: string;
  transaction?: {
    sisid: string;
    upiTransactionId: string;
    amount: number;
    currency: string;
    status: string;
    txnType: string;
  };
}

export const ticketApi = {
  createTicket: async (data: {
    transactionSisid: string;
    subject: string;
    description?: string;
  }) => {
    const response = await apiClient.post('/tickets', data);
    return response.data;
  },
  getTickets: async () => {
    const response = await apiClient.get('/tickets');
    return response.data;
  },
  getTicket: async (ticketRef: string) => {
    const response = await apiClient.get(`/tickets/${ticketRef}`);
    return response.data;
  },
};
