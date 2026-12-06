import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Tag, Zap } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Category, Product } from '@/types';
import { cn } from '@/lib/utils';

export function HeroSection({ product = null }: { product?: Product | null }) {
  const image = product?.image ?? 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1400&q=85';
  return (
    <section className="relative overflow-hidden border-b border-[#D8D2CB] bg-[#FAF9F6]">
      <div className="absolute inset-0">
        <img src={image} alt={product?.name ?? 'Voltique hero'} crossOrigin="anonymous" className="h-full w-full object-cover object-center opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAF9F6]/92 via-[#FAF9F6]/58 to-[#FAF9F6]/18" />
      </div>
      <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-end px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">
            <span className="h-px w-10 bg-[#0077FF]" />
            <span>Editorial electronics</span>
          </div>
          <h1 className="max-w-2xl font-['Bodoni_Moda',sans-serif] text-5xl font-light tracking-tight text-[#222222] sm:text-6xl lg:text-7xl">
            Precision objects for the modern desk, home, and commute.
          </h1>
          <p className="mt-6 max-w-xl font-['Lora',sans-serif] text-base leading-7 text-[#68635F] sm:text-lg">
            Voltique curates luxury electronics with a calm off-white canvas, warm taupe surfaces, and electric-blue controls designed for focused living.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 border border-[#0077FF] bg-[#0077FF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition-colors hover:bg-[#005FCC]">
              Explore Collection <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="inline-flex items-center gap-2 border border-[#D8D2CB] bg-[#F0EDE8] px-4 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#222222]">
              <Sparkles className="h-4 w-4 text-[#0077FF]" /> New season drop
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryShowcase({ categories = [] as Category[] }: { categories?: Category[] }) {
  return (
    <section className="border-b border-[#D8D2CB] bg-[#FAF9F6] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">Categories</p>
            <h2 className="mt-2 font-['Bodoni_Moda',sans-serif] text-3xl font-light tracking-tight text-[#222222]">Curated by use case</h2>
          </div>
          <Link to="/shop" className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#0077FF] sm:inline-flex">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories.slice(0, 6).map((category) => (
            <Link key={category.id} to={`/shop?category=${encodeURIComponent(category.slug)}`} className="min-w-0 border border-[#D8D2CB] bg-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-[#222222] transition-colors hover:border-[#0077FF] hover:text-[#0077FF]">
              <span className="block min-w-0 truncate">{category.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrendingProducts({ products = [] as Product[] }: { products?: Product[] }) {
  const items = products.slice(0, 4);
  return (
    <section className="bg-[#FAF9F6] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">Trending</p>
            <h2 className="mt-2 font-['Bodoni_Moda',sans-serif] text-3xl font-light tracking-tight text-[#222222]">Featured objects</h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#0077FF]">
            Shop latest <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {items.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  );
}

export function FeaturedMasonry({ products = [] as Product[] }: { products?: Product[] }) {
  const [lead, ...rest] = products.slice(0, 5);
  return (
    <section className="border-y border-[#D8D2CB] bg-[#F0EDE8] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">Featured story</p>
            <h2 className="mt-2 font-['Bodoni_Moda',sans-serif] text-3xl font-light tracking-tight text-[#222222]">Asymmetric compositions</h2>
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {lead ? <ProductCard product={lead} className="h-full" /> : null}
          </div>
          <div className="grid gap-5 lg:col-span-5">
            {rest.slice(0, 2).map((product) => <ProductCard key={product.id} product={product} />)}
            <div className="grid gap-5 sm:grid-cols-2">
              {rest.slice(2, 4).map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ManifestoSection() {
  return (
    <section className="bg-[#FAF9F6] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">Manifesto</p>
          <h2 className="mt-2 max-w-md font-['Bodoni_Moda',sans-serif] text-3xl font-light tracking-tight text-[#222222]">
            Designed to disappear into the room and sharpen the experience.
          </h2>
        </div>
        <div className="lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Electric-blue controls', 'Interfaces that stay legible, calm, and immediate.'],
              ['Warm taupe surfaces', 'A tactile palette that softens the technology.'],
              ['Editorial spacing', 'Whitespace used as a luxury material.'],
            ].map(([title, body]) => (
              <div key={title} className="border border-[#D8D2CB] bg-white p-5">
                <div className="mb-3 flex items-center gap-2 text-[#0077FF]"><Zap className="h-4 w-4" /><span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#222222]">{title}</span></div>
                <p className="text-sm leading-6 text-[#68635F]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NewsletterSection() {
  return (
    <section className="bg-[#FAF9F6] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl border border-[#D8D2CB] bg-[#F0EDE8] p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#68635F]">Newsletter</p>
            <h2 className="mt-2 font-['Bodoni_Moda',sans-serif] text-3xl font-light tracking-tight text-[#222222]">Receive product notes, launches, and private offers.</h2>
          </div>
          <form className="lg:col-span-5">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input type="email" placeholder="Email address" className="min-w-0 flex-1 border border-[#D8D2CB] bg-white px-4 py-3 text-sm text-[#222222] outline-none placeholder:text-[#68635F] focus:border-[#0077FF]" />
              <button type="button" className="inline-flex items-center justify-center gap-2 border border-[#0077FF] bg-[#0077FF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition-colors hover:bg-[#005FCC]">
                Subscribe <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export function HomeExperience() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/products');
        const json = await res.json().catch(() => null);
        const data = (json?.data ?? json ?? []) as Product[];
        if (!active) return;
        setProducts(Array.isArray(data) ? data : []);
        const derived = Array.from(new Map((Array.isArray(data) ? data : []).map((p) => [p.categoryId, { id: p.categoryId, name: p.categoryName ?? 'Collection', slug: String(p.categoryId ?? '').toLowerCase(), description: null } as Category])).values());
        setCategories(derived);
      } catch {
        if (active) {
          setProducts([]);
          setCategories([]);
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);
  const heroProduct = useMemo(() => products.find((p) => p.featured) ?? products[0] ?? null, [products]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <HeroSection product={heroProduct} />
      <CategoryShowcase categories={categories} />
      <TrendingProducts products={products} />
      <FeaturedMasonry products={products} />
      <ManifestoSection />
      <NewsletterSection />
    </motion.div>
  );
}

export default HomeExperience;