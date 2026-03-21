import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { RefreshCw, UserPlus, Loader2 } from 'lucide-react'
import type { User } from 'src/shared/types/user'
import { useStaffStore } from '@/hooks/staffStore'

const isPinTooSimple = (pin: string): boolean => {
  const patterns = ['1234', '1111', '0000', '1212', '4321', '2580'] // Shortened for brevity
  return patterns.includes(pin)
}

// Define the shape for new user creation (no _id required)
type CreateStaffInput = Omit<User, '_id' | 'metadata'>

interface CreateStaffFormProps {
  onSuccess: () => void
}

export function CreateStaffForm({ onSuccess }: CreateStaffFormProps) {
  const { staff, saveUser, loading: isSaving } = useStaffStore()
  const [isGenerating, setIsGenerating] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateStaffInput>({
    defaultValues: { role: 'cashier', status: 'active' },
  })

  const generateUniquePin = (): void => {
    setIsGenerating(true)
    let newPin = ''
    let isUnique = false
    let attempts = 0

    while (!isUnique && attempts < 50) {
      newPin = Math.floor(1000 + Math.random() * 9000).toString()
      isUnique = !staff.some((s) => s.pin === newPin)
      attempts++
    }

    setValue('pin', newPin, { shouldValidate: true })
    setTimeout(() => setIsGenerating(false), 400)
  }

  const onSubmit = async (data: CreateStaffInput): Promise<void> => {
    const result = await saveUser(data)
    if (result.success) {
      reset()
      onSuccess()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  return (
    <div className='w-full bg-white rounded-xl'>
      <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
        <div className='grid grid-cols-1 gap-5'>
          {/* Full Name */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
              Full Name
            </label>
            <input
              {...register('fullName', { required: 'Full name is required' })}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all'
              placeholder='e.g. John Doe'
            />
            {errors.fullName && (
              <p className='text-xs text-red-500'>{errors.fullName.message}</p>
            )}
          </div>

          {/* Username */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
              Username
            </label>
            <input
              {...register('username', { required: 'Username is required' })}
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none'
              placeholder='jdoe_icee'
            />
          </div>

          <div className='grid grid-cols-2 gap-4'>
            {/* Role Selection */}
            <div className='space-y-1.5'>
              <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
                Role
              </label>
              <select
                {...register('role')}
                className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500'
              >
                <option value='cashier'>Cashier</option>
                <option value='manager'>Manager</option>
                <option value='admin'>Admin</option>
              </select>
            </div>

            {/* Security PIN Section */}
            <div className='space-y-1.5'>
              <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
                Security PIN
              </label>
              <div className='relative flex gap-2'>
                <input
                  {...register('pin', {
                    required: 'PIN is required',
                    pattern: { value: /^\d{4}$/, message: 'Must be 4 digits' },
                    validate: (value) =>
                      !isPinTooSimple(value) || 'Too simple!',
                  })}
                  maxLength={4}
                  className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-center font-mono font-bold tracking-widest text-lg focus:border-orange-500 outline-none'
                  placeholder='****'
                />
                <button
                  type='button'
                  onClick={generateUniquePin}
                  className='bg-slate-100 hover:bg-orange-100 p-2.5 rounded-xl transition-colors text-slate-500 hover:text-orange-600'
                >
                  <RefreshCw
                    className={`h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`}
                  />
                </button>
              </div>
              {errors.pin && (
                <p className='text-xs text-red-500'>{errors.pin.message}</p>
              )}
            </div>
          </div>
          {/* Phone */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
              Phone Number
            </label>
            <input
              {...register('phone', { required: 'Phone number is required' })}
              type='tel'
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500'
              placeholder='08012345678'
            />
          </div>

          {/* Email */}
          <div className='space-y-1.5'>
            <label className='text-xs font-bold text-slate-500 uppercase tracking-wider'>
              Email Address
            </label>
            <input
              {...register('email', { required: 'Email is required' })}
              type='email'
              className='w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500'
              placeholder='staff@iceeliquor.com'
            />
          </div>
        </div>

        <button
          type='submit'
          disabled={isSaving}
          className='w-full bg-slate-900 hover:bg-orange-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 shadow-lg shadow-slate-200'
        >
          {isSaving ? (
            <Loader2 className='animate-spin' />
          ) : (
            <UserPlus size={18} />
          )}
          Register Staff
        </button>
      </form>
    </div>
  )
}
