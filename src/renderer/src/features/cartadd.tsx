
'use client'

import { Button } from '@/components/ui/button'
import { useCartStore } from '@/hooks/cart'
import type { Product } from 'src/shared/types/product'



// ✅ helper to normalize categoryId


export default function AddToCartButton({ product }: { product: Product }) {
  const addToCart = useCartStore((state) => state.addToCart)
  return (
    <div className="flex items-center justify-between">
      <Button
        size="sm"
        variant="outline"
        className="rounded-xl"
        onClick={() => {
          const item = {
            _id: product._id.toString(),
            categoryId: product.categoryId,
            name: product.name,
            price: product.price,
            quantity: 1,
          }

          
          addToCart(item)
        }}
      >
        Add to cart
      </Button>

    </div>
  )
}

