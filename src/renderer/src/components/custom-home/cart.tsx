// components/CartPanel.tsx
import { Button } from '@/components/ui/button'
import CartItem from './cartitem'
import { useCartStore } from '@/hooks/cart'
import { useState } from 'react'
import type { Customer } from 'src/shared/types/user'
import { Card } from '../ui/card'
import Price from '@/lib/format'
import { User } from 'lucide-react'
import { HeldCarts } from './pendingCarts'

interface CartSectionProps {
  onProceed: () => void
}

export function CartPanel({ onProceed }: CartSectionProps) {
  // Inside CartPanel.tsx
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const { items, clearCart, selectedCustomer, setCustomer, holdCurrentCart } =
    useCartStore()

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  // customer saving
  const handleSaveCustomer = async () => {
    if (!fullName.trim()) return

    const now = new Date().toISOString()

    // 1. Prepare data without _id (PouchDB will generate it)
    const customerData: Omit<Customer, '_id'> = {
      type: 'customer',
      fullName: fullName.trim(),
      metadata: {
        createdAt: now,
        updatedAt: now,
        isDeleted: false,
      },
    }

    try {
      const response = await window.api.customers.save(customerData)

      if (response.success && response.data) {
        const savedCustomer: Customer = {
          ...customerData,
          _id: response.data.id,
          _rev: response.data.rev,
        }

        // Use the store instead of local state
        setCustomer(savedCustomer)
        setIsCustomerModalOpen(false)
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    // Ensure the container is exactly the height of the screen/parent
    <aside className='w-80 border-l bg-background flex flex-col h-full p-2'>
      {/* 1. Header: Fixed height */}

      <div className='p-3 border-b  shrink-0 bg-amber-500 rounded-2xl'>
        <div className='flex items-center justify-between'>
          <p className='text-white font-bold text-2xl'>Cart</p>
          <div className='flex gap-2 items-center'>
            <HeldCarts />
            <Button
              variant='destructive'
              size='sm'
              className='text-white'
              onClick={() => clearCart()}
            >
              Clear
            </Button>
          </div>
        </div>
        <div>
          <div className='p-3  '>
            {selectedCustomer ? (
              <div>
                <span className='text-[16px] uppercase font-bold text-amber-600'>
                  <p className='flex items-center gap-2'>
                    <User />
                    <span>: Customer</span>
                  </p>
                </span>
                <div className='flex items-center justify-between shrink-0 '>
                  <p className='font-medium text-sm text-white capitalize'>
                    {selectedCustomer.fullName}
                  </p>
                  <Button
                    onClick={() => setCustomer(null)}
                    className='text-white hover:text-destructive transition-colors'
                  >
                    <span className='text-xs'>✕</span>
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                className=''
                onClick={() => setIsCustomerModalOpen(true)}
              >
                + Add Customer
              </Button>
            )}
          </div>
          {/* The Dialog/Modal (Simple implementation) */}
          {isCustomerModalOpen && (
            <Card className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm '>
              <div className='bg-background p-6 rounded-xl shadow-lg w-full max-w-sm space-y-4'>
                <h3 className='text-lg font-semibold'>New Customer</h3>
                <div className='space-y-2'>
                  <label className='text-sm text-muted-foreground'>
                    Full Name
                  </label>
                  <input
                    autoFocus
                    className='w-full p-2 border rounded-md bg-transparent focus:ring-2 focus:ring-primary outline-none'
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder='e.g. John Doe'
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveCustomer()}
                  />
                </div>
                <div className='flex gap-2 justify-end'>
                  <Button
                    variant='outline'
                    onClick={() => setIsCustomerModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveCustomer}
                    disabled={!fullName.trim()}
                  >
                    Save Customer
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* 2. Items: This is the magic part. 
          flex-1 makes this section "grow" to fill the gap.
          Even if empty, it pushes everything below it down. */}
      <div className='flex-1 overflow-y-auto p-2 space-y-4'>
        {items.length > 0 ? (
          items.map((item, i) => (
            <div key={i}>
              <CartItem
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
            <span>0.00</span>
          </div>
          <div className='flex justify-between font-semibold border-t pt-2 mt-2'>
            <span>Payable Amount</span>
            <span>
              {' '}
              <Price amount={total} />
            </span>
          </div>
        </div>
        <div className='p-4 grid grid-cols-2 gap-3'>
          <Button
            onClick={holdCurrentCart}
            disabled={items.length === 0}
            variant='default'
          >
            Hold Cart
          </Button>
          <Button
            className='bg-green-600 hover:bg-green-700 text-white'
            onClick={onProceed}
          >
            Proceed
          </Button>
        </div>
      </div>
    </aside>
  )
}
