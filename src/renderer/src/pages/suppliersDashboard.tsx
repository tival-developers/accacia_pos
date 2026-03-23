
import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2, Truck, Phone, Mail, Search, Plus, ShieldCheck,
  X, MapPin, Archive, Edit3, RotateCcw, User, Cpu, Layers, Notebook,
} from 'lucide-react';
import type { Supplier } from '../../../shared/types/user';
import { useApi } from '@/hooks/useApi';

// 1. Move static helpers outside to prevent re-renders
const getEmptySupplier = (): Partial<Supplier> => ({
  type: 'supplier',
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
});

const SuppliersDashboard = () => {
  // --- 2. State Management ---
  const [searchTerm, setSearchTerm] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Supplier>>(getEmptySupplier());

  // --- 3. API Integration ---
  const { 
    data: suppliers = [], // Default to empty array
    loading, 
    execute: fetchSuppliers 
  } = useApi(window.api.suppliers.list, [], {
    onSuccess: (data) => {
      if (data.length > 0) {
        // Use functional state or check against the current selection logic
        setActiveId(prev => {
          const exists = data.some(s => s._id === prev);
          return (prev && exists) ? prev : data[0]._id;
        });
      } else {
        setActiveId(null);
      }
    }
  });

  // --- 4. Side Effects (Debounced Search) ---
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
  const selectedSupplier = useMemo(() => 
    suppliers.find((s) => s._id === activeId) || null
  , [suppliers, activeId]);

  // --- 6. Event Handlers ---
  const handleAddNew = () => {
    setEditingId(null);
    setFormData(getEmptySupplier());
    setIsFormOpen(true);
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingId(supplier._id);
    setFormData({ ...supplier });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await window.api.suppliers.create(formData);
      if (response.success) {
        setIsFormOpen(false);
        setEditingId(null);
        fetchSuppliers({ searchTerm, includeDeleted: showArchived });
        setFormData(getEmptySupplier());
      } else {
        alert(response.error);
      }
    } catch (err) {
      console.error('Save error:', err);
      alert('A critical error occurred while saving.');
    }
  };

  const handleDeleteSoft = async (id: string) => {
    if (!window.confirm('Archive this supplier? They will no longer appear in active searches.')) return;

    try {
      const response = await window.api.suppliers.deleteSoft(id);
      if (response.success) {
        if (activeId === id) setActiveId(null);
        fetchSuppliers();
      } else {
        alert(response.error || 'Failed to archive supplier');
      }
    } catch (err) {
      console.error('Soft delete error:', err);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      const response = await window.api.suppliers.restore(id);
      if (response.success) fetchSuppliers();
      else alert(response.error);
    } catch (err) {
      console.error('Restore error:', err);
    }
  };

  return (
    <div className='h-screen bg-slate-50 flex flex-col lg:flex-row overflow-hidden font-sans'>
      {/* LEFT SIDE: Directory */}
      <div className='w-full lg:w-5/12 h-full overflow-y-auto p-6 bg-slate-50/50 border-r border-slate-200/60'>
        <header className='mb-8 flex justify-between items-end px-2'>
          <div>
            <div className='flex items-center gap-2 mb-1'>
              <div className='h-2 w-8 bg-indigo-600 rounded-full' />
              <span className='text-[10px] font-black text-indigo-600 uppercase tracking-widest'>Core Database</span>
            </div>
            <h1 className='text-4xl font-black text-slate-900 tracking-tight'>Suppliers</h1>
            <p className='text-slate-500 text-sm font-medium'>{suppliers.length} partners in your ecosystem</p>
          </div>
          <button onClick={handleAddNew} className='group flex items-center justify-center h-12 w-12 bg-white border-2 border-slate-200 text-slate-900 rounded-2xl hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm active:scale-95'>
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </header>

        {/* Search & Filters */}
        <div className='space-y-4 mb-8'>
          <div className='relative group'>
            <Search className='absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors' size={20} />
            <input
              type='text'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search by name or code...'
              className='w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all shadow-sm'
            />
          </div>
          <div className='flex items-center justify-between px-2'>
            <button onClick={() => setShowArchived(!showArchived)} className='flex items-center gap-3 group'>
              <div className={`w-9 h-5 rounded-full transition-all relative ${showArchived ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${showArchived ? 'translate-x-4' : ''}`} />
              </div>
              <span className={`text-[11px] font-bold uppercase tracking-wider ${showArchived ? 'text-indigo-600' : 'text-slate-500'}`}>Include Archived</span>
            </button>
          </div>
        </div>

        {/* List Section */}
        <div className='space-y-3'>
          {suppliers.map((s) => {
            const isActive = activeId === s._id;
            const isArchived = s.metadata?.isDeleted;
            return (
              <div
                key={s._id}
                onClick={() => setActiveId(s._id)}
                className={`group relative p-4 rounded-2xl border transition-all cursor-pointer ${isActive ? 'bg-white border-indigo-500 shadow-md translate-x-1' : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200'} ${isArchived ? 'opacity-60' : ''}`}
              >
                {isActive && <div className='absolute left-0 top-4 bottom-4 w-1 bg-indigo-500 rounded-r-full' />}
                <div className='flex justify-between items-start'>
                  <div className='flex gap-4'>
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${isActive ? 'bg-indigo-50 text-indigo-600' : 'bg-white text-slate-400 shadow-sm'}`}>
                      <Building2 size={22} />
                    </div>
                    <div>
                      <h4 className={`font-bold capitalize ${isActive ? 'text-indigo-900' : 'text-slate-800'}`}>{s.name}</h4>
                      <div className='flex items-center gap-2'>
                        <span className='text-[11px] font-mono font-bold text-slate-400'>#{s.code}</span>
                        {isArchived && <span className='flex items-center gap-1 text-[9px] font-black bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase'><Archive size={10} /> Archived</span>}
                      </div>
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-tight ${s.status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'} border`}>
                    {s.status}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT SIDE: Detail View */}
      <div className='w-full lg:w-7/12 h-full overflow-y-auto p-12 bg-white'>
        {selectedSupplier ? (
          <div className='max-w-4xl mx-auto'>
            <div className='flex justify-between items-center mb-7'>
              <div className='flex items-center gap-2'>
                <span className={`h-2 w-2 rounded-full ${selectedSupplier.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`} />
                <span className='text-[10px] font-black uppercase tracking-widest text-slate-400'>Status: {selectedSupplier.status}</span>
              </div>
              <div className='flex gap-3'>
                {selectedSupplier.metadata?.isDeleted ? (
                  <button onClick={() => handleRestore(selectedSupplier._id)} className='flex items-center gap-2 px-6 py-3 bg-emerald-600 rounded-2xl font-bold text-white hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200'><RotateCcw size={18} /> Restore</button>
                ) : (
                  <>
                    <button onClick={() => handleEdit(selectedSupplier)} className='flex items-center gap-2 px-6 py-3 bg-slate-100 rounded-2xl font-bold text-slate-700 hover:bg-slate-200 transition-all'><Edit3 size={18} /> Edit</button>
                    <button onClick={() => handleDeleteSoft(selectedSupplier._id)} className='p-3 bg-rose-50 text-rose-600 border border-rose-100 rounded-2xl hover:bg-rose-600 hover:text-white transition-all'><Archive size={20} /></button>
                  </>
                )}
              </div>
            </div>

            <div className='flex flex-col md:flex-row gap-8 items-center mb-10 pb-7 border-b border-slate-100'>
              <div className='relative h-22 w-22 bg-indigo-600 rounded-3xl flex items-center justify-center text-white shadow-2xl'>
                <Truck size={36} strokeWidth={1.5} />
                <div className='absolute -bottom-2 -right-2 h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-slate-50'>
                  <ShieldCheck size={20} className='text-indigo-600' />
                </div>
              </div>
              <div className='space-y-2'>
                <h2 className='text-5xl font-black text-slate-900 tracking-tight capitalize'>{selectedSupplier.name}</h2>
                <div className='flex flex-wrap gap-4'>
                  <p className='flex items-center gap-2 text-slate-500 font-semibold bg-slate-50 px-3 py-1 rounded-lg border border-slate-100'><User size={16} className='text-indigo-500' /> {selectedSupplier.contactPerson}</p>
                </div>
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
              {/* Contact Card - Improved Contrast */}
              <div className='p-8 rounded-4xl bg-slate-900 space-y-6'>
                <div className='flex items-center gap-3'>
                  <div className='p-2 bg-indigo-500 rounded-lg'><MapPin size={18} className='text-white' /></div>
                  <h3 className='text-sm font-black text-white uppercase tracking-widest'>Contacts</h3>
                </div>
                <div className='space-y-4 text-slate-300'>
                  <div>
                    <label className='text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-1'>Primary Address</label>
                    <p className='text-white font-medium'>{selectedSupplier.address.street}, {selectedSupplier.address.city}</p>
                  </div>
                  <div className='h-px bg-slate-800' />
                  <div className='flex items-center gap-3'><Mail size={16} className='text-indigo-400' /> <span>{selectedSupplier.email}</span></div>
                  <div className='flex items-center gap-3'><Phone size={16} className='text-indigo-400' /> <span>{selectedSupplier.phone}</span></div>
                </div>
              </div>

              {/* Specialty Card */}
              <div className='relative overflow-hidden bg-indigo-600 p-8 rounded-4xl text-white'>
                <div className='flex justify-between items-start mb-6'>
                  <h3 className='text-sm font-black uppercase tracking-widest'>Supplier Specialty</h3>
                  <Cpu size={24} />
                </div>
                <div className='bg-white/10 rounded-2xl p-5 border border-white/10'>
                  <p className='text-lg font-bold italic leading-relaxed'>"{selectedSupplier.description}"</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className='h-full flex flex-col items-center justify-center'>
            <div className='relative h-32 w-32 bg-white rounded-[3rem] shadow-xl border border-slate-100 flex items-center justify-center text-slate-200'>
              <Layers size={64} strokeWidth={1} />
            </div>
            <h3 className='text-2xl font-bold text-slate-800 mt-8'>No Selection</h3>
            <p className='text-slate-400 text-center max-w-60'>Select a supplier to view details.</p>
          </div>
        )}
      </div>

      {/* Slide-over Form */}
      {isFormOpen && <div className='fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40' onClick={() => setIsFormOpen(false)} />}
      <div className={`fixed inset-y-0 right-0 w-full max-w-xl bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isFormOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <form onSubmit={handleSave} className='h-full flex flex-col'>
          <div className='p-8 border-b flex justify-between items-center bg-slate-50'>
            <h2 className='text-2xl font-black text-slate-900'>{editingId ? 'Edit Supplier' : 'New Supplier'}</h2>
            <button type='button' onClick={() => setIsFormOpen(false)} className='p-2 hover:bg-slate-200 rounded-full'><X /></button>
          </div>

          <div className='flex-grow overflow-y-auto p-8 space-y-8'>
            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'><Building2 size={14} /> Basic Details</h3>
              <div className='grid gap-4'>
                <input required placeholder='Company Name' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none' value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                <input placeholder='Contact Person' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500 outline-none' value={formData.contactPerson} onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })} />
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'><Notebook size={14} /> Specialty</h3>
              <textarea rows={3} placeholder='What do they supply?' className='w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-500 transition-all' value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>

            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'><Phone size={14} /> Communication</h3>
              <div className='grid grid-cols-2 gap-4'>
                <input type='email' required placeholder='Email' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500' value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                <input type='tel' required placeholder='Phone' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500' value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </div>
            </div>

            <div className='space-y-4'>
              <h3 className='text-xs font-bold text-indigo-600 uppercase flex items-center gap-2'><MapPin size={14} /> Address</h3>
              <div className='grid gap-4'>
                <input placeholder='Street' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500' value={formData.address?.street} onChange={(e) => setFormData({ ...formData, address: { ...formData.address!, street: e.target.value } })} />
                <input placeholder='City' className='w-full px-5 py-3 rounded-xl bg-slate-100 border-2 border-transparent focus:border-indigo-500' value={formData.address?.city} onChange={(e) => setFormData({ ...formData, address: { ...formData.address!, city: e.target.value } })} />
              </div>
            </div>
          </div>

          <div className='p-8 border-t flex gap-4 bg-white'>
            <button type='button' onClick={() => setIsFormOpen(false)} className='flex-1 py-4 font-bold text-slate-500'>Cancel</button>
            <button type='submit' className='flex-2 bg-indigo-600 py-4 px-8 rounded-2xl text-white font-bold hover:bg-indigo-700 shadow-xl transition-all'>Save Supplier</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SuppliersDashboard;