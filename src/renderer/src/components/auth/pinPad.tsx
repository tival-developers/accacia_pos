import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Delete, Lock, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/hooks/authStore'
import { cn } from '@/lib/utils'
import { useLicense } from '@/hooks/license'

export function PinPad() {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const businessName = useLicense((state) => state.businessName)

  // 1. New Logic: State for the timer
  const [cooldownSeconds, setCooldownSeconds] = useState(0)

  // 2. Derived State: If seconds > 0, we are locked. No extra setState needed!
  const isLocked = cooldownSeconds > 0

  const { login } = useAuthStore()

  // 3. Optimized Timer Effect
  useEffect(() => {
    if (cooldownSeconds <= 0) return

    const timer = setInterval(() => {
      setCooldownSeconds((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [cooldownSeconds])

  const handleNumberClick = (num: string) => {
    // Use isLocked here
    if (pin.length < 4 && !isLocked) {
      setError(null)
      const newPin = pin + num
      setPin(newPin)

      if (newPin.length === 4) {
        handleSubmit(newPin)
      }
    }
  }

  const handleSubmit = async (finalPin: string) => {
    if (isLocked) return

    const success = await login(finalPin)

    if (!success) {
      const nextAttempts = attempts + 1
      setAttempts(nextAttempts)
      setPin('')

      if (nextAttempts >= 3) {
        setError(`Too many attempts.`)
        setCooldownSeconds(5) // Setting this automatically triggers the timer and 'isLocked'
      } else {
        setError('Invalid PIN. Try again.')
      }
    } else {
      setAttempts(0)
      setError(null)
    }
  }

  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-4'>
      <div className='w-full max-w-xs space-y-6 text-center'>
        <div className='flex justify-center'>
          <div
            className={cn(
              'p-4 rounded-full transition-colors duration-500',
              isLocked ? 'bg-destructive/20' : 'bg-secondary/10'
            )}
          >
            <Lock
              className={cn(
                'h-10 w-10',
                isLocked ? 'text-destructive' : 'text-white'
              )}
            />
          </div>
        </div>

        <div>
          <h1 className='text-2xl font-bold tracking-tight capitalize'>{businessName}</h1>
          <p className='text-slate-400 text-sm mt-1'>
            {isLocked ? 'Security Lock Active' : 'Enter 4-Digit Security PIN'}
          </p>
        </div>

        <div className='flex justify-center gap-4 py-2'>
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-4 w-4 rounded-full border-2 transition-all duration-200',
                pin.length > i
                  ? 'bg-white border-primary scale-110'
                  : 'border-slate-600',
                error && !isLocked && 'border-destructive animate-pulse'
              )}
            />
          ))}
        </div>

        <div className='h-8 flex items-center justify-center'>
          {error && (
            <div className='flex items-center gap-2 text-destructive text-sm font-medium animate-in fade-in slide-in-from-top-1'>
              <AlertCircle className='h-4 w-4' />
              <span>{isLocked ? `Locked for ${cooldownSeconds}s` : error}</span>
            </div>
          )}
        </div>

        <div
          className={cn(
            'grid grid-cols-3 gap-3 transition-opacity duration-300',
            isLocked ? 'opacity-30 pointer-events-none' : 'opacity-100'
          )}
        >
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <Button
              key={num}
              variant='outline'
              className='h-16 text-2xl font-semibold bg-white/5 border-white/10 hover:bg-white/20 active:scale-95'
              onClick={() => handleNumberClick(num)}
            >
              {num}
            </Button>
          ))}
          <Button
            variant='ghost'
            className='h-16 text-slate-400'
            onClick={() => setPin('')}
          >
            Clear
          </Button>
          <Button
            variant='outline'
            className='h-16 text-2xl font-semibold bg-white/5 border-white/10 hover:bg-white/20'
            onClick={() => handleNumberClick('0')}
          >
            0
          </Button>
          <Button
            variant='ghost'
            className='h-16 text-slate-400'
            onClick={() => setPin(pin.slice(0, -1))}
          >
            <Delete className='h-6 w-6' />
          </Button>
        </div>
      </div>
    </div>
  )
}
