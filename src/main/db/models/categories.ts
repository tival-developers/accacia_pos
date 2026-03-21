import type { Category } from "../../../shared/types/category";


export const createCategoryModel = (data: Partial<Category>): Category => {
  const timestamp = new Date().toISOString();
  const name = data.name?.trim() ?? '';
  
  // Automatic Slug Generation: "Ice Cream" -> "ice-cream"
  const generatedSlug = data.name 
    ? data.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
    : 'unnamed-category';
  return {
    _id: data._id || `cat_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'category',
    name,
    normalizedName: name.toLowerCase(),
    slug: data.slug || generatedSlug,
    parentId: data.parentId || null, // Link to parent
    level: data.level || 0,
    status: data.status || 'active', // Default to active
    metadata: {
      isDeleted: false,
      createdAt: data.metadata?.createdAt || timestamp,
      updatedAt: timestamp
    }
  };
};