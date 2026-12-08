import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Globe2, Sparkles } from 'lucide-react';
import type { BrandStory, BrandStoriesResponse } from '@/types';
import { cn } from '@/lib/utils';

export function BrandStorySection({ className = '' }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const [stories, setStories] = useState<BrandStory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch('/api/brand-story');
        const json = (await res.json()) as BrandStoriesResponse;
        if (!active) return;
        setStories(Array.isArray(json?.data) ? json.data : []);
      } catch {
        if (active) setStories([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const orderedStories = useMemo(
    () =>
      [...stories].sort((a, b) => (a?.order ?? 999) - (b?.order ?? 999)),
    [stories],
  );

  const visibleStories = orderedStories.slice(0, 4);

  return (
    <section className={cn('bg-[#FAFAFA] text-[#222222]', className)}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="space-y-6"
          >
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#62666B]">
              <Sparkles className="h-4 w-4 text-[#007AFF]" />
              <span>Brand Story</span>
            </div>
            <h2 className="max-w-2xl font-serif text-4xl font-light tracking-tight text-[#222222] sm:text-5xl lg:text-6xl">
              Editorial electronics shaped like a quiet signal, not a loud sales floor.
            </h2>
            <p className="max-w-xl text-sm leading-7 text-[#62666B] sm:text-base">
              {loading
                ? 'Loading the brand narrative...'
                : 'A refined product universe where industrial precision, tactile materials, and electric-blue interaction cues frame every release.'}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {visibleStories.slice(0, 2).map((story, index) => (
                <motion.article
                  key={story?.id ?? `${story?.slug ?? 'story'}-${index}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.55, delay: index * 0.08 }}
                  className="rounded-md border border-[#D4D5D1] bg-white p-5"
                >
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#62666B]">
                    {story?.eyebrow ?? 'Story'}
                  </p>
                  <h3 className="font-serif text-2xl font-light tracking-tight text-[#222222]">
                    {story?.title ?? 'Untitled narrative'}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#62666B]">{story?.body ?? ''}</p>
                </motion.article>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 border border-[#007AFF] bg-[#007AFF] px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-black transition-colors hover:bg-[#0062CC]"
              >
                Explore the archive
                <ArrowRight className="h-4 w-4" />
              </a>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#62666B]">
                <Globe2 className="h-4 w-4 text-[#007AFF]" />
                <span>Global sourcing, local clarity</span>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-4">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7 }}
              className="grid gap-4 sm:grid-cols-2"
            >
              {visibleStories.slice(0, 2).map((story, index) => (
                <div
                  key={`${story?.slug ?? 'mosaic'}-${index}`}
                  className={cn(
                    'overflow-hidden rounded-md border border-[#D4D5D1] bg-[#F1F1EE]',
                    index === 0 ? 'sm:row-span-2' : '',
                  )}
                >
                  <div className={cn('relative w-full overflow-hidden', index === 0 ? 'aspect-[4/5]' : 'aspect-[1/1]')}>
                    <img
                      src={story?.imageUrl ?? 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80'}
                      alt={story?.title ?? 'Brand story image'}
                      crossOrigin="anonymous"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#62666B]">
                      {story?.eyebrow ?? 'Editorial note'}
                    </p>
                    <p className="text-sm leading-6 text-[#222222]">{story?.quote ?? story?.body ?? ''}</p>
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.65 }}
              className="border-y border-[#D4D5D1] py-5"
            >
              <div className="grid gap-4 md:grid-cols-[0.9fr_1.1fr] md:items-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#62666B]">
                  Signal rail
                </p>
                <p className="max-w-2xl text-sm leading-7 text-[#62666B]">
                  We curate devices, materials, and stories with the same restraint: precise, tactile, and built to feel
                  current without chasing noise.
                </p>
              </div>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2">
              {visibleStories.slice(2, 4).map((story, index) => (
                <motion.article
                  key={story?.id ?? `${story?.slug ?? 'story'}-${index + 2}`}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.55, delay: index * 0.08 }}
                  className="rounded-md border border-[#D4D5D1] bg-white p-5"
                >
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#62666B]">
                    {story?.eyebrow ?? 'Archive'}
                  </p>
                  <h3 className="font-serif text-2xl font-light tracking-tight text-[#222222]">
                    {story?.title ?? 'Untitled narrative'}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#62666B]">{story?.body ?? ''}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BrandStorySection;