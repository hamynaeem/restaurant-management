import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Category, MenuItem } from '../models/menu.model';
import { INITIAL_CATEGORIES, INITIAL_MENU_ITEMS } from './mock-data';

const MENU_KEY = 'rms_menu_items';
const CATEGORIES_KEY = 'rms_categories';

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private categoriesSubject = new BehaviorSubject<Category[]>(this.loadCategories());
  categories$ = this.categoriesSubject.asObservable();

  private menuItemsSubject = new BehaviorSubject<MenuItem[]>(this.loadMenuItems());
  menuItems$ = this.menuItemsSubject.asObservable();

  constructor() {}

  private loadCategories(): Category[] {
    try {
      const saved = localStorage.getItem(CATEGORIES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_CATEGORIES];
  }

  private loadMenuItems(): MenuItem[] {
    try {
      const saved = localStorage.getItem(MENU_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_MENU_ITEMS];
  }

  private persistCategories(): void {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(this.categoriesSubject.value));
  }

  private persistMenuItems(): void {
    localStorage.setItem(MENU_KEY, JSON.stringify(this.menuItemsSubject.value));
  }

  // --- Category Operations ---
  getCategories(): Category[] {
    return this.categoriesSubject.value;
  }

  addCategory(category: Omit<Category, 'id'>): Category {
    const id = 'cat-' + Date.now();
    const newCategory: Category = { ...category, id };
    const updated = [...this.categoriesSubject.value, newCategory];
    this.categoriesSubject.next(updated);
    this.persistCategories();
    return newCategory;
  }

  updateCategory(id: string, updates: Partial<Category>): void {
    const updated = this.categoriesSubject.value.map(c => c.id === id ? { ...c, ...updates } : c);
    this.categoriesSubject.next(updated);
    this.persistCategories();
  }

  deleteCategory(id: string): void {
    const updated = this.categoriesSubject.value.filter(c => c.id !== id);
    this.categoriesSubject.next(updated);
    this.persistCategories();
  }

  // --- Menu Item Operations ---
  getMenuItems(): MenuItem[] {
    return this.menuItemsSubject.value;
  }

  getMenuItemById(id: string): MenuItem | undefined {
    return this.menuItemsSubject.value.find(item => item.id === id);
  }

  addMenuItem(item: Omit<MenuItem, 'id' | 'createdAt'>): MenuItem {
    const id = 'food-' + Date.now();
    const cat = this.categoriesSubject.value.find(c => c.id === item.categoryId);
    const newItem: MenuItem = {
      ...item,
      id,
      categoryName: cat?.name || 'General',
      createdAt: new Date().toISOString()
    };
    const updated = [newItem, ...this.menuItemsSubject.value];
    this.menuItemsSubject.next(updated);
    this.persistMenuItems();
    return newItem;
  }

  updateMenuItem(id: string, updates: Partial<MenuItem>): void {
    if (updates.categoryId) {
      const cat = this.categoriesSubject.value.find(c => c.id === updates.categoryId);
      if (cat) updates.categoryName = cat.name;
    }
    const updated = this.menuItemsSubject.value.map(item => item.id === id ? { ...item, ...updates } : item);
    this.menuItemsSubject.next(updated);
    this.persistMenuItems();
  }

  deleteMenuItem(id: string): void {
    const updated = this.menuItemsSubject.value.filter(item => item.id !== id);
    this.menuItemsSubject.next(updated);
    this.persistMenuItems();
  }

  toggleAvailability(id: string): void {
    const item = this.getMenuItemById(id);
    if (item) {
      this.updateMenuItem(id, { isAvailable: !item.isAvailable });
    }
  }

  resetMenu(): void {
    this.categoriesSubject.next([...INITIAL_CATEGORIES]);
    this.menuItemsSubject.next([...INITIAL_MENU_ITEMS]);
    this.persistCategories();
    this.persistMenuItems();
  }
}
