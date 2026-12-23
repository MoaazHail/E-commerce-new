import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { Products } from './products/products';
import { DashboardLayout } from './dashboard-layout/dashboard-layout';
import { Orders } from './orders/orders';
import { adminGuard } from '../../core/guards/auth.guard';
import { Settings } from './settings/settings';

const routes: Routes = [
  // Use empty string for the default landing page
  {
    path: '',
    component: DashboardLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', component: Dashboard, pathMatch: 'full' },
      { path: 'products', component: Products, pathMatch: 'full' },
      { path: 'orders', component: Orders, pathMatch: 'full' },
      { path: 'settings', component: Settings, pathMatch: 'full' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardRouteModule {}
