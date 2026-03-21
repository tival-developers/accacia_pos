// models/suppliers.ts

import type { Expense, PaymentEntry } from "../../../shared/types/expenses";


export const createExpenseModel = (data: Partial<Expense>): Expense => {
  const now = new Date().toISOString();
  const payments: PaymentEntry[] = data.payments || [];
  let finalAmount = data.amount || 0;
  let finalPayments = payments;
  if (payments.length > 0) {
    finalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  } else if (finalAmount > 0) {
    // Fallback: If amount exists but payments don't, default to cash
    finalPayments = [{ method: 'cash', amount: finalAmount }];
  }

  return {
    // Generate a unique ID if one isn't provided
    _id: data._id || `Exp_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'expense',
    
    // Core Data with Fallbacks
    title: data.title || '',
    amount: data.amount || 0,
    date: data.date || now.split('T')[0],
    category: data.category || 'other',
    payments: finalPayments,
    supplierId: data.supplierId || '',
    metadata: {
      createdAt: data.metadata?.createdAt || now,
      isDeleted: data.metadata?.isDeleted || false,
      createdBy: data.metadata?.createdBy || 'system',
    },
  };
};