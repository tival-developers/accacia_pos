import React, { useState, useMemo, useEffect } from 'react'
import {
  Search,
  UserCircle,
  UserPlus,
  X,
  Pen,
  Trash,
  RotateCcw,
} from 'lucide-react'

import type { User } from 'src/shared/types/user'

// Import both forms
import { CreateStaffForm } from '@/components/admin/forms/staff/create'
import { StaffForm } from '@/components/admin/forms/staff/update'
import { useStaffStore } from '@/hooks/staffStore'
import { Button } from '@/components/ui/button'

const StaffPage: React.FC = () => {
  //const { staff, loading, refresh, deleteUser, restoreUser } = useStaffStore()
  const { staff, deleteUser, restoreUser, fetchStaff } = useStaffStore()
  // UI State
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<
    'all' | 'admin' | 'cashier' | 'manager' | 'inactive'
  >('all')
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const [staffToEdit, setStaffToEdit] = useState<User | null>(null)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)
  const [deleteInput, setDeleteInput] = useState('')
  const refresh = fetchStaff
  const saveUser = useStaffStore((state) => state.saveUser)

  useEffect(() => {
    refresh(activeTab === 'inactive')
  }, [activeTab, refresh])
  

  const handleEdit = (person: User, e: React.MouseEvent) => {
    e.stopPropagation()
    setStaffToEdit(person)
    setIsPanelOpen(true)
  }

  const handleDeleteClick = (person: User, e: React.MouseEvent) => {
    e.stopPropagation()
    setUserToDelete(person)
    setDeleteInput('')
  }

  const handleRestore = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const result = await restoreUser(id)
    if (!result.success) alert(`Restore failed: ${result.error}`)
  }

  const confirmDeletion = async () => {
    if (deleteInput === 'DELETE' && userToDelete) {
      const result = await deleteUser(userToDelete._id)
      if (result.success) {
        if (selectedStaffId === userToDelete._id) setSelectedStaffId(null)
        setUserToDelete(null)
      } else {
        alert(`Delete failed: ${result.error}`)
      }
    }
  }

  const closePanel = () => {
    setIsPanelOpen(false)
    setStaffToEdit(null)
  }

  const filteredStaff = useMemo(() => {
    return staff.filter((person) => {
      const isDeletedOrInactive =
        person.status === 'inactive' || person.metadata?.isDeleted === true

      if (activeTab === 'inactive') {
        if (!isDeletedOrInactive) return false
      } else {
        if (isDeletedOrInactive) return false
        if (activeTab !== 'all' && person.role.toLowerCase() !== activeTab)
          return false
      }

      return (
        person.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        person.username.toLowerCase().includes(searchQuery.toLowerCase())
      )
    })
  }, [staff, searchQuery, activeTab])

  const selectedStaff = staff.find((s) => s._id === selectedStaffId)
  

  return (
    <div className='flex flex-1 overflow-hidden h-screen bg-slate-50'>
      {/* MAIN CONTENT AREA */}
      <main className='flex-1 flex flex-col p-6 overflow-hidden'>
        <div className='flex justify-between items-center mb-6 shrink-0'>
          <h1 className='text-2xl font-black text-slate-900'>
            Team Management
          </h1>
          <button
            onClick={() => {
              setStaffToEdit(null)
              setIsPanelOpen(true)
            }}
            className='bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/20 transition-all active:scale-95'
          >
            <UserPlus size={18} />
            Add New Staff
          </button>
        </div>

        {/* Tabs */}
        <div className='flex gap-8 border-b border-gray-200 mb-6 shrink-0'>
          {(['all', 'admin', 'cashier', 'manager', 'inactive'] as const).map(
            (tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setSelectedStaffId(null); 
                }}
                className={`pb-4 px-2 font-bold text-sm capitalize transition-all ${
                  activeTab === tab
                    ? 'text-orange-500 border-b-2 border-orange-500'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab === 'all'
                  ? 'All Staff'
                  : tab === 'inactive'
                  ? 'Deactivated'
                  : `${tab}s`}
              </button>
            )
          )}
        </div>

        {/* Table Container */}
        <div className='bg-white rounded-2xl flex-1 flex flex-col shadow-sm border border-gray-100 overflow-hidden'>
          <div className='p-4 border-b border-gray-50 shrink-0'>
            <div className='relative max-w-md'>
              <Search
                className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
                size={18}
              />
              <input
                type='text'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search staff...'
                className='w-full pl-10 pr-4 py-2 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-orange-500/20'
              />
            </div>
          </div>

          {/* 1. Header: Use grid-cols-4 and let Full Name span 2 */}
          <div className='grid grid-cols-3 px-6 py-3 bg-gray-50/50 text-[11px] uppercase font-black text-gray-400 tracking-wider shrink-0'>
            <span>Username</span>
            <span className=''>Full Name</span> {/* Span 2 matches data */}
            <span className='text-right'>Role</span>
          </div>

          {/* 2. Data Row */}
          {filteredStaff.map((person) => (
            <div
              key={person._id}
              onClick={() => setSelectedStaffId(person._id)}
              className={`grid grid-cols-3 px-6 py-4 border-b border-gray-50 items-center cursor-pointer hover:bg-orange-50/30 ${
                selectedStaffId === person._id
                  ? 'bg-orange-100 border-l-4 border-l-orange-500'
                  : ''
              }`}
            >
              <span className='text-sm font-bold text-slate-700 truncate'>
                @{person.username}
              </span>
              <span className='text-sm font-medium text-gray-500  truncate capitalize'>
                {' '}
                {/* Match header span */}
                {person.fullName}
              </span>
              <div className='flex justify-end'>
                {' '}
                {/* No col-span here, it's already in the 4th slot */}
                <span
                  className={`text-[10px] px-2 py-1 rounded-full font-black uppercase ${
                    person.role === 'admin'
                      ? 'bg-purple-100 text-purple-600'
                      : 'bg-blue-100 text-blue-600'
                  }`}
                >
                  {person.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* RIGHT SIDEBAR: Staff Profile */}
      <aside className='w-100 h-full bg-white border-l flex flex-col shrink-0 overflow-hidden'>
        {/* Header Section: shrink-0 keeps it from disappearing */}
        <div className='flex items-center justify-between p-6 pb-4 shrink-0'>
          <h3 className='text-lg font-black text-slate-900'>Staff Profile</h3>
          {selectedStaff && (
            <div className='flex gap-2'>
              {activeTab === 'inactive' ? (
                <Button
                  onClick={(e) => handleRestore(selectedStaff._id, e)}
                  className='p-1.5 text-blue-500 hover:bg-blue-50 rounded-md transition-all'
                >
                  Restore <RotateCcw size={18} />
                </Button>
              ) : (
                <>
                  <button
                    onClick={(e) => handleEdit(selectedStaff, e)}
                    className='p-1.5 text-slate-400 hover:text-orange-500'
                  >
                    <Pen size={18} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(selectedStaff, e)}
                    className='p-1.5 text-red-600 hover:text-red-500'
                  >
                    <Trash size={18} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {selectedStaff ? (
          // flex-1 and min-h-0 are the "magic" classes to fix scrolling
          <div className='flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-right-4 duration-300'>
            {/* Scrollable Content Area */}
            <div className='flex-1 overflow-y-auto px-6 space-y-6 custom-scrollbar'>
              {/* Header Card - Changed bg-purple to bg-slate to match text contrast */}
              <div className='flex flex-col items-center p-6 bg-slate-50 rounded-2xl border border-slate-100'>
                <div className='w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4 shadow-inner'>
                  <UserCircle size={48} />
                </div>
                <h4 className='text-xl font-bold text-slate-900 text-center capitalize'>
                  {selectedStaff.fullName}
                </h4>
                <p className='text-sm text-gray-500'>
                  @{selectedStaff.username}
                </p>
                <span className='mt-2 px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-full uppercase tracking-wider'>
                  {selectedStaff.role}
                </span>
              </div>

              {/* Essential Data */}
              <div className='space-y-4 pb-6'>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-400 font-medium'>Email</span>
                  <span className='text-slate-700 font-medium truncate ml-4'>
                    {selectedStaff.email}
                  </span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-400 font-medium'>Phone</span>
                  <span className='text-slate-700 font-medium'>
                    {selectedStaff.phone}
                  </span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-400 font-medium'>
                    Security PIN
                  </span>
                  <span className='font-mono font-bold text-slate-700 tracking-widest'>
                    {selectedStaff.pin.replace(/./g, '*')}
                  </span>
                </div>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-400 font-medium'>Status</span>
                  <span
                    className={`font-bold capitalize ${
                      selectedStaff.status === 'active'
                        ? 'text-green-500'
                        : 'text-red-500'
                    }`}
                  >
                    {selectedStaff.status}
                  </span>
                </div>

                <hr className='border-slate-100' />

                <div className='flex justify-between text-sm'>
                  <span className='text-gray-400 font-medium'>Joined</span>
                  <span className='text-slate-700 font-medium'>
                    {new Date(
                      selectedStaff.metadata.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className='flex-1 flex flex-col items-center justify-center text-gray-300'>
            <UserCircle size={64} className='mb-2 opacity-20' />
            <p className='text-sm font-medium'>
              Select a staff member to view details
            </p>
          </div>
        )}
      </aside>

      {/* Slide-over Forms & Delete Modals (logic remains same) */}
      {isPanelOpen && (
        <div
          className='fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm'
          onClick={closePanel}
        />
      )}
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ${
          isPanelOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className='flex flex-col h-full'>
          <div className='flex items-center justify-between p-6 border-b'>
            <h2 className='text-xl font-black text-slate-900'>
              {staffToEdit ? 'Update Staff' : 'New Staff'}
            </h2>
            <button onClick={closePanel} className='text-slate-400'>
              <X size={20} />
            </button>
          </div>
          <div className='flex-1 p-6 overflow-y-auto'>
            {staffToEdit ? (
              <StaffForm
                initialData={staffToEdit}
                onSubmit={async (data) => {
                  const result = await saveUser(data)
                  if (result.success) {
                    closePanel()
                    refresh()
                  }
                }}
                isLoading={false}
                onSuccess={() => {
                  closePanel()
                }}
              />
            ) : (
              <CreateStaffForm
                onSuccess={() => {
                  closePanel()
                  refresh()
                }}
              />
            )}
          </div>
        </div>
      </aside>

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className='fixed inset-0 z-100 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4'>
          <div className='bg-white rounded-2xl p-6 w-full max-w-sm'>
            <h3 className='text-xl font-black mb-2'>Are you sure?</h3>
            <p className='text-sm text-slate-500 mb-4'>
              Type <span className='font-bold text-red-500'>DELETE</span> to
              deactivate {userToDelete.fullName}.
            </p>
            <input
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              className='w-full p-3 bg-slate-50 border rounded-xl mb-4'
            />
            <div className='flex gap-3'>
              <button
                onClick={() => setUserToDelete(null)}
                className='flex-1 font-bold py-3'
              >
                Cancel
              </button>
              <button
                disabled={deleteInput !== 'DELETE'}
                onClick={confirmDeletion}
                className='flex-1 bg-red-500 text-white font-bold py-3 rounded-xl disabled:opacity-30'
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffPage
