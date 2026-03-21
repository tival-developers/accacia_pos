
// shared/types.ts
export interface Category {
  _id: string; // e.g., "cat_electronics"
  _rev?: string;
  type: 'category';
  name: string;
  normalizedName: string;
  slug: string; // URL-friendly name
  parentId: string | null; // null for top-level, ID of parent for sub-categories
  level: number; // 0 for root, 1 for sub, etc.
  status: 'active' | 'inactive'
  metadata: {
    isDeleted: boolean;
    createdAt?: string; // Optional but recommended
    updatedAt?: string;
  };
}