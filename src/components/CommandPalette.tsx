import React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Circle as CommandIcon, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type CommandItem = { label: string; path: string; hint?: string };

export function CommandPalette() {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const routes = useMemo<CommandItem[]>(
    () => [
      { label: 'Home', path: '/' },
      { label: 'Products', path: '/products' },
      { label: 'Brand Story', path: '/brand-story' },
      { label: 'Contact', path: '/contact' },
    ],
    []
  );
  const filtered = useMemo(
    () =>
      routes.filter((item) =>
        `${item.label} ${item.path}`.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [query, routes]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isK = e.key.toLowerCase() === 'k';
      if ((e.metaKey || e.ctrlKey) && isK) {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const go = (path: string) => {
    setOpen(false);
    setQuery('');
    navigate(path);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!filtered.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      go(filtered[activeIndex]?.path ?? filtered[0]?.path ?? '/');
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open command palette"
          className="inline-flex items-center gap-2 rounded-md border border-[#D4D5D1] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[#222222] transition hover:border-[#007AFF] hover:text-[#007AFF]"
        >
          <CommandIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Command</span>
          <span className="text-[10px] text-[#62666B]">⌘K</span>
        </button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,640px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md border border-[#D4D5D1] bg-[#FAFAFA] shadow-2xl"
              >
                <div className="flex items-center gap-3 border-b border-[#D4D5D1] px-4 py-3">
                  <Search className="h-4 w-4 shrink-0 text-[#62666B]" />
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder="Search pages"
                    className="w-full bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#62666B]"
                  />
                  <Dialog.Close asChild>
                    <button type="button" className="rounded-sm p-1 text-[#62666B] transition hover:text-[#222222]">
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="max-h-[60vh] overflow-y-auto p-2">
                  {filtered.length ? (
                    filtered.map((item, index) => {
                      const active = index === activeIndex;
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => go(item.path)}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 rounded-md px-3 py-3 text-left transition',
                            active ? 'bg-[#F1F1EE] text-[#222222]' : 'hover:bg-[#F1F1EE]/70'
                          )}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-medium">{item.label}</div>
                            <div className="truncate text-xs text-[#62666B]">{item.path}</div>
                          </div>
                          <ArrowRight className={cn('h-4 w-4 shrink-0', active ? 'text-[#007AFF]' : 'text-[#62666B]')} />
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3 py-10 text-center text-sm text-[#62666B]">No routes found for “{query || ' '}”.</div>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-[#D4D5D1] px-4 py-3 text-[11px] uppercase tracking-widest text-[#62666B]">
                  <span>Use arrows and enter</span>
                  <span>{location.pathname}</span>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export default CommandPalette;