import { create } from "zustand";

interface CartItem {
  courseId: string;
  title: string;
  price: number;
  thumbnail?: string;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (courseId: string) => void;
  clearCart: () => void;
  total: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (item) => {
    const exists = get().items.find((i) => i.courseId === item.courseId);
    if (!exists) {
      set({ items: [...get().items, item] });
    }
  },

  removeItem: (courseId) => {
    set({ items: get().items.filter((i) => i.courseId !== courseId) });
  },

  clearCart: () => {
    set({ items: [] });
  },

  total: () => {
    return get().items.reduce((acc, i) => acc + i.price, 0);
  },
}));
