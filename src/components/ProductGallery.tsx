import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductDetailDrawer from '@/components/ProductDetailDrawer';
import type { Product, ProductsResponse } from '@/types';
import { cn } from '@/lib/utils';

export function ProductGallery({ className = '' }: { className?: string }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const normalize = (items: unknown): Product[] => {
      if (!Array.isArray(items)) return [];
      return items
        .map((item) => {
          const p = item as Partial<Product> | null | undefined;
          if (!p?.id || !p?.name || !p?.slug || !p?.code || !p?.category || !p?.description || !p?.imageUrl) return null;
          return {
            id: String(p.id ?? ''),
            name: String(p.name ?? ''),
            slug: String(p.slug ?? ''),
            code: String(p.code ?? ''),
            category: String(p.category ?? ''),
            collection: p.collection ?? null,
            description: String(p.description ?? ''),
            price: Number(p.price ?? 0),
            currency: p.currency ?? 'INR',
            imageUrl: String(p.imageUrl ?? ''),
            gallery: Array.isArray(p.gallery) ? p.gallery.filter((g): g is string => typeof g === 'string') : [],
            featured: Boolean(p.featured ?? false),
            newArrival: Boolean(p.newArrival ?? false),
            variants: Array.isArray(p.variants)
              ? p.variants
                  .map((v) => {
                    const variant = v as any;
                    if (!variant?.id || !variant?.name || !variant?.sku) return null;
                    return {
                      id: String(variant.id ?? ''),
                      name: String(variant.name ?? ''),
                      sku: String(variant.sku ?? ''),
                      price: Number(variant.price ?? 0),
                      inStock: Boolean(variant.inStock ?? false),
                      color: variant.color ?? null,
                      size: variant.size ?? null,
                    };
                  })
                  .filter(Boolean)
              : [],
            specs: p.specs ?? undefined,
            tags: Array.isArray(p.tags) ? p.tags.filter((t): t is string => typeof t === 'string') : [],
            createdAt: p.createdAt ?? null,
            updatedAt: p.updatedAt ?? null,
          } as Product;
        })
        .filter(Boolean) as Product[];
    };

    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await fetch('/api/products', { signal: controller.signal });
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const json = (await response.json()) as ProductsResponse | unknown;
        const data = normalize((json as ProductsResponse)?.data ?? json);
        if (active) setProducts(data);
      } catch (err) {
        if (!active) return;
        const message = err instanceof Error ? err.message : 'Unable to load products.';
        setError(message);
        setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const featuredProducts = useMemo(() => products.filter((product) => product?.featured ?? false).slice(0, 6), [products]);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 8);

  return (
    <section className={cn('w-full bg-[#FAFAFA] px-4 py-10 sm:px-6 lg:px-8', className)}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#62666B]">
              <Sparkles className="h-4 w-4 text-[#007AFF]" />
              Live Product Index
            </p>
            <h2 className="font-['Playfair_Display'] text-3xl font-light tracking-tight text-[#222222] sm:text-4xl">
              Editorial electronics, distilled.
            </h2>
          </div>
          <div className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#62666B] sm:flex">
            <CheckCircle2 className="h-4 w-4 text-[#007AFF]" />
            Synced from API
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="aspect-[3/4] animate-pulse rounded-md border border-[#D4D5D1] bg-[#F1F1EE]" />
            ))}
          </div>
        ) : error ? (
          <div className="flex items-start gap-3 rounded-md border border-[#D4D5D1] bg-white p-4 text-sm text-[#62666B]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#007AFF]" />
            <div className="min-w-0">
              <p className="font-medium text-[#222222]">Product feed unavailable</p>
              <p className="mt-1 break-words">{error}</p>
            </div>
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="rounded-md border border-[#D4D5D1] bg-white p-6 text-sm text-[#62666B]">
            No products are available right now.
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {displayProducts.map((product, index) => (
              <motion.div
                key={product?.id ?? index}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: index * 0.04 }}
                className={index === 0 ? 'sm:col-span-2 xl:col-span-2' : ''}
              >
                <ProductCard product={product} onSelect={setSelectedProduct} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <ProductDetailDrawer
        product={selectedProduct}
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null);
        }}
      />
    </section>
  );
}

export default ProductGallery;