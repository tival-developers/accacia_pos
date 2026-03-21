// components/staff/StaffForm.tsx
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { RefreshCw, ShieldCheck, Loader2 } from 'lucide-react'
import { useStaff } from '@/hooks/staffStore'
import type { User } from 'src/shared/types/user'

interface StaffFormData extends Partial<User> {
  username: string
  fullName: string
  role: 'admin' | 'cashier' | 'manager'
  email: string
  pin: string
  status: 'active' | 'inactive'
}

const isPinTooSimple = (pin: string): boolean => {
  const patterns = ['1234', '1111', '0000', '1212', '4321', '2580'] // Shortened for brevity
  return patterns.includes(pin)
}

interface StaffFormProps {
  onSuccess?: () => void
  initialData?: User | null
}
// Inside StaffForm.tsx


export function StaffForm({ initialData, onSuccess }: StaffFormProps) {
  const { staff, saveUser, loading: isSaving } = useStaff()
  const [isGenerating, setIsGenerating] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<StaffFormData>({
    defaultValues: initialData || { role: 'cashier', status: 'active' },
  })

  // Sync form when initialData changes (e.g. switching between users to edit)
  useEffect(() => {
    if (initialData) {
      // reset({ ... }) is the official way to prefill.
      // We use the spread to catch metadata like _id and _rev
      reset({
        ...initialData,
        fullName: initialData.fullName || '',
        username: initialData.username || '',
        email: initialData.email || '',
        role: initialData.role || 'cashier',
        pin: initialData.pin || '',
        status: initialData.status || 'active',
        phone: initialData.phone || ''
      });
    } else {
      reset({
        fullName: '',
        username: '',
        email: '',
        role: 'cashier',
        pin: '',
        status: 'active',
        phone: ''
      });
    }
  }, [initialData, reset]);

  const generateUniquePin = async () => {
    setIsGenerating(true)
    let newPin = ''
    let isValid = false
    let attempts = 0

    while (!isValid && attempts < 50) {
      newPin = Math.floor(1000 + Math.random() * 9000).toString()
      const isUnique = !staff.some((s) => s.pin === newPin)
      const isComplex = !isPinTooSimple(newPin)
      if (isUnique && isComplex) isValid = true
      attempts++
    }

    setValue('pin', newPin, { shouldValidate: true })
    setTimeout(() => setIsGenerating(false), 400)
  }

  const onSubmit = async (data: StaffFormData) => {
    const result = await saveUser(data)
    if (result.success) {
      reset()
      if (onSuccess) onSuccess()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  return (
    <div className="w-full bg-white rounded-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 gap-5">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Full Name
            </label>
            <input
              {...register('fullName', { required: 'Full name is required' })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all"
              placeholder="e.g. John Doe"
            />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Username
            </label>
            <input
              {...register('username', { required: 'Username is required' })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none"
              placeholder="jdoe_icee"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Role Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Role</label>
              <select
                {...register('role')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500"
              >
                <option value="cashier">Cashier</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Security PIN Section */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Security PIN
              </label>
              <div className="relative flex gap-2">
                <input
                  {...register('pin', {
                    required: 'PIN is required',
                    pattern: { value: /^\d{4}$/, message: 'Must be 4 digits' },
                    validate: (value) => !isPinTooSimple(value) || 'Too simple!',
                  })}
                  maxLength={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-center font-mono font-bold tracking-widest text-lg focus:border-orange-500 outline-none"
                  placeholder="****"
                />
                <button
                  type="button"
                  onClick={generateUniquePin}
                  className="bg-slate-100 hover:bg-orange-100 p-2.5 rounded-xl transition-colors text-slate-500 hover:text-orange-600"
                >
                  <RefreshCw className={`h-5 w-5 ${isGenerating ? 'animate-spin' : ''}`} />
                </button>
              </div>
              {errors.pin && <p className="text-xs text-red-500">{errors.pin.message}</p>}
            </div>
          </div>
          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Phone Number
            </label>
            <input
              {...register('phone', { required: 'Phone number is required' })}
              type="tel"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500"
              placeholder="08012345678"
            />
          </div>


          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Email Address
            </label>
            <input
              {...register('email', { required: 'Email is required' })}
              type="email"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 outline-none focus:border-orange-500"
              placeholder="staff@iceeliquor.com"
            />
          </div>
        </div>

        <button disabled={isSaving} className="w-full bg-orange-500 text-white p-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-200">
        {isSaving ? <Loader2 className="animate-spin" /> : <ShieldCheck size={18} />}
        Update Staff
      </button>
      </form>
    </div>
  )
}