import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Filter, Search, Sliders, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import type { FilterState, Product } from '@/types';
import { cn } from '@/lib/utils';

export function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [sortBy, setSortBy] = useState<FilterState['sortBy']>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/products');
        const json = await res.json().catch(() => null);
        const raw = Array.isArray(json) ? json : json?.data ?? json?.products ?? [];
        const parsed = (Array.isArray(raw) ? raw : []).map((item: any) => ({
          ...item,
          price: Number(item?.price ?? 0),
          inStock: Boolean(item?.inStock ?? item?.stock ?? item?.inventory ?? true),
          gallery: Array.isArray(item?.gallery) ? item.gallery.filter(Boolean) : [],
          image: typeof item?.image === 'string' && item.image ? item.image : `https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80 ?? item?.id ?? 'voltique')}/1200/800`,
          categoryName: item?.categoryName ?? item?.category?.name ?? '',
        })) as Product[];
        if (active) setProducts(parsed);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      const key = String(p?.categoryId ?? 'uncategorized');
      const name = String(p?.categoryName ?? 'Uncategorized');
      if (!map.has(key)) map.set(key, name);
    });
    return [{ id: 'all', name: 'All products' }, ...Array.from(map.entries()).map(([id, name]) => ({ id, name }))];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    return products
      .filter((p) => {
        const matchesQuery =
          !q ||
          [p?.name, p?.description, p?.sku, p?.material, p?.color, p?.categoryName]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(q));
        const matchesCategory = categoryId === 'all' || String(p?.categoryId ?? '').toLowerCase() === categoryId.toLowerCase();
        const matchesStock = !inStockOnly || Boolean(p?.inStock);
        const matchesMin = min === null || Number(p?.price ?? 0) >= min;
        const matchesMax = max === null || Number(p?.price ?? 0) <= max;
        return matchesQuery && matchesCategory && matchesStock && matchesMin && matchesMax;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a?.price ?? 0) - Number(b?.price ?? 0);
        if (sortBy === 'price-desc') return Number(b?.price ?? 0) - Number(a?.price ?? 0);
        if (sortBy === 'newest') return new Date(b?.createdAt ?? 0).getTime() - new Date(a?.createdAt ?? 0).getTime();
        return Number(Boolean(b?.featured)) - Number(Boolean(a?.featured));
      });
  }, [products, query, categoryId, inStockOnly, minPrice, maxPrice, sortBy]);

  return (
    <main className="bg-[#FAF9F6] text-[#222222]">
      <section className="border-b border-[#D8D2CB] bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:px-6 lg:px-8">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#68635F]">
              <Sparkles className="h-4 w-4 text-[#0077FF]" />
              Shop the collection
            </p>
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0 max-w-3xl">
                <h1 className="font-['Bodoni_Moda',sans-serif] text-5xl font-light tracking-tight text-[#222222] md:text-7xl">
                  Precision-built electronics, edited like fashion.
                </h1>
              </div>
              <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#0077FF]">
                Back to home <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
            <label className="flex items-center gap-3 border border-[#D8D2CB] bg-white px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[#68635F]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products, materials, SKUs"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#68635F]"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 border border-[#D8D2CB] bg-white px-3 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">
                <Sliders className="h-4 w-4 text-[#0077FF]" />
                Filters
              </div>
              <label className="flex items-center gap-2 border border-[#D8D2CB] bg-white px-3 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">
                Min
                <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} inputMode="numeric" className="w-20 bg-transparent text-sm outline-none" />
              </label>
              <label className="flex items-center gap-2 border border-[#D8D2CB] bg-white px-3 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">
                Max
                <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} inputMode="numeric" className="w-20 bg-transparent text-sm outline-none" />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <aside className="min-w-0 border border-[#D8D2CB] bg-white p-4">
          <div className="flex items-center gap-2 border-b border-[#D8D2CB] pb-3">
            <Filter className="h-4 w-4 text-[#0077FF]" />
            <h2 className="min-w-0 truncate text-xs font-semibold uppercase tracking-[0.28em] text-[#68635F]">Refine</h2>
          </div>
          <div className="mt-4 flex flex-col gap-2.5">
            <button onClick={() => setCategoryId('all')} className={cn('min-w-0 border px-3 py-2 text-left text-sm transition', categoryId === 'all' ? 'border-[#0077FF] bg-[#0077FF] text-black' : 'border-[#D8D2CB] bg-[#FAF9F6] text-[#222222]')}>
              <span className="block truncate">All products</span>
            </button>
            {categories.slice(1).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategoryId(cat.id)}
                className={cn('min-w-0 border px-3 py-2 text-left text-sm transition', categoryId === cat.id ? 'border-[#0077FF] bg-[#0077FF] text-black' : 'border-[#D8D2CB] bg-[#FAF9F6] text-[#222222]')}
              >
                <span className="block truncate">{cat.name}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <label className="flex items-center justify-between gap-3 border border-[#D8D2CB] px-3 py-2 text-sm">
              <span className="min-w-0 truncate">In stock only</span>
              <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} className="h-4 w-4 accent-[#0077FF]" />
            </label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as FilterState['sortBy'])} className="border border-[#D8D2CB] bg-white px-3 py-2 text-sm outline-none">
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-[#68635F]">{loading ? 'Loading products…' : `${filtered.length} products`}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product?.id ?? product?.slug ?? `${product?.name}-${product?.price}`} product={product} />
            ))}
          </div>
          {!loading && filtered.length === 0 && (
            <div className="border border-dashed border-[#D8D2CB] bg-white p-10 text-center">
              <p className="text-sm text-[#68635F]">No products match your filters.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default ShopPage;