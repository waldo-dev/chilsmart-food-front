export type UserRole = 'admin' | 'cajero';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  status: 'active' | 'inactive';
  modifiers?: string[];
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Combo {
  id: string;
  name: string;
  price: number;
  products: ComboProduct[];
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface ComboProduct {
  productId: string;
  productName: string;
  quantity: number;
}

export interface CartItem {
  id: string;
  productId?: string;
  comboId?: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  modifiers?: string[];
}

export interface Sale {
  id: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  discountType: 'amount' | 'percentage';
  total: number;
  paymentMethod: 'efectivo' | 'transferencia' | 'debito' | 'credito';
  eventId?: string;
  eventName?: string;
  customerId?: string;
  customerName?: string;
  notes?: string;
  createdAt: string;
  createdBy: string;
}

export interface Event {
  id: string;
  name: string;
  date: string;
  location?: string;
  responsible?: string;
  status: 'active' | 'closed';
  createdAt?: string;
  updatedAt?: string;
}

export interface CashRegister {
  id: string;
  openedAt: string;
  closedAt?: string;
  initialAmount: number;
  finalAmount?: number;
  expectedAmount?: number;
  difference?: number;
  status: 'open' | 'closed';
  openedBy: string;
  closedBy?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  createdAt?: string;
}

export interface Report {
  salesByDay: { date: string; total: number; count: number }[];
  salesByEvent: { eventId: string; eventName: string; total: number; count: number }[];
  salesByProduct: { productId: string; productName: string; quantity: number; total: number }[];
  salesByPaymentMethod: { method: string; total: number; count: number }[];
  averageTicket: number;
  totalSales: number;
  totalOrders: number;
}

