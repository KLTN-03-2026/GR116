import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      _hasHydrated: false,
      
      setHasHydrated: (state) => set({ _hasHydrated: state }),
      
      setUser: (user, token) => set({ 
        user, 
        token, 
        isAuthenticated: !!user 
      }),

      // Use this to update user fields (e.g. avatar) without wiping the token
      updateUser: (fields) => set((state) => ({
        user: state.user ? { ...state.user, ...fields } : fields
      })),
      
      logout: () => set({ 
        user: null, 
        token: null, 
        isAuthenticated: false 
      }),
    }),
    {
      name: 'auth-storage',
      onRehydrateStorage: () => (state) => {
        state.setHasHydrated(true);
      },
    }
  )
);

export default useAuthStore;
