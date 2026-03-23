import ItemCart from '@/components/custom-home/cartitem'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useCartStore } from '@/hooks/cart'
import Price from '@/lib/format'
import { Banknote, CreditCard, Plus, Smartphone, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Order, OrderItem } from 'src/shared/types/order'
import { useAuthStore } from '@/hooks/authStore'
import { useInventory } from '@/hooks/products'

interface CheckoutProps {
  onBack: () => void
  onPaymentSuccess: () => void
}

export interface PaymentEntry {
  method: 'cash' | 'mpesa' | 'card' | 'bank_transfer'
  amount: number
  reference?: string
}
export default function CheckoutPage({
  onBack,
}: //onPaymentSuccess,
CheckoutProps) {
  const { items, clearCart, selectedCustomer } = useCartStore()
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const [payments, setPayments] = useState<PaymentEntry[]>([])
  const [currentAmount, setCurrentAmount] = useState<number>(0)
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null)
  const [currentMethod, setCurrentMethod] =
    useState<PaymentEntry['method']>('cash')
  const [isSaving, setIsSaving] = useState(false)
  const { currentUser } = useAuthStore()
  const refreshInventory = useInventory((state) => state.refreshInventory)

  


  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index))
  }
  const mainAmount = total
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const remainingToAllocate = Math.max(0, total - totalPaid)
  const changeDue = Math.max(0, totalPaid - total)
  const addPaymentRow = () => {
    if (currentAmount <= 0) return
    setPayments([...payments, { method: currentMethod, amount: currentAmount }])
    setCurrentAmount(0)
  }

  const handleNumberClick = (num: string) => {
    if (remainingToAllocate === 0) return
    if (num === '⌫') {
      setCurrentAmount((prev) => Number(String(prev).slice(0, -1) || 0))
      return
    }

    if (num === 'Cancel') {
      setCurrentAmount(0)
      return
    }

    if (num === '.') {
      return // prevent decimal duplication for now
    }

    setCurrentAmount((prev) => Number(`${prev}${num}`))
  }

  const keypadButtons = [
    '1',
    '2',
    '3',
    '4',
    '5',
    '6',
    '7',
    '8',
    '9',
    '00',
    '0',
    '⌫',
    '.',
    'Cancel',
  ]
  const HandleConfirmPayment = async () => {
    if (items.length === 0) return
    if (totalPaid < total) {
      alert('Payment not completed')
      return
    }
    // 1. Calculate totals based on your Cart items
    const subtotalSum = total
    const taxAmount = 0 // Keeping your fixed tax for now
    const finalTotal = subtotalSum + taxAmount

    // 2. Map items to match the 'OrderItem' interface
    const formattedItems: OrderItem[] = items.map((item) => ({
      productId: item._id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity, // Required by OrderItem interface
    }))

    // 3. Build the order object to match the 'Order' interface
    // Note: We omit _id and createdAt here if your createOrderModel factory adds them

    try {
      if (isSaving) return
      setIsSaving(true)
      // 1. Determine final payments
      let finalPayments = [...payments]

      // If no breakdown was added, assume the whole amount is 'cash'
      if (finalPayments.length === 0 && mainAmount > 0) {
        finalPayments = [
          {
            method: 'cash',
            amount: mainAmount,
          },
        ]
      }

      const orderData: Partial<Order> = {
        type: 'order',
        items: formattedItems,
        totalAmount: finalTotal,
        payments: finalPayments,
        paidAmount: totalPaid,
        balance: remainingToAllocate, // If > 0, it's debt. If 0, it's paid.
        change: changeDue,
        customerId: selectedCustomer?._id,
        customerName: selectedCustomer?.fullName,
        metadata: {
          createdBy: currentUser?.fullname,
        },
      }
      console.log(orderData)
      const response = await window.api.orders.save(orderData)

      if (!response.success || !response.order) {
        toast('Order has not been created')
        return
      }

      if (response.success && response.order) {
        toast('Order has been created')
        const dbResult = response.order
        console.log('Full response object:', dbResult)
        setReceiptOrder(dbResult)
        await refreshInventory();
      }

      if (response.success) {
        clearCart()

        //selectedCustomer:{null}
        setPayments([])
        setCurrentAmount(0)
      }
    } catch (err) {
      console.error('IPC Communication Error:', err)
    } finally {
      setIsSaving(false)
    }
  }
  // print receipt
  useEffect(() => {
    if (!receiptOrder) return

    const printReceipt = async () => {
      try {
        const result = await window.api.orders.printOrder(receiptOrder)
        if (result.success) {
          toast.success('Receipt printed!')
          setReceiptOrder(null) // Clear after printing to prevent loop
        } else {
          toast.error('Printer error: ' + result.error)
        }
      } catch (err) {
        console.error('Fatal print error:', err)
      }
    }

    printReceipt()
  }, [receiptOrder]) // This will fire exactly once when receiptOrder is set
  return (
    <div className='min-h-screen bg-gray-100 p-6 w-full'>
      <div className='grid grid-cols-2 gap-6 w-full max-w-6xl'>
        {/* LEFT PANEL */}
        <div className='bg-white rounded-2xl shadow-md p-6 flex flex-col justify-between'>
          <div>
            <div className='rounded-2xl bg-green-600 p-2.5 mb-2'>
              <button onClick={onBack} className='mb-4 text-sm text-white'>
                ← Back to Cart
              </button>
              <h1 className='text-2xl font-bold text-white '>Checkout Cart</h1>
              <div className='p-4  flex items-center justify-between shrink-0'>
                <h2>{selectedCustomer?.fullName}</h2>
                <Button
                  className='text-red-600 bg-white hover:text-red-500'
                  onClick={() => clearCart()}
                >
                  Clear
                </Button>
              </div>
            </div>

            <div>
              {/* 1. Header: Fixed height */}

              <div className='flex-1 overflow-y-auto p-2 space-y-4'>
                {items.length > 0 ? (
                  items.map((item, i) => (
                    <div key={i}>
                      <ItemCart
                        name={item.name}
                        price={item.price}
                        quantity={item.quantity}
                        discount={item.discount}
                        _id={item._id}
                      />
                    </div>
                  ))
                ) : (
                  <div className='h-full flex items-center justify-center text-muted-foreground text-sm italic'>
                    Cart is empty
                  </div>
                )}
              </div>

              {/* 3. Footer (Totals & Actions): Always at the bottom */}
              <div className='shrink-0 mb-20'>
                {' '}
                {/* shrink-0 ensures footer doesn't get squashed */}
                <div className='border-t p-4 space-y-2 text-sm'>
                  <div className='flex justify-between text-muted-foreground'>
                    <span>Subtotal</span>
                    <span>
                      <Price amount={total} />
                    </span>
                  </div>
                  <div className='flex justify-between text-muted-foreground'>
                    <span>Tax</span>
                    <span>0</span>
                  </div>
                  <div className='flex justify-between font-semibold border-t pt-2 mt-2'>
                    <span>Payable Amount</span>
                    <span>
                      <Price amount={total} />
                    </span>
                  </div>
                </div>
                <Button
                  disabled={isSaving || items.length === 0}
                  onClick={HandleConfirmPayment}
                  className='mt-6 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium'
                >
                  Confirm Payment & Print Receipt
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className='bg-white rounded-2xl shadow-md p-6'>
          <div className='flex justify-between items-center mb-4'>
            <div>
              <p className='text-sm text-gray-500'>Payable Amount</p>
              <h2 className='text-2xl font-bold text-green-600'>
                <Price amount={total} />
              </h2>
            </div>

            <div className='text-right'>
              <p className='font-medium'>{selectedCustomer?.fullName}</p>
            </div>
          </div>
          {/* payment methods */}
          <div className='p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100 transition-all animate-in fade-in slide-in-from-top-2'>
            <div className='flex justify-between items-center mb-4'>
              <h4 className='text-[10px] font-black text-indigo-900 uppercase tracking-widest'>
                Payment Breakdown
              </h4>
              {/* Replace your current status span with this logic */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  changeDue > 0
                    ? 'bg-emerald-100 text-emerald-700' // Visual cue for Change
                    : remainingToAllocate === 0
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {changeDue > 0
                  ? `Change: Ksh ${changeDue.toFixed(2)}`
                  : remainingToAllocate === 0
                  ? 'Fully Paid'
                  : `Remaining: Ksh ${remainingToAllocate.toFixed(2)}`}
              </span>
            </div>

            {/* List of added payments */}
            <div className='space-y-2 mb-4'>
              {payments.map((p, i) => (
                <div
                  key={i}
                  className='flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100 shadow-sm group'
                >
                  <div className='flex items-center gap-3'>
                    <div className='p-2 bg-slate-50 rounded-lg text-slate-400 group-hover:text-indigo-500 transition-colors'>
                      {p.method === 'mpesa' ? (
                        <Smartphone size={16} />
                      ) : p.method === 'card' ? (
                        <CreditCard size={16} />
                      ) : (
                        <Banknote size={16} />
                      )}
                    </div>
                    <span className='font-bold text-xs uppercase text-slate-600'>
                      {p.method.replace('_', ' ')}
                    </span>
                  </div>
                  <div className='flex items-center gap-3'>
                    <span className='font-black text-slate-900'>
                      <Price amount={p.amount} />
                    </span>
                    <button
                      type='button'
                      onClick={() => removePayment(i)}
                      className='text-slate-300 hover:text-red-500 transition-colors'
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Entry Row */}
            <div className='flex gap-2'>
              <select
                value={currentMethod}
                onChange={(e) =>
                  setCurrentMethod(e.target.value as PaymentEntry['method'])
                }
                className='flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500'
              >
                <option value='cash'>Cash</option>
                <option value='mpesa'>M-Pesa</option>
                <option value='card'>Card</option>
                <option value='bank_transfer'>Bank Transfer</option>
              </select>
              <input
                type='number'
                value={currentAmount || ''}
                onChange={(e) => setCurrentAmount(Number(e.target.value))}
                placeholder='Amount'
                className='w-24 bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500'
              />
              <button
                type='button'
                onClick={addPaymentRow}
                disabled={currentAmount <= 0}
                className='bg-indigo-600 disabled:bg-slate-300 text-white px-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center'
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Keypad */}
          <div className='grid grid-cols-3 gap-3 mt-5'>
            {keypadButtons.map((btn, index) => (
              <button
                key={index}
                onClick={() => handleNumberClick(btn)}
                className='bg-gray-100 hover:bg-gray-200 py-4 rounded-xl font-medium text-lg'
              >
                {btn}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
