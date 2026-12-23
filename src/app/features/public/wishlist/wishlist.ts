import { Component, inject, OnInit } from '@angular/core';
import { WishlistService } from '../../../core/services/wishlist.service';

@Component({
  selector: 'app-wishlist',
  standalone: false,
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css',
})
export class Wishlist implements OnInit {
  protected wishlist = inject(WishlistService);

  ngOnInit(): void {
    this.wishlist.load();
  }
}
