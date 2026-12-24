export type UserRole = 'Admin' | 'Manager' | 'Cashier' | 'Waiter' | 'Chef';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  token?: string;
}
