import { useCallback, useEffect, useState } from 'react'
import { AdminProductGrid } from '@/components/admin/products'
import { ProductProfileAside } from '@/components/admin/productProfile'
import type { Product } from 'src/shared/types/product'
import { X } from 'lucide-react'
import { useInventory } from '@/hooks/products'
import { ProductForm } from '@/components/admin/forms/products/products'
import { CategoryForm } from '@/components/admin/forms/products/categories'
import { useApi } from '@/hooks/useApi'

type FormMode = 'product' | 'category' | 'subcategory' | null

interface FormState {
  mode: FormMode
  data: any | null // The existing record for updates
  parent?: any | null // For sub-category creation
}

export function InventorySlideOver({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  if (!isOpen) return null

  return (
    <div className='fixed inset-0 z-50 flex justify-end'>
      {/* Backdrop */}
      <div
        className='absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300'
        onClick={onClose}
      />

      {/* Panel */}
      <div className='relative w-full max-w-md bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col'>
        <div className='p-6 border-b flex justify-between items-center'>
          <div>
            <h2 className='text-xl font-black text-slate-900 uppercase tracking-tight'>
              {title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-slate-100 rounded-full transition-colors'
          >
            <X size={20} className='text-slate-400' />
          </button>
        </div>

        <div className='flex-1 overflow-y-auto p-6'>{children}</div>
      </div>
    </div>
  )
}

export default function ProductsDashboard() {
  const {
    data: suppliers,
    loading: loadingSuppliers,
    execute: fetchSuppliers,
  } = useApi(window.api.suppliers.list)

  const {
    products,
    categories,
    loading,
    showArchived,
    setShowArchived,
    saveProduct,
    saveCategory,
    deleteProduct,
    setCategoryFilter,
    restoreProduct,
  } = useInventory()

  useEffect(() => {
    fetchSuppliers()
  }, [fetchSuppliers])

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [formState, setFormState] = useState<FormState>({
    mode: null,
    data: null,
  })

  // --- Form handlers ---
  const onOpenForm = useCallback((mode: FormMode, data?: any, parent?: any) => {
    setFormState({ mode, data: data || null, parent: parent || null })
  }, [])

  const closeForm = () => setFormState({ mode: null, data: null })

  const activeProduct =
    products?.find((p) => p._id === selectedProduct?._id) || selectedProduct

  const handleDeleteSoft = async (id: string) => {
    if (
      !window.confirm(
        'Archive this product? It will be hidden from active searches.'
      )
    )
      return
    await deleteProduct(id)
    setSelectedProduct(null)
  }
  const handleRestore = async (id: string) => {
    if (
      !window.confirm(
        'Restore this product? It will be shown in active searches.'
      )
    )
      return
    await restoreProduct(id)
    setSelectedProduct(null)
  }

  return (
    <>
      <div className='flex h-screen w-full'>
        <div className='flex-1 overflow-auto'>
          <AdminProductGrid
            items={products || []}
            categories={categories || []}
            isLoading={loading || loadingSuppliers}
            suppliers={suppliers || []}
            showArchived={showArchived}
            selectedProductId={selectedProduct?._id}
            onToggleArchived={setShowArchived}
            onCategoryChange={setCategoryFilter}
            onProductClick={setSelectedProduct}
            onOpenForm={(mode, data, parent) =>
              setFormState({ mode, data, parent })
            }
          />
        </div>

        <ProductProfileAside
          product={activeProduct}
          onEdit={(product) => onOpenForm('product', product)}
          onDelete={() =>
            selectedProduct?._id && handleDeleteSoft(selectedProduct._id)
          }
          onRestore={() =>
            selectedProduct?._id && handleRestore(selectedProduct._id)
          }
        />
      </div>

      {/* Slide-over form */}
      <InventorySlideOver
        isOpen={formState.mode !== null}
        onClose={closeForm}
        title={
          formState.mode === 'product'
            ? formState.data
              ? 'Edit Product'
              : 'New Product'
            : formState.mode === 'subcategory'
            ? 'New Sub-Category'
            : formState.data
            ? 'Edit Category'
            : 'New Category'
        }
      >
        {formState.mode === 'product' && (
          <ProductForm
            initialData={formState.data}
            categories={categories || []}
            suppliers={suppliers || []}
            onSubmit={async (data, imageData) => {
              const result = await saveProduct(data, imageData)
              if (result.success) closeForm()
            }}
            isLoading={loading}
            onSuccess={closeForm}
          />
        )}

        {(formState.mode === 'category' ||
          formState.mode === 'subcategory') && (
          <CategoryForm
            initialData={formState.data}
            parentCategory={formState.parent}
            onSubmit={async (data) => {
              const result = await saveCategory(data)
              if (result.success) closeForm()
            }}
            isLoading={loading}
            onSuccess={closeForm}
          />
        )}
      </InventorySlideOver>
    </>
  )
}
