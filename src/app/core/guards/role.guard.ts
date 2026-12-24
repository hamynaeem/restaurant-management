import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';
import { ToastService } from '../services/toast.service';

export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const toast = inject(ToastService);

    if (authService.hasRole(allowedRoles)) {
      return true;
    }

    toast.warning(`Access Denied. Required role: ${allowedRoles.join(' or ')}`);
    router.navigate(['/dashboard']);
    return false;
  };
};
