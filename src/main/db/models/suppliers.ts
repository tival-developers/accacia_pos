
import type { Supplier } from "../../../shared/types/user";

export const createSupplierModel = (data: Partial<Supplier>): Supplier => {
  const now = new Date().toISOString();

  const name = data.name?.trim() ?? '';
  const code = data.code?.trim() || `SUP-${Date.now()}`; // fallback applied here


  return {
    _id: data._id ?? `supplier_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'supplier',

    // Core fields
    name,
    nameLower: name.toLowerCase(),          // ✅ REQUIRED FOR SEARCH

    code,
    codeLower: code.toLowerCase(),           // ✅ REQUIRED FOR SEARCH

    contactPerson: data.contactPerson ?? '',
    description: data.description ?? '',
    email: data.email ?? '',
    phone: data.phone ?? '',

    status: data.status ?? 'active',

    address: {
      street: data.address?.street ?? '',
      city: data.address?.city ?? '',
    },

    metadata: {
      createdAt: data.metadata?.createdAt ?? now,
      updatedAt: now,
      isDeleted: data.metadata?.isDeleted ?? false,  // ✅ FIXED
    },
  };
};