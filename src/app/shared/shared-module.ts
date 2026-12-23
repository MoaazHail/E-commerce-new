import { NgModule } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  EyeOff,
  Eye,
  Inbox,
  KeyRound,
  AtSign,
  LogOut,
  User,
  Search,
  ShoppingBag,
  ShoppingCart,
  Send,
  TriangleAlert,
  Info,
  CircleCheck,
  X,
  Heart,
  MapPin,
  Phone,
  Mail,
  Building2,
  Hash,
  Upload,
  Link,
  Image,
  Languages,
  Settings,
  Truck,
  Globe,
  Facebook,
  Instagram,
  Twitter,
  Save,
  Store,
  Clock,
  PackageCheck,
  Package,
  ChevronsLeft,
  ChevronsRight,
  Minus,
  Plus,
  Trash2,
  Pencil,
  LayoutDashboard,
  ShieldCheck,
  UserPen,
  Star,
  CircleUserRound,
  Lock,
} from 'lucide-angular';
import { AppRoutingModule } from '../app-routing-module';
import { InputField } from './input/input-field';
import { Navbar } from './layout/navbar/navbar';
import { AuthLayout } from './layout/auth-layout/auth-layout';
import { Footer } from './layout/footer/footer';
import { TranslatePipe } from '../core/i18n/translate.pipe';
import { PricePipe } from './pipes/price.pipe';
import { ImageUrlPipe } from './pipes/image-url.pipe';
import { Modal } from './components/modal/modal';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
import { SearchBar } from './components/search-bar/search-bar';
import { ProductCard } from './components/product-card/product-card';
import { Pagination } from './components/pagination/pagination';
import { ProductForm } from './components/product-form/product-form';
import { ShippingAddressDetails } from './components/shipping-address/shipping-address';
import { LanguageSwitcher } from './components/language-switcher/language-switcher';
import { OtpInput } from './components/otp-input/otp-input';
import { AddressForm } from './components/address-form/address-form';

const PIPES = [TranslatePipe, PricePipe, ImageUrlPipe];

/** Reusable building blocks shared by public pages, auth pages and the dashboard. */
const COMPONENTS = [
  Modal,
  ConfirmDialog,
  SearchBar,
  ProductCard,
  Pagination,
  ProductForm,
  ShippingAddressDetails,
  LanguageSwitcher,
  OtpInput,
  AddressForm,
];

@NgModule({
  declarations: [InputField, Navbar, AuthLayout, Footer, ...PIPES, ...COMPONENTS],
  imports: [
    CommonModule,
    LucideAngularModule.pick({
      EyeOff,
      Eye,
      Inbox,
      KeyRound,
      AtSign,
      LogOut,
      User,
      Search,
      ShoppingBag,
      ShoppingCart,
      Send,
      TriangleAlert,
      Info,
      CircleCheck,
      X,
      Heart,
      MapPin,
      Phone,
      Mail,
      Building2,
      Hash,
      Upload,
      Link,
      Image,
      Languages,
      Settings,
      Truck,
      Globe,
      Facebook,
      Instagram,
      Twitter,
      Save,
      Store,
      Clock,
      PackageCheck,
      Package,
      ChevronsLeft,
      ChevronsRight,
      Minus,
      Plus,
      Trash2,
      Pencil,
      LayoutDashboard,
      ShieldCheck,
      UserPen,
      Star,
      CircleUserRound,
      Lock,
    }),
    ReactiveFormsModule,
    AppRoutingModule,
    NgOptimizedImage,
  ],
  exports: [InputField, AuthLayout, Navbar, Footer, ...PIPES, ...COMPONENTS, LucideAngularModule],
})
export class SharedModule {}
