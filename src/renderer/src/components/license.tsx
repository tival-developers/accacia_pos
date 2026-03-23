
'use client'

import { useLicense } from '@/hooks/license'
import React, { useEffect, useState } from 'react'


export default function LicenseGuard({ children }: { children: React.ReactNode }) {
  const { activated, loading, isActivating, error, checkStatus, activate } = useLicense()
  const [keyInput, setKeyInput] = useState('')

  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900 overflow-hidden">
        <div className="text-2xl font-bold text-white animate-pulse">
          ACCACIA <span className="text-blue-500">POS</span>
        </div>
      </div>
    )
  }

  if (!activated) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white p-10 overflow-hidden">
        <div className="w-full max-w-md bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
          <h1 className="text-3xl font-bold mb-2 text-center">Activate Accacia</h1>
          <div className="space-y-4 mt-6">
            <input 
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
              className="bg-slate-950 border border-slate-700 p-4 rounded-xl w-full text-center font-mono focus:border-blue-500 outline-none"
              placeholder="ACC-XXXX-XXXX"
            />
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            <button 
              onClick={() => activate(keyInput)}
              disabled={isActivating || !keyInput}
              className="bg-blue-600 w-full py-4 rounded-xl font-bold hover:bg-blue-500 disabled:bg-slate-700"
            >
              {isActivating ? 'Verifying Hardware...' : 'Activate Lifetime Access'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Success: Return children directly to avoid double-scrolling
  return <>{children}</>
}