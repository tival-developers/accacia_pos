import type { Product } from "./product";

// src/shared/types.ts
export interface CartItem extends Product {
    quantity: number;
  }