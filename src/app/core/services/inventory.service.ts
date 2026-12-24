import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Ingredient, Supplier, StockLog } from '../models/inventory.model';
import { INITIAL_INGREDIENTS, INITIAL_SUPPLIERS } from './mock-data';

const INGREDIENTS_KEY = 'rms_ingredients';
const SUPPLIERS_KEY = 'rms_suppliers';
const STOCK_LOGS_KEY = 'rms_stock_logs';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private ingredientsSubject = new BehaviorSubject<Ingredient[]>(this.loadIngredients());
  ingredients$ = this.ingredientsSubject.asObservable();

  private suppliersSubject = new BehaviorSubject<Supplier[]>(this.loadSuppliers());
  suppliers$ = this.suppliersSubject.asObservable();

  private stockLogsSubject = new BehaviorSubject<StockLog[]>(this.loadStockLogs());
  stockLogs$ = this.stockLogsSubject.asObservable();

  constructor() {}

  private loadIngredients(): Ingredient[] {
    try {
      const saved = localStorage.getItem(INGREDIENTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_INGREDIENTS];
  }

  private loadSuppliers(): Supplier[] {
    try {
      const saved = localStorage.getItem(SUPPLIERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_SUPPLIERS];
  }

  private loadStockLogs(): StockLog[] {
    try {
      const saved = localStorage.getItem(STOCK_LOGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'log-1', ingredientId: 'ing-1', ingredientName: 'Prime Angus Ground Chuck (80/20)', changeType: 'IN', quantity: 20, reason: 'Weekly Scheduled Restock', timestamp: '2026-03-14 09:30', user: 'Admin' },
      { id: 'log-2', ingredientId: 'ing-3', ingredientName: 'Fresh Buffalo Mozzarella & Burrata', changeType: 'OUT', quantity: 4.5, reason: 'Kitchen Prep Shift 1', timestamp: '2026-03-15 11:00', user: 'Chef Gordon' },
      { id: 'log-3', ingredientId: 'ing-6', ingredientName: 'Black Truffle Oil (Italian Grade A)', changeType: 'OUT', quantity: 1.2, reason: 'Fine dining weekend service', timestamp: '2026-03-15 14:15', user: 'Chef Antoine' },
    ];
  }

  private persistIngredients(): void {
    localStorage.setItem(INGREDIENTS_KEY, JSON.stringify(this.ingredientsSubject.value));
  }

  private persistSuppliers(): void {
    localStorage.setItem(SUPPLIERS_KEY, JSON.stringify(this.suppliersSubject.value));
  }

  private persistStockLogs(): void {
    localStorage.setItem(STOCK_LOGS_KEY, JSON.stringify(this.stockLogsSubject.value));
  }

  // --- Ingredient Actions ---
  getIngredients(): Ingredient[] {
    return this.ingredientsSubject.value;
  }

  getLowStockCount(): number {
    return this.ingredientsSubject.value.filter(i => i.quantity <= i.minThreshold).length;
  }

  addIngredient(item: Omit<Ingredient, 'id' | 'lastRestocked'>): Ingredient {
    const id = 'ing-' + Date.now();
    const newIng: Ingredient = {
      ...item,
      id,
      lastRestocked: new Date().toISOString().split('T')[0]
    };
    const updated = [...this.ingredientsSubject.value, newIng];
    this.ingredientsSubject.next(updated);
    this.persistIngredients();

    this.logStock(id, newIng.name, 'IN', newIng.quantity, 'Initial item creation', 'Admin');
    return newIng;
  }

  updateIngredient(id: string, updates: Partial<Ingredient>): void {
    const updated = this.ingredientsSubject.value.map(i => i.id === id ? { ...i, ...updates } : i);
    this.ingredientsSubject.next(updated);
    this.persistIngredients();
  }

  adjustStock(id: string, delta: number, reason: string, user: string = 'Staff'): void {
    const ing = this.ingredientsSubject.value.find(i => i.id === id);
    if (!ing) return;

    const newQty = Math.max(0, Number((ing.quantity + delta).toFixed(2)));
    const changeType = delta > 0 ? 'IN' : 'OUT';

    this.updateIngredient(id, {
      quantity: newQty,
      lastRestocked: delta > 0 ? new Date().toISOString().split('T')[0] : ing.lastRestocked
    });

    this.logStock(id, ing.name, changeType, Math.abs(delta), reason, user);
  }

  deleteIngredient(id: string): void {
    const updated = this.ingredientsSubject.value.filter(i => i.id !== id);
    this.ingredientsSubject.next(updated);
    this.persistIngredients();
  }

  private logStock(ingredientId: string, ingredientName: string, changeType: 'IN' | 'OUT' | 'ADJUSTMENT', quantity: number, reason: string, user: string): void {
    const log: StockLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      ingredientId,
      ingredientName,
      changeType,
      quantity,
      reason,
      timestamp: new Date().toLocaleString(),
      user
    };
    const updated = [log, ...this.stockLogsSubject.value];
    this.stockLogsSubject.next(updated);
    this.persistStockLogs();
  }

  // --- Supplier Actions ---
  getSuppliers(): Supplier[] {
    return this.suppliersSubject.value;
  }

  addSupplier(supplier: Omit<Supplier, 'id'>): Supplier {
    const id = 'sup-' + Date.now();
    const newSup: Supplier = { ...supplier, id };
    const updated = [...this.suppliersSubject.value, newSup];
    this.suppliersSubject.next(updated);
    this.persistSuppliers();
    return newSup;
  }

  updateSupplier(id: string, updates: Partial<Supplier>): void {
    const updated = this.suppliersSubject.value.map(s => s.id === id ? { ...s, ...updates } : s);
    this.suppliersSubject.next(updated);
    this.persistSuppliers();
  }

  deleteSupplier(id: string): void {
    const updated = this.suppliersSubject.value.filter(s => s.id !== id);
    this.suppliersSubject.next(updated);
    this.persistSuppliers();
  }

  resetInventory(): void {
    this.ingredientsSubject.next([...INITIAL_INGREDIENTS]);
    this.suppliersSubject.next([...INITIAL_SUPPLIERS]);
    this.persistIngredients();
    this.persistSuppliers();
  }
}
