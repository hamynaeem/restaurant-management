import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-page min-vh-100 d-flex align-items-center justify-content-center p-3">
      <div class="login-card card border-0 shadow-lg rounded-4 overflow-hidden w-100" style="max-width: 900px;">
        <div class="row g-0">
          <!-- Left Brand Panel -->
          <div class="col-lg-5 brand-side d-flex flex-column justify-content-between p-4 p-md-5 text-white">
            <div>
              <div class="brand-badge d-inline-flex align-items-center gap-2 mb-4 px-3 py-2 rounded-pill bg-white bg-opacity-10">
                <i class="bi bi-fire text-warning fs-5"></i>
                <span class="fw-bold tracking-wide">L'AURA RESTAURANT</span>
              </div>
              <h2 class="fw-bold display-6 mb-3">Welcome Back</h2>
              <p class="text-white-50">Enterprise Restaurant ERP, Point-of-Sale & Kitchen Display System.</p>
            </div>

            <div class="quick-roles-card p-3 rounded-3 bg-white bg-opacity-10 mt-4">
              <div class="x-small text-uppercase tracking-wider text-warning fw-bold mb-2">
                <i class="bi bi-lightning-charge-fill me-1"></i> Quick Demo Logins
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button
                  *ngFor="let role of roles"
                  type="button"
                  class="btn btn-sm btn-outline-light rounded-pill px-3 py-1 x-small"
                  (click)="quickLogin(role)">
                  {{ role }}
                </button>
              </div>
            </div>

            <div class="x-small text-white-50 mt-4">
              &copy; 2026 L'AURA Systems. All rights reserved.
            </div>
          </div>

          <!-- Right Form Panel -->
          <div class="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-center bg-white">
            <div class="mb-4">
              <h3 class="fw-bold text-dark mb-1">Sign In to Dashboard</h3>
              <p class="text-muted small">Enter your credentials to access your restaurant operations.</p>
            </div>

            <form (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label class="form-label small fw-semibold text-muted">Email Address</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-envelope text-muted"></i>
                  </span>
                  <input
                    type="email"
                    class="form-control bg-light border-start-0"
                    placeholder="name@restaurant.com"
                    [(ngModel)]="email"
                    name="email"
                    required />
                </div>
              </div>

              <div class="mb-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                  <label class="form-label small fw-semibold text-muted mb-0">Password</label>
                  <a
                    href="javascript:void(0)"
                    class="x-small text-primary text-decoration-none"
                    (click)="showForgotPassword = true">
                    Forgot password?
                  </a>
                </div>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-lock text-muted"></i>
                  </span>
                  <input
                    [type]="showPassword ? 'text' : 'password'"
                    class="form-control bg-light border-start-0 border-end-0"
                    placeholder="••••••••"
                    [(ngModel)]="password"
                    name="password"
                    required />
                  <button
                    type="button"
                    class="input-group-text bg-light border-start-0 text-muted"
                    (click)="showPassword = !showPassword">
                    <i [class]="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label small fw-semibold text-muted">Operational Role</label>
                <select class="form-select bg-light" [(ngModel)]="selectedRole" name="selectedRole">
                  <option *ngFor="let role of roles" [value]="role">{{ role }}</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2 rounded-3 fw-bold mb-3 shadow-sm">
                <i class="bi bi-box-arrow-in-right me-2"></i> Sign In to POS
              </button>
            </form>

            <div class="text-center pt-3 border-top">
              <span class="text-muted small">Need an account? </span>
              <a routerLink="/auth/register" class="small text-primary fw-bold text-decoration-none">
                Register New Staff
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Forgot Password Modal -->
      <div *ngIf="showForgotPassword" class="modal-backdrop fade show"></div>
      <div *ngIf="showForgotPassword" class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content border-0 shadow-lg rounded-4 p-3 text-center">
            <div class="modal-body">
              <div class="mb-3 text-warning fs-1">
                <i class="bi bi-key-fill"></i>
              </div>
              <h5 class="fw-bold mb-2">Reset Password</h5>
              <p class="text-muted small mb-3">Enter your staff email address and we'll send a reset token.</p>
              <input
                type="email"
                class="form-control mb-3"
                placeholder="staff@restaurant.com"
                [(ngModel)]="resetEmail" />
              <div class="d-flex justify-content-center gap-2">
                <button type="button" class="btn btn-light rounded-pill px-3" (click)="showForgotPassword = false">
                  Cancel
                </button>
                <button type="button" class="btn btn-primary rounded-pill px-4" (click)="onResetPassword()">
                  Send Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      background: linear-gradient(135deg, #16171b 0%, #202124 100%);
    }
    .brand-side {
      background: linear-gradient(135deg, #F28C28 0%, #b85d00 100%);
    }
    .brand-badge {
      backdrop-filter: blur(8px);
    }
  `]
})
export class LoginComponent {
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = 'admin@bistrohaven.com';
  password = 'password123';
  showPassword = false;
  selectedRole: UserRole = 'Admin';
  showForgotPassword = false;
  resetEmail = '';

  roles: UserRole[] = ['Admin', 'Manager', 'Cashier', 'Waiter', 'Chef'];

  onSubmit(): void {
    if (!this.email) {
      this.toast.warning('Please enter an email address');
      return;
    }
    const success = this.authService.login(this.email, this.selectedRole);
    if (success) {
      this.toast.success(`Welcome back, ${this.authService.currentUser?.name}!`);
      const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
      this.router.navigateByUrl(returnUrl);
    }
  }

  quickLogin(role: UserRole): void {
    this.authService.switchRole(role);
    this.toast.success(`Logged in instantly as ${role}`);
    this.router.navigate(['/dashboard']);
  }

  onResetPassword(): void {
    if (!this.resetEmail) {
      this.toast.warning('Please enter your email address');
      return;
    }
    this.toast.success(`Password reset instructions sent to ${this.resetEmail}`);
    this.showForgotPassword = false;
    this.resetEmail = '';
  }
}
