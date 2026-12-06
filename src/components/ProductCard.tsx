import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, ShoppingBag, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import ProductDetailModal from '@/components/ProductDetailModal';
import type { Product } from '@/types';

export interface ProductCardProps {
  product?: Product | null;
  className?: string;
}

export function ProductCard({ product = null, className = '' }: ProductCardProps) {
  const { addToCart } = useCart?.() ?? {};
  const [open, setOpen] = React.useState(false);
  const [added, setAdded] = React.useState(false);

  const image = product?.image ?? 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80';
  const name = product?.name ?? 'Untitled Product';
  const slug = product?.slug ?? '';
  const category = product?.categoryName ?? 'Collection';
  const price = product?.price ?? 0;
  const currency = product?.currency ?? 'INR';
  const inStock = product?.inStock ?? true;

  const formatPrice = (value: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);

  const handleQuickAdd = () => {
    if (!product || !inStock || !addToCart) return;
    addToCart(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <>
      <motion.article layout className={cn('group flex h-full flex-col overflow-hidden rounded-md border border-[#D8D2CB] bg-white', className)}>
        <Link to={slug ? `/product/${slug}` : '#'} className="block">
          <div className="relative aspect-[3/4] overflow-hidden bg-[#F0EDE8]">
            <img
              src={image}
              alt={name}
              crossOrigin="anonymous"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/45 via-black/10 to-transparent p-4 text-white">
              <div className="min-w-0">
                <p className="truncate text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80">{category}</p>
                <h3 className="mt-1 truncate font-serif text-lg font-light tracking-tight">{name}</h3>
              </div>
              <span className="shrink-0 text-sm font-semibold">{formatPrice(price)}</span>
            </div>
            <div className="pointer-events-none absolute left-4 top-4 rounded-sm border border-white/30 bg-black/20 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-white backdrop-blur-sm">
              {inStock ? 'In stock' : 'Sold out'}
            </div>
          </div>
        </Link>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.28em] text-[#68635F]">{category}</p>
              <Link to={slug ? `/product/${slug}` : '#'} className="mt-1 block min-w-0">
                <h3 className="truncate font-serif text-xl font-light tracking-tight text-[#222222]">{name}</h3>
              </Link>
            </div>
            <p className="shrink-0 text-sm font-semibold text-[#222222]">{formatPrice(price)}</p>
          </div>

          <p className="line-clamp-2 text-sm leading-6 text-[#68635F]">{product?.description ?? 'Refined electronics with an editorial finish and precise performance.'}</p>

          <div className="mt-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-[#D8D2CB] bg-[#FAF9F6] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#222222] transition-colors hover:border-[#0077FF] hover:text-[#0077FF]"
            >
              <Eye className="h-4 w-4" />
              Quick Preview
            </button>
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={!inStock}
              className={cn(
                'inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#0077FF] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-black transition-colors hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:bg-[#D8D2CB] disabled:text-[#68635F]',
              )}
            >
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              {added ? 'Added' : 'Quick Add'}
            </button>
          </div>
        </div>
      </motion.article>

      <ProductDetailModal product={product} open={open} onOpenChange={setOpen} />
    </>
  );
}

export default ProductCard;