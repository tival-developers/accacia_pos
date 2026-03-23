import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMemo, useState } from 'react'
import type { Product } from 'src/shared/types/product'
import type { Category } from 'src/shared/types/category'
import ProductCard from './product-card'
import { ScrollArea } from '../ui/scroll-area'

// 1. Update the Props type to match Homepage
type Props = {
  items: Product[]
  categories: Category[]
  isLoading: boolean // Added
  onCategoryChange: (categoryId?: string) => void // Added
  activeCategoryId?: string // Added to track current tab from parent
}

export const ProductGrid = ({ items, categories, isLoading }: Props) => {
  // 1. State for selected categories
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')

  // 2. Filter root categories (Top Level)

  const rootCategories = useMemo(() => {
    const safeCategories = Array.isArray(categories) ? categories : []
    return safeCategories.filter((cat) => !cat.parentId)
  }, [categories])

  // 3. Get subcategories for the CURRENTLY selected root
  const currentSubCategories = useMemo(() => {
    if (selectedCategory === 'all') return []

    const safeCategories = Array.isArray(categories) ? categories : []
    return safeCategories.filter((cat) => cat.parentId === selectedCategory)
  }, [categories, selectedCategory])

  // 4. Filter the actual products shown in the grid
  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return items

    // If a subcategory is picked, show only that
    if (selectedSubcategory) {
      return items.filter((item) => item.categoryId === selectedSubcategory)
    }

    // If only a parent is picked, show items from parent AND all its children
    const subCategoryIds = currentSubCategories.map((sub) => sub._id)
    const targetIds = [selectedCategory, ...subCategoryIds]
    return items.filter((item) => targetIds.includes(item.categoryId))
  }, [items, selectedCategory, selectedSubcategory, currentSubCategories])

  return (
    <div className='flex h-full flex-col gap-4 p-4 overflow-hidden'>
      {/* MAIN CATEGORIES */}
      <div className='shrink-0'>
        <Tabs
          value={selectedCategory}
          onValueChange={(value) => {
            setSelectedCategory(value)
            setSelectedSubcategory('') // Reset subcategory as per your requirement
          }}
        >
          <TabsList className='p-1 h-12 flex w-full gap-2 rounded-2xl bg-gray-800 text-white overflow-x-auto scrollbar-none mt-3'>
            <TabsTrigger value='all' className='rounded-full px-6'>
              All
            </TabsTrigger>
            {rootCategories.map((cat) => (
              <TabsTrigger
                key={cat._id}
                value={cat._id}
                className='rounded-full px-6 capitalize'
              >
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* SUB-CATEGORIES ROW (Optional/Conditional) */}
      {currentSubCategories.length > 0 && (
        <div className='flex flex-wrap gap-2 px-1'>
          <button
            onClick={() => setSelectedSubcategory('')}
            className={`px-4 py-1 rounded-full text-sm border ${
              selectedSubcategory === '' ? 'bg-black text-white' : 'bg-white'
            }`}
          >
            All {rootCategories.find((c) => c._id === selectedCategory)?.name}
          </button>
          {currentSubCategories.map((sub) => (
            <button
              key={sub._id}
              onClick={() => setSelectedSubcategory(sub._id)}
              className={`px-4 py-1 rounded-full text-sm border transition-all capitalize ${
                selectedSubcategory === sub._id
                  ? 'bg-black text-white'
                  : 'bg-white border-gray-200 hover:border-gray-400'
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>
      )}

      {/* THE GRID */}
      <ScrollArea className='flex-1 pr-4'>
      <div>
        {isLoading ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className='h-64 bg-gray-200 animate-pulse rounded-2xl'
              />
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
            {filteredItems.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        ) : (
          <div className='text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300'>
            <p className='text-muted-foreground'>
              No products found in this category.
            </p>
          </div>
        )}
      </div>
      </ScrollArea>
    </div>
  )
}
