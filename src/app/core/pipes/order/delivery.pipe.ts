import { Pipe, PipeTransform } from '@angular/core';

/** Returns the translation key of the order status: {{ order.isDelivered | delivery | t }} */
@Pipe({
  name: 'delivery',
  standalone: false,
})
export class DeliveryPipe implements PipeTransform {
  transform(isDelivered: boolean): string {
    return isDelivered ? 'orders.status.delivered' : 'orders.status.processing';
  }
}
