import type { Expense } from 'src/shared/types/expenses'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { useAuthStore } from '@/hooks/authStore'
import {
  Calendar as CalendarIcon,
  User2Icon,
  LogOut,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  AtSign,
  Lock
} from 'lucide-react'
import { useApi } from '@/hooks/useApi'
import { Card } from '../ui/card'
import { Calendar } from '../ui/calendar'

import type { User } from 'src/shared/types/user'

const CashierProfilePage = () => {
  const { currentUser, logout } = useAuthStore()
  const today = useMemo(() => new Date(), [])

  // Helper to get local YYYY-MM-DD
  const formatLocalDate = (date: Date) => {
    const offset = date.getTimezoneOffset()
    const localDate = new Date(date.getTime() - offset * 60 * 1000)
    return localDate.toISOString().split('T')[0]
  }

  // --- State ---
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)

  const [startDate, setStartDate] = useState(formatLocalDate(today))
  const [endDate, setEndDate] = useState(formatLocalDate(today))
  const [filterDate, setFilterDate] = useState<Date>(today)

  const {
    data: orders = [],
    loading: loadingOrders,
    execute: fetchOrders,
  } = useApi(window.api.orders.getFiltered, [])

  // --- Handlers ---

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return
    const formatted = formatLocalDate(date)
    setFilterDate(date)
    setStartDate(formatted)
    setEndDate(formatted)
    setIsCalendarOpen(false)
  }

  const fetchExpenses = useCallback(async (start: string, end: string) => {
    setIsLoading(true)
    try {
      const response: any = await window.api.expenses.getExpenses({
        startDate: start,
        endDate: end,
      })
      if (response.success && response.data) {
        setExpenses(response.data)
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders({ startDate, endDate })
    fetchExpenses(startDate, endDate)
  }, [startDate, endDate, fetchOrders, fetchExpenses])

  const stats = useMemo(() => {
    const validOrders = orders.filter((order) => order.status === 'completed')
    const totalRevenue = validOrders.reduce(
      (acc, curr) => acc + curr.totalAmount,
      0
    )
    const totalExpense = expenses.reduce((acc, curr) => acc + curr.amount, 0)

    return {
      revenue: totalRevenue,
      expenses: totalExpense,
      profit: totalRevenue - totalExpense,
      count: validOrders.length,
    }
  }, [orders, expenses])

  const handleReset = () => {
    const now = new Date()
    setFilterDate(now)
    setStartDate(formatLocalDate(now))
    setEndDate(formatLocalDate(now))
  }

  const isToday = filterDate.toDateString() === today.toDateString()

  if (!currentUser) return null

  return (
    <div className='min-h-screen bg-white text-slate-900 p-6 lg:p-12'>
      <div className='max-w-6xl mx-auto'>
        {/* Header Section */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-100'>
          <div>
            <h2 className='text-2xl font-black tracking-tight'>
              Profile Details & Performance Overview
            </h2>
            <p className='text-slate-400 text-sm'>
              {isToday
                ? 'Showing data for Today'
                : `Showing data for ${filterDate.toLocaleDateString()}`}
            </p>
          </div>

          <div className='flex items-center gap-2'>
            <div className='relative'>
              <button
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                className='flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold hover:bg-slate-100 transition-all'
              >
                <CalendarIcon size={16} className='text-indigo-500' />
                <span>
                  {filterDate.toLocaleDateString(undefined, {
                    dateStyle: 'medium',
                  })}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform ${
                    isCalendarOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isCalendarOpen && (
                <>
                  <div
                    className='fixed inset-0 z-30'
                    onClick={() => setIsCalendarOpen(false)}
                  />
                  <Card className='absolute right-0 mt-2 z-40 shadow-2xl animate-in fade-in zoom-in duration-200'>
                    <Calendar
                      mode='single'
                      selected={filterDate}
                      onSelect={handleDateSelect}
                      className='rounded-lg w-[200px]'
                    />
                  </Card>
                </>
              )}
            </div>
            {!isToday && (
              <button
                onClick={handleReset}
                className='px-4 py-2 text-[10px] font-black uppercase bg-rose-50 text-rose-600 rounded-xl border border-rose-100'
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Main Grid */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
          {/* Profile Section */}
          <div className='lg:col-span-4'>
            <ProfileCard user={currentUser} onLogout={logout} />
          </div>

          {/* Stats Section */}
          <div className='lg:col-span-8'>
            {isLoading || loadingOrders ? (
              <div className='flex flex-col items-center justify-center h-64 text-slate-400'>
                <Loader2 className='animate-spin mb-4' size={32} />
                <p className='text-xs font-bold uppercase tracking-widest'>
                  Syncing Ledger...
                </p>
              </div>
            ) : (
              <div
                className={`rounded-[2.5rem] p-10 text-white shadow-2xl transition-all duration-500 ${
                  stats.profit >= 0 ? 'bg-slate-900' : 'bg-rose-900'
                }`}
              >
                <p className='text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4'>
                  {stats.profit >= 0
                    ? 'Estimated Gross Margin'
                    : 'Net Loss (Deficit)'}
                </p>
                <h2 className='text-6xl font-light tracking-tighter mb-8'>
                  <span className='text-slate-500 text-2xl mr-2'>KSH</span>
                  {stats.profit.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
                </h2>

                <div className='grid grid-cols-2 gap-8 pt-8 border-t border-white/10'>
                  <div>
                    <p className='text-slate-400 text-[10px] font-black uppercase mb-1 flex items-center gap-1'>
                      <ArrowUpRight size={12} className='text-emerald-400' />{' '}
                      Revenue
                    </p>
                    <p className='text-2xl font-bold'>
                      {stats.revenue.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className='text-slate-400 text-[10px] font-black uppercase mb-1 flex items-center gap-1'>
                      <ArrowDownRight size={12} className='text-rose-400' />{' '}
                      Expenses
                    </p>
                    <p className='text-2xl font-bold'>
                      {stats.expenses.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const ProfileCard = ({
  user,
  onLogout,
}: {
  user: User
  onLogout: () => void
}) => (
  <Card className='overflow-hidden rounded-[2.5rem] border-2 border-slate-100 bg-white shadow-xl'>
    <div className='h-24 bg-gradient-to-r from-slate-800 to-slate-900' />
    <div className='relative px-8 pb-8'>
      <div className='relative -mt-12 mb-6'>
        <div className='inline-flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-slate-100'>
          <User2Icon size={40} className='text-slate-400' />
        </div>
      </div>
      <div className='mb-8'>
        <h2 className='text-2xl font-black text-slate-900'>{user.fullName}</h2>
        <div className='flex items-center gap-1.5 mt-1'>
          <AtSign size={14} className='text-indigo-500' />
          <span className='text-sm font-bold text-slate-500 uppercase'>
            {user.username}
          </span>
        </div>
      </div>
      <div className='space-y-4 mb-8'>
        <ProfileDetail
          icon={<ShieldCheck size={16} />}
          label='Role'
          value={user.role || 'Cashier'}
        />
        <ProfileDetail
          icon={<Mail size={16} />}
          label='Email'
          value={user.email}
        />
        <ProfileDetail
          icon={<Phone size={16} />}
          label='Phone'
          value={user.phone || 'N/A'}
        />
        <ProfileDetail
          icon={<Lock size={16} />}
          label='pin'
          value={user.pin || 'N/A'}
        />
      </div>

      <button
        onClick={onLogout}
        className='flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 py-4 text-sm font-bold text-white'
      >
        <LogOut size={18} /> Logout
      </button>
    </div>
  </Card>
)

const ProfileDetail = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) => (
  <div className='flex items-center justify-between'>
    <div className='flex items-center gap-3'>
      <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-400'>
        {icon}
      </div>
      <span className='text-[10px] font-black uppercase tracking-widest text-slate-400'>
        {label}
      </span>
    </div>
    <span className='text-sm font-bold text-slate-700'>{value}</span>
  </div>
)

export default CashierProfilePage
