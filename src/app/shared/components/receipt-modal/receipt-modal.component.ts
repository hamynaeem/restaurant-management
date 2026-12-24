import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Order } from '../../../core/models/order.model';
import { SettingsService } from '../../../core/services/settings.service';
import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';

@Component({
  selector: 'app-receipt-modal',
  standalone: true,
  imports: [CommonModule, CurrencyFormatPipe],
  template: `
    <div *ngIf="order" class="modal-backdrop fade show"></div>
    <div *ngIf="order" class="modal fade show d-block" tabindex="-1" role="dialog" aria-modal="true">
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow-lg receipt-card">
          <div class="modal-header border-0 pb-0 justify-content-between">
            <h6 class="modal-title text-muted text-uppercase tracking-wider">
              <i class="bi bi-printer me-1"></i> Guest Receipt
            </h6>
            <button type="button" class="btn-close" (click)="close.emit()"></button>
          </div>

          <div class="modal-body p-4 receipt-printable" id="printable-receipt">
            <!-- Restaurant Header -->
            <div class="text-center mb-3">
              <div class="brand-logo mb-1">
                <i class="bi bi-fire text-primary fs-2"></i>
              </div>
              <h5 class="fw-bold mb-0 text-dark">{{ settings.name }}</h5>
              <div class="text-muted small">{{ settings.tagline }}</div>
              <div class="text-muted small">{{ settings.address }}</div>
              <div class="text-muted small">Tel: {{ settings.phone }}</div>
            </div>

            <div class="receipt-divider"></div>

            <!-- Order Meta -->
            <div class="d-flex justify-content-between small text-muted my-2">
              <span>Order #: <strong class="text-dark">{{ order.orderNumber }}</strong></span>
              <span>{{ order.createdAt | date:'short' }}</span>
            </div>
            <div class="d-flex justify-content-between small text-muted mb-2">
              <span>Type: <strong class="text-dark">{{ order.orderType }}</strong></span>
              <span *ngIf="order.tableNumber">Table: <strong class="text-dark">{{ order.tableNumber }}</strong></span>
            </div>
            <div *ngIf="order.customerName" class="small text-muted mb-2">
              Customer: <strong class="text-dark">{{ order.customerName }}</strong>
            </div>

            <div class="receipt-divider"></div>

            <!-- Items Table -->
            <div class="receipt-items my-3">
              <table class="w-100 small">
                <thead>
                  <tr class="text-muted border-bottom">
                    <th class="text-start pb-1">Item</th>
                    <th class="text-center pb-1">Qty</th>
                    <th class="text-end pb-1">Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let item of order.items" class="border-bottom-dashed">
                    <td class="py-1">
                      <div class="fw-semibold text-dark">{{ item.name }}</div>
                      <div *ngIf="item.notes" class="text-muted x-small italic text-truncate" style="max-width: 140px;">
                        * {{ item.notes }}
                      </div>
                    </td>
                    <td class="text-center py-1 text-muted">{{ item.quantity }}</td>
                    <td class="text-end py-1 text-dark fw-medium">
                      {{ (item.price * item.quantity) | appCurrency }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="receipt-divider"></div>

            <!-- Totals -->
            <div class="receipt-totals small my-2">
              <div class="d-flex justify-content-between text-muted py-1">
                <span>Subtotal</span>
                <span>{{ order.subtotal | appCurrency }}</span>
              </div>
              <div *ngIf="order.discountAmount > 0" class="d-flex justify-content-between text-success py-1">
                <span>Discount ({{ order.discountRate }}%)</span>
                <span>-{{ order.discountAmount | appCurrency }}</span>
              </div>
              <div class="d-flex justify-content-between text-muted py-1">
                <span>Tax ({{ order.taxRate }}%)</span>
                <span>{{ order.taxAmount | appCurrency }}</span>
              </div>
              <div *ngIf="order.serviceCharge > 0" class="d-flex justify-content-between text-muted py-1">
                <span>Service / Delivery</span>
                <span>{{ order.serviceCharge | appCurrency }}</span>
              </div>
              <div class="receipt-divider my-2"></div>
              <div class="d-flex justify-content-between fw-bold fs-5 text-dark py-1">
                <span>TOTAL</span>
                <span class="text-primary">{{ order.total | appCurrency }}</span>
              </div>
              <div class="d-flex justify-content-between small text-muted pt-1">
                <span>Payment:</span>
                <span><strong>{{ order.paymentMethod }}</strong> ({{ order.paymentStatus }})</span>
              </div>
            </div>

            <div class="receipt-divider"></div>

            <!-- Footer Message -->
            <div class="text-center text-muted small mt-3">
              <p class="mb-1 white-space-pre">{{ settings.receiptFooter }}</p>
              <div class="barcode-mock mt-2">
                <i class="bi bi-upc-scan fs-1 text-muted"></i>
              </div>
            </div>
          </div>

          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-outline-secondary btn-sm" (click)="close.emit()">
              Close
            </button>
            <button type="button" class="btn btn-primary btn-sm px-3" (click)="printReceipt()">
              <i class="bi bi-printer-fill me-1"></i> Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .receipt-card {
      border-radius: 12px;
      overflow: hidden;
      background: #ffffff;
    }
    .receipt-divider {
      border-top: 1px dashed #ced4da;
      margin: 8px 0;
    }
    .border-bottom-dashed {
      border-bottom: 1px dashed #e9ecef;
    }
    .x-small {
      font-size: 0.75rem;
    }
    .white-space-pre {
      white-space: pre-line;
    }
    @media print {
      body * {
        visibility: hidden;
      }
      #printable-receipt, #printable-receipt * {
        visibility: visible;
      }
      #printable-receipt {
        position: absolute;
        left: 0;
        top: 0;
        width: 80mm;
      }
    }
  `]
})
export class ReceiptModalComponent {
  @Input() order: Order | null = null;
  @Output() close = new EventEmitter<void>();

  private settingsService = inject(SettingsService);
  get settings() {
    return this.settingsService.currentSettings;
  }

  printReceipt(): void {
    window.print();
  }
}
