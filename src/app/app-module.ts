import {
  inject,
  NgModule,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { SettingsService } from './core/services/settings.service';
import { TranslationService } from './core/i18n/translation.service';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { CoreModule } from './core/core-module';
import { SharedModule } from './shared/shared-module';
import { AuthModule } from './core/auth/auth.module';
import { FeaturesModule } from './features/features-module';
import { provideToastr } from 'ngx-toastr';

@NgModule({
  declarations: [App],
  imports: [BrowserModule, AppRoutingModule, CoreModule, SharedModule, AuthModule, FeaturesModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Apply the saved language (dir / lang / RTL css) and load the global store settings
    provideAppInitializer(() => {
      inject(TranslationService);
      inject(SettingsService).load();
    }),
    provideToastr({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true,
      progressBar: true,
    }),
  ],
  bootstrap: [App],
})
export class AppModule {}
