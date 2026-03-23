// export default OrdersPage
import React, { useState, useEffect } from 'react'
import {
  Search,
  Printer,
  Clock,
  User,
  Hash,
  Calendar,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react'
import { format } from 'date-fns'
import type { Order } from '../../../shared/types/order'
import { useApi } from '@/hooks/useApi'
import Price from '@/lib/format'
import { toast } from 'sonner'
import { ScrollArea } from '@/components/ui/scroll-area'

const OrdersPage: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const {
    data: orders = [],
    loading: loadingOrders,
    execute: fetchOrders,
  } = useApi(window.api.orders.getFiltered, [])

  useEffect(() => {
    fetchOrders({ searchTerm, filter, startDate, endDate })
  }, [fetchOrders, searchTerm, filter, startDate, endDate])

  const handleClearFilters = () => {
    setStartDate('')
    setEndDate('')
    setSearchTerm('')
    setFilter('all')
  }
  const printReceipt = async () => {
    if (!selectedOrder) return
    try {
      const result = await window.api.orders.printOrder(selectedOrder)
      if (result.success) {
        toast.success('Receipt printed!')
        setSelectedOrder(null) // Clear after printing to prevent loop
      } else {
        toast.error('Printer error: ' + result.error)
      }
    } catch (err) {
      console.error('Fatal print error:', err)
    }
  }

  return (
    <div className='flex h-screen w-full bg-[#F4F7FE] text-slate-900'>
      {/* LEFT PANEL */}
      <main className='flex-1 flex flex-col min-w-0 overflow-hidden'>
        <header className='p-8 pb-4'>
          <div className='flex justify-between items-center mb-6'>
            <h1 className='text-2xl font-black tracking-tight text-indigo-950'>
              Operations Hub
            </h1>
            <div className='flex gap-2'>
              <div className='px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-black uppercase'>
                Live View
              </div>
              <div className='px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-black uppercase'>
                Server Active
              </div>
            </div>
          </div>

          {/* Enhanced Filter Bar */}
          <div className='flex flex-wrap items-center gap-4 p-2 bg-gray-700 backdrop-blur-md rounded-2xl shadow-sm border border-indigo-100'>
            <div className='flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-indigo-100/50'>
              <Calendar size={14} className='text-indigo-400' />
              <div className='flex items-center gap-2'>
                <input
                  type='date'
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className='bg-transparent text-xs font-bold focus:outline-none text-indigo-900'
                />
                <span className='text-indigo-200'>—</span>
                <input
                  type='date'
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className='bg-transparent text-xs font-bold focus:outline-none text-indigo-900'
                />
              </div>
            </div>

            <button
              onClick={handleClearFilters}
              className='px-4 py-2 text-[11px] font-black text-white hover:text-rose-500 transition-colors uppercase tracking-widest ml-auto'
            >
              Clear Filters
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className='flex gap-8 px-8 border-b border-indigo-100 shrink-0'>
          {(['all'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`pb-4 px-1 font-bold text-sm capitalize transition-all relative ${
                filter === t
                  ? 'text-indigo-600'
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {t === 'all' ? 'Order History' : t}
              {filter === t && (
                <span className='absolute bottom-0 left-0 w-full h-1 bg-indigo-500 rounded-t-full shadow-[0_-4px_10px_rgba(99,102,241,0.4)]' />
              )}
            </button>
          ))}
        </div>

        {/* Search & Table Section */}
        <section className='flex-1 flex flex-col p-8 overflow-hidden'>
          <div className='bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white flex flex-col overflow-hidden'>
            <div className='p-5 border-b border-slate-50 flex justify-between items-center'>
              <div className='relative flex-1 max-w-md'>
                <Search
                  className='absolute left-4 top-1/2 -translate-y-1/2 text-indigo-300'
                  size={16}
                />
                <input
                  type='text'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder='Search Reference or Customer...'
                  className='w-full pl-11 pr-4 py-2.5 bg-slate-50/50 rounded-xl text-sm border border-transparent focus:border-indigo-500/20 focus:ring-4 focus:ring-indigo-500/5 transition-all outline-none'
                />
              </div>
            </div>

            {/* Header */}
            <div className='grid grid-cols-4 px-8 py-4 bg-indigo-50/30 text-[10px] uppercase font-black text-indigo-400 tracking-[0.1em]'>
              <span>Reference</span>
              <span>Date & Time</span>
              <span>Status</span>
              <span className='text-right'>Total Sale</span>
            </div>
            <ScrollArea className='flex flex-1'>
              <div className='flex-1 '>
                {loadingOrders ? (
                  <div className='flex flex-col items-center justify-center h-64'>
                    <div className='w-12 h-12 border-4 border-indigo-100 border-t-indigo-500 rounded-full animate-spin' />
                  </div>
                ) : orders.length === 0 ? (
                  <div className='p-20 text-center opacity-40 italic font-medium'>
                    No orders found.
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order._id}
                      onClick={() => setSelectedOrder(order)}
                      className={`grid grid-cols-4 px-8 py-5 transition-all cursor-pointer items-center border-b border-slate-50 group ${
                        selectedOrder?._id === order._id
                          ? 'bg-indigo-50/60'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className='text-sm font-bold text-indigo-950 group-hover:text-indigo-600'>
                        #{order.orderNumber}
                      </span>
                      <span className='text-xs font-semibold text-slate-400'>
                        {order.metadata?.createdAt
                          ? format(
                              new Date(order.metadata.createdAt),
                              'dd MMM, HH:mm'
                            )
                          : '—'}
                      </span>
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider shadow-sm ${
                            order.status === 'completed'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-400 text-white'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className='flex items-center justify-end gap-3'>
                        <span className='text-sm font-black text-indigo-950'>
                          <Price amount={order.totalAmount} />
                        </span>
                        <ChevronRight
                          size={14}
                          className={`transition-all ${
                            selectedOrder?._id === order._id
                              ? 'text-indigo-500 translate-x-1'
                              : 'text-slate-300'
                          }`}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </div>
        </section>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className='w-96 bg-gradient-to-b from-white to-indigo-50/30 border-l border-indigo-100 flex flex-col shrink-0 relative'>
        {selectedOrder ? (
          <>
            <div className='p-8 border-b border-indigo-100/50'>
              <div className='flex justify-between items-start mb-6'>
                <div>
                  <h3 className='text-xl font-black text-indigo-950 leading-tight mb-1'>
                    {selectedOrder.customerName || 'Walk-in Customer'}
                  </h3>
                  <div className='flex items-center gap-2 text-indigo-400'>
                    <User size={12} />
                    <span className='text-[10px] font-bold uppercase tracking-widest'>
                      Client Details
                    </span>
                  </div>
                </div>
                <div
                  className={`p-3 rounded-2xl shadow-lg shadow-indigo-200/50 ${
                    selectedOrder.status === 'completed'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-indigo-600 text-white'
                  }`}
                >
                  <ShoppingBag size={20} />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <BadgeIcon
                  icon={<Hash size={12} className='text-white' />}
                  label='Ref ID'
                  value={selectedOrder.orderNumber}
                />
                <BadgeIcon
                  icon={<Clock size={12} className='text-white ' />}
                  label='Time'
                  value={
                    selectedOrder.metadata?.createdAt
                      ? format(
                          new Date(selectedOrder.metadata.createdAt),
                          'HH:mm'
                        )
                      : '--:--'
                  }
                />
              </div>
            </div>

            <div className='flex-1 overflow-y-auto p-8 space-y-4'>
              <p className='text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-4'>
                Cart Contents
              </p>
              {selectedOrder.items.map((item, idx) => (
                <OrderItem
                  key={idx}
                  name={item.name}
                  qty={item.quantity}
                  price={item.price * item.quantity}
                />
              ))}
            </div>

            <div className='p-8 bg-white border-t border-indigo-100 shadow-[0_-10px_40px_rgba(0,0,0,0.02)]'>
              <div className='space-y-3 mb-8'>
                <SummaryRow
                  label='Subtotal'
                  value={`${selectedOrder.totalAmount?.toFixed(2)}`}
                />
                <SummaryRow label='VAT (Estimated)' value='0.00' />
                <div className='flex justify-between items-center pt-4 border-t border-indigo-50'>
                  <span className='text-xs font-black uppercase text-indigo-300'>
                    Total Amount
                  </span>
                  <span className='text-2xl font-black text-indigo-600'>
                    <Price amount={selectedOrder.totalAmount} />
                  </span>
                </div>
              </div>

              <button
                onClick={printReceipt}
                className='w-full bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-xl shadow-indigo-100'
              >
                <Printer size={18} />
                PRINT INVOICE
              </button>
            </div>
          </>
        ) : (
          <div className='flex-1 flex flex-col items-center justify-center p-12 text-center'>
            <div className='w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6 animate-pulse'>
              <ShoppingBag size={40} className='text-indigo-200' />
            </div>
            <h4 className='text-indigo-950 font-black text-lg mb-2'>
              Select an Order
            </h4>
            <p className='text-xs text-slate-400 font-bold uppercase tracking-tighter leading-relaxed'>
              Choose from the left panel to <br /> perform actions or view
              details
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}

// --- Helper Components with Colors ---

const BadgeIcon = ({ icon, label, value }: any) => (
  <div className='bg-indigo-500 p-3 rounded-2xl border border-indigo-50 shadow-sm'>
    <div className='mb-2'>{icon}</div>
    <p className='text-[8px] uppercase font-black text-white leading-none mb-1'>
      {label}
    </p>
    <p className='text-[11px] font-black text-indigo-950 truncate'>{value}</p>
  </div>
)

const OrderItem = ({
  name,
  qty,
  price,
}: {
  name: string
  qty: number
  price: number
}) => (
  <div className='flex justify-between items-center bg-white p-4 rounded-2xl border border-indigo-50/50 hover:border-indigo-200 transition-colors shadow-sm group'>
    <div className='flex items-center gap-4'>
      <div className='w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-xs font-black text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all'>
        {qty}x
      </div>
      <p className='text-sm font-bold text-slate-700'>{name}</p>
    </div>
    <span className='text-sm font-black text-indigo-950'>
      <Price amount={price} />
    </span>
  </div>
)

const SummaryRow = ({ label, value }: { label: string; value: string }) => (
  <div className='flex justify-between text-xs font-bold text-slate-400'>
    <span>{label}</span>
    <span className='text-indigo-950'>Ksh {value}</span>
  </div>
)

export default OrdersPage
