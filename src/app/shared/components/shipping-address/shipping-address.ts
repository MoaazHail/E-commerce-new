import { Component, computed, input } from '@angular/core';
import { ShippingAddress } from '../../../lib/types/order';

/** Clear, read-only view of a shipping address (used inside the order modal). */
@Component({
  selector: 'app-shipping-address',
  standalone: false,
  templateUrl: './shipping-address.html',
  styleUrl: './shipping-address.css',
})
export class ShippingAddressDetails {
  address = input<ShippingAddress | undefined | null>(null);

  rows = computed(() => {
    const a = this.address();
    if (!a) return [];
    return [
      { icon: 'building-2', label: 'address.city', value: a.city },
      { icon: 'map-pin', label: 'address.details', value: a.details },
      { icon: 'phone', label: 'address.phone', value: a.phone, href: a.phone ? `tel:${a.phone}` : null },
      { icon: 'hash', label: 'address.postalCode', value: a.postalCode },
    ];
  });
}
