import { useState, useEffect} from 'react'
import {
  Building2,
  Truck,
  Phone,
  Mail,
  Search,
  Plus,
  ShieldCheck,
  X,
  MapPin,
  Archive,
  Edit3,
  RotateCcw,
  User,
  Cpu,
  Layers,
  Notebook,
} from 'lucide-react'
import type { Supplier } from '../../../shared/types/user'
import { useApi } from '@/hooks/useApi';

const SuppliersDashboard = () => {
  // 1. Initialize the hook
  const { 
    data: suppliers, 
    loading, 
    execute: fetchSuppliers 
  } = useApi(window.api.suppliers.list, [], {
    onSuccess: (data) => {
      if (data.length > 0) {
        const exists = data.some(s => s._id === activeId);
        // Only update if we don't have a selection OR the selection is no longer in the list
        if (!activeId || !exists) {
          setActiveId(data[0]._id);
        }
      } else {
        setActiveId(null);
      }
    }
  });
  
  
  // --- 2. State ---
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  // --- 3. Search & Filter Effect (Debounced) ---
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchSuppliers({
        searchTerm: searchTerm,
        includeDeleted: showArchived
      });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, showArchived, fetchSuppliers]);

  

  // --- 5. Derived Data ---
  const selectedSupplier = suppliers.find((s) => s._id === activeId) || null;
  // ... (Keep handleAddNew and handleEdit as they are)
  const emptySupplier = (): Partial<Supplier> => ({
    type:'supplier',
    name: '',
    code: '',
    contactPerson: '',
    description: '',
    email: '',
    phone: '',
    status: 'active',
    address: {
      street: '',
      city: '',
    },
  })
  const [formData, setFormData] = useState(emptySupplier)

  // Open form for a NEW supplier
  const handleAddNew = () => {
    setEditingId(null)
    setFormData(emptySupplier())
    setIsFormOpen(true)
  }

  // Open form to EDIT existing supplier
  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier._id)
    setFormData({ ...supplier }) // Pre-fill the form
    setIsFormOpen(true)
  }

 
  // --- 6. Actions ---
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Since our backend 'suppliers:create' handler now handles both 
      // NEW (no _id) and EXISTING (has _id) docs, we just call create.
      const response = await window.api.suppliers.create(formData);

      if (response.success) {
        setIsFormOpen(false);
        setEditingId(null);
        
        // Trigger a refresh of the list
        fetchSuppliers({ 
          searchTerm, 
          includeDeleted: showArchived 
        });
        
        // Reset the form
        setFormData(emptySupplier());
      } else {
        // This will show the "Supplier code/name already in use" errors from the backend
        alert(response.error);
      }
    } catch (err) {
      console.error('Save error:', err);
      alert('A critical error occurred while saving.');
    }
  };
 
  const handleDeleteSoft = async (id: string) => {
    // Confirmation is still good practice
    if (
      !window.confirm(
        'Are you sure you want to archive this supplier? They will no longer appear in active searches.'
      )
    ) {
      return
    }

    try {
      const response = await window.api.suppliers.deleteSoft(id)

      if (response.success) {
        // 1. Reset active selection if we just deleted the current supplier
        if (activeId === id) {
          setActiveId(null)
        }

        // 2. Refresh the list (The backend query should now exclude this)
        fetchSuppliers()
      } else {
        alert(response.error || 'Failed to archive supplier')
      }
    } catch (err) {
      console.error('Soft delete error:', err)
    }
  }
  const handleRestore = async (id: string) => {
    try {
      const response = await window.api.suppliers.restore(id)
      if (response.success) {
        // Refresh list to show the supplier as active again
        fetchSuppliers()
      } else {
        alert(response.error)
      }
    } catch (err) {
      console.error('Restore error:', err)
    }
  }
  return (
    <div className='h-screen bg-slate-50 flex flex-col lg:flex-row overflow-hidden font-sans'>
      {/* LEFT SIDE: Directory */}
      <div className='w-full lg:w-5/12 h-full overflow-y-auto p-6 bg-slate-50/50 border-r border-slate-200/60'>
        {/* Header Section */}
        <header className='mb-8 flex justify-between items-end px-2'>
          <div>
            <div className='flex items-center gap-2 mb-1'>
              <div className='h-2 w-8 bg-indigo-600 rounded-full' />
              <span className='text-[10px] font-black text-indigo-600 uppercase tracking-widest'>
                Core Database
              </span>
            </div>
            <h1 className='text-4xl font-black text-slate-900 tracking-tight'>
              Suppliers
            </h1>
            <p className='text-slate-500 text-sm font-medium'>
              {suppliers.length} partners in your ecosystem
            </p>
          </div>
          <button
            onClick={() => handleAddNew()}
            className='group flex items-center justify-center h-12 w-12 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm active:scale-95'
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </header>

        {/* Search & Filters */}
        <div className='space-y-4 mb-8'>
          <div className='relative group'>
            <Search
              className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors'
              size={20}
            />
            <input
              type='text'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search by name or code...'
              className='w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm placeholder:text-slate-400 font-medium'
            />
          </div>

          <div className='flex items-center justify-between px-2'>
            <button
              onClick={() => setShowArchived(!showArchived)}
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
                className={`text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  showArchived ? 'text-indigo-600' : 'text-slate-500'
                }`}
              >
                Include Archived
              </span>
            </button>
          </div>
        </div>

        {/* List Section */}
        <div className='space-y-3'>
          {suppliers.map((s) => {
            const isActive = activeId === s._id
            const isArchived = s.metadata?.isDeleted

            return (
              <div
                key={s._id}
                onClick={() => setActiveId(s._id)}
                className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white border-indigo-500 shadow-md translate-x-1'
                    : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200'
                } ${isArchived ? 'opacity-60' : ''}`}
              >
                {/* Selection Indicator Line */}
                {isActive && (
                  <div className='absolute left-0 top-4 bottom-4 w-1 bg-indigo-500 rounded-r-full' />
                )}

                <div className='flex justify-between items-start'>
                  <div className='flex gap-4'>
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'bg-white text-slate-400 shadow-sm'
                      }`}
                    >
                      <Building2 size={22} />
                    </div>
                    <div>
                      <h4
                        className={`font-bold transition-colors ${
                          isActive ? 'text-indigo-900' : 'text-slate-800'
                        }`}
                      >
                        {s.name}
                      </h4>
                      <div className='flex items-center gap-2'>
                        <span className='text-[11px] font-mono font-bold text-slate-400'>
                          #{s.code}
                        </span>
                        {isArchived && (
                          <span className='flex items-center gap-1 text-[9px] font-black bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase'>
                            <Archive size={10} /> Archived
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight ${
                      s.status === 'active'
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        : 'bg-rose-50 text-rose-600 border border-rose-100'
                    }`}
                  >
                    {s.status}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* RIGHT SIDE: Detail View */}
      <div className='w-full lg:w-7/12 h-full overflow-y-auto p-12 bg-white'>
        {selectedSupplier ? (
          <div className='max-w-4xl mx-auto'>
            {/* 1. TOP ACTION BAR */}
            <div className='flex justify-between items-center mb-7'>
              <div className='flex items-center gap-2'>
                <span
                  className={`h-2 w-2 rounded-full animate-pulse ${
                    selectedSupplier.status === 'active'
                      ? 'bg-emerald-500'
                      : 'bg-rose-500'
                  }`}
                />
                <span className='text-[10px] font-black uppercase tracking-widest text-slate-400'>
                  Supplier Status: {selectedSupplier.status}
                </span>
              </div>

              <div className='flex gap-3'>
                {selectedSupplier.metadata?.isDeleted ? (
                  <button
                    onClick={() => handleRestore(selectedSupplier._id)}
                    className='flex items-center gap-2 px-6 py-3 bg-emerald-600 rounded-2xl font-bold text-white hover:bg-emerald-700 transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-emerald-200'
                  >
                    <RotateCcw size={18} /> Restore Entity
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => handleEdit(selectedSupplier)}
                      className='flex items-center gap-2 px-6 py-3 bg-slate-100 rounded-2xl font-bold text-slate-700 hover:bg-slate-200 transition-all active:scale-95'
                    >
                      <Edit3 size={18} /> Edit Details
                    </button>
                    <button
                      onClick={() => handleDeleteSoft(selectedSupplier._id)}
                      className='p-3 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl hover:bg-rose-600 hover:text-white transition-all group'
                      title='Archive Supplier'
                    >
                      <Archive
                        size={20}
                        className='group-hover:rotate-12 transition-transform'
                      />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* 2. HERO IDENTITY SECTION */}
            <div className='flex flex-col md:flex-row gap-8 items-start md:items-center mb-10 pb-7 border-b border-slate-100'>
              <div className='relative'>
                <div className='h-22 w-22 bg-linear-to-br from-indigo-600 to-violet-700 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-indigo-200 '>
                  <Truck size={36} strokeWidth={1.5} />
                </div>
                <div className='absolute -bottom-2 -right-2 h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-50'>
                  <ShieldCheck size={20} className='text-indigo-600' />
                </div>
              </div>

              <div className='space-y-2'>
                <h2 className='text-5xl font-black text-slate-900 tracking-tight capitalize'>
                  {selectedSupplier.name}
                </h2>
                <div className='flex flex-wrap gap-4'>
                  <p className='flex items-center gap-2 text-slate-500 font-semibold bg-slate-50 px-3 py-1 rounded-lg border border-slate-100'>
                    <User size={16} className='text-indigo-500' />
                    {selectedSupplier.contactPerson}
                  </p>
                  <p className='flex items-center gap-2 text-slate-400 font-mono text-sm px-3 py-1'>
                    UID: {selectedSupplier._id.slice(-8).toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. INFORMATION GRID */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
              {/* Contact Information (Re-imagined as a Clean Glass Card) */}
              <div className='p-8 rounded-4xl bg-blue-600 border border-slate-200/60 space-y-6'>
                <div className='flex items-center gap-3'>
                  <div className='p-2 bg-white rounded-lg shadow-sm'>
                    <MapPin size={18} className='text-indigo-600' />
                  </div>
                  <h3 className='text-sm font-black text-slate-800 uppercase tracking-widest'>
                    Contacts & Address
                  </h3>
                </div>

                <div className='space-y-4'>
                  <div className='group'>
                    <label className='text-[10px] font-bold text-black uppercase tracking-widest block mb-1'>
                      Primary Address
                    </label>
                    <p className='text-white font-medium leading-relaxed'>
                      {selectedSupplier.address.street}
                      <br />
                      {selectedSupplier.address.city},{' '}
                    </p>
                  </div>

                  <div className='h-px bg-slate-200 w-full' />

                  <div className='grid grid-cols-1 gap-4'>
                    <div className='flex items-center gap-3 group'>
                      <Mail
                        size={16}
                        className='text-white group-hover:text-indigo-600 transition-colors'
                      />
                      <span className='text-white font-medium'>
                        {selectedSupplier.email}
                      </span>
                    </div>
                    <div className='flex items-center gap-3 group'>
                      <Phone
                        size={16}
                        className='text-white group-hover:text-indigo-600 transition-colors'
                      />
                      <span className='text-white font-medium'>
                        {selectedSupplier.phone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

            
              <div className='relative overflow-hidden bg-amber-600 p-1 rounded-4xl shadow-2xl'>
                <div className='absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 blur-[80px] rounded-full' />
                <div className='relative bg-slate-slate-100 backdrop-blur-xl p-8 rounded-[1.8rem] border border-white/5 h-full flex flex-col justify-between'>
                  <div className='space-y-6'>
                    <div className='flex justify-between items-start'>
                      <div>
                        <h3 className='text-sm font-black text-white uppercase tracking-widest'>
                          Supplier Specialty
                        </h3>
                      </div>
                      <div className='h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-indigo-400 border border-white/10'>
                        <Cpu size={20} />
                      </div>
                    </div>

                    <div className='bg-white/5 rounded-2xl p-5 border border-white/10'>
                      <p className='text-[16px] text-white uppercase font-bold tracking-wider mb-2'>
                        {selectedSupplier.description}
                      </p>
                    </div>
                  </div>

                  
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className='h-full flex flex-col items-center justify-center'>
            <div className='relative mb-8'>
              <div className='absolute inset-0 bg-indigo-100 blur-3xl rounded-full opacity-50' />
              <div className='relative h-32 w-32 bg-white rounded-[3rem] shadow-xl border border-slate-100 flex items-center justify-center text-slate-200'>
                <Layers size={64} strokeWidth={1} />
              </div>
            </div>
            <h3 className='text-2xl font-bold text-slate-800 mb-2'>
              No Selection
            </h3>
            <p className='text-slate-400 text-center max-w-60'>
              Choose a supplier from the directory to initialize the data
              stream.
            </p>
          </div>
        )}
      </div>

      {/* Slide-over Form */}
      {isFormOpen && (
        <div
          className='fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 transition-opacity'
          onClick={() => setIsFormOpen(false)}
        />
      )}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-xl bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isFormOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <form onSubmit={handleSave} className='h-full flex flex-col'>
          <div className='p-8 border-b flex justify-between items-center bg-slate-50'>
            <h2 className='text-2xl font-black text-slate-900'> Supplier's Info</h2>
            <button
              type='button'
              onClick={() => setIsFormOpen(false)}
              className='p-2 hover:bg-slate-200 rounded-full transition-colors'
            >
              <X />
            </button>
          </div>

          <div className='flex-grow overflow-y-auto p-8 space-y-8'>
            {/* Basic Info */}
            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'>
                <Building2 size={14} /> Basic Details
              </h3>
              <div>
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    Company Name
                  </label>
                  <input
                    required
                    className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    Contact Person
                  </label>
                  <input
                    className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                    value={formData.contactPerson}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contactPerson: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
            {/* specialty */}
            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'>
                <Notebook size={14} /> Specialty
              </h3>
              <div>
                <label className='text-sm font-bold text-slate-700'>
                  Dealers in
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder='Describe the unique services or specialized goods this supplier provides...'
                  rows={4}
                  className='w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-4xl text-slate-700 placeholder:text-slate-400 outline-none transition-all resize-none focus:bg-white focus:border-indigo-500/30 focus:ring-4 focus:ring-indigo-500/5 leading-relaxed'
                />
              </div>
            </div>
            {/* Contact Details */}
            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'>
                <Phone size={14} /> Communication
              </h3>
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    Email Address
                  </label>
                  <div className='relative'>
                    <Mail
                      className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'
                      size={16}
                    />
                    <input
                      type='email'
                      required
                      placeholder='contact@company.com'
                      className='w-full pl-11 pr-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    Phone Number
                  </label>
                  <div className='relative'>
                    <Phone
                      className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400'
                      size={16}
                    />
                    <input
                      type='tel'
                      required
                      placeholder='+1 (555) 000-0000'
                      className='w-full pl-11 pr-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address - Nested Object Handling */}
            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'>
                <MapPin size={14} /> Address Information
              </h3>
              <div >
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    Street Address
                  </label>
                  <input
                    className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                    value={formData.address?.street}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: {
                          ...formData.address!,
                          street: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className='space-y-2'>
                  <label className='text-sm font-bold text-slate-700'>
                    City
                  </label>
                  <input
                    className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none'
                    value={formData.address?.city}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: { ...formData.address!, city: e.target.value },
                      })
                    }
                  />
                </div>
                
              </div>
            </div>
          </div>

          <div className='p-8 border-t flex gap-4 bg-white'>
            <button
              type='button'
              onClick={() => setIsFormOpen(false)}
              className='flex-1 py-4 font-bold text-slate-500'
            >
              Cancel
            </button>
            <button
              type='submit'
              className='flex-2 bg-indigo-600 py-4 rounded-2xl text-white font-bold hover:bg-indigo-700 shadow-xl'
            >
              Save Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SuppliersDashboard
