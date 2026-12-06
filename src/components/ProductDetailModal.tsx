import { useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ShoppingBag, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';

export interface ProductDetailModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  product?: Product | null;
  className?: string;
}

export function ProductGallery({ product = null }: { product?: Product | null }) {
  const images = useMemo(() => {
    const gallery = product?.gallery?.filter(Boolean) ?? [];
    return [product?.image, ...gallery].filter(Boolean) as string[];
  }, [product]);
  const [active, setActive] = useState(0);
  const current = images?.[active] ?? product?.image ?? '';
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-md border border-[#D8D2CB] bg-white">
        <motion.img
          key={current}
          src={current}
          alt={product?.name ?? 'Product image'}
          crossOrigin="anonymous"
          className="aspect-[4/5] w-full object-cover"
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
        />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            className={cn(
              'h-16 w-16 shrink-0 overflow-hidden rounded-sm border transition',
              active === index ? 'border-[#0077FF]' : 'border-[#D8D2CB]'
            )}
          >
            <img src={src} alt="" crossOrigin="anonymous" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductSpecs({ product = null }: { product?: Product | null }) {
  const specs = [
    ['SKU', product?.sku ?? '—'],
    ['Color', product?.color ?? '—'],
    ['Material', product?.material ?? '—'],
    ['Category', product?.categoryName ?? '—'],
    ['Rating', product?.rating ? `${product.rating.toFixed(1)} / 5` : '—'],
    ['Reviews', product?.reviewCount != null ? `${product.reviewCount}` : '—'],
  ];
  return (
    <div className="grid gap-2 rounded-md border border-[#D8D2CB] bg-[#F0EDE8] p-4 text-sm text-[#68635F]">
      {specs.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-4">
          <span className="min-w-0 truncate uppercase tracking-[0.2em]">{label}</span>
          <span className="min-w-0 truncate text-right text-[#222222]">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailModal({ open = false, onOpenChange = () => {}, product = null, className = '' }: ProductDetailModalProps) {
  const { addToCart } = useCart?.() ?? { addToCart: () => {} };
  const [adding, setAdding] = useState(false);
  const inStock = product?.inStock ?? true;
  const price = product?.price ?? 0;
  const currency = product?.currency ?? 'INR';

  const handleAdd = () => {
    if (!product) return;
    if (!inStock) {
      toast.error('This piece is currently out of stock.');
      return;
    }
    setAdding(true);
    addToCart?.(product, 1);
    toast.success('Added to cart.');
    window.setTimeout(() => setAdding(false), 350);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]" />
        <Dialog.Content className={cn('fixed inset-0 z-50 overflow-y-auto p-3 sm:p-6', className)}>
          <div className="mx-auto flex min-h-full w-full max-w-6xl items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.25 }}
              className="grid w-full gap-0 overflow-hidden rounded-md border border-[#D8D2CB] bg-[#FAF9F6] shadow-2xl lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="p-4 sm:p-6">
                <ProductGallery product={product} />
              </div>
              <div className="flex flex-col gap-5 border-t border-[#D8D2CB] p-4 sm:p-6 lg:border-l lg:border-t-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.24em] text-[#68635F]">{product?.categoryName ?? 'Collection'}</p>
                    <Dialog.Title className="mt-2 font-['Bodoni_Moda'] text-3xl font-light tracking-tight text-[#222222]">
                      {product?.name ?? 'Product'}
                    </Dialog.Title>
                  </div>
                  <Dialog.Close asChild>
                    <button type="button" className="rounded-sm border border-[#D8D2CB] p-2 text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF]">
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#68635F]">
                  <span className="font-semibold text-[#222222]">₹{price.toLocaleString('en-IN')}</span>
                  <span>•</span>
                  <span>{inStock ? 'In stock' : 'Sold out'}</span>
                </div>
                <Dialog.Description className="text-sm leading-6 text-[#68635F]">
                  {product?.description ?? 'A refined product detail view with gallery, specifications, and stock-aware purchase controls.'}
                </Dialog.Description>
                <ProductSpecs product={product} />
                <div className="rounded-md border border-[#D8D2CB] bg-white p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[#68635F]">
                    <Check className="h-4 w-4 text-[#0077FF]" />
                    3D preview placeholder
                  </div>
                  <div className="flex aspect-[16/9] items-center justify-center rounded-sm border border-dashed border-[#D8D2CB] bg-[#F0EDE8] text-center text-sm text-[#68635F]">
                    Interactive model coming soon
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={!inStock || adding}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {adding ? 'Adding' : 'Add to cart'}
                  </button>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D8D2CB] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF]"
                    >
                      Continue browsing
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
              </div>
            </motion.div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default ProductDetailModal;