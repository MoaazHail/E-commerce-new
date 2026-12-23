import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { NotifyService } from '../../../../../core/services/notify.service';
import { ProfileService } from '../../../../../core/services/profile.service';
import { AddressInput, SavedAddress } from '../../../../../lib/types/user';

export const MAX_ADDRESSES = 5;

type AddressModal =
  | { type: 'none' }
  | { type: 'form'; address: SavedAddress | null }
  | { type: 'delete'; address: SavedAddress };

@Component({
  selector: 'app-address-book',
  standalone: false,
  templateUrl: './address-book.html',
  styleUrl: './address-book.css',
})
export class AddressBook implements OnInit {
  protected profile = inject(ProfileService);
  private _notify = inject(NotifyService);

  readonly max = MAX_ADDRESSES;
  modal = signal<AddressModal>({ type: 'none' });
  saving = signal(false);
  canAdd = computed(() => this.profile.addresses().length < MAX_ADDRESSES);

  ngOnInit(): void {
    this.profile.loadAddresses();
  }

  openAdd() {
    this.modal.set({ type: 'form', address: null });
  }

  openEdit(address: SavedAddress) {
    this.modal.set({ type: 'form', address });
  }

  openDelete(address: SavedAddress) {
    this.modal.set({ type: 'delete', address });
  }

  close() {
    this.modal.set({ type: 'none' });
  }

  save(address: SavedAddress | null, value: AddressInput) {
    const request = address ? this.profile.updateAddress(address._id, value) : this.profile.addAddress(value);
    this.run(request, address ? 'profile.addresses.updated' : 'profile.addresses.added');
  }

  remove(address: SavedAddress) {
    this.run(this.profile.deleteAddress(address._id), 'profile.addresses.deleted');
  }

  makeDefault(address: SavedAddress) {
    this.run(this.profile.setDefaultAddress(address._id), 'profile.addresses.defaultSet');
  }

  private run(request: Observable<unknown>, successKey: string) {
    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this._notify.success(successKey);
        this.close();
      },
      error: (err) => this._notify.apiError(err),
    });
  }
}
