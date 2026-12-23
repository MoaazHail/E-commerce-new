import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard-layout',
  standalone: false,
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
})
export class DashboardLayout {
  readonly links = [
    { path: '/dashboard', icon: 'layout-dashboard', label: 'dashboard.layout.overview' },
    { path: '/dashboard/orders', icon: 'shopping-cart', label: 'dashboard.layout.orders' },
    { path: '/dashboard/products', icon: 'package', label: 'dashboard.layout.products' },
    { path: '/dashboard/settings', icon: 'settings', label: 'dashboard.layout.settings' },
  ];
}
