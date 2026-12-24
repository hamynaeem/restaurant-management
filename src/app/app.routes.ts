import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

const loadPlaceholder = () =>
  import('./shared/components/route-placeholder/route-placeholder.component').then(
    m => m.RoutePlaceholderComponent
  );

export const routes: Routes = [
  // Authentication routes
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/authentication/login/login.component').then(m => m.LoginComponent),
        title: "Sign In | L'AURA POS"
      },
      {
        path: 'register',
        // TODO: Replace with feature component when created:
        // () => import('./features/authentication/register/register.component').then(m => m.RegisterComponent)
        loadComponent: loadPlaceholder,
        data: {
          title: 'Register New Staff',
          icon: 'bi-person-plus-fill',
          description:
            'Staff registration component placeholder — replace loadComponent in src/app/app.routes.ts when RegisterComponent is created.'
        },
        title: "Register | L'AURA POS"
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  // Main authenticated application shell
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        // TODO: Replace with feature component when created:
        // () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Dashboard', icon: 'bi-grid-1x2-fill' },
        title: "Dashboard | L'AURA POS"
      },
      {
        path: 'pos',
        canActivate: [roleGuard(['Admin', 'Manager', 'Cashier', 'Waiter'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/pos/pos.component').then(m => m.PosComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'POS / New Order', icon: 'bi-calculator-fill' },
        title: "POS / New Order | L'AURA POS"
      },
      {
        path: 'orders',
        // TODO: Replace with feature component when created:
        // () => import('./features/orders/orders.component').then(m => m.OrdersComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Orders', icon: 'bi-receipt-cutoff' },
        title: "Orders | L'AURA POS"
      },
      {
        path: 'kitchen',
        canActivate: [roleGuard(['Admin', 'Manager', 'Chef'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/kitchen/kitchen.component').then(m => m.KitchenComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Kitchen Display', icon: 'bi-tv-fill' },
        title: "Kitchen Display | L'AURA POS"
      },
      {
        path: 'menu',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/menu/menu.component').then(m => m.MenuComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Menu Management', icon: 'bi-journal-richtext' },
        title: "Menu Management | L'AURA POS"
      },
      {
        path: 'categories',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/categories/categories.component').then(m => m.CategoriesComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Categories', icon: 'bi-tags-fill' },
        title: "Categories | L'AURA POS"
      },
      {
        path: 'tables',
        canActivate: [roleGuard(['Admin', 'Manager', 'Cashier', 'Waiter'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/tables/tables.component').then(m => m.TablesComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Tables', icon: 'bi-border-all' },
        title: "Tables | L'AURA POS"
      },
      {
        path: 'reservations',
        canActivate: [roleGuard(['Admin', 'Manager', 'Cashier', 'Waiter'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/reservations/reservations.component').then(m => m.ReservationsComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Reservations', icon: 'bi-calendar-check-fill' },
        title: "Reservations | L'AURA POS"
      },
      {
        path: 'customers',
        canActivate: [roleGuard(['Admin', 'Manager', 'Cashier'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/customers/customers.component').then(m => m.CustomersComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Customers', icon: 'bi-people-fill' },
        title: "Customers | L'AURA POS"
      },
      {
        path: 'inventory',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/inventory/inventory.component').then(m => m.InventoryComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Inventory', icon: 'bi-box-seam-fill' },
        title: "Inventory | L'AURA POS"
      },
      {
        path: 'suppliers',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/suppliers/suppliers.component').then(m => m.SuppliersComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Suppliers', icon: 'bi-truck' },
        title: "Suppliers | L'AURA POS"
      },
      {
        path: 'employees',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/employees/employees.component').then(m => m.EmployeesComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Employees', icon: 'bi-person-badge-fill' },
        title: "Employees | L'AURA POS"
      },
      {
        path: 'reports',
        canActivate: [roleGuard(['Admin', 'Manager'])],
        // TODO: Replace with feature component when created:
        // () => import('./features/reports/reports.component').then(m => m.ReportsComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Reports', icon: 'bi-graph-up-arrow' },
        title: "Reports | L'AURA POS"
      },
      {
        path: 'settings',
        // TODO: Replace with feature component when created:
        // () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
        loadComponent: loadPlaceholder,
        data: { title: 'Settings', icon: 'bi-gear-fill' },
        title: "Settings | L'AURA POS"
      }
    ]
  },

  // Wildcard fallback
  { path: '**', redirectTo: 'dashboard' }
];
