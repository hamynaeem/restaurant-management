import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, UserRole } from '../models/user.model';
import { INITIAL_USERS } from './mock-data';

const AUTH_USER_KEY = 'rms_auth_user';
const USERS_KEY = 'rms_all_users';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private usersSubject = new BehaviorSubject<User[]>(this.loadUsers());
  users$ = this.usersSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<User | null>(this.loadStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  constructor() {}

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return !!this.currentUserSubject.value;
  }

  get userRole(): UserRole | null {
    return this.currentUserSubject.value ? this.currentUserSubject.value.role : null;
  }

  private loadUsers(): User[] {
    try {
      const saved = localStorage.getItem(USERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_USERS];
  }

  private loadStoredUser(): User | null {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default logged in user for immediate seamless experience
    return INITIAL_USERS[0]; // Admin by default
  }

  login(email: string, role?: UserRole): boolean {
    const user = this.usersSubject.value.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      this.setUserSession(user);
      return true;
    }
    // Auto-create or login with role
    const newUser: User = {
      id: 'u-' + Date.now(),
      name: email.split('@')[0].toUpperCase(),
      email: email,
      role: role || 'Cashier',
      status: 'Active',
      lastLogin: new Date().toISOString()
    };
    const updatedUsers = [...this.usersSubject.value, newUser];
    this.saveUsers(updatedUsers);
    this.setUserSession(newUser);
    return true;
  }

  switchRole(role: UserRole): void {
    const existing = this.usersSubject.value.find(u => u.role === role);
    if (existing) {
      this.setUserSession(existing);
    } else {
      const dummy: User = {
        id: 'u-' + role.toLowerCase(),
        name: `${role} Demo User`,
        email: `${role.toLowerCase()}@bistrohaven.com`,
        role: role,
        status: 'Active',
        lastLogin: new Date().toISOString()
      };
      this.setUserSession(dummy);
    }
  }

  register(name: string, email: string, role: UserRole = 'Waiter', phone?: string): boolean {
    const exists = this.usersSubject.value.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) return false;

    const newUser: User = {
      id: 'u-' + Date.now(),
      name,
      email,
      role,
      phone,
      status: 'Active',
      lastLogin: new Date().toISOString()
    };

    const updated = [...this.usersSubject.value, newUser];
    this.saveUsers(updated);
    this.setUserSession(newUser);
    return true;
  }

  logout(): void {
    localStorage.removeItem(AUTH_USER_KEY);
    this.currentUserSubject.next(null);
  }

  hasRole(allowedRoles: UserRole[]): boolean {
    if (!this.currentUser) return false;
    if (this.currentUser.role === 'Admin') return true; // Admin has super-access
    return allowedRoles.includes(this.currentUser.role);
  }

  private setUserSession(user: User): void {
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    this.usersSubject.next(users);
  }
}
