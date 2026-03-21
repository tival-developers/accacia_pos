export type PaymentMethod = 'cash' | 'mpesa' | 'card' | 'bank_transfer';
export interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}
export interface Expense {
    _id: string;
    _rev?: string;
    type: 'expense';
    title: string;
    amount: number;
    date: string; // ISO format
    category: 'rent' | 'utilities' | 'marketing' | 'maintenance'| 'supplier' |'salary'| 'other';
    payments: PaymentEntry[];
    supplierId?: string; // Optional: Link to a supplier if the expense was a bill from them

    metadata: {
      createdAt: string;
      isDeleted: boolean;
      createdBy?: string;
    };
  }