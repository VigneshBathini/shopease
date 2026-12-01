import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Product } from '../../products/types';

type State = {
  items: Product[];
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  add: (product: Product) => void;
  remove: (id: number) => void;
  toggle: (product: Product) => void;
  has: (id: number) => boolean;
};

export const useFavouriteStore = create<State>()(persist(
  (set, get) => ({
    items: [],
    hydrated: false,
    setHydrated: (value) => set({ hydrated: value }),
    add: (product) => set((state) => (
      state.items.some((item) => item.id === product.id)
        ? state
        : { items: [product, ...state.items] }
    )),
    remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
    toggle: (product) => get().has(product.id) ? get().remove(product.id) : get().add(product),
    has: (id) => get().items.some((item) => item.id === id),
  }),
  {
    name: 'shopease-favourites-v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ items: state.items }),
    onRehydrateStorage: () => (state) => state?.setHydrated(true),
  },
));
