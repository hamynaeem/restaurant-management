import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-route-placeholder',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container-fluid py-4">
      <div class="card rounded-4 shadow-sm border-0 bg-white p-5 text-center mx-auto" style="max-width: 640px;">
        <div
          class="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto mb-4"
          style="width: 72px; height: 72px; background: rgba(242, 140, 40, 0.12);">
          <i [class]="'bi ' + icon + ' fs-1'" style="color: #F28C28;"></i>
        </div>
        <h2 class="fw-bold text-dark mb-2">{{ title }}</h2>
        <p class="text-muted mb-4">{{ description }}</p>
        <div class="d-flex justify-content-center gap-2">
          <a routerLink="/dashboard" class="btn btn-outline-secondary rounded-pill px-4">
            <i class="bi bi-grid-1x2-fill me-2"></i>Dashboard
          </a>
          <a routerLink="/auth/login" class="btn btn-outline-warning text-dark rounded-pill px-4">
            <i class="bi bi-box-arrow-in-right me-2"></i>Sign In
          </a>
        </div>
      </div>
    </div>
  `
})
export class RoutePlaceholderComponent {
  private route = inject(ActivatedRoute);

  title = this.route.snapshot.data['title'] || 'Page Coming Soon';
  icon = this.route.snapshot.data['icon'] || 'bi-tools';
  description =
    this.route.snapshot.data['description'] ||
    'This feature component is not created yet. Replace loadComponent in src/app/app.routes.ts once it is ready.';
}
