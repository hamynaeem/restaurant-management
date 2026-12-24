import { MenuItem } from './menu.model';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Completed'
  | 'Cancelled';

export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery';

export type PaymentMethod = 'Cash' | 'Credit Card' | 'Debit Card' | 'Online / UPI' | 'Pending';

export type PaymentStatus = 'Paid' | 'Unpaid' | 'Refunded';

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
  isKitchenReady?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "ORD-1001"
  orderType: OrderType;
  tableId?: string;
  tableNumber?: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  items: OrderItem[];
  subtotal: number;
  taxRate: number; // e.g. 8.5%
  taxAmount: number;
  discountRate: number; // e.g. 5%
  discountAmount: number;
  serviceCharge: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  serverName?: string;
  chefName?: string;
}
