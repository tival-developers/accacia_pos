import db from '..';
import type { Order, PaymentEntry } from '../../../shared/types/order'

const getLastOrderSequence = async (): Promise<number> => {
  try {
    // 1. Ensure the index exists for the sort field
    await db.createIndex({
      index: { fields: ['metadata.sequence'] }
    });

    // 2. Query with the typed Generic <Order>
    const result = await db.find({
      selector: { 'metadata.sequence': { $exists: true } },
      sort: [{ 'metadata.sequence': 'desc' }],
      limit: 1 
    })as { docs: Order[] };
    
    // 3. Return the sequence or default to 10000
    return result.docs[0]?.metadata.sequence || 10000;
  } catch (error) {
    console.error("Failed to fetch last sequence:", error);
    return 10000; // Fallback
  }
};
export const createOrderModel = async(data: Partial<Order>): Promise<Order> => {
  const lastSeq = await getLastOrderSequence();
  const newSeq = lastSeq + 1;
  const orderNumber = `ORD-${newSeq.toString().padStart(5, '0')}`
  
  const now = new Date().toISOString()
  const payments: PaymentEntry[] = data.payments || []
  const customerName = data.customerName?.trim() ?? ''
  let finalAmount = data.totalAmount || 0
  let finalPayments = payments
  if (payments.length > 0) {
    finalAmount = payments.reduce((sum, p) => sum + p.amount, 0)
  } else if (finalAmount > 0) {
    // Fallback: If amount exists but payments don't, default to cash
    finalPayments = [{ method: 'cash', amount: finalAmount }]
  }
  return {
    _id: data._id || `ord_${crypto.randomUUID()}`, // Fallback to timestamp if no ID
    orderNumber,
    customerId: data.customerId || '',
    customerName,
    normCustomer: customerName.toLowerCase(),
    type: 'order',
    items: data.items || [],
    totalAmount: data.totalAmount || 0,
    payments: finalPayments,
    paidAmount: data.paidAmount || 0,
    change: data.change || 0,
    date: data.date || now.split('T')[0],
    status: data.status || 'completed',
    metadata: {
      createdAt: data.metadata?.createdAt || now,
      updatedAt: now,
      sequence: newSeq,
      isDeleted: data.metadata?.isDeleted || false,
      createdBy: data.metadata?.createdBy || 'system',
    },
    
  }
}
