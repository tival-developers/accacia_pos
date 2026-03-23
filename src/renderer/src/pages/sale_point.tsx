import { useEffect } from 'react'
import { CartPanel } from '../components/custom-home/cart'
import { ProductGrid } from '@/components/custom-home/products_grid_store'
import CheckoutPage from './checkout'
import { useUIStore } from '@/hooks/store_nav'
import { useInventory } from '@/hooks/products'


export default function Homepage() {
  const posFlow = useUIStore((s) => s.posFlow)
  const setPosFlow = useUIStore((s) => s.setPosFlow)

  // 2. Select exactly what you need from the Inventory Store
  const { 
    products, 
    categories, 
    loading, 
    refreshInventory, 
    setCategoryFilter 
  } = useInventory()

  // 3. Initial Load: Fetch everything once on mount
  useEffect(() => {
    refreshInventory()
  }, [refreshInventory])

  // 4. Navigation flow logic
  if (posFlow === 'checkout') {
    return (
      <CheckoutPage
        onBack={() => setPosFlow('cart')}
        onPaymentSuccess={() => {
          setPosFlow('cart')
        }}
      />
    )
  }

  return (
    <div className='flex h-screen  overflow-hidden'>
      <div className='flex-1 h-full'>
        <ProductGrid
          items={products}
          categories={categories}
          isLoading={loading}
          // 5. Use the store's filter action directly
          onCategoryChange={(catId) => setCategoryFilter(catId)}
        />
      </div>
      
      {/* Cart */}
      <div className='w-96 border-l bg-white shrink-0 h-full'>
        <CartPanel onProceed={() => setPosFlow('checkout')} />
      </div>
    </div>
  )
}