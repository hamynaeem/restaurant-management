import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SettingsService } from '../../core/services/settings.service';
import { OrderService } from '../../core/services/order.service';
import { InventoryService } from '../../core/services/inventory.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: () => number;
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar-wrapper" [class.collapsed]="isCollapsed">
      <!-- Brand Header -->
      <div class="sidebar-header d-flex align-items-center justify-content-between p-3">
        <div class="d-flex align-items-center gap-2 overflow-hidden" routerLink="/dashboard" style="cursor: pointer;">
          <div class="brand-icon rounded-3 d-flex align-items-center justify-content-center">
            <i class="bi bi-fire text-white fs-4"></i>
          </div>
          <div class="brand-text" *ngIf="!isCollapsed">
            <h6 class="mb-0 fw-bold text-white tracking-wide">L'AURA POS</h6>
            <span class="badge bg-secondary-subtle text-warning x-small">RESTAURANT ERP</span>
          </div>
        </div>
        <button
          class="btn btn-sm btn-link text-white-50 p-1 toggle-btn d-none d-lg-block"
          (click)="toggleCollapse.emit()"
          title="Toggle Sidebar">
          <i [class]="isCollapsed ? 'bi bi-chevron-right' : 'bi bi-chevron-left'"></i>
        </button>
      </div>

      <!-- Navigation Links -->
      <div class="sidebar-nav-container custom-scrollbar">
        <ul class="nav flex-column gap-1 p-2">
          <li *ngFor="let item of navItems" class="nav-item">
            <a
              *ngIf="canAccess(item.roles)"
              [routerLink]="item.route"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
              class="nav-link d-flex align-items-center rounded-3 px-3 py-2 text-white-50 hover-light"
              [title]="isCollapsed ? item.label : ''">
              <i [class]="'bi ' + item.icon + ' nav-icon fs-5'"></i>
              <span class="nav-label ms-3 flex-grow-1" *ngIf="!isCollapsed">{{ item.label }}</span>
              <span
                *ngIf="!isCollapsed && item.badge && item.badge() > 0"
                class="badge rounded-pill bg-danger x-small ms-2">
                {{ item.badge() }}
              </span>
            </a>
          </li>
        </ul>
      </div>

      <!-- Sidebar Footer User / Logout -->
      <div class="sidebar-footer p-3 border-top border-secondary-subtle mt-auto">
        <div class="d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2 overflow-hidden" *ngIf="!isCollapsed">
            <img
              [src]="currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'"
              alt="Avatar"
              class="rounded-circle border border-warning"
              width="36"
              height="36"
              style="object-fit: cover;" />
            <div class="overflow-hidden">
              <div class="small fw-bold text-white text-truncate">{{ currentUser?.name }}</div>
              <span class="badge bg-warning text-dark x-small">{{ currentUser?.role }}</span>
            </div>
          </div>
          <button
            class="btn btn-sm btn-outline-danger border-0 rounded-circle p-2"
            (click)="logout()"
            title="Log Out">
            <i class="bi bi-box-arrow-right fs-5"></i>
          </button>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar-wrapper {
      width: 260px;
      height: 100vh;
      background-color: var(--rms-sidebar-bg, #1a1a1c);
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.15);
    }
    .sidebar-wrapper.collapsed {
      width: 80px;
    }
    .brand-icon {
      width: 40px;
      height: 40px;
      min-width: 40px;
      background: linear-gradient(135deg, #F28C28 0%, #d86800 100%);
    }
    .nav-link {
      transition: all 0.2s ease;
      color: #9ca3af;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .nav-link:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      transform: translateX(3px);
    }
    .nav-link.active {
      background: linear-gradient(90deg, #F28C28 0%, #ea580c 100%);
      color: #ffffff !important;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(242, 140, 40, 0.35);
    }
    .sidebar-nav-container {
      flex: 1;
      overflow-y: auto;
    }
    .x-small {
      font-size: 0.72rem;
    }
    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.15);
      border-radius: 4px;
    }
  `]
})
export class SidebarComponent {
  @Input() isCollapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  private authService = inject(AuthService);
  private orderService = inject(OrderService);
  private inventoryService = inject(InventoryService);

  get currentUser() {
    return this.authService.currentUser;
  }

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'bi-grid-1x2-fill', route: '/dashboard' },
    { label: 'POS / New Order', icon: 'bi-calculator-fill', route: '/pos', roles: ['Admin', 'Manager', 'Cashier', 'Waiter'] },
    {
      label: 'Orders',
      icon: 'bi-receipt-cutoff',
      route: '/orders',
      badge: () => this.orderService.getOrders().filter(o => o.status === 'Pending' || o.status === 'Confirmed').length
    },
    {
      label: 'Kitchen Display',
      icon: 'bi-tv-fill',
      route: '/kitchen',
      badge: () => this.orderService.getOrders().filter(o => o.status === 'Preparing' || o.status === 'Confirmed').length,
      roles: ['Admin', 'Manager', 'Chef']
    },
    { label: 'Menu Management', icon: 'bi-journal-richtext', route: '/menu', roles: ['Admin', 'Manager'] },
    { label: 'Categories', icon: 'bi-tags-fill', route: '/categories', roles: ['Admin', 'Manager'] },
    { label: 'Tables', icon: 'bi-border-all', route: '/tables', roles: ['Admin', 'Manager', 'Cashier', 'Waiter'] },
    { label: 'Reservations', icon: 'bi-calendar-check-fill', route: '/reservations', roles: ['Admin', 'Manager', 'Cashier', 'Waiter'] },
    { label: 'Customers', icon: 'bi-people-fill', route: '/customers', roles: ['Admin', 'Manager', 'Cashier'] },
    {
      label: 'Inventory',
      icon: 'bi-box-seam-fill',
      route: '/inventory',
      badge: () => this.inventoryService.getLowStockCount(),
      roles: ['Admin', 'Manager']
    },
    { label: 'Suppliers', icon: 'bi-truck', route: '/suppliers', roles: ['Admin', 'Manager'] },
    { label: 'Employees', icon: 'bi-person-badge-fill', route: '/employees', roles: ['Admin', 'Manager'] },
    { label: 'Reports', icon: 'bi-graph-up-arrow', route: '/reports', roles: ['Admin', 'Manager'] },
    { label: 'Settings', icon: 'bi-gear-fill', route: '/settings' }
  ];

  canAccess(roles?: string[]): boolean {
    if (!roles) return true;
    return this.authService.hasRole(roles as any);
  }

  logout(): void {
    this.authService.logout();
    window.location.href = '/auth/login';
  }
}
