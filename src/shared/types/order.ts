export type PaymentMethod = 'cash' | 'mpesa' | 'card' | 'bank_transfer'
type orderStatus = 'completed' | 'cancelled' 
export interface PaymentEntry {
  method: PaymentMethod
  amount: number
  reference?: string
}
export interface OrderItem {
  productId: string
  name: string // Store the name in case the product is deleted later
  price: number // Price at the time of sale
  quantity: number
  subtotal: number // price * quantity
}

export interface Order {
  _id: string
  orderNumber?: string
  customerId?: string
  customerName?: string
  normCustomer?: string
  _rev?: string
  type: 'order'
  items: OrderItem[] // The array of embedded items
  totalAmount: number
  payments: PaymentEntry[]
  paidAmount: number
  balance?: number
  change: number
  date?: string;
  status?: orderStatus
  metadata: {
    createdAt?: string;
    updatedAt?: string;
    sequence?: number;
    isDeleted?: boolean;
    createdBy?: string;
  };
}
