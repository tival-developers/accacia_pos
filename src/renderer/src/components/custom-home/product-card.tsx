// components/product-card.tsx

import { Card, CardContent } from '../ui/card'
import type { Product } from 'src/shared/types/product'
import AddToCartButton from '@/features/cartadd'
import Price from '@/lib/format'
import { ProductImage } from './image'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Card className='hover:shadow-lg transition-shadow rounded-2xl overflow-hidden'>
      <CardContent className='p-0'>
        <div className='aspect-square mb-3'>
          <ProductImage productId={product._id} className='w-full h-full' />
        </div>
        <div className='p-4 space-y-1.5 relative'>
          <div className='flex items-center'>
            <h3 className='text-sm font-medium leading-tight line-clamp-2 mr-2 capitalize'>
              {product.name}
            </h3>
          </div>
          <p className='text-muted-foreground text-sm'>
            Stock: {product.stockQuantity}
          </p>
          <Price amount={product.price} />
          <div className='flex justify-end'>
            <AddToCartButton product={product} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
