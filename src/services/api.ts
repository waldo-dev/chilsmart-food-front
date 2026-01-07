import api from '../config/api';
import type { Product, Combo, Sale, Event, CashRegister, Customer, Report } from '../types';

// Products
export const productsApi = {
  getAll: () => api.get<Product[]>('/products'),
  getById: (id: string) => api.get<Product>(`/products/${id}`),
  create: (data: Omit<Product, 'id'>) => api.post<Product>('/products', data),
  update: (id: string, data: Partial<Product>) => api.put<Product>(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

// Combos
export const combosApi = {
  getAll: () => api.get<Combo[]>('/combos'),
  getById: (id: string) => api.get<Combo>(`/combos/${id}`),
  create: (data: Omit<Combo, 'id'>) => api.post<Combo>('/combos', data),
  update: (id: string, data: Partial<Combo>) => api.put<Combo>(`/combos/${id}`, data),
  delete: (id: string) => api.delete(`/combos/${id}`),
};

// Sales
export const salesApi = {
  getAll: (params?: { eventId?: string; startDate?: string; endDate?: string }) => 
    api.get<Sale[]>('/sales', { params }),
  getById: (id: string) => api.get<Sale>(`/sales/${id}`),
  create: (data: Omit<Sale, 'id' | 'orderNumber' | 'createdAt'>) => 
    api.post<Sale>('/sales', data),
  getTodaySales: () => api.get<Sale[]>('/sales/today'),
};

// Events
export const eventsApi = {
  getAll: () => api.get<Event[]>('/events'),
  getById: (id: string) => api.get<Event>(`/events/${id}`),
  create: (data: Omit<Event, 'id'>) => api.post<Event>('/events', data),
  update: (id: string, data: Partial<Event>) => api.put<Event>(`/events/${id}`, data),
  delete: (id: string) => api.delete(`/events/${id}`),
  getSales: (id: string) => api.get<Sale[]>(`/events/${id}/sales`),
  exportExcel: (id: string) => api.get(`/events/${id}/export`, { responseType: 'blob' }),
};

// Cash Register
export const cashRegisterApi = {
  getCurrent: () => api.get<CashRegister>('/cash-register/current'),
  open: (initialAmount: number) => api.post<CashRegister>('/cash-register/open', { initialAmount }),
  close: (finalAmount: number) => api.post<CashRegister>('/cash-register/close', { finalAmount }),
  getHistory: () => api.get<CashRegister[]>('/cash-register/history'),
};

// Customers
export const customersApi = {
  getAll: () => api.get<Customer[]>('/customers'),
  getById: (id: string) => api.get<Customer>(`/customers/${id}`),
  create: (data: Omit<Customer, 'id'>) => api.post<Customer>('/customers', data),
  update: (id: string, data: Partial<Customer>) => api.put<Customer>(`/customers/${id}`, data),
  getHistory: (id: string) => api.get<Sale[]>(`/customers/${id}/sales`),
};

// Reports
export const reportsApi = {
  getReport: (params?: { startDate?: string; endDate?: string; eventId?: string }) =>
    api.get<Report>('/reports', { params }),
  exportExcel: (params?: { startDate?: string; endDate?: string; eventId?: string }) =>
    api.get('/reports/export', { params, responseType: 'blob' }),
};

// Users
export const usersApi = {
  getAll: () => api.get('/users'),
  getById: (id: string) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

