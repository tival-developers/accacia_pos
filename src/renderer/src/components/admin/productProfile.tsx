import {
  Package,
  Tag,
  Barcode,
  TrendingUp,
  AlertCircle,
  Edit3,
  Trash2,
  Calendar,
  RefreshCw,
} from 'lucide-react'
import type { Product } from 'src/shared/types/product'
import Price from '@/lib/format'
import { Badge } from '../ui/badge'

interface Props {
  product: Product | null
  onEdit: (product: Product) => void
  onDelete: (product: Product) => void
  onRestore: (product: Product) => void
}

export function ProductProfileAside({ product, onEdit, onDelete, onRestore }: Props) {
  if (!product) {
    return (
      <aside className='w-96 border-l bg-slate-50/50 flex flex-col items-center justify-center p-8 text-center'>
        <div className='w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4'>
          <Package className='text-slate-300' size={32} />
        </div>
        <h3 className='text-slate-500 font-bold'>No Product Selected</h3>
        <p className='text-slate-400 text-xs mt-1'>
          Select a product from the grid to view detailed analytics and
          settings.
        </p>
      </aside>
    )
  }

  // Calculate Business Insights
  const profit = product.price - product.costPrice
  const margin = ((profit / product.costPrice) * 100).toFixed(1)
  const isLowStock = product.stockQuantity <= product.lowStockThreshold

  return (
    <aside className='w-96 border-l bg-white flex flex-col h-full shadow-2xl animate-in slide-in-from-right duration-300'>
      {/* Header Section */}
      <div className='p-6 border-b'>
        <div className='flex justify-between items-start mb-4'>
          <Badge
            className={
              product.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'
            }
          >
            {product.status.toUpperCase()}
          </Badge>
          <div className='flex gap-2'>
            {product.metadata?.isDeleted ? (
              /* RESTORE BUTTON - Shown if Archived/Deleted */
              <button
                onClick={() => onRestore(product)}
                className='flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors'
              >
                <RefreshCw size={16} />
                Restore Product
              </button>
            ) : (
              /* EDIT/DELETE BUTTONS - Shown if Active */
              <>
                <button
                  onClick={() => onEdit(product)}
                  className='p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors'
                >
                  <Edit3 size={18} />
                </button>
                <button
                  onClick={() => onDelete(product)}
                  className='p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors'
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>
        <h2 className='text-xl font-black text-slate-900 leading-tight'>
          {product.name}
        </h2>
        <p className='text-xs font-mono text-slate-400 mt-1 uppercase tracking-tighter'>
          SKU: {product.sku}
        </p>
      </div>

      <div className='flex-1 overflow-y-auto p-6 space-y-8'>
        {/* Inventory Analytics Cards */}
        <div className='grid grid-cols-2 gap-3'>
          <div
            className={`p-4 rounded-2xl border ${
              isLowStock
                ? 'bg-red-50 border-red-100'
                : 'bg-indigo-600 border-slate-100'
            }`}
          >
            <p className='text-[10px] text-white font-black uppercase mb-1'>
              In Stock
            </p> 
            <div className='flex items-end gap-1'>
              <span
                className={`text-2xl font-black ${
                  isLowStock ? 'text-red-600' : 'text-white'
                }`}
              >
                {product.stockQuantity}
              </span>
              <span className='text-[10px] text-white pb-1'>units</span>
            </div>
            {isLowStock && (
              <div className='flex items-center gap-1 text-red-500 mt-2 font-bold text-[10px]'>
                <AlertCircle size={10} /> LOW STOCK
              </div>
            )}
          </div>
          <div className='p-4 rounded-2xl border bg-indigo-600 border-slate-100'>
            <p className='text-[10px] font-black text-white uppercase mb-1'>
              Profit Margin
            </p>
            <div className='flex items-end gap-1'>
              <span className='text-2xl font-black text-white'>
                {margin}%
              </span>
              <TrendingUp size={14} className='text-white pb-1' />
            </div>
          </div>
        </div>

        {/* Pricing Deep Dive */}
        <section>
          <h4 className='text-[11px] font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2'>
            <Tag size={14} className='text-orange-500' /> Financial Overview
          </h4>
          <div className='space-y-3'>
            <div className='flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100'>
              <span className='text-sm text-slate-500'>Selling Price</span>
              <span className='font-bold text-slate-900'>
                <Price amount={product.price} />
              </span>
            </div>
            <div className='flex justify-between items-center px-3'>
              <span className='text-sm text-slate-500'>Cost Price</span>
              <span className='font-medium text-slate-400'>
                <Price amount={product.costPrice} />
              </span>
            </div>
            <div className='flex justify-between items-center px-3 italic'>
              <span className='text-sm text-slate-500'>Net Profit/Unit</span>
              <span className='font-bold text-emerald-600'>
                +<Price amount={profit} />
              </span>
            </div>
          </div>
        </section>

        {/* Organization */}
        <section>
          <h4 className='text-[11px] font-black text-slate-900 uppercase tracking-widest mb-4'>
            Product Details
          </h4>
          <div className='grid grid-cols-1 gap-4'>
            <div className='flex items-center gap-3'>
              <div className='w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600'>
                <Barcode size={16} />
              </div>
              <div>
                <p className='text-[10px] text-slate-400 font-bold uppercase'>
                  Barcode
                </p>
                <p className='text-sm font-medium'>
                  {product.barcode || 'No Barcode'}
                </p>
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <div className='w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600'>
                <Package size={16} />
              </div>
              <div>
                <p className='text-[10px] text-slate-400 font-bold uppercase'>
                  Category
                </p>
                <p className='text-sm font-medium'>{product.category}</p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Metadata */}
      <div className='p-6 bg-slate-50 border-t mt-auto'>
        <div className='flex items-center gap-2 text-[10px] text-slate-400 font-bold'>
          <Calendar size={12} />
          LAST UPDATED:{' '}
          {new Date(product.metadata.updatedAt).toLocaleDateString()}
        </div>
      </div>
    </aside>
  )
}
