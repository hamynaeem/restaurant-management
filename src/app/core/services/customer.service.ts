import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Customer, CustomerTier } from '../models/customer.model';
import { INITIAL_CUSTOMERS } from './mock-data';

const CUSTOMERS_KEY = 'rms_customers';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private customersSubject = new BehaviorSubject<Customer[]>(this.loadCustomers());
  customers$ = this.customersSubject.asObservable();

  constructor() {}

  private loadCustomers(): Customer[] {
    try {
      const saved = localStorage.getItem(CUSTOMERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_CUSTOMERS];
  }

  private persistCustomers(): void {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(this.customersSubject.value));
  }

  getCustomers(): Customer[] {
    return this.customersSubject.value;
  }

  getCustomerById(id: string): Customer | undefined {
    return this.customersSubject.value.find(c => c.id === id);
  }

  addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'loyaltyPoints' | 'totalOrders' | 'totalSpent' | 'tier'>): Customer {
    const id = 'cust-' + Date.now();
    const newCustomer: Customer = {
      ...customer,
      id,
      tier: 'Regular',
      loyaltyPoints: 10,
      totalOrders: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString()
    };
    const updated = [newCustomer, ...this.customersSubject.value];
    this.customersSubject.next(updated);
    this.persistCustomers();
    return newCustomer;
  }

  updateCustomer(id: string, updates: Partial<Customer>): void {
    const updated = this.customersSubject.value.map(c => c.id === id ? { ...c, ...updates } : c);
    this.customersSubject.next(updated);
    this.persistCustomers();
  }

  recordCustomerOrder(customerId: string, orderTotal: number): void {
    const customer = this.getCustomerById(customerId);
    if (!customer) return;

    const newTotalSpent = customer.totalSpent + orderTotal;
    const newTotalOrders = customer.totalOrders + 1;
    const pointsEarned = Math.floor(orderTotal);
    const newPoints = customer.loyaltyPoints + pointsEarned;

    let tier: CustomerTier = 'Regular';
    if (newTotalSpent > 1200) tier = 'VIP';
    else if (newTotalSpent > 600) tier = 'Gold';
    else if (newTotalSpent > 300) tier = 'Silver';
    else if (newTotalSpent > 100) tier = 'Bronze';

    this.updateCustomer(customerId, {
      totalSpent: Number(newTotalSpent.toFixed(2)),
      totalOrders: newTotalOrders,
      loyaltyPoints: newPoints,
      tier,
      lastVisit: new Date().toISOString().split('T')[0]
    });
  }

  deleteCustomer(id: string): void {
    const updated = this.customersSubject.value.filter(c => c.id !== id);
    this.customersSubject.next(updated);
    this.persistCustomers();
  }

  resetCustomers(): void {
    this.customersSubject.next([...INITIAL_CUSTOMERS]);
    this.persistCustomers();
  }
}
