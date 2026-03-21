'use client';

import React, { useState, useEffect } from 'react';

export default function LicenseGuard({ children }: { children: React.ReactNode }) {
  const [license, setLicense] = useState<{ activated: boolean; businessName?: string } | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(true); // Start as true to show splash
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    // 1. Using the clean Bridge methods we defined in the preload
    window.api.licensing.getLicenseStatus()
      .then((status) => {
        if (status.activated) {
          setLicense({ activated: true, businessName: status.businessName });
        } else {
          setLicense({ activated: false });
        }
      })
      .catch(() => setLicense({ activated: false }))
      .finally(() => setLoading(false));
  }, []);

  const handleActivate = async () => {
    if (!keyInput.trim()) return;

    setIsActivating(true);
    try {
      // 2. Using the named activation bridge
      const result = await window.api.licensing.activateLicense(keyInput.trim());
      
      if (result.success) {
        setLicense({ 
          activated: true, 
          businessName: result.businessName 
        });
      } else {
        alert(result.error || "Activation failed. Please check your key.");
      }
    } catch (err) {
      alert("Could not connect to the license server. Check your internet.");
    } finally {
      setIsActivating(false);
    }
  };

  // 3. Elegant "Splash Screen" while checking status
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-900">
        <div className="text-2xl font-bold text-white animate-pulse">
          ACCACIA <span className="text-blue-500">POS</span>
        </div>
        <div className="mt-4 w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 animate-progress origin-left"></div>
        </div>
      </div>
    );
  }

  // 4. Activation Form
  if (!license?.activated) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white p-10">
        <div className="w-full max-w-md bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-2xl">
          <h1 className="text-3xl font-bold mb-2 text-center">Activate Accacia</h1>
          <p className="mb-8 text-slate-400 text-center text-sm">
            Hardware-locked lifetime license required.
          </p>
          
          <div className="space-y-4">
            <input 
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
              disabled={isActivating}
              className="bg-slate-950 border border-slate-700 p-4 rounded-xl w-full text-center tracking-[0.2em] font-mono focus:border-blue-500 outline-none transition-all disabled:opacity-50"
              placeholder="ACC-XXXX-XXXX"
            />
            
            <button 
              onClick={handleActivate}
              disabled={isActivating || !keyInput}
              className="bg-blue-600 w-full py-4 rounded-xl font-bold hover:bg-blue-500 active:scale-[0.98] transition-all disabled:bg-slate-700"
            >
              {isActivating ? 'Verifying Hardware...' : 'Activate Lifetime Access'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 5. Success - Show the app
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="bg-white border-b border-slate-200 py-2 px-6 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-bold text-slate-900 tracking-tight">ACCACIA POS</span>
        </div>
        <div className="text-[11px] bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold uppercase tracking-wider">
          Licensed to: {license.businessName}
        </div>
      </header>
      <main className="flex-1 overflow-auto bg-slate-50">
        {children}
      </main>
    </div>
  );
}