// hooks/useConnectivity.ts
import { useEffect } from 'react';
import { useConnectivityStore } from './connectityStatus';


export function useConnectivityListener() {
  const setOnline = useConnectivityStore((state) => state.setOnline);

  useEffect(() => {
    const verifyAndSet = async () => {
      // 1. Check navigator first (Instant)
      if (!navigator.onLine) {
        setOnline(false);
        return;
      }

      // 2. Double check with Main Process (Accurate)
      // This confirms we aren't just connected to a "dead" router
      const hasActualInternet = await window.api.connectivity.check();
      setOnline(hasActualInternet);
    };

    window.addEventListener('online', verifyAndSet);
    window.addEventListener('offline', verifyAndSet);

    // Initial check on load
    verifyAndSet();

    return () => {
      window.removeEventListener('online', verifyAndSet);
      window.removeEventListener('offline', verifyAndSet);
    };
  }, []);
}