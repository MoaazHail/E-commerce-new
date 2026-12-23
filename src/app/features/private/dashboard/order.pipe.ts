import { Pipe, PipeTransform } from '@angular/core';

/** Returns the translation key of the admin order status: {{ order.isDelivered | orderPipe | t }} */
@Pipe({
  name: 'orderPipe',
  standalone: false,
})
export class OrderPipe implements PipeTransform {
  transform(isDelivered: unknown): string {
    return isDelivered ? 'orders.status.completed' : 'orders.status.processing';
  }
}
