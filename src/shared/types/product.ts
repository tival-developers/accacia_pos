// shared/types.ts
export interface Product {
  _id: string;
  _rev?: string;
  type: 'product';
  name: string;
  normalizedName: string;
  sku: string;        // Unique Stock Keeping Unit
  barcode?: string;
  price: number;
  costPrice: number;  // Essential for profit reporting
  discount?: number;
  category: string;
  categoryId: string; // Link to the specific sub-category
  supplierId: string;
  stockQuantity: number;
  lowStockThreshold: number; // For "Low Stock" alerts
  status: 'active' | 'discontinued';
  metadata: {
    createdAt: string;
    updatedAt: string;
    isDeleted: boolean;
  };
}