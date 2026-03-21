import { useState } from 'react'
import { Play, Trash2, ShoppingCart, Clock, User } from 'lucide-react'
import { useCartStore } from '@/hooks/cart'

export const HeldCarts = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { heldCarts, resumeHeldCart, deleteHeldCart } = useCartStore()

  return (
    <div className='relative inline-block text-left'>
      <div className='flex items-center gap-2'>
        {/* The List Toggle: Shows held items */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className='relative p-2 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-sm transition-all'
        >
          <ShoppingCart className='text-gray-600' size={22} />
          {heldCarts.length > 0 && (
            <span className='absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white'>
              {heldCarts.length}
            </span>
          )}
        </button>
      </div>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          {/* Invisible backdrop to close dropdown when clicking outside */}
          <div
            className='fixed inset-0 z-10'
            onClick={() => setIsOpen(false)}
          />

          <div className='absolute right-0 mt-3 w-80 z-20 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 overflow-hidden'>
            <div className='px-4 py-3 bg-gray-50 flex justify-between items-center'>
              <h3 className='text-sm font-semibold text-gray-700'>
                Parked Sales
              </h3>
              <span className='text-xs text-gray-400'>
                {heldCarts.length} Saved
              </span>
            </div>

            <div className='max-h-96 overflow-y-auto'>
              {heldCarts.length === 0 ? (
                <div className='p-8 text-center'>
                  <p className='text-sm text-gray-400 italic'>
                    No carts on hold
                  </p>
                </div>
              ) : (
                heldCarts.map((cart) => (
                  <div
                    key={cart.id}
                    className='group p-4 hover:bg-blue-50 transition-colors border-b last:border-b-0 border-gray-50'
                  >
                    <div className='flex justify-between items-start mb-1'>
                      <div className='flex items-center gap-2 text-blue-700 font-bold text-sm'>
                        <User size={14} className='text-gray-400' />
                        {cart.customer?.fullName || 'Walk-in Customer'}
                      </div>
                      <div className='flex items-center gap-1 text-[10px] text-gray-400'>
                        <Clock size={12} />
                        {new Date(cart.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>

                    <div className='text-xs text-gray-500 mb-3 flex justify-between'>
                      <span>{cart.items.length} items</span>
                      <span className='font-medium text-gray-700'>
                        Total: Ksh{' '}
                        {cart.items
                          .reduce(
                            (acc, item) => acc + item.price * item.quantity,
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>

                    <div className='flex gap-2'>
                      <button
                        onClick={() => {
                          resumeHeldCart(cart.id)
                          setIsOpen(false)
                        }}
                        className='flex-1 flex items-center justify-center gap-1 py-1.5 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700'
                      >
                        <Play size={12} fill='currentColor' /> Resume
                      </button>
                      <button
                        onClick={() => deleteHeldCart(cart.id)}
                        className='px-2 py-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors'
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
