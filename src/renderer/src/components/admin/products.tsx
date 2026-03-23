import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMemo, useState } from 'react'
import type { Product } from 'src/shared/types/product'
import type { Category } from 'src/shared/types/category'
import { Button } from '../ui/button'
import {
  Loader2,
  Pen,
  Search,
  Layers,
  Plus,
  Settings2,
  Package,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react'
import Price from '@/lib/format'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Supplier } from 'src/shared/types/user'

type FormAction = 'product' | 'category' | 'subcategory'

type Props = {
  selectedProductId?: string
  items: Product[]
  categories: Category[]
  isLoading: boolean
  suppliers: Supplier[]
  showArchived: boolean
  onToggleArchived: (value: boolean) => void
  onCategoryChange: (categoryId?: string) => void
  onProductClick: (product: Product) => void
  onOpenForm: (mode: FormAction, data?: any, parent?: any) => void
}

export const AdminProductGrid = ({
  items,
  categories,
  isLoading,
  showArchived, // Use from props
  onToggleArchived, // Use from props
  onProductClick,
  onOpenForm,
  selectedProductId,
}: Props) => {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedSubcategory, setSelectedSubcategory] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const safeCategories = useMemo(
    () => (Array.isArray(categories) ? categories : []),
    [categories]
  )

  const rootCategories = useMemo(
    () => safeCategories.filter((cat) => !cat.parentId),
    [safeCategories]
  )

  const currentSubCategories = useMemo(() => {
    if (selectedCategory === 'all') return []
    return safeCategories.filter((cat) => cat.parentId === selectedCategory)
  }, [safeCategories, selectedCategory])

  const filteredItems = useMemo(() => {
    let results = Array.isArray(items) ? items : []

    // 1. Category Filter
    if (selectedCategory !== 'all') {
      if (selectedSubcategory) {
        results = results.filter(
          (item) => item.categoryId === selectedSubcategory
        )
      } else {
        const subIds = categories
          .filter((c) => c.parentId === selectedCategory)
          .map((s) => s._id)
        const targetIds = [selectedCategory, ...subIds]
        results = results.filter((item) => targetIds.includes(item.categoryId))
      }
    }

    // 2. Search Filter
    if (searchTerm) {
      const lowSearch = searchTerm.toLowerCase()
      results = results.filter(
        (item) =>
          item.name.toLowerCase().includes(lowSearch) ||
          item.sku?.toLowerCase().includes(lowSearch)
      )
    }

    return results
  }, [items, selectedCategory, selectedSubcategory, categories, searchTerm])
  return (
    <div className='flex flex-col h-full gap-6 p-8 bg-[#F8FAFC]'>
      {/* HEADER SECTION */}

      <div className='flex justify-between items-center p-6 bg-white border rounded-3xl shadow-sm'>
        <div>
          <div className='flex items-center gap-3 mb-1'>
            <div className='p-2 bg-indigo-600 rounded-lg text-white'>
              <Package size={20} />
            </div>
            <h1 className='text-3xl font-black text-slate-900 tracking-tight'>
              Inventory
            </h1>
          </div>
          <p className='text-sm font-medium text-slate-500 flex items-center gap-2'>
            {filteredItems.length} Products{' '}
            <span className='w-1 h-1 rounded-full bg-slate-300' /> Catalog
            Management
          </p>
        </div>

        <div className='flex gap-2'>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='outline' className='gap-2 rounded-xl'>
                <Settings2 size={16} /> Manage Catalog
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-56 rounded-xl'>
              <DropdownMenuLabel>Categories</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onOpenForm('category')}>
                <Plus size={14} className='mr-2' /> Add Category
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => {
                  // 1. Find the parent
                  const safeCategories = Array.isArray(categories)
                    ? categories
                    : []
                  const parent = safeCategories.find(
                    (c) => c._id === selectedCategory
                  )

                  // 2. Call the passed-down handler
                  // We pass 'subcategory' as the mode, null for data, and the parent object
                  onOpenForm('subcategory', null, parent ?? null)
                }}
              >
                <Layers size={14} className='mr-2' /> Add Sub-category
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            onClick={() => onOpenForm('product')} // Clean and concise
            className='bg-orange-500'
          >
            <Plus size={18} /> Add Product
          </Button>
        </div>
      </div>

      {/* CATEGORY NAVIGATION */}
      <div className='space-y-4'>
        <Tabs
          value={selectedCategory}
          onValueChange={(v) => {
            setSelectedCategory(v)
            setSelectedSubcategory('')
          }}
        >
          <TabsList
            className='flex w-full max-w-full flex-nowrap whitespace-nowrap h-14 items-center overflow-x-auto justify-start p-1.5 bg-slate-200/50 rounded-[20px] border border-slate-100 scrollbar-hide '
          >
            <TabsTrigger
              value='all'
              className='rounded-[14px] h-full px-8 text-sm font-bold data-[state=active]:bg-white data-[state=active]:text-indigo-600 data-[state=active]:shadow-sm transition-all'
            >
              All Assets
            </TabsTrigger>
            {rootCategories.map((cat) => (
              <TabsTrigger
                key={cat._id}
                value={cat._id}
                className='group rounded-[14px] h-full px-6 flex capitalize items-center gap-3 text-sm font-bold data-[state=active]:bg-white data-[state=active]:text-indigo-600 transition-all'
              >
                {cat.name}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpenForm('category', cat)
                  }}
                  className='opacity-0 group-hover:opacity-100 p-1 hover:bg-indigo-50 rounded-md transition-all'
                >
                  <Pen size={12} className='text-indigo-400' />
                </button>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* SUB-CATEGORIES ROW */}
        {currentSubCategories.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 p-2 bg-indigo-50/30 rounded-2xl border border-indigo-100/50 animate-in fade-in slide-in-from-top-1'>
            <span className='text-[10px] font-black text-indigo-300 uppercase px-3 tracking-widest'>
              Subtypes
            </span>
            <button
              onClick={() => setSelectedSubcategory('')}
              className={`text-xs font-bold px-4 py-1.5 rounded-xl transition-all ${
                selectedSubcategory === ''
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-indigo-400 hover:bg-indigo-50'
              }`}
            >
              Overview
            </button>
            {currentSubCategories.map((sub) => (
              <button
                key={sub._id}
                onClick={() => setSelectedSubcategory(sub._id)}
                className={`flex items-center gap-2 text-xs font-bold px-4 py-1.5 rounded-xl transition-all capitalize ${
                  selectedSubcategory === sub._id
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {sub.name}
                <Pen
                  size={10}
                  className={
                    selectedSubcategory === sub._id
                      ? 'text-indigo-200'
                      : 'text-slate-300'
                  }
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpenForm('category', sub)
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* DATA TABLE */}
      <div className='bg-white rounded-4xl flex-1 flex flex-col shadow-sm border border-slate-200/60 overflow-hidden'>
        <div className='p-6 border-b border-slate-50 flex items-center justify-between'>
          <div className='relative max-w-md group'>
            <Search
              className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors'
              size={18}
            />
            <input
              type='text'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search by ID, name or SKU...'
              className='w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-medium focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all'
            />
          </div>
          <div className='flex items-center justify-between px-2'>
            <button
              onClick={() => onToggleArchived(!showArchived)} // Calls parent setter
              className='flex items-center gap-3 group'
            >
              <div
                className={`w-9 h-5 rounded-full transition-all relative ${
                  showArchived ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${
                    showArchived ? 'translate-x-4' : ''
                  }`}
                />
              </div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider ${
                  showArchived ? 'text-indigo-600' : 'text-slate-500'
                }`}
              >
                Include Archived
              </span>
            </button>
          </div>
        </div>

        <div className='grid grid-cols-[2fr_1.5fr_1.5fr_1fr] px-8 py-4 bg-slate-50/50 text-[12px] uppercase font-black text-indigo-600 tracking-[0.2em]'>
          <span>Asset Details</span>
          <span>Category Type</span>
          <span>Inventory Status</span>
          <span className='text-right'>Valuation</span>
        </div>

        <div className='flex-1 overflow-y-auto'>
          {isLoading ? (
            <div className='flex flex-col items-center justify-center h-64 text-slate-400'>
              <Loader2
                className='animate-spin mb-4 text-indigo-500'
                size={32}
              />
              <p className='text-xs font-black uppercase tracking-[0.2em] text-slate-300'>
                Syncing Inventory...
              </p>
            </div>
          ) : filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const isLowStock =
                item.stockQuantity <= (item.lowStockThreshold || 5)
              const isActive = item._id === selectedProductId
              const isDeleted = item.metadata?.isDeleted
              return (
                <div
                  key={item._id}
                  onClick={() => onProductClick(item)}
                  className={`grid grid-cols-[2fr_1.5fr_1.5fr_1fr] px-8 py-5 border-b border-slate-50 transition-all cursor-pointer group items-center 
                    ${
                      isActive
                        ? 'bg-indigo-50/80 border-l-4 border-l-indigo-600 shadow-[inset_0_1px_2px_rgba(0,0,0,0,05)]'
                        : 'hover:bg-indigo-50/30'
                    } 
                    ${
                      isDeleted ? 'opacity-60 grayscale-[0.5] text-red-600' : ''
                    }
                  `}
                >
                  <div className='flex flex-col gap-1'>
                    <span className='text-sm font-bold text-slate-700 group-hover:text-orange-600 transition-colors capitalize'>
                      {item.name} {item.metadata?.isDeleted && ' (Archived)'}
                    </span>
                    <span className='inline-block w-fit px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono font-bold text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-400 transition-colors'>
                      {item.sku}
                    </span>
                  </div>

                  <div className='text-xs text-slate-500 font-bold capitalize'>
                    {categories.find((c) => c._id === item.categoryId)?.name ||
                      'General'}
                  </div>

                  <div className='flex items-center gap-3'>
                    <div
                      className={`px-3 py-1.5 rounded-xl flex items-center gap-2 border ${
                        isLowStock
                          ? 'bg-rose-50 border-rose-100 text-rose-600'
                          : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                      }`}
                    >
                      {isLowStock ? (
                        <AlertTriangle size={12} className='animate-pulse' />
                      ) : (
                        <div className='w-1.5 h-1.5 rounded-full bg-emerald-500' />
                      )}
                      <span className='text-xs font-black uppercase tracking-tighter'>
                        {item.stockQuantity} Units
                      </span>
                    </div>
                  </div>

                  <div className='flex items-center justify-end gap-4'>
                    <span className='text-sm font-black text-slate-900'>
                      <Price amount={item.price} />
                    </span>
                    <ChevronRight
                      size={14}
                      className='text-slate-200 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all'
                    />
                  </div>
                </div>
              )
            })
          ) : (
            <div className='flex flex-col items-center justify-center py-32 text-center'>
              <div className='bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mb-6'>
                <Package size={32} className='text-slate-300' />
              </div>
              <p className='text-slate-800 font-black text-lg'>
                No Assets Found
              </p>
              <p className='text-slate-400 text-sm font-medium'>
                Try adjusting your filters or search criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
