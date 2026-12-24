import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="modal-backdrop fade show"></div>
    <div *ngIf="isOpen" class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg rounded-4 text-center p-3">
          <div class="modal-body">
            <div class="confirm-icon-wrapper mb-3" [ngClass]="'bg-' + (variant || 'danger') + '-subtle text-' + (variant || 'danger')">
              <i [class]="'bi ' + (icon || 'bi-exclamation-triangle-fill')"></i>
            </div>
            <h5 class="fw-bold mb-2">{{ title || 'Are you sure?' }}</h5>
            <p class="text-muted small mb-4">{{ message || 'This action cannot be undone.' }}</p>
            <div class="d-flex justify-content-center gap-2">
              <button type="button" class="btn btn-light px-3 rounded-pill" (click)="cancel.emit()">
                Cancel
              </button>
              <button
                type="button"
                [class]="'btn btn-' + (variant || 'danger') + ' px-4 rounded-pill fw-semibold'"
                (click)="confirm.emit()">
                {{ confirmText || 'Delete' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-icon-wrapper {
      width: 60px;
      height: 60px;
      margin: 0 auto;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }
  `]
})
export class ConfirmModalComponent {
  @Input() isOpen = false;
  @Input() title = 'Are you sure?';
  @Input() message = 'This action cannot be undone.';
  @Input() confirmText = 'Confirm';
  @Input() variant: 'danger' | 'warning' | 'primary' = 'danger';
  @Input() icon = 'bi-exclamation-triangle-fill';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
