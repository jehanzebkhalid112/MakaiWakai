'use client';

import { createContext, useContext, useMemo, useState } from 'react';

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  flavorName: string;
  variantId: number | null;
  sizeName: string;
  optionValueIds: number[];
  options: string[];
  customLabel?: string;
  spice?: string;
  instructions: string;
  quantity: number;
  unitPrice: number | null;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'key'>) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  totalItems: number;
  subtotal: number;
  hasUnpriced: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  // Cart is session-only: a page refresh intentionally starts with an empty bag.
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<CartContextValue>(() => {
    const makeKey = (item: Omit<CartItem, 'key'>) =>
      [
        item.productId,
        item.variantId ?? 0,
        [...item.optionValueIds].sort((a, b) => a - b).join(','),
        item.customLabel || '',
        item.spice || '',
        item.instructions,
      ].join('|');

    return {
      items,
      isOpen,
      addItem: (item) => {
        const key = makeKey(item);
        setItems((current) => {
          const existing = current.find((i) => i.key === key);
          if (existing) {
            return current.map((i) => (i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i));
          }
          return [...current, { ...item, key }];
        });
        setIsOpen(true);
      },
      removeItem: (key) => setItems((current) => current.filter((i) => i.key !== key)),
      updateQuantity: (key, quantity) =>
        setItems((current) =>
          quantity <= 0
            ? current.filter((i) => i.key !== key)
            : current.map((i) => (i.key === key ? { ...i, quantity } : i)),
        ),
      clearCart: () => setItems([]),
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.quantity, 0),
      hasUnpriced: items.some((i) => i.unitPrice === null),
    };
  }, [items, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
