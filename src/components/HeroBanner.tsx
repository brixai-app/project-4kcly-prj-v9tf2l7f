import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

type HeroBannerProps = {
  featuredProducts?: Product[];
  className?: string;
};

const fallbackImage = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80';

export function HeroBanner({ featuredProducts = [], className = '' }: HeroBannerProps) {
  const heroProduct = featuredProducts?.[0] ?? null;
  const secondaryProduct = featuredProducts?.[1] ?? null;
  const tertiaryProduct = featuredProducts?.[2] ?? null;

  const specs = useMemo(
    () => [
      { label: 'Signal', value: 'Electric-blue interface cues' },
      { label: 'Format', value: 'Editorial electronics showcase' },
      { label: 'Code', value: heroProduct?.code ?? 'EW-0001' },
    ],
    [heroProduct?.code]
  );

  return (
    <section className={cn('relative overflow-hidden bg-[#FAFAFA] text-[#222222]', className)}>
      <div className="mx-auto grid min-h-[92vh] max-w-7xl grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative flex min-h-[56vh] flex-col justify-between border-b border-[#D4D5D1] px-5 py-8 sm:px-8 lg:min-h-[92vh] lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(250,250,250,0.72))]" />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#62666B]">
              <Sparkles className="h-4 w-4 text-[#007AFF]" />
              <span>ElectroWave Showcase</span>
            </div>
            <div className="hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#62666B] sm:flex">
              <Zap className="h-4 w-4 text-[#007AFF]" />
              <span>Live editorial drop</span>
            </div>
          </div>

          <div className="relative z-10 max-w-2xl pt-16 sm:pt-20 lg:pt-24">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="mb-4 text-[11px] font-semibold uppercase tracking-[0.4em] text-[#62666B]"
            >
              Monospace product codes / refined hardware / off-white canvas
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut', delay: 0.05 }}
              className="max-w-xl font-['Playfair_Display',serif] text-5xl font-light leading-[0.95] tracking-tight text-[#222222] sm:text-6xl lg:text-7xl"
            >
              {heroProduct?.name ?? 'Precision electronics, staged like an editorial object.'}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.12 }}
              className="mt-6 max-w-lg text-sm leading-7 text-[#62666B] sm:text-base"
            >
              {heroProduct?.description ??
                'A production-ready gallery of devices, stories, and contact pathways shaped with restrained motion, charcoal typography, and electric-blue interaction cues.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut', delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                to="/products"
                className="inline-flex items-center gap-2 border border-[#007AFF] bg-[#007AFF] px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-black transition-colors hover:bg-[#0062CC]"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/brand-story"
                className="inline-flex items-center gap-2 border border-[#D4D5D1] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#222222] transition-colors hover:border-[#007AFF] hover:text-[#007AFF]"
              >
                Brand Story
              </Link>
            </motion.div>
          </div>

          <div className="relative z-10 mt-12 grid gap-3 border-t border-[#D4D5D1] pt-5 sm:grid-cols-3">
            {specs.map((spec) => (
              <div key={spec.label} className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#62666B]">{spec.label}</p>
                <p className="mt-2 truncate text-sm text-[#222222]">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-[36rem] lg:min-h-[92vh]">
          <div className="absolute inset-0">
            <motion.img
              initial={{ scale: 1.04, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              src={heroProduct?.imageUrl ?? fallbackImage}
              alt={heroProduct?.name ?? 'Featured electronics product'}
              crossOrigin="anonymous"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(34,34,34,0.08),rgba(34,34,34,0.28))]" />
          <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/20 bg-[#0a0a0a]/35 backdrop-blur-[2px]">
            <div className="grid gap-px sm:grid-cols-2">
              {[secondaryProduct, tertiaryProduct].map((product, index) => (
                <motion.div
                  key={product?.id ?? `fallback-${index}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 + index * 0.08 }}
                  className="group flex min-h-40 flex-col justify-between border-t border-white/15 p-5 text-white sm:border-t-0 sm:border-r sm:last:border-r-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/70">
                        {product?.collection ?? product?.category ?? 'Featured object'}
                      </p>
                      <h2 className="mt-2 truncate font-['Playfair_Display',serif] text-2xl font-light tracking-tight">
                        {product?.name ?? (index === 0 ? 'Signal Module' : 'Field Unit')}
                      </h2>
                    </div>
                    <p className="shrink-0 font-mono text-xs tracking-[0.3em] text-white/70">
                      {product?.code ?? `EW-00${index + 2}`}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between gap-4">
                    <p className="text-sm text-white/80">{product?.description ?? 'Curated hardware with tactile clarity.'}</p>
                    <p className="shrink-0 text-sm font-semibold text-[#007AFF]">
                      {typeof product?.price === 'number' ? `₹${product.price.toLocaleString('en-IN')}` : 'View'}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;