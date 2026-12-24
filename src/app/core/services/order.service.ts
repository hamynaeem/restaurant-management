import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order, OrderItem, OrderStatus, OrderType, PaymentMethod, PaymentStatus } from '../models/order.model';
import { MenuItem } from '../models/menu.model';
import { INITIAL_ORDERS } from './mock-data';
import { TableService } from './table.service';
import { CustomerService } from './customer.service';
import { SettingsService } from './settings.service';

const ORDERS_KEY = 'rms_orders';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private tableService = inject(TableService);
  private customerService = inject(CustomerService);
  private settingsService = inject(SettingsService);

  private ordersSubject = new BehaviorSubject<Order[]>(this.loadOrders());
  orders$ = this.ordersSubject.asObservable();

  // Active POS Cart State
  private activeCartSubject = new BehaviorSubject<OrderItem[]>([]);
  activeCart$ = this.activeCartSubject.asObservable();

  private activeOrderTypeSubject = new BehaviorSubject<OrderType>('Dine-In');
  activeOrderType$ = this.activeOrderTypeSubject.asObservable();

  private selectedTableIdSubject = new BehaviorSubject<string | undefined>('tbl-2');
  selectedTableId$ = this.selectedTableIdSubject.asObservable();

  private selectedCustomerIdSubject = new BehaviorSubject<string | undefined>(undefined);
  selectedCustomerId$ = this.selectedCustomerIdSubject.asObservable();

  private currentDiscountPercentSubject = new BehaviorSubject<number>(0);
  currentDiscountPercent$ = this.currentDiscountPercentSubject.asObservable();

  private orderNotesSubject = new BehaviorSubject<string>('');
  orderNotes$ = this.orderNotesSubject.asObservable();

  constructor() {}

  private loadOrders(): Order[] {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_ORDERS];
  }

  private persistOrders(): void {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(this.ordersSubject.value));
  }

  getOrders(): Order[] {
    return this.ordersSubject.value;
  }

  getOrderById(id: string): Order | undefined {
    return this.ordersSubject.value.find(o => o.id === id);
  }

  // --- Active Cart (POS) Operations ---
  addToCart(item: MenuItem, notes?: string): void {
    const currentCart = [...this.activeCartSubject.value];
    const existingIndex = currentCart.findIndex(i => i.menuItemId === item.id);

    if (existingIndex > -1) {
      currentCart[existingIndex].quantity += 1;
      if (notes) currentCart[existingIndex].notes = notes;
    } else {
      currentCart.push({
        id: 'oi-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        menuItemId: item.id,
        name: item.name,
        price: item.discountPercent ? Number((item.price * (1 - item.discountPercent / 100)).toFixed(2)) : item.price,
        quantity: 1,
        notes: notes,
        isKitchenReady: false
      });
    }

    this.activeCartSubject.next(currentCart);
  }

  updateCartItemQuantity(itemId: string, delta: number): void {
    let currentCart = [...this.activeCartSubject.value];
    const index = currentCart.findIndex(i => i.id === itemId);
    if (index === -1) return;

    const newQty = currentCart[index].quantity + delta;
    if (newQty <= 0) {
      currentCart = currentCart.filter(i => i.id !== itemId);
    } else {
      currentCart[index].quantity = newQty;
    }

    this.activeCartSubject.next(currentCart);
  }

  removeCartItem(itemId: string): void {
    this.activeCartSubject.next(this.activeCartSubject.value.filter(i => i.id !== itemId));
  }

  clearCart(): void {
    this.activeCartSubject.next([]);
    this.currentDiscountPercentSubject.next(0);
    this.orderNotesSubject.next('');
  }

  setOrderType(type: OrderType): void {
    this.activeOrderTypeSubject.next(type);
    if (type !== 'Dine-In') {
      this.selectedTableIdSubject.next(undefined);
    }
  }

  setSelectedTable(tableId: string | undefined): void {
    this.selectedTableIdSubject.next(tableId);
  }

  setSelectedCustomer(customerId: string | undefined): void {
    this.selectedCustomerIdSubject.next(customerId);
  }

  setDiscountPercent(percent: number): void {
    const maxDiscount = this.settingsService.currentSettings.discountMaxPercent || 30;
    this.currentDiscountPercentSubject.next(Math.min(Math.max(0, percent), maxDiscount));
  }

  setNotes(notes: string): void {
    this.orderNotesSubject.next(notes);
  }

  // --- Calculations ---
  calculateTotals(items: OrderItem[], discountRate: number = 0, orderType: OrderType = 'Dine-In') {
    const settings = this.settingsService.currentSettings;
    const subtotal = items.reduce((acc, curr) => acc + curr.price * curr.quantity, 0);
    const discountAmount = Number(((subtotal * discountRate) / 100).toFixed(2));
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxAmount = Number(((taxableAmount * settings.taxRatePercent) / 100).toFixed(2));
    
    // Service charge: 5% for dine-in, delivery fee $4.99 for delivery, $0 for takeaway
    let serviceCharge = 0;
    if (orderType === 'Dine-In') {
      serviceCharge = Number(((taxableAmount * settings.serviceChargePercent) / 100).toFixed(2));
    } else if (orderType === 'Delivery') {
      serviceCharge = 4.99;
    }

    const total = Number((taxableAmount + taxAmount + serviceCharge).toFixed(2));

    return {
      subtotal: Number(subtotal.toFixed(2)),
      discountRate,
      discountAmount,
      taxRate: settings.taxRatePercent,
      taxAmount,
      serviceCharge,
      total
    };
  }

  // --- Submit Order from POS ---
  submitOrder(paymentMethod: PaymentMethod = 'Pending', isPaid: boolean = false): Order | null {
    const items = this.activeCartSubject.value;
    if (items.length === 0) return null;

    const orderType = this.activeOrderTypeSubject.value;
    const tableId = this.selectedTableIdSubject.value;
    const customerId = this.selectedCustomerIdSubject.value;
    const discountRate = this.currentDiscountPercentSubject.value;
    const notes = this.orderNotesSubject.value;

    const totals = this.calculateTotals(items, discountRate, orderType);
    const orderNum = 'ORD-' + (1000 + this.ordersSubject.value.length + 1);

    let customerName = 'Guest Customer';
    let customerPhone = '';
    let customerAddress = '';
    if (customerId) {
      const cust = this.customerService.getCustomerById(customerId);
      if (cust) {
        customerName = cust.name;
        customerPhone = cust.phone;
        customerAddress = cust.address || '';
      }
    }

    let tableNumber: string | undefined = undefined;
    if (orderType === 'Dine-In' && tableId) {
      const tbl = this.tableService.getTableById(tableId);
      if (tbl) tableNumber = tbl.tableNumber;
    }

    const newOrder: Order = {
      id: 'ord-' + Date.now(),
      orderNumber: orderNum,
      orderType,
      tableId,
      tableNumber,
      customerId,
      customerName,
      customerPhone,
      customerAddress,
      items: [...items],
      subtotal: totals.subtotal,
      taxRate: totals.taxRate,
      taxAmount: totals.taxAmount,
      discountRate: totals.discountRate,
      discountAmount: totals.discountAmount,
      serviceCharge: totals.serviceCharge,
      total: totals.total,
      status: 'Confirmed',
      paymentMethod,
      paymentStatus: isPaid ? 'Paid' : 'Unpaid',
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      serverName: 'Active Cashier'
    };

    // Update table occupancy
    if (orderType === 'Dine-In' && tableId) {
      this.tableService.updateTableStatus(tableId, 'Occupied', newOrder.id);
    }

    // Record customer stats if paid
    if (customerId && isPaid) {
      this.customerService.recordCustomerOrder(customerId, totals.total);
    }

    const updatedOrders = [newOrder, ...this.ordersSubject.value];
    this.ordersSubject.next(updatedOrders);
    this.persistOrders();

    // Reset POS Cart
    this.clearCart();

    return newOrder;
  }

  // --- Order Status Lifecycle Management ---
  updateOrderStatus(orderId: string, status: OrderStatus): void {
    const order = this.getOrderById(orderId);
    if (!order) return;

    const updates: Partial<Order> = {
      status,
      updatedAt: new Date().toISOString()
    };

    if (status === 'Completed') {
      updates.completedAt = new Date().toISOString();
      updates.paymentStatus = 'Paid';
      // Free the table if dine-in
      if (order.tableId) {
        this.tableService.updateTableStatus(order.tableId, 'Available');
      }
      // Record customer spend
      if (order.customerId) {
        this.customerService.recordCustomerOrder(order.customerId, order.total);
      }
    } else if (status === 'Cancelled') {
      if (order.tableId) {
        this.tableService.updateTableStatus(order.tableId, 'Available');
      }
    }

    const updatedList = this.ordersSubject.value.map(o => o.id === orderId ? { ...o, ...updates } : o);
    this.ordersSubject.next(updatedList);
    this.persistOrders();
  }

  updateOrderPayment(orderId: string, method: PaymentMethod, status: PaymentStatus): void {
    const updatedList = this.ordersSubject.value.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          paymentMethod: method,
          paymentStatus: status,
          updatedAt: new Date().toISOString()
        };
      }
      return o;
    });
    this.ordersSubject.next(updatedList);
    this.persistOrders();
  }

  // Toggle individual item ready status in Kitchen (KDS)
  toggleItemKitchenStatus(orderId: string, itemId: string): void {
    const order = this.getOrderById(orderId);
    if (!order) return;

    const updatedItems = order.items.map(i => {
      if (i.id === itemId) {
        return { ...i, isKitchenReady: !i.isKitchenReady };
      }
      return i;
    });

    const allReady = updatedItems.every(i => i.isKitchenReady);
    const newStatus: OrderStatus = allReady ? 'Ready' : order.status === 'Confirmed' ? 'Preparing' : order.status;

    const updatedList = this.ordersSubject.value.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          items: updatedItems,
          status: newStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return o;
    });

    this.ordersSubject.next(updatedList);
    this.persistOrders();
  }

  resetOrders(): void {
    this.ordersSubject.next([...INITIAL_ORDERS]);
    this.persistOrders();
  }
}
