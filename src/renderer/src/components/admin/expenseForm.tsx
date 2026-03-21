import Price from '@/lib/format'
import {
  Plus,
  Trash2,
  CreditCard,
  Smartphone,
  Banknote,
  Loader2,
} from 'lucide-react'
import { useState, useMemo } from 'react'

export interface PaymentEntry {
  method: 'cash' | 'mpesa' | 'card' | 'bank_transfer'
  amount: number
  reference?: string
}
interface ExpenseFormProps {
  // Define what the parent receives
  onSubmit: (data: {
    title: string
    category: string
    amount: number
    payments: PaymentEntry[]
  }) => void
  isSubmitting?: boolean
}

export function ExpenseForm({ onSubmit, isSubmitting }: ExpenseFormProps) {
  const [payments, setPayments] = useState<PaymentEntry[]>([])
  const [mainAmount, setMainAmount] = useState<number>(0)
  const [currentAmount, setCurrentAmount] = useState<number>(0)
  const [currentMethod, setCurrentMethod] = useState('cash')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('other')

  const addPaymentRow = () => {
    if (currentAmount <= 0) return
    setPayments([
      ...payments,
      { method: currentMethod as any, amount: currentAmount },
    ])
    setCurrentAmount(0)
  }

  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index))
  }

  const totalBrokenDown = useMemo(
    () => payments.reduce((sum, p) => sum + p.amount, 0),
    [payments]
  )
  const remainingToAllocate = mainAmount - totalBrokenDown
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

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

    // 2. Pass data up
    onSubmit({
      title,
      category,
      amount: mainAmount,
      payments: finalPayments, // Use the auto-filled variable
    })

    // 3. Reset
    if (!isSubmitting) {
      setTitle('')
      setMainAmount(0)
      setPayments([])
    }
  }

  return (
    <>
      <h3 className='text-xl font-semibold mb-6 text-slate-800'>
        Add New Expense
      </h3>
      <form className=' space-y-5 ' onSubmit={handleSubmit}>
        {/* 1. BASIC INFO */}
        <div className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-slate-600 mb-1'>
              Expense Name
            </label>
            <input
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className='w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all'
              placeholder='e.g. Grocery Shopping'
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div>
              <label className='block text-xs font-bold uppercase text-slate-500 mb-1.5 ml-1'>
                Total Amount
              </label>
              <input
                type='number'
                required
                value={mainAmount || ''}
                onChange={(e) => setMainAmount(Number(e.target.value))}
                className='w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm font-bold text-lg'
                placeholder='0.00'
              />
            </div>
            <div>
              <label className='block text-xs font-bold uppercase text-slate-500 mb-1.5 ml-1'>
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className='w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm bg-white appearance-none'
              >
                <option>other</option>
                <option>salary</option>
                <option>rent</option>
                <option>marketing</option>
                <option>supplier</option>
                <option>maintenance</option>
                <option>Utilities</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. CONDITIONAL PAYMENT BREAKDOWN */}
        {mainAmount > 0 && (
          <div className='p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100 transition-all animate-in fade-in slide-in-from-top-2'>
            <div className='flex justify-between items-center mb-4'>
              <h4 className='text-[10px] font-black text-indigo-900 uppercase tracking-widest'>
                Payment Breakdown
              </h4>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  remainingToAllocate === 0
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {remainingToAllocate === 0
                  ? 'Fully Allocated'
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
                onChange={(e) => setCurrentMethod(e.target.value)}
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
        )}

        {/* 3. TOTAL & SUBMIT */}
        <div className='pt-2'>
          <div className='flex justify-between items-center p-5 bg-slate-900 rounded-[2rem] text-white shadow-xl shadow-slate-200'>
            <div>
              <p className='text-[10px] font-bold uppercase text-slate-400'>
                Total to Record
              </p>
              <p className='text-2xl font-black'>
                <Price amount={mainAmount} />
              </p>
            </div>
            <div className='text-right'>
              <p className='text-[10px] font-bold uppercase text-slate-400'>
                Broken Down
              </p>
              <p
                className={`text-sm font-bold ${
                  totalBrokenDown === mainAmount
                    ? 'text-green-400'
                    : 'text-amber-400'
                }`}
              >
                <Price amount={totalBrokenDown} />
              </p>
            </div>
          </div>

          <button
            disabled={
              mainAmount <= 0 ||
              (payments.length > 0 && totalBrokenDown !== mainAmount)
            }
            className='w-full mt-4 bg-red-500 disabled:bg-slate-200 disabled:text-slate-400 py-4 rounded-2xl text-white font-black text-lg shadow-lg shadow-red-100 hover:bg-red-600 active:scale-[0.98] transition-all'
          >
            {isSubmitting ? (
              <Loader2 className='animate-spin' />
            ) : (
              'Record Expense'
            )}
          </button>
        </div>
      </form>
    </>
  )
}
