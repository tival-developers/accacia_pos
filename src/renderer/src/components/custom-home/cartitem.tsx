// // components/CartPanel.tsx
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Label } from '@/components/ui/label'
// import { useState } from 'react'
// import { ChevronDown, ChevronRight, X } from 'lucide-react'
// import { Card, CardContent } from '@/components/ui/card'
// import { useCartStore } from '@/hooks/cart'

// type CartItem = {
//   _id: string
//   name: string
//   price: number
//   quantity: number
//   discount: number
// }

// export default function ItemCart(cartitem: CartItem) {
//   const [isOpen, setIsOpen] = useState(false)
//   const [quantity, setQuantity] = useState(cartitem.quantity)
//   const { removeFromCart, increaseQuantity, decreaseQuantity } = useCartStore()
//   {
//     /* Items */
//   }

//   return (
//     <Card className='w-full max-w-md overflow-hidden border-none bg-slate-50/50 shadow-sm'>
//       <div className='flex'>
//         {/* Accent Border */}
//         <div className='w-1.5 bg-green-500' />

//         <CardContent className='p-2 w-full'>
//           {/* Main Header Row */}
//           <div
//             className='flex justify-between text-sm'
//             onClick={() => setIsOpen(!isOpen)}
//           >
//             <div className='flex gap-2'>
//               <div>
//                 {isOpen ? (
//                   <ChevronDown className='h-4 w-4 text-slate-400' />
//                 ) : (
//                   <ChevronRight className='h-4 w-4 text-slate-400' />
//                 )}
//               </div>
//               <h3 className='hidden'>{quantity}</h3>
//               <span className='text-muted-foreground'>{cartitem.quantity}</span>
//               <span>{cartitem.name}</span>
//             </div>
//             <div className='flex gap-2'>
//               <span className='font-medium'>{cartitem.price}</span>
//               <Button
//                 variant='ghost'
//                 size='icon'
//                 onClick={() => removeFromCart(cartitem._id)}
//                 className='h-6 w-6 rounded-full text-slate-300'
//               >
//                 <X className='h-4 w-4' />
//               </Button>
//             </div>
//           </div>

//           {/* Expandable Inputs */}
//           {isOpen && (
//             <div className='mt-2 grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-200'>
//               <div className='space-y-1.5'>
//                 <Label
//                   htmlFor='quantity'
//                   className='text-slate-600 font-medium'
//                 >
//                   Quantity
//                 </Label>
//                 <Input
//                   id='quantity'
//                   type='number'
//                   value={cartitem.quantity}
                  
//                   className='bg-white text-right border-slate-300 h-8 text-lg focus-visible:ring-green-500'
//                 />
//               </div>
//               <div className='space-y-1.5'>
//                 <Label
//                   htmlFor='discount'
//                   className='text-slate-600 font-medium'
//                 >
//                   Discount(%)
//                 </Label>
//                 <Input
//                   id='discount'
//                   type='number'
//                   value={cartitem.discount}
//                   readOnly
//                   className='bg-white text-right border-slate-300 h-8 text-lg focus-visible:ring-green-500'
//                 />
//               </div>
//             </div>
//           )}
//         </CardContent>
//       </div>
//     </Card>
//   )
// }
// components/CartPanel.tsx
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useState } from 'react'
import { ChevronDown, ChevronRight, X, Minus, Plus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { useCartStore } from '@/hooks/cart'

type CartItem = {
  _id: string
  name: string
  price: number
  quantity: number
  discount: number
}

export default function ItemCart(cartitem: CartItem) {
  const [isOpen, setIsOpen] = useState(false)
  const { removeFromCart, increaseQuantity, decreaseQuantity } = useCartStore()

  // Handler for manual typing in the input
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value) || 0
    const diff = newValue - cartitem.quantity

    if (diff > 0) {
      // If the typed number is higher, increase
      for (let i = 0; i < diff; i++) increaseQuantity(cartitem._id)
    } else if (diff < 0) {
      // If the typed number is lower, decrease
      for (let i = 0; i < Math.abs(diff); i++) decreaseQuantity(cartitem._id)
    }
  }

  return (
    <Card className='w-full max-w-md overflow-hidden border-none bg-slate-50/50 shadow-sm mb-2'>
      <div className='flex'>
        <div className='w-1.5 bg-green-500' />

        <CardContent className='p-2 w-full'>
          {/* Main Header Row */}
          <div className='flex justify-between text-sm items-center cursor-pointer'>
            <div className='flex gap-2 items-center flex-1' onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? (
                <ChevronDown className='h-4 w-4 text-slate-400' />
              ) : (
                <ChevronRight className='h-4 w-4 text-slate-400' />
              )}
              <span className='text-green-600 font-bold w-6 text-center'>{cartitem.quantity}x</span>
              <span className='font-medium text-slate-700'>{cartitem.name}</span>
            </div>
            
            <div className='flex items-center gap-3'>
              <span className='font-semibold text-slate-600'>
                {(cartitem.price * cartitem.quantity).toLocaleString()}
              </span>
              <Button
                variant='ghost'
                size='icon'
                onClick={(e) => {
                  e.stopPropagation(); // Prevent toggling accordion
                  removeFromCart(cartitem._id);
                }}
                className='h-7 w-7 rounded-full text-slate-300 hover:text-red-500 hover:bg-red-50'
              >
                <X className='h-4 w-4' />
              </Button>
            </div>
          </div>

          {/* Expandable Inputs */}
          {isOpen && (
            <div className='mt-3 grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-200 border-t pt-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='quantity' className='text-slate-500 text-[11px] uppercase tracking-wider font-bold'>
                  Quantity
                </Label>
                <div className="flex items-center">
                  <Button 
                    variant="outline" 
                    className="h-8 w-8 rounded-r-none border-slate-300"
                    onClick={() => decreaseQuantity(cartitem._id)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <Input
                    id='quantity'
                    type='number'
                    value={cartitem.quantity}
                    onChange={handleQuantityChange}
                    className='bg-white text-center border-x-0 border-slate-300 h-8 text-md rounded-none focus-visible:ring-0 focus-visible:ring-offset-0'
                  />
                  <Button 
                    variant="outline" 
                    className="h-8 w-8 rounded-l-none border-slate-300"
                    onClick={() => increaseQuantity(cartitem._id)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              <div className='space-y-1.5'>
                <Label htmlFor='discount' className='text-slate-500 text-[11px] uppercase tracking-wider font-bold'>
                  Discount (%)
                </Label>
                <Input
                  id='discount'
                  type='number'
                  value={cartitem.discount}
                  readOnly
                  className='bg-slate-100 text-right border-slate-300 h-8 text-md focus-visible:ring-green-500'
                />
              </div>
            </div>
          )}
        </CardContent>
      </div>
    </Card>
  )
}