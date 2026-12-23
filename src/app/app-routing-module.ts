import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Cart } from './features/public/cart/cart';
import { Home } from './features/public/home/home';
import { guestGuard, userGuard } from './core/guards/auth.guard';
import { ProductDetails } from './features/public/product-details/product-details';
import { CategoryDetails } from './features/public/category-details/category-details';
import { NotFound } from './features/public/not-found/not-found';
import { Contact } from './features/public/contact/contact';
import { MainLayout } from './shared/layout/main-layout/main-layout';
import { About } from './features/public/about/about';
import { Order } from './features/public/order/order';
import { Wishlist } from './features/public/wishlist/wishlist';
import { Profile } from './features/public/profile/profile';

const routes: Routes = [
  // Use empty string for the default landing page
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', component: Home, pathMatch: 'full' },
      { path: 'cart', component: Cart, pathMatch: 'full' },
      { path: 'products/:id', component: ProductDetails, pathMatch: 'full' },
      { path: 'category/:id', component: CategoryDetails, pathMatch: 'full' },
      { path: 'contact', component: Contact, pathMatch: 'full' },
      { path: 'about', component: About, pathMatch: 'full' },
      { path: 'orders', component: Order, pathMatch: 'full', canActivate: [userGuard] },
      { path: 'wishlist', component: Wishlist, pathMatch: 'full', canActivate: [userGuard] },
      { path: 'profile', component: Profile, pathMatch: 'full', canActivate: [userGuard] },
    ],
  },

  // Auth
  {
    path: 'auth',
    canActivate: [guestGuard], // logged-in users can't open login / register
    canActivateChild: [guestGuard],
    loadChildren: () => import('./core/auth/auth-routing-module').then((m) => m.AuthRouteModule),
  },

  // Dashboard
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./features/private/dashboard-routing-module').then((m) => m.DashboardRouteModule),
  },

  // Optional: Redirect any unknown paths back to home
  // or a NotFound component
  { path: '**', component: NotFound },
];

@NgModule({
  // useHash: false is standard for modern web apps
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
