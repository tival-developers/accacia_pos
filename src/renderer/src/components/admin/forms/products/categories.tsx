import { useForm } from 'react-hook-form'
import { FolderPlus, Save, Loader2, Layers, Info } from 'lucide-react'
import type { Category } from 'src/shared/types/category'
import { zodResolver } from '@hookform/resolvers/zod'
import z from 'zod'
import { useEffect } from 'react'

interface CategoryFormProps {
  initialData?: Category | null
  parentCategory?: Category | null
  isLoading: boolean
  // Use Omit to say: "Give me everything in Category EXCEPT _id and _rev"
  onSubmit: (data: Omit<Category, '_id' | '_rev'>) => Promise<void>
  onSuccess: () => void
}
const categorySchema = z.object({
  _id: z.string().optional(),
  type: z.literal('category'),
  name: z.string().trim().min(2, 'Min 2 characters').max(50),
  slug: z.string().trim().min(2).max(50),

  // Use .nullable() to match PouchDB/SQL null patterns
  parentId: z.string().nullable(),

  level: z.number().int().min(0),
  status: z.enum(['active', 'inactive', 'archived']),

  metadata: z.object({
    isDeleted: z.boolean(),
  }),
})

// This helps you verify the schema matches the interface
type CategoryFormValues = z.infer<typeof categorySchema>
export function CategoryForm({
  initialData,
  parentCategory,
  isLoading,
  onSubmit,
  onSuccess,
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialData || {
      type: 'category', 
      name: '',
      slug: '',
      parentId: parentCategory?._id || null,
      level: parentCategory ? parentCategory.level + 1 : 0,
      status: 'active',
      metadata: { isDeleted: false },
    },
  })

  useEffect(() => {
    if (initialData) reset(initialData)
  }, [initialData, reset])
  const generateSlug = (val: string) => {
    return val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setValue('name', val)
    if (!initialData) {
      // Only auto-slug during creation
      setValue('slug', generateSlug(val))
    }
  }
  const handleFormSubmit = async (data: CategoryFormValues) => {
    // 1. Pass the form data to the onSubmit prop (from the parent)
    await onSubmit(data as any); 
    
    // 2. Call the callback to close the form or refresh the UI
    onSuccess(); 
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className='space-y-6'>
      {/* CONTEXT HEADER */}
      {parentCategory && (
        <div className='flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-2xl'>
          <Layers className='text-blue-500 shrink-0' size={20} />
          <div>
            <p className='text-[10px] font-black text-blue-500 uppercase tracking-wider'>
              Creating Sub-Category
            </p>
            <p className='text-sm font-bold text-blue-900'>
              Under: {parentCategory.name}
            </p>
          </div>
        </div>
      )}

      {/* BASIC FIELDS */}
      <div className='space-y-4'>
        <div className='space-y-1.5'>
          <label className='text-xs font-bold text-slate-500 uppercase'>
            Category Name
          </label>
          <input
            {...register('name', { required: 'Name is required' })}
            onChange={handleNameChange}
            className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-orange-500 outline-none capitalize'
            placeholder={
              parentCategory
                ? 'e.g. IPA, Stout, Lager'
                : 'e.g. Beverages, Electronics'
            }
          />
          {errors.name && (
            <p className='text-[10px] text-red-500 font-bold'>
              {errors.name.message}
            </p>
          )}
        </div>

        <div className='space-y-1.5'>
          <label className='text-xs font-bold text-slate-500 uppercase'>
            URL Slug
          </label>
          <input
            {...register('slug', { required: 'Slug is required' })}
            className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono text-slate-400 focus:text-slate-900 focus:border-orange-500 outline-none'
          />
        </div>

        <div className='space-y-1.5'>
          <label className='text-xs font-bold text-slate-500 uppercase'>
            Display Status
          </label>
          <select
            {...register('status')}
            className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none'
          >
            <option value='active'>Visible (Active)</option>
            <option value='inactive'>Hidden (Inactive)</option>
            <option value='archived'>Archived</option>
          </select>
        </div>
      </div>

      {/* INFO BOX */}
      <div className='p-4 bg-slate-50 rounded-2xl flex gap-3'>
        <Info className='text-slate-400 shrink-0' size={18} />
        <p className='text-[11px] text-slate-500 leading-relaxed'>
          Categories help organize your POS grid.{' '}
          {parentCategory
            ? 'Sub-categories will appear as filter buttons within the parent tab.'
            : 'Top-level categories will appear as main tabs at the top of the screen.'}
        </p>
      </div>

      {/* SUBMIT */}
      <div className='pt-4'>
        <button
          disabled={isLoading}
          className='w-full bg-slate-900 hover:bg-black text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50'
        >
          {isLoading ? (
            <Loader2 className='animate-spin' />
          ) : initialData ? (
            <Save size={18} />
          ) : (
            <FolderPlus size={18} />
          )}
          {initialData
            ? 'Update Category'
            : parentCategory
            ? 'Add Sub-Category'
            : 'Create Category'}
        </button>
      </div>
    </form>
  )
}
