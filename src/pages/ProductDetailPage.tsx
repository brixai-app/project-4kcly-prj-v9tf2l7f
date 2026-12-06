import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ShoppingBag, Shield, Truck } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { ProductGallery, ProductSpecs } from '@/components/ProductDetailModal';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types';
import { cn } from '@/lib/utils';

export function ProductDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart?.() ?? { addToCart: () => {} };
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(id)}`);
        const json = await res.json().catch(() => null);
        const data = (json?.data ?? json ?? null) as Product | null;
        if (!active) return;
        if (!res.ok || !data?.id) {
          setProduct(null);
          setNotFound(true);
          return;
        }
        setProduct(data);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (id) load();
    else {
      setLoading(false);
      setNotFound(true);
    }
    return () => {
      active = false;
    };
  }, [id]);

  const priceLabel = useMemo(() => {
    const currency = product?.currency ?? 'INR';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(product?.price ?? 0);
  }, [product?.currency, product?.price]);

  const handleAdd = async () => {
    if (!product || !product?.inStock) return;
    setAdding(true);
    try {
      await Promise.resolve(addToCart(product, 1));
      toast.success('Added to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 text-sm text-[#68635F]">Loading product…</div>;
  }

  if (notFound || !product) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-start justify-center gap-4 px-4">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#68635F]">Product unavailable</p>
        <h1 className="max-w-xl font-['Bodoni_Moda'] text-4xl font-light tracking-tight text-[#222222]">This piece is no longer in the collection.</h1>
        <button onClick={() => navigate('/shop')} className="inline-flex items-center gap-2 border border-[#D8D2CB] bg-[#F0EDE8] px-4 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF]">
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mx-auto max-w-7xl px-4 py-6 md:py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#68635F] transition hover:text-[#0077FF]">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <div className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#68635F] md:flex">
          <Shield className="h-4 w-4" />
          Secure checkout
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0">
          <ProductGallery product={product} />
        </div>

        <div className="min-w-0 space-y-6">
          <div className="space-y-3 border border-[#D8D2CB] bg-[#F0EDE8] p-5 md:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#68635F]">{product?.categoryName ?? 'Collection'}</p>
            <h1 className="font-['Bodoni_Moda'] text-4xl font-light tracking-tight text-[#222222] md:text-5xl">{product?.name ?? ''}</h1>
            <p className="max-w-xl text-sm leading-6 text-[#68635F]">{product?.description ?? ''}</p>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl font-semibold text-[#222222]">{priceLabel}</span>
              <span className={cn('inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em]', product?.inStock ? 'text-[#0077FF]' : 'text-[#68635F]')}>
                {product?.inStock ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {product?.inStock ? 'In stock' : 'Out of stock'}
              </span>
            </div>
            <button
              onClick={handleAdd}
              disabled={!product?.inStock || adding}
              className="inline-flex w-full items-center justify-center gap-2 bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-[0.25em] text-black transition hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {adding ? 'Adding…' : 'Add to cart'}
            </button>
          </div>

          <div className="border border-[#D8D2CB] bg-white p-5 md:p-6">
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#68635F]">
              <Truck className="h-4 w-4" />
              Delivery and details
            </div>
            <ProductSpecs product={product} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default ProductDetailPage;