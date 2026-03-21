import type { Customer } from "../../../shared/types/user";


export const createCustomerModel = (data: Partial<Customer>): Customer => {
  const now = new Date().toISOString();
  
  return {
    _id: data._id || `cust_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'customer',
    fullName: data.fullName || "",
    metadata: {
      createdAt: data.metadata?.createdAt || now,
      updatedAt: now,
      isDeleted: data.metadata?.isDeleted || false,
    },
  };
};