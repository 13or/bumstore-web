// src/app/core/services/cart.service.ts
import { Injectable } from '@angular/core';

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private key = 'bumstore_cart';
  private items: CartItem[] = [];

  constructor() {
    const stored = localStorage.getItem(this.key);
    this.items = stored ? JSON.parse(stored) : [];
  }

  getItems() { return this.items; }

  addItem(item: CartItem) {
    const existing = this.items.find(i => i.productId === item.productId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      this.items.push(item);
    }
    this.save();
  }

  removeItem(productId: number) {
    this.items = this.items.filter(i => i.productId !== productId);
    this.save();
  }

  clear() {
    this.items = [];
    this.save();
  }

  getTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  private save() {
    localStorage.setItem(this.key, JSON.stringify(this.items));
  }
}
