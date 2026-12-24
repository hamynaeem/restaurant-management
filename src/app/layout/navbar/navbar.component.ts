import { Component, Output, EventEmitter, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SettingsService } from '../../core/services/settings.service';
import { OrderService } from '../../core/services/order.service';
import { InventoryService } from '../../core/services/inventory.service';
import { ReservationService } from '../../core/services/reservation.service';
import { ToastService } from '../../core/services/toast.service';
import { UserRole } from '../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <header class="navbar navbar-expand bg-white border-bottom shadow-sm px-3 py-2 sticky-top app-navbar">
      <div class="d-flex align-items-center gap-3">
        <!-- Sidebar Toggle Mobile/Desktop -->
        <button
          class="btn btn-outline-secondary btn-sm rounded-circle d-flex align-items-center justify-content-center toggle-mobile-btn"
          (click)="toggleSidebar.emit()"
          title="Toggle Navigation">
          <i class="bi bi-list fs-5"></i>
        </button>

        <!-- Search Bar -->
        <div class="search-box position-relative d-none d-md-block">
          <i class="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
          <input
            type="text"
            class="form-control form-control-sm ps-5 rounded-pill bg-light border-0 search-input"
            placeholder="Search orders, menu, customer..."
            [(ngModel)]="searchQuery"
            (keyup.enter)="onSearch()" />
        </div>
      </div>

      <!-- Right Header Actions -->
      <div class="ms-auto d-flex align-items-center gap-3">
        <!-- Clock & Date -->
        <div class="d-none d-xl-flex flex-column text-end pe-2 border-end">
          <div class="fw-bold small text-dark">{{ currentTime | date:'hh:mm:ss a' }}</div>
          <div class="text-muted x-small">{{ currentTime | date:'fullDate' }}</div>
        </div>

        <!-- Role Switcher Pill (Quick perspective toggle) -->
        <div class="dropdown">
          <button
            class="btn btn-sm btn-outline-warning text-dark dropdown-toggle rounded-pill px-3 py-1 fw-medium d-flex align-items-center gap-1"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            (click)="roleMenuOpen = !roleMenuOpen">
            <i class="bi bi-shield-check text-warning"></i>
            <span>Role: <strong>{{ currentUser?.role }}</strong></span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 mt-2" [class.show]="roleMenuOpen">
            <li class="dropdown-header text-uppercase x-small fw-bold">Switch Role View</li>
            <li *ngFor="let role of availableRoles">
              <button
                class="dropdown-item d-flex align-items-center justify-content-between py-2"
                [class.active]="currentUser?.role === role"
                (click)="switchUserRole(role)">
                <span>{{ role }}</span>
                <i *ngIf="currentUser?.role === role" class="bi bi-check-lg"></i>
              </button>
            </li>
          </ul>
        </div>

        <!-- Dark / Light Theme Toggle -->
        <button
          class="btn btn-sm btn-light rounded-circle theme-toggle-btn border shadow-none"
          (click)="toggleTheme()"
          [title]="(isDarkMode$ | async) ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
          <i [class]="(isDarkMode$ | async) ? 'bi bi-sun-fill text-warning fs-6' : 'bi bi-moon-stars-fill text-dark fs-6'"></i>
        </button>

        <!-- Notification Bell -->
        <div class="dropdown">
          <button
            class="btn btn-sm btn-light rounded-circle position-relative border shadow-none"
            type="button"
            (click)="notifMenuOpen = !notifMenuOpen"
            title="Notifications">
            <i class="bi bi-bell-fill fs-6 text-secondary"></i>
            <span
              *ngIf="notificationCount > 0"
              class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-light">
              {{ notificationCount }}
            </span>
          </button>
          <div
            class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 p-0 notif-dropdown mt-2"
            [class.show]="notifMenuOpen"
            style="width: 320px;">
            <div class="p-3 border-bottom d-flex justify-content-between align-items-center bg-light rounded-top-3">
              <h6 class="mb-0 fw-bold">Live Notifications</h6>
              <span class="badge bg-primary rounded-pill">{{ notificationCount }} New</span>
            </div>
            <div class="notif-list py-1" style="max-height: 280px; overflow-y: auto;">
              <a
                *ngFor="let n of notifications"
                class="dropdown-item p-3 border-bottom d-flex align-items-start gap-2 text-wrap"
                (click)="notifMenuOpen = false; router.navigate([n.route])">
                <i [class]="'bi ' + n.icon + ' text-' + n.type + ' fs-5 mt-1'"></i>
                <div>
                  <div class="fw-semibold small text-dark">{{ n.title }}</div>
                  <div class="text-muted x-small">{{ n.message }}</div>
                  <div class="text-muted xx-small mt-1">{{ n.time }}</div>
                </div>
              </a>
              <div *ngIf="notifications.length === 0" class="text-center p-3 text-muted small">
                No active notifications
              </div>
            </div>
            <div class="p-2 text-center border-top bg-light rounded-bottom-3">
              <small class="text-muted">All systems normal</small>
            </div>
          </div>
        </div>

        <!-- User Profile Dropdown -->
        <div class="dropdown">
          <div
            class="d-flex align-items-center gap-2 cursor-pointer"
            (click)="userMenuOpen = !userMenuOpen"
            style="cursor: pointer;">
            <img
              [src]="currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'"
              alt="Avatar"
              class="rounded-circle border border-2 border-warning"
              width="36"
              height="36"
              style="object-fit: cover;" />
            <div class="d-none d-lg-block text-start">
              <div class="small fw-bold text-dark text-truncate" style="max-width: 120px;">{{ currentUser?.name }}</div>
              <div class="text-muted x-small">{{ currentUser?.role }}</div>
            </div>
            <i class="bi bi-chevron-down text-muted small d-none d-lg-block"></i>
          </div>
          <ul
            class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 mt-2"
            [class.show]="userMenuOpen">
            <li class="px-3 py-2 border-bottom">
              <div class="fw-bold">{{ currentUser?.name }}</div>
              <div class="small text-muted">{{ currentUser?.email }}</div>
            </li>
            <li>
              <a class="dropdown-item py-2" (click)="userMenuOpen = false; router.navigate(['/settings'])">
                <i class="bi bi-gear me-2"></i> Settings & Profile
              </a>
            </li>
            <li>
              <a class="dropdown-item py-2" (click)="userMenuOpen = false; router.navigate(['/reports'])">
                <i class="bi bi-bar-chart me-2"></i> Sales Analytics
              </a>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li>
              <a class="dropdown-item py-2 text-danger" (click)="logout()">
                <i class="bi bi-box-arrow-right me-2"></i> Sign Out
              </a>
            </li>
          </ul>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .app-navbar {
      height: 64px;
      z-index: 999;
      background-color: var(--rms-card-bg, #ffffff) !important;
    }
    .search-input {
      width: 280px;
      transition: width 0.3s ease;
    }
    .search-input:focus {
      width: 360px;
      background-color: #ffffff !important;
      box-shadow: 0 0 0 0.25rem rgba(242, 140, 40, 0.25);
    }
    .toggle-mobile-btn, .theme-toggle-btn {
      width: 36px;
      height: 36px;
    }
    .x-small {
      font-size: 0.75rem;
    }
    .xx-small {
      font-size: 0.65rem;
    }
    .notif-dropdown {
      position: absolute;
    }
  `]
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Output() toggleSidebar = new EventEmitter<void>();

  private authService = inject(AuthService);
  private settingsService = inject(SettingsService);
  private orderService = inject(OrderService);
  private inventoryService = inject(InventoryService);
  private reservationService = inject(ReservationService);
  private toast = inject(ToastService);
  public router = inject(Router);

  searchQuery = '';
  currentTime = new Date();
  private timer: any;

  roleMenuOpen = false;
  notifMenuOpen = false;
  userMenuOpen = false;

  availableRoles: UserRole[] = ['Admin', 'Manager', 'Cashier', 'Waiter', 'Chef'];

  isDarkMode$ = this.settingsService.isDarkMode$;

  get currentUser() {
    return this.authService.currentUser;
  }

  get notificationCount(): number {
    return this.notifications.length;
  }

  get notifications() {
    const list: any[] = [];
    const pendingOrders = this.orderService.getOrders().filter(o => o.status === 'Pending' || o.status === 'Confirmed');
    if (pendingOrders.length > 0) {
      list.push({
        title: 'New Orders Pending',
        message: `${pendingOrders.length} orders awaiting preparation`,
        type: 'warning',
        icon: 'bi-bell-fill',
        route: '/orders',
        time: 'Just now'
      });
    }

    const lowStock = this.inventoryService.getLowStockCount();
    if (lowStock > 0) {
      list.push({
        title: 'Low Stock Alert',
        message: `${lowStock} ingredients reached reorder threshold`,
        type: 'danger',
        icon: 'bi-exclamation-triangle-fill',
        route: '/inventory',
        time: 'Active'
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const todayRes = this.reservationService.getReservations().filter(r => r.date === today && r.status === 'Confirmed');
    if (todayRes.length > 0) {
      list.push({
        title: "Today's Bookings",
        message: `${todayRes.length} confirmed reservations today`,
        type: 'info',
        icon: 'bi-calendar-event-fill',
        route: '/reservations',
        time: 'Today'
      });
    }

    return list;
  }

  ngOnInit(): void {
    this.timer = setInterval(() => {
      this.currentTime = new Date();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  toggleTheme(): void {
    this.settingsService.toggleTheme();
    const isDark = this.settingsService.currentSettings.theme === 'dark';
    this.toast.info(`Switched to ${isDark ? 'Dark' : 'Light'} Mode`);
  }

  switchUserRole(role: UserRole): void {
    this.authService.switchRole(role);
    this.roleMenuOpen = false;
    this.toast.success(`Active user switched to: ${role}`);
  }

  onSearch(): void {
    if (!this.searchQuery.trim()) return;
    this.router.navigate(['/orders'], { queryParams: { q: this.searchQuery.trim() } });
    this.searchQuery = '';
  }

  logout(): void {
    this.userMenuOpen = false;
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
