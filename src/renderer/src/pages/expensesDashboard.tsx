import { useState, useEffect, useCallback } from 'react'
import { Search, TrendingUp, Wallet, Loader2 } from 'lucide-react'
import { ExpenseForm } from '@/components/admin/expenseForm'
import type { Expense } from '../../../shared/types/expenses'
import Price from '@/lib/format'
import { useAuthStore } from '@/hooks/authStore'
import { ScrollArea } from '@/components/ui/scroll-area'

const ExpensesDashboard = () => {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isSaving, setIsSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const { currentUser } = useAuthStore()

  // Update fetchExpenses to use these states when called
  const fetchExpenses = useCallback(
    async (search = searchTerm, start = startDate, end = endDate) => {
      setLoading(true)
      try {
        const response: any = await window.api.expenses.getExpenses({
          searchTerm: search,
          startDate: start,
          endDate: end,
        })

        if (response.success && response.data) {
          setExpenses(response.data)
        }
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    },
    [searchTerm, startDate, endDate]
  )

  // Initial Load
  useEffect(() => {
    fetchExpenses()
  }, [fetchExpenses])

  // 2. Search Handler (You could add debouncing here later)
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    fetchExpenses(value)
  }

  // 3. Dynamic Stats
  const totalExpense = Array.isArray(expenses)
    ? expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
    : 0
  const handleRecordExpense = async (formData: any) => {
    setIsSaving(true)
    try {
      await window.api.expenses.saveExpense({
        title: formData.title,
        category: formData.category,
        amount: formData.amount,
        date: new Date().toISOString().split('T')[0],
        payments: formData.payments, // Moved to root level
        metadata: {
          isDeleted: false,
          createdBy: currentUser?.fullname,
        },
      })
      await fetchExpenses()
    } catch (error) {
      console.error('Save failed:', error)
    } finally {
      setIsSaving(false)
    }
  }
  return (
    <div className='h-full bg-slate-50 flex flex-col lg:flex-row p-6 gap-6 font-sans'>
      {/* LEFT HALF: Stats & Form */}
      <div className='w-full lg:w-1/2 flex flex-col gap-6'>
        <header>
          <h1 className='text-3xl font-bold text-slate-800'>
            Financial Overview
          </h1>
          <p className='text-slate-500'>
            Manage your daily spending and insights.
          </p>
        </header>

        <div className='grid grid-cols-2 gap-4'>
          <div className='p-4 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-200'>
            <Wallet className='mb-2 opacity-80' size={24} />
            <p className='text-sm opacity-80'>Visible Total</p>
            <h2 className='text-2xl font-bold'>
              Ksh {totalExpense.toLocaleString()}
            </h2>
          </div>
          <div className='p-4 bg-white rounded-2xl border border-slate-200 shadow-sm'>
            <TrendingUp className='mb-2 text-emerald-500' size={24} />
            <p className='text-sm text-slate-500'>Transactions</p>
            <h2 className='text-2xl font-bold text-slate-800'>
              {expenses.length}
            </h2>
          </div>
        </div>

        <div className='bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex-grow'>
          <ScrollArea className='h-[400px] p-4'>
            {/* Pass fetchExpenses as a callback to refresh list after adding */}
            <ExpenseForm
              onSubmit={handleRecordExpense}
              isSubmitting={isSaving}
            />
          </ScrollArea>
        </div>
      </div>

      {/* RIGHT HALF: Search & List */}
      <div className='w-full lg:w-1/2 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden'>
        <div className='p-6 border-b border-slate-100'>
          <div className='flex flex-wrap items-center gap-4 mb-6 p-4 bg-white rounded-2xl border border-slate-200 shadow-sm'>
            <div className='flex items-center gap-2'>
              <label className='text-[10px] font-black uppercase text-slate-400'>
                From
              </label>
              <input
                type='date'
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value)
                  fetchExpenses(searchTerm, e.target.value, endDate)
                }}
                className='text-xs font-bold bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 p-2'
              />
            </div>

            <div className='flex items-center gap-2'>
              <label className='text-[10px] font-black uppercase text-slate-400'>
                To
              </label>
              <input
                type='date'
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value)
                  fetchExpenses(searchTerm, startDate, e.target.value)
                }}
                className='text-xs font-bold bg-slate-50 border-none rounded-lg focus:ring-2 focus:ring-indigo-500 p-2'
              />
            </div>

            <button
              onClick={() => {
                setStartDate('')
                setEndDate('')
                fetchExpenses(searchTerm, '', '')
              }}
              className='text-[10px] font-bold text-indigo-600 hover:text-indigo-800 ml-auto uppercase tracking-wider'
            >
              Clear Filters
            </button>
          </div>
          <div className='relative'>
            <Search
              className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'
              size={18}
            />
            <input
              type='text'
              value={searchTerm}
              onChange={handleSearch}
              className='w-full pl-12 pr-4 py-3 bg-slate-50 rounded-xl border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all'
              placeholder='Search by title or category...'
            />
          </div>
        </div>

        <div className='flex-grow overfl p-6'>
          <div className='flex justify-between items-center mb-4'>
            <h3 className='font-bold text-slate-800 text-lg'>
              Recent Transactions
            </h3>
            {loading && (
              <Loader2 className='animate-spin text-indigo-500' size={18} />
            )}
          </div>
          <ScrollArea className='flex flex-1 p-4'>
            <div className='space-y-4'>
              {expenses.length > 0 ? (
                expenses.map((item) => (
                  <div
                    key={item._id}
                    className='flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors group'
                  >
                    <div className='flex items-center gap-4'>
                      <div>
                        <h4 className='font-semibold text-slate-800'>
                          {item.title}
                        </h4>
                        <p className='text-xs text-slate-400'>
                          {item.category} • {item.date}
                        </p>
                      </div>
                    </div>
                    <div className='text-right'>
                      <span className='font-bold text-slate-700'>
                        <Price amount={item.amount} />
                      </span>
                      <button
                        onClick={() =>
                          window.api.expenses
                            .deleteExpense(item._id)
                            .then(() => fetchExpenses(searchTerm))
                        }
                        className='block text-[10px] text-red-400 opacity-0 group-hover:opacity-100 transition-opacity'
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className='text-center py-10 text-slate-400'>
                  No expenses found.
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

export default ExpensesDashboard
