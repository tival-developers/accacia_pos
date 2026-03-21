// components/staff/StaffForm.tsx
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { RefreshCw, UserPlus, ShieldCheck, Loader2 } from 'lucide-react'
import { useStaff } from '@/hooks/staffStore'

interface StaffFormData {
  username: string
  fullName: string
  role: 'admin' | 'cashier' | 'manager'
  email: string
  pin: string
}

// Helper to check PIN quality
const isPinTooSimple = (pin: string): boolean => {
  const patterns = [
    '1234',
    '2345',
    '3456',
    '4567',
    '5678',
    '6789',
    '7890', // Ascending
    '4321',
    '3210',
    '9876',
    '8765',
    '7654',
    '6543',
    '5432', // Descending
    '0000',
    '1111',
    '2222',
    '3333',
    '4444',
    '5555',
    '6666',
    '7777',
    '8888',
    '9999', // Repeating
    '1212',
    '1010',
    '2020',
    '6969', // Common patterns
  ]

  return patterns.includes(pin)
}
interface StaffFormProps {
  onSuccess?: () => void;
}

export function StaffForm({ onSuccess }: StaffFormProps) {
  const { staff, saveUser, loading: isSaving } = useStaff()
  const [isGenerating, setIsGenerating] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<StaffFormData>({
    defaultValues: { role: 'cashier' },
  })

  // Logic to generate a unique 4-digit PIN
  const generateUniquePin = async () => {
    setIsGenerating(true)
    let newPin = ''
    let isValid = false
    let attempts = 0

    // We loop until we find a PIN that is both UNIQUE and NOT SIMPLE
    while (!isValid && attempts < 50) {
      // Generate random 4-digit string
      newPin = Math.floor(1000 + Math.random() * 9000).toString()

      const isUnique = !staff.some((s) => s.pin === newPin)
      const isComplex = !isPinTooSimple(newPin)

      if (isUnique && isComplex) {
        isValid = true
      }
      attempts++
    }

    setValue('pin', newPin, { shouldValidate: true })
    setTimeout(() => setIsGenerating(false), 400)
  }
  const onSubmit = async (data: StaffFormData) => {
    const result = await saveUser(data)
    if (result.success) {
      alert('Staff member created successfully!')
      reset()
      if (onSuccess) onSuccess(); // Close slide-over and refresh list
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  return (
    <div className='max-w-2xl mx-auto bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl'>
      <div className='flex items-center gap-3 mb-8 border-b border-slate-700 pb-4'>
        <UserPlus className='text-primary h-6 w-6' />
        <h2 className='text-xl font-bold text-white'>Register New Staff</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
        <div className='grid grid-cols-2 gap-6'>
          {/* Full Name */}
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-300'>
              Full Name
            </label>
            <input
              {...register('fullName', { required: 'Full name is required' })}
              className='w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary outline-none transition-all'
              placeholder='John Doe'
            />
            {errors.fullName && (
              <p className='text-xs text-red-400'>{errors.fullName.message}</p>
            )}
          </div>

          {/* Username */}
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-300'>
              Username
            </label>
            <input
              {...register('username', { required: 'Username is required' })}
              className='w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary outline-none'
              placeholder='jdoe_icee'
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-6'>
          {/* Role Selection */}
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-300'>Role</label>
            <select
              {...register('role')}
              className='w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white outline-none'
            >
              <option value='cashier'>Cashier</option>
              <option value='manager'>Manager</option>
              <option value='admin'>Admin</option>
            </select>
          </div>

          {/* Security PIN Section */}
          <div className='space-y-2'>
            <label className='text-sm font-medium text-slate-300'>
              Security PIN
            </label>
            <div className='relative flex gap-2'>
              <input
                {...register('pin', {
                  required: 'PIN is required',
                  pattern: { value: /^\d{4}$/, message: 'Must be 4 digits' },
                  validate: (value) =>
                    !isPinTooSimple(value) || 'This PIN is too easy to guess!',
                })}
                maxLength={4}
                className='w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white text-center font-mono tracking-widest text-lg'
                placeholder='****'
              />
        
              <button
                type='button'
                onClick={generateUniquePin}
                className='bg-slate-700 hover:bg-slate-600 p-2 rounded-lg transition-colors group'
                title='Generate Unique PIN'
              >
                <RefreshCw
                  className={`h-5 w-5 text-slate-300 ${
                    isGenerating
                      ? 'animate-spin'
                      : 'group-hover:rotate-180 transition-transform duration-500'
                  }`}
                />
              </button>
            </div>
            {errors.pin && (
              <p className='text-xs text-red-400'>{errors.pin.message}</p>
            )}
          </div>
        </div>

        {/* Email */}
        <div className='space-y-2'>
          <label className='text-sm font-medium text-slate-300'>
            Email Address
          </label>
          <input
            {...register('email', { required: 'Email is required' })}
            type='email'
            className='w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white outline-none'
            placeholder='staff@iceeliquor.com'
          />
        </div>

        <button
          type='submit'
          disabled={isSaving}
          className='w-full bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50'
        >
          {isSaving ? (
            <Loader2 className='animate-spin' />
          ) : (
            <ShieldCheck className='h-5 w-5' />
          )}
          {isSaving ? 'Saving...' : 'Register Staff Member'}
        </button>
      </form>
    </div>
  )
}
