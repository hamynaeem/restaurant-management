import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { RestaurantTable, TableStatus, TableSection } from '../models/table.model';
import { INITIAL_TABLES } from './mock-data';

const TABLES_KEY = 'rms_tables';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private tablesSubject = new BehaviorSubject<RestaurantTable[]>(this.loadTables());
  tables$ = this.tablesSubject.asObservable();

  constructor() {}

  private loadTables(): RestaurantTable[] {
    try {
      const saved = localStorage.getItem(TABLES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_TABLES];
  }

  private persistTables(): void {
    localStorage.setItem(TABLES_KEY, JSON.stringify(this.tablesSubject.value));
  }

  getTables(): RestaurantTable[] {
    return this.tablesSubject.value;
  }

  getTableById(id: string): RestaurantTable | undefined {
    return this.tablesSubject.value.find(t => t.id === id);
  }

  addTable(table: Omit<RestaurantTable, 'id'>): RestaurantTable {
    const id = 'tbl-' + Date.now();
    const newTable: RestaurantTable = { ...table, id };
    const updated = [...this.tablesSubject.value, newTable];
    this.tablesSubject.next(updated);
    this.persistTables();
    return newTable;
  }

  updateTable(id: string, updates: Partial<RestaurantTable>): void {
    const updated = this.tablesSubject.value.map(t => t.id === id ? { ...t, ...updates } : t);
    this.tablesSubject.next(updated);
    this.persistTables();
  }

  updateTableStatus(id: string, status: TableStatus, currentOrderId?: string, assignedWaiter?: string): void {
    this.updateTable(id, {
      status,
      currentOrderId: status === 'Occupied' ? currentOrderId : undefined,
      assignedWaiter: status === 'Available' ? undefined : assignedWaiter
    });
  }

  deleteTable(id: string): void {
    const updated = this.tablesSubject.value.filter(t => t.id !== id);
    this.tablesSubject.next(updated);
    this.persistTables();
  }

  resetTables(): void {
    this.tablesSubject.next([...INITIAL_TABLES]);
    this.persistTables();
  }
}
