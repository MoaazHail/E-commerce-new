import { Component, computed, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ProfileService } from '../../../core/services/profile.service';

export type ProfileTab = 'info' | 'email' | 'password' | 'addresses';

const TABS: { id: ProfileTab; icon: string; label: string }[] = [
  { id: 'info', icon: 'user-pen', label: 'profile.tabs.info' },
  { id: 'email', icon: 'mail', label: 'profile.tabs.email' },
  { id: 'password', icon: 'lock', label: 'profile.tabs.password' },
  { id: 'addresses', icon: 'map-pin', label: 'profile.tabs.addresses' },
];

/** /profile?tab=info|email|password|addresses */
@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _profile = inject(ProfileService);
  protected auth = inject(AuthService);

  readonly tabs = TABS;

  private _tabParam = toSignal(this._route.queryParamMap.pipe(map((p) => p.get('tab'))));
  activeTab = computed<ProfileTab>(() => {
    const tab = this._tabParam();
    return TABS.some((t) => t.id === tab) ? (tab as ProfileTab) : 'info';
  });

  fullName = computed(() => {
    const n = this.auth.currentUser()?.nameDetails;
    return [n?.firstName, n?.lastName].filter(Boolean).join(' ');
  });

  ngOnInit(): void {
    // Fresh data from the server (also fills the address book)
    this._profile.getMe().subscribe({ error: () => {} });
  }

  selectTab(tab: ProfileTab) {
    this._router.navigate([], { relativeTo: this._route, queryParams: { tab }, replaceUrl: true });
  }
}
