import { motion } from 'framer-motion';
import { ArrowRight, Eye, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';

type ProductCardProps = {
  product?: Product | null;
  className?: string;
  onSelect?: (product: Product) => void;
};

export function ProductCard({ product = null, className = '', onSelect = () => {} }: ProductCardProps) {
  const imageUrl = product?.imageUrl ?? 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=800&q=80';
  const price = product?.price ?? 0;
  const currency = product?.currency ?? 'INR';
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={cn('group flex h-full flex-col overflow-hidden rounded-md border border-[#D4D5D1] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)]', className)}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F1F1EE]">
        <img
          src={imageUrl}
          alt={product?.name ?? 'Product image'}
          crossOrigin="anonymous"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/45 via-black/10 to-transparent p-4 text-white">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.28em] text-white/80">
              {product?.collection ?? product?.category ?? 'Electronics'}
            </p>
            <p className="truncate text-xs font-medium text-white/90">{product?.code ?? 'CODE-000'}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(product ?? ({} as Product))}
            className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-white backdrop-blur-sm transition hover:bg-white hover:text-black"
            aria-label={`View details for ${product?.name ?? 'product'}`}
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate font-['Playfair_Display',serif] text-xl font-medium tracking-tight text-[#222222]">
            {product?.name ?? 'Unnamed Product'}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#62666B]">
            {product?.description ?? 'Editorial-grade electronics with refined industrial detailing.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#62666B]">
          <span className="min-w-0 truncate rounded-sm border border-[#D4D5D1] px-2 py-1">{product?.category ?? 'Category'}</span>
          <span className="min-w-0 truncate rounded-sm border border-[#D4D5D1] px-2 py-1">{product?.featured ? 'Featured' : 'Core'}</span>
          <span className="min-w-0 truncate rounded-sm border border-[#D4D5D1] px-2 py-1">{product?.newArrival ? 'New Arrival' : 'Archive'}</span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#62666B]">Price</p>
            <p className="truncate text-lg font-semibold text-[#222222]">{formattedPrice}</p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(product ?? ({} as Product))}
            className="inline-flex items-center gap-2 rounded-md bg-[#007AFF] px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-black transition hover:bg-[#0062CC]"
            aria-label={`Quick add ${product?.name ?? 'product'}`}
          >
            <ShoppingBag className="h-4 w-4" />
            Quick Add
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default ProductCard;