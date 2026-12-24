import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { ToastComponent } from '../../shared/components/toast/toast.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, NavbarComponent, ToastComponent],
  template: `
    <div class="app-layout d-flex min-vh-100">
      <!-- Sidebar Navigation -->
      <app-sidebar [isCollapsed]="isSidebarCollapsed" (toggleCollapse)="toggleSidebar()"></app-sidebar>

      <!-- Main Content Area -->
      <div class="main-wrapper d-flex flex-column flex-grow-1 min-vw-0">
        <!-- Top Navbar -->
        <app-navbar (toggleSidebar)="toggleSidebar()"></app-navbar>

        <!-- Route Content Container -->
        <main class="page-content flex-grow-1 p-3 p-lg-4">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Global Toast Container -->
      <app-toast></app-toast>
    </div>
  `,
  styles: [`
    .app-layout {
      background-color: var(--rms-bg, #F5F6F8);
      color: var(--rms-text, #202124);
      transition: background-color 0.25s ease, color 0.25s ease;
    }
    .main-wrapper {
      min-height: 100vh;
      overflow-x: hidden;
    }
    .page-content {
      background-color: transparent;
      max-width: 1600px;
      margin: 0 auto;
      width: 100%;
    }
  `]
})
export class MainLayoutComponent {
  isSidebarCollapsed = false;

  toggleSidebar(): void {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }
}
