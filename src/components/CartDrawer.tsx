import React, { useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, CreditCard, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import type { CheckoutFormValues, CartItem } from '@/types';

export interface CartDrawerProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export interface CheckoutExperienceProps {
  className?: string;
  onSuccess?: () => void;
}

const initialCheckout: CheckoutFormValues = {
  fullName: '',
  email: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  paymentMethod: 'card',
};

const formatCurrency = (value: number, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value ?? 0);

const luhnValid = (value: string) => {
  const digits = (value ?? '').replace(/\D/g, '');
  let sum = 0;
  let doubleIt = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i] ?? 0);
    if (doubleIt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    doubleIt = !doubleIt;
  }
  return digits.length >= 12 && sum % 10 === 0;
};

export function CheckoutExperience({ className = '', onSuccess = () => {} }: CheckoutExperienceProps) {
  const { items = [], subtotal = 0, shipping = 0, total = 0, clearCart } = useCart() as {
    items?: CartItem[];
    subtotal?: number;
    shipping?: number;
    total?: number;
    clearCart?: () => void;
  };
  const [form, setForm] = useState<CheckoutFormValues>(initialCheckout);
  const [cardNumber, setCardNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items?.length) return toast.error('Your cart is empty.');
    if (form.paymentMethod === 'card' && !luhnValid(cardNumber)) return toast.error('Enter a valid card number.');
    if (!form.fullName || !form.email || !form.addressLine1 || !form.city || !form.postalCode) return toast.error('Complete the shipping details.');
    setLoading(true);
    try {
      const payload = {
        items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
        checkout: form,
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Order failed');
      clearCart?.();
      toast.success('Order placed successfully.');
      onSuccess?.();
      setForm(initialCheckout);
      setCardNumber('');
    } catch {
      toast.error('Unable to place order right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          ['fullName', 'Full name'],
          ['email', 'Email'],
          ['phone', 'Phone'],
          ['addressLine1', 'Address line 1'],
          ['city', 'City'],
          ['postalCode', 'Postal code'],
        ].map(([key, label]) => (
          <input
            key={key}
            value={(form as Record<string, string>)[key] ?? ''}
            onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
            placeholder={label}
            className="w-full rounded-md border border-[#D8D2CB] bg-white px-3 py-2 text-sm text-[#222222] outline-none transition focus:border-[#0077FF]"
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          value={cardNumber}
          onChange={(e) => setCardNumber(e.target.value)}
          placeholder="Card number"
          inputMode="numeric"
          className="w-full rounded-md border border-[#D8D2CB] bg-white px-3 py-2 text-sm text-[#222222] outline-none transition focus:border-[#0077FF]"
        />
        <select
          value={form.paymentMethod}
          onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value as CheckoutFormValues['paymentMethod'] }))}
          className="w-full rounded-md border border-[#D8D2CB] bg-white px-3 py-2 text-sm text-[#222222] outline-none transition focus:border-[#0077FF]"
        >
          <option value="card">Card</option>
          <option value="upi">UPI</option>
          <option value="cod">Cash on delivery</option>
        </select>
      </div>
      <div className="rounded-md border border-[#D8D2CB] bg-[#F0EDE8] p-4 text-sm text-[#68635F]">
        <div className="flex items-center justify-between">
          <span>Subtotal</span>
          <span className="font-semibold text-[#222222]">{formatCurrency(subtotal)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span>Shipping</span>
          <span className="font-semibold text-[#222222]">{formatCurrency(shipping)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#D8D2CB] pt-3 text-base">
          <span className="font-medium text-[#222222]">Total</span>
          <span className="font-semibold text-[#222222]">{formatCurrency(total)}</span>
        </div>
      </div>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <CreditCard className="h-4 w-4" />
        {loading ? 'Processing' : 'Place order'}
      </button>
    </form>
  );
}

export function CartDrawer({ open = false, onOpenChange = () => {}, className = '' }: CartDrawerProps) {
  const { items = [], updateQuantity, removeItem, subtotal = 0, shipping = 0, total = 0 } = useCart() as {
    items?: CartItem[];
    updateQuantity?: (id: string, quantity: number) => void;
    removeItem?: (id: string) => void;
    subtotal?: number;
    shipping?: number;
    total?: number;
  };
  const [showCheckout, setShowCheckout] = useState(false);
  const count = useMemo(() => items.reduce((sum, item) => sum + (item.quantity ?? 0), 0), [items]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content className={cn('fixed right-0 top-0 z-50 h-full w-full max-w-md bg-[#FAF9F6] shadow-2xl outline-none', className)}>
          <motion.div initial={{ x: 24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 24, opacity: 0 }} className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#D8D2CB] px-5 py-4">
              <div className="min-w-0">
                <Dialog.Title className="truncate font-serif text-2xl text-[#222222]">Cart</Dialog.Title>
                <p className="text-xs uppercase tracking-widest text-[#68635F]">{count} items</p>
              </div>
              <Dialog.Close className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D8D2CB] text-[#222222] transition hover:bg-[#F0EDE8]">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <AnimatePresence mode="popLayout">
                {items.length ? items.map((item) => (
                  <motion.div key={item.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 12 }} className="mb-4 flex gap-3 border-b border-[#D8D2CB] pb-4">
                    <img src={item.product?.image ?? ''} alt={item.product?.name ?? 'Product'} crossOrigin="anonymous" className="h-24 w-20 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#222222]">{item.product?.name ?? 'Product'}</p>
                      <p className="truncate text-xs uppercase tracking-widest text-[#68635F]">{item.product?.categoryName ?? 'Collection'}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#222222]">{formatCurrency(item.price ?? 0, item.product?.currency ?? 'INR')}</span>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => updateQuantity?.(item.id, Math.max(1, (item.quantity ?? 1) - 1))} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D8D2CB]">
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm text-[#222222]">{item.quantity ?? 1}</span>
                          <button type="button" onClick={() => updateQuantity?.(item.id, (item.quantity ?? 1) + 1)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D8D2CB]">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button type="button" onClick={() => removeItem?.(item.id)} className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#D8D2CB] text-[#68635F]">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                    <ShoppingBag className="h-10 w-10 text-[#68635F]" />
                    <p className="font-serif text-2xl text-[#222222]">Your cart is empty</p>
                    <p className="max-w-xs text-sm text-[#68635F]">Add a few essentials and return here to review shipping and checkout.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
            <div className="border-t border-[#D8D2CB] p-5">
              <div className="mb-4 rounded-md border border-[#D8D2CB] bg-white p-4 text-sm">
                <div className="flex items-center justify-between text-[#68635F]"><span>Subtotal</span><span className="text-[#222222]">{formatCurrency(subtotal)}</span></div>
                <div className="mt-2 flex items-center justify-between text-[#68635F]"><span>Shipping</span><span className="text-[#222222]">{formatCurrency(shipping)}</span></div>
                <div className="mt-3 flex items-center justify-between border-t border-[#D8D2CB] pt-3 font-semibold text-[#222222]"><span>Total</span><span>{formatCurrency(total)}</span></div>
              </div>
              <button type="button" onClick={() => setShowCheckout((v) => !v)} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition hover:bg-[#005FCC]">
                {showCheckout ? 'Hide checkout' : 'Checkout'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <AnimatePresence>
                {showCheckout ? (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-4">
                    <CheckoutExperience onSuccess={() => setShowCheckout(false)} />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default CartDrawer;