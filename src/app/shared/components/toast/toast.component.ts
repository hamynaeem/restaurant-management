import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 1100;">
      <div
        *ngFor="let toast of toasts$ | async"
        class="toast show shadow-lg border-0 mb-2 rounded-3 animate__animated animate__fadeInRight"
        [ngClass]="'bg-' + toast.type + ' text-white'"
        role="alert"
        aria-live="assertive"
        aria-atomic="true">
        <div class="d-flex p-3 align-items-center">
          <div class="me-3 fs-4">
            <i *ngIf="toast.type === 'success'" class="bi bi-check-circle-fill"></i>
            <i *ngIf="toast.type === 'danger'" class="bi bi-exclamation-triangle-fill"></i>
            <i *ngIf="toast.type === 'warning'" class="bi bi-exclamation-circle-fill"></i>
            <i *ngIf="toast.type === 'info'" class="bi bi-info-circle-fill"></i>
          </div>
          <div class="flex-grow-1">
            <h6 class="mb-0 fw-bold" *ngIf="toast.title">{{ toast.title }}</h6>
            <div class="small">{{ toast.message }}</div>
          </div>
          <button
            type="button"
            class="btn-close btn-close-white me-1 m-auto"
            (click)="removeToast(toast.id)"
            aria-label="Close"></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .toast {
      min-width: 300px;
      max-width: 400px;
      backdrop-filter: blur(8px);
      transition: all 0.25s ease;
    }
  `]
})
export class ToastComponent {
  private toastService = inject(ToastService);
  toasts$ = this.toastService.toasts$;

  removeToast(id: string): void {
    this.toastService.remove(id);
  }
}
