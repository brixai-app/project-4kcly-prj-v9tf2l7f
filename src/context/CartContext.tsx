import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import type { CartItem, CreateCartItemPayload, Product } from '@/types';

type CartContextValue = {
  items: CartItem[];
  products: Product[];
  isCartOpen: boolean;
  isLoading: boolean;
  subtotal: number;
  itemCount: number;
  setCartOpen: (open: boolean) => void;
  toggleCart: () => void;
  refreshCart: () => Promise<void>;
  addToCart: (payload: CreateCartItemPayload | Product, quantity?: number) => Promise<void>;
  addItem: (payload: CreateCartItemPayload | Product, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = 'voltique_cart_guest';
const SESSION_KEY = 'voltique_cart_session';

const safeJsonParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const normalizeProduct = (product: Product): Product => ({
  ...product,
  currency: product?.currency ?? 'INR',
  inStock: product?.inStock ?? true,
});

const CartProvider = ({ children }: { children?: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);

  const persistLocal = useCallback((nextItems: CartItem[], userId: string | null) => {
    const key = userId ? `${SESSION_KEY}:${userId}` : STORAGE_KEY;
    localStorage.setItem(key, JSON.stringify(nextItems));
  }, []);

  const loadLocal = useCallback((userId: string | null) => {
    const key = userId ? `${SESSION_KEY}:${userId}` : STORAGE_KEY;
    return safeJsonParse<CartItem[]>(localStorage.getItem(key), []);
  }, []);

  const syncProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products', { credentials: 'include' });
      const json = (await res.json().catch(() => null)) as { data?: Product[] } | null;
      const list = Array.isArray(json?.data) ? json.data.map(normalizeProduct) : [];
      setProducts(list);
      return list;
    } catch {
      setProducts([]);
      return [];
    }
  }, []);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    const session = await authClient.getSession().catch(() => null);
    const userId = session?.user?.id ?? null;
    setSessionUserId(userId);
    const localItems = loadLocal(userId);
    try {
      const res = await fetch('/api/cart', { credentials: 'include' });
      if (res.ok) {
        const json = (await res.json().catch(() => null)) as { data?: CartItem[] } | null;
        const remoteItems = Array.isArray(json?.data) ? json.data : [];
        setItems(remoteItems);
        persistLocal(remoteItems, userId);
      } else {
        setItems(localItems);
      }
    } catch {
      setItems(localItems);
    } finally {
      setIsLoading(false);
    }
  }, [loadLocal, persistLocal]);

  useEffect(() => {
    void syncProducts();
    void refreshCart();
  }, [refreshCart, syncProducts]);

  const findProduct = useCallback(
    (productId: string) => products.find((product) => product?.id === productId) ?? null,
    [products],
  );

  const upsertLocal = useCallback(
    async (nextItems: CartItem[]) => {
      setItems(nextItems);
      persistLocal(nextItems, sessionUserId);
      try {
        await fetch('/api/cart', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ items: nextItems }),
        });
      } catch {}
    },
    [persistLocal, sessionUserId],
  );

  const addToCart = useCallback(
    async (payload: CreateCartItemPayload | Product, quantity = 1) => {
      const productId = 'productId' in payload ? payload.productId : payload.id;
      const qty = Math.max(1, payload?.quantity ?? quantity);
      const product = 'productId' in payload ? findProduct(productId) : normalizeProduct(payload);
      if (!product) return;
      if (product?.inStock === false) return;
      const existing = items.find((item) => item?.productId === productId);
      const nextItems = existing
        ? items.map((item) =>
            item?.productId === productId
              ? { ...item, quantity: item.quantity + qty, product, price: product.price }
              : item,
          )
        : [
            ...items,
            {
              id: crypto.randomUUID(),
              productId,
              product,
              quantity: qty,
              price: product.price,
              addedAt: new Date().toISOString(),
            },
          ];
      await upsertLocal(nextItems);
      setCartOpen(true);
    },
    [findProduct, items, upsertLocal],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const nextQty = Math.max(1, quantity);
      const nextItems = items.map((item) => (item?.productId === productId ? { ...item, quantity: nextQty } : item));
      await upsertLocal(nextItems);
    },
    [items, upsertLocal],
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      const nextItems = items.filter((item) => item?.productId !== productId);
      await upsertLocal(nextItems);
    },
    [items, upsertLocal],
  );

  const clearCart = useCallback(async () => {
    await upsertLocal([]);
  }, [upsertLocal]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item?.price ?? 0) * (item?.quantity ?? 0), 0),
    [items],
  );

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + (item?.quantity ?? 0), 0), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      products,
      isCartOpen,
      isLoading,
      subtotal,
      itemCount,
      setCartOpen,
      toggleCart: () => setCartOpen((open) => !open),
      refreshCart,
      addToCart,
      addItem: addToCart,
      removeFromCart,
      removeItem: removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [addToCart, clearCart, Count, isCartOpen, isLoading, items, products, refreshCart, removeFromCart, subtotal, updateQuantity],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};

export { CartContext, CartProvider, useCart };
export default CartContext;