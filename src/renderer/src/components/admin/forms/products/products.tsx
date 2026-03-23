
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Save,
  Loader2,
  Sparkles,
  ImageIcon,
  X,
  UploadCloud,
} from 'lucide-react'
import type { Product } from 'src/shared/types/product'
import type { Category } from 'src/shared/types/category'
import type { Supplier } from 'src/shared/types/user'
import Price from '@/lib/format'

interface ProductFormProps {
  initialData?: Product | null
  categories: Category[]
  isLoading: boolean
  onSuccess: () => void
  suppliers: Supplier[]
  onSubmit: (
    data: Product,
    imageData?: { base64: string; type: string } | null
  ) => Promise<void>
}

export function ProductForm({
  initialData,
  categories,
  isLoading,
  suppliers,
  onSubmit,
}: ProductFormProps) {
  // --- IMAGE STATE ---
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageData, setImageData] = useState<{
    base64: string
    type: string
  } | null>(null)
  

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Product>({
    defaultValues: initialData || {
      type: 'product',
      status: 'active',
      stockQuantity: 0,
      lowStockThreshold: 5,
      price: 0,
      costPrice: 0,
    },
  })

  // --- IMAGE HANDLERS ---
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result as string
      setImagePreview(base64String)
      const pureBase64 = base64String.split(',')[1]
      setImageData({ base64: pureBase64, type: file.type })
    }
    reader.readAsDataURL(file)
  }

  // Financial calculations
  const price = watch('price') || 0
  const cost = watch('costPrice') || 0
  const profit = price - cost
  const margin = price > 0 ? ((profit / price) * 100).toFixed(1) : '0'

  const autoGenSKU = () => {
    const name = watch('name') || 'PRD'
    const prefix = name.substring(0, 3).toUpperCase()
    const random = Math.floor(1000 + Math.random() * 9000)
    setValue('sku', `${prefix}-${random}`, { shouldDirty: true })
  }
  // get categories
  const departments = useMemo(() => {
    const safeCategories = Array.isArray(categories) ? categories : []
    return safeCategories.filter((cat) => !cat.parentId)
  }, [categories])

  // selected cat
  const [selectedDeptId, setSelectedDeptId] = useState<string>(() => {
    if (!Array.isArray(categories)) return ''
  
    if (initialData?.categoryId) {
      const currentCat = categories.find(
        (c) => c._id === initialData.categoryId
      )
      return currentCat?.parentId || initialData.categoryId
    }
    return ''
  })

  // 3. Get Sub-categories belonging to the selected Department
  const subCategories = useMemo(() => {
    const safeCategories = Array.isArray(categories) ? categories : []
    return safeCategories.filter(
      (cat) => cat.parentId === selectedDeptId
    )
  }, [categories, selectedDeptId])

  return (
    // Note: We wrap onSubmit to include the imageData state
    <form
      onSubmit={handleSubmit((data) => onSubmit(data, imageData))}
      className='space-y-8 pb-32'
    >
      {/* SECTION: BASIC INFO */}
      <section className='space-y-4'>
        <h3 className='text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]'>
          Basic Information
        </h3>

        {/* IMAGE UPLOAD BOX */}
        <div className='flex items-center gap-6 p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-300'>
          <div className='relative h-24 w-24 bg-white rounded-xl border border-slate-100 flex-shrink-0 overflow-hidden shadow-sm'>
            {imagePreview ? (
              <>
                <img
                  src={imagePreview}
                  className='h-full w-full object-cover'
                  alt='Preview'
                />
                <button
                  type='button'
                  onClick={() => {
                    setImagePreview(null)
                    setImageData(null)
                  }}
                  className='absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600'
                >
                  <X size={12} />
                </button>
              </>
            ) : (
              <div className='h-full w-full flex flex-col items-center justify-center text-slate-300'>
                <ImageIcon size={24} />
              </div>
            )}
          </div>

          <div className='space-y-1'>
            <label className='text-xs font-bold text-slate-600 uppercase block'>
              Product Image
            </label>
            <p className='text-[10px] text-slate-400 mb-2'>
              PNG, JPG up to 2MB
            </p>
            <label className='cursor-pointer inline-flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm'>
              <UploadCloud size={14} className='text-orange-500' />
              Choose File
              <input
                type='file'
                accept='image/*'
                className='hidden'
                onChange={handleImageChange}
              />
            </label>
          </div>
        </div>

        <div className='space-y-1.5'>
          <label className='text-xs font-bold text-slate-600 uppercase'>
            Product Name
          </label>
          <input
            {...register('name', { required: 'Name is required' })}
            className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none capitalize'
          />
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-1.5 relative'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              SKU
            </label>
            <input
              {...register('sku')}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono'
            />
            <button
              type='button'
              onClick={autoGenSKU}
              className='absolute right-2 top-8 p-1.5 text-orange-500'
            >
              <Sparkles size={16} />
            </button>
          </div>
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              Barcode
            </label>
            <input
              {...register('barcode')}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm'
            />
          </div>
        </div>
      </section>

      {/* FINANCIALS (Kept same as your new version) */}
      <section className='p-5 bg-slate-900 rounded-2xl text-white space-y-5 shadow-xl'>
        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-1.5'>
            <label className='text-[10px] font-bold text-slate-400 uppercase'>
              Cost Price
            </label>
            <input
              type='number'
              step='0.01'
              {...register('costPrice', { valueAsNumber: true })}
              className='w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='text-[10px] font-bold text-slate-400 uppercase'>
              Selling Price
            </label>
            <input
              type='number'
              step='0.01'
              {...register('price', { valueAsNumber: true })}
              className='w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm'
            />
          </div>
        </div>
        <div className='pt-2 border-t border-slate-800 flex justify-between items-center'>
          <span className='text-lg font-black text-emerald-400'>
            Margin: {margin}%
          </span>
          <span className='text-lg font-black text-emerald-400'>
            Profit: <Price amount={profit} />
          </span>
        </div>
      </section>

      {/* INVENTORY & CATEGORY */}
      {/* SECTION: CATEGORY HIERARCHY */}
      <section className='space-y-4'>
        <h3 className='text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4'>
          Classification
        </h3>

        <div className='grid grid-cols-2 gap-4'>
          {/* STEP 1: Department (Parent) */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              Department
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => {
                setSelectedDeptId(e.target.value)
                setValue('categoryId', '') // Clear sub-category when department changes
              }}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500 transition-all'
            >
              <option value=''>Select Department...</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* STEP 2: Sub-Category (Filtered) */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              Sub-Category
            </label>
            <select
              {...register('categoryId', {
                required: 'Please select a sub-category',
              })}
              disabled={!selectedDeptId}
              className={`w-full bg-slate-50 border rounded-xl px-4 py-3 text-sm outline-none transition-all ${
                !selectedDeptId
                  ? 'opacity-50 cursor-not-allowed border-slate-100'
                  : 'border-slate-200 focus:border-orange-500'
              }`}
            >
              <option value=''>Select Sub-Category...</option>
              {/* Logic: If the selected Department has no sub-categories, 
          allow selecting the Department itself as the category.
        */}
              {subCategories.length === 0 && selectedDeptId && (
                <option value={selectedDeptId}>
                  Use Department as Category
                </option>
              )}
              {subCategories.map((sub) => (
                <option key={sub._id} value={sub._id}>
                  {sub.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className='text-[10px] text-red-500 font-bold uppercase mt-1'>
                {errors.categoryId.message}
              </p>
            )}
          </div>
        </div>
      </section>
      <section className='space-y-4'>
        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              Stock
            </label>
            <input
              type='number'
              {...register('stockQuantity', { valueAsNumber: true })}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm'
            />
          </div>
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-600 uppercase'>
              Low Alert
            </label>
            <input
              type='number'
              {...register('lowStockThreshold', { valueAsNumber: true })}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm'
            />
          </div>
        </div>

        <div className='space-y-1.5'>
          <label className='text-xs font-bold text-slate-600 uppercase'>
            Select Supplier
          </label>
          <select
            {...register('supplierId', { required: 'Supplier is required' })} // Changed from categoryId
            className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none'
          >
            <option value=''>Select supplier...</option>
            {suppliers.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* SUBMIT */}
      <div className='fixed bottom-0 right-0 w-full max-w-md p-6 bg-white border-t border-slate-100 z-50'>
        <button

          disabled={isLoading}
          className='w-full bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98]'
        >
          {isLoading ? (
            <Loader2 className='animate-spin' />
          ) : (
            <Save size={18} />
          )}
          {initialData ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  )
}
