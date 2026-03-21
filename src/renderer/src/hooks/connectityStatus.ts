import { create } from 'zustand';

interface ConnectivityState {
  isOnline: boolean;
  isVerifying: boolean;
  setOnline: (status: boolean) => void;
  setVerifying: (status: boolean) => void;
}

export const useConnectivityStore = create<ConnectivityState>((set) => ({
  isOnline: navigator.onLine,
  isVerifying: false,
  setOnline: (status) => set({ isOnline: status }),
  setVerifying: (status) => set({ isVerifying: status }),
}));