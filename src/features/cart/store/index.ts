import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Product } from '../../products/types';
import { discountedPrice, minimumQuantity, validateQuantity } from '../utils/validation';

export type CartLine = { product: Product; quantity: number };

type State = {
  items: CartLine[];
  hydrated: boolean;
  setHydrated: (value: boolean) => void;
  add: (product: Product) => string | null;
  remove: (id: number) => void;
  setQuantity: (id: number, quantity: number) => string | null;
  move: (line: CartLine) => void;
  clear: () => void;
};

export const useCartStore = create<State>()(persist(
  (set, get) => ({
    items: [],
    hydrated: false,
    setHydrated: (value) => set({ hydrated: value }),
    add: (product) => {
      const existingLine = get().items.find((line) => line.product.id === product.id);
      const quantity = existingLine
        ? existingLine.quantity + minimumQuantity(product)
        : minimumQuantity(product);
      const error = validateQuantity(product, quantity);

      if (error) return error;

      set((state) => ({
        items: existingLine
          ? state.items.map((line) => line.product.id === product.id ? { ...line, quantity } : line)
          : [...state.items, { product, quantity }],
      }));
      return null;
    },
    remove: (id) => set((state) => ({ items: state.items.filter((line) => line.product.id !== id) })),
    setQuantity: (id, quantity) => {
      const line = get().items.find((item) => item.product.id === id);
      if (!line) return null;

      const error = validateQuantity(line.product, quantity);
      if (error) return error;

      set((state) => ({
        items: state.items.map((item) => item.product.id === id ? { ...item, quantity } : item),
      }));
      return null;
    },
    move: (line) => set((state) => ({
      items: state.items.filter((item) => item.product.id !== line.product.id),
    })),
    clear: () => set({ items: [] }),
  }),
  {
    name: 'shopease-cart-v1',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (state) => ({ items: state.items }),
    onRehydrateStorage: () => (state) => state?.setHydrated(true),
  },
));

export const cartUnits = (items: CartLine[]) => items.reduce((total, line) => total + line.quantity, 0);
export const cartOriginal = (items: CartLine[]) => items.reduce((total, line) => total + line.product.price * line.quantity, 0);
export const cartSubtotal = (items: CartLine[]) => items.reduce((total, line) => total + discountedPrice(line.product) * line.quantity, 0);
export const cartDiscount = (items: CartLine[]) => cartOriginal(items) - cartSubtotal(items);
