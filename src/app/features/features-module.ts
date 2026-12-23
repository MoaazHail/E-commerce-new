import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductDetails } from './public/product-details/product-details';
import {
  BanknoteArrowUp,
  ChartPie,
  ChevronsLeft,
  ChevronsRight,
  Copy,
  CreditCard,
  DollarSign,
  Heart,
  LayoutDashboard,
  LucideAngularModule,
  Minus,
  Package,
  Phone,
  Plus,
  ShoppingCart,
  Smartphone,
  Star,
  Trash2,
  UserRound,
  Users,
} from 'lucide-angular';
import { Cart } from './public/cart/cart';
import { AppRoutingModule } from '../app-routing-module';
import { SharedModule } from '../shared/shared-module';
import { DashboardModule } from './private/dashboard-module';
import { CategoryDetails } from './public/category-details/category-details';
import { NotFound } from './public/not-found/not-found';
import { Contact } from './public/contact/contact';
import { MainLayout } from '../shared/layout/main-layout/main-layout';
import { About } from './public/about/about';
import { Home } from './public/home/home';
import { Skeleton } from '../shared/skeletons/skeleton/skeleton';
import { ReactiveFormsModule } from '@angular/forms';
import { Order } from './public/order/order';
import { CoreModule } from '../core/core-module';
import { Wishlist } from './public/wishlist/wishlist';
import { Profile } from './public/profile/profile';
import { ProfileInfo } from './public/profile/components/profile-info/profile-info';
import { EmailChange } from './public/profile/components/email-change/email-change';
import { PasswordChange } from './public/profile/components/password-change/password-change';
import { AddressBook } from './public/profile/components/address-book/address-book';

@NgModule({
  declarations: [
    Cart,
    Skeleton,
    Home,
    ProductDetails,
    CategoryDetails,
    NotFound,
    Contact,
    MainLayout,
    About,
    Order,
    Wishlist,
    Profile,
    ProfileInfo,
    EmailChange,
    PasswordChange,
    AddressBook,
  ],
  imports: [
    CommonModule,
    LucideAngularModule.pick({
      ShoppingCart,
      Heart,
      Star,
      Trash2,
      Plus,
      Minus,
      Users,
      ChevronsLeft,
      ChevronsRight,
      ChartPie,
      Package,
      LayoutDashboard,
      Smartphone,
      Phone,
      DollarSign,
      UserRound,
      BanknoteArrowUp,
      CreditCard,
      Copy,
    }),
    AppRoutingModule,
    SharedModule,
    DashboardModule,
    ReactiveFormsModule,
    CoreModule,
  ],
  exports: [Home, Cart, ProductDetails],
})
export class FeaturesModule {}
