import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";


interface AuthState {
  currentUser: any | null;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      login: async (pin: string) => {
        // Call your backend handler to verify the PIN
        const user = await window.api.auth.verifyPin(pin);
        if (user) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },
      logout: () => set({ currentUser: null }),
      isAdmin: () => get().currentUser?.role ==='admin',
    }),
    {
       name:' pos-auth-storage',
       storage: createJSONStorage(() => sessionStorage),
       }
  )
)
//

