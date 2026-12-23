import { NgModule } from '@angular/core';
import { Dashboard } from './dashboard/dashboard';
import { Products } from './products/products';
import { DashboardLayout } from './dashboard-layout/dashboard-layout';
import { Orders } from './orders/orders';
import { CommonModule } from '@angular/common';
import { AppRoutingModule } from '../../app-routing-module';
import { AuthModule } from '../../core/auth/auth.module';
import {
  ChartPie,
  DollarSign,
  Download,
  Ellipsis,
  LayoutDashboard,
  LucideAngularModule,
  Menu,
  Package,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Receipt,
  UserPlus,
  Users,
  Banknote,
  CreditCard,
  LayoutGrid,
  ArrowRight,
} from 'lucide-angular';
import { NgApexchartsModule } from 'ng-apexcharts';
import { OrderPipe } from './dashboard/order.pipe';
import { SharedModule } from '../../shared/shared-module';
import { ReactiveFormsModule } from '@angular/forms';
import { Settings as SettingsPage } from './settings/settings';
import { StatCard } from './dashboard/components/stat-card/stat-card';

@NgModule({
  declarations: [Dashboard, Products, DashboardLayout, Orders, OrderPipe, SettingsPage, StatCard],
  imports: [
    CommonModule,
    AppRoutingModule,
    AuthModule,
    LucideAngularModule.pick({
      ChartPie,
      Package,
      LayoutDashboard,
      DollarSign,
      TrendingUp,
      Download,
      Ellipsis,
      Pencil,
      Plus,
      Menu,
      Trash2,
      TrendingDown,
      RefreshCw,
      Receipt,
      UserPlus,
      Users,
      Banknote,
      CreditCard,
      LayoutGrid,
      ArrowRight,
    }),
    NgApexchartsModule,
    SharedModule,
    ReactiveFormsModule,
  ],
})
export class DashboardModule {}
