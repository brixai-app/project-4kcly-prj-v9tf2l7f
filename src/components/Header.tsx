import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search, ShoppingBag, ChevronDown, Circle as Command } from 'lucide-react';
import { cn } from '@/lib/utils';
import CommandPalette from '@/components/CommandPalette';
import { useSession, signIn, signOut } from '@/lib/auth-client';

export function Header({ className = '' }: { className?: string }) {
  const location = useLocation();
  const { data: session } = useSession?.() ?? {};
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const navItems = useMemo(
    () => [
      { label: 'Home', to: '/' },
      { label: 'Products', to: '/products' },
      { label: 'Brand Story', to: '/brand-story' },
      { label: 'Contact', to: '/contact' },
    ],
    []
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isCmdK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (!isCmdK) return;
      event.preventDefault();
      setPaletteOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className={cn('sticky top-0 z-50 border-b border-[#D4D5D1] bg-[#FAFAFA]/95 backdrop-blur-md', className)}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="min-w-0 shrink-0">
          <div className="flex items-baseline gap-2">
            <span className="font-['Playfair_Display'] text-xl font-semibold tracking-tight text-[#222222] sm:text-2xl">
              ElectroWave
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.35em] text-[#62666B] sm:inline">
              Showcase
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] transition-colors',
                  active ? 'bg-[#F1F1EE] text-[#222222]' : 'text-[#62666B] hover:bg-[#F1F1EE] hover:text-[#222222]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-[#D4D5D1] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#222222] transition-colors hover:bg-[#F1F1EE]"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <span className="hidden lg:inline text-[#62666B]">Cmd+K</span>
          </button>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="inline-flex items-center rounded-md border border-[#D4D5D1] bg-white p-2 text-[#222222] transition-colors hover:bg-[#F1F1EE] md:hidden"
            aria-label="Open command palette"
          >
            <Command className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center rounded-md border border-[#D4D5D1] bg-white p-2 text-[#222222] transition-colors hover:bg-[#F1F1EE] md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            to="/contact"
            className="hidden items-center gap-2 rounded-md bg-[#007AFF] px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-black transition-colors hover:bg-[#0062CC] sm:inline-flex"
          >
            <span>Inquire</span>
            <ChevronDown className="h-4 w-4" />
          </Link>

          <button
            type="button"
            onClick={() => (session?.user ? signOut?.() : signIn?.())}
            className="hidden rounded-md border border-[#D4D5D1] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#222222] transition-colors hover:bg-[#F1F1EE] lg:inline-flex"
          >
            {session?.user ? 'Sign out' : 'Sign in'}
          </button>

          <button
            type="button"
            className="inline-flex items-center rounded-md border border-[#D4D5D1] bg-white p-2 text-[#222222] transition-colors hover:bg-[#F1F1EE]"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#D4D5D1] bg-[#FAFAFA] md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6 lg:px-8">
            {navItems.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    active ? 'bg-[#F1F1EE] text-[#222222]' : 'text-[#62666B] hover:bg-[#F1F1EE] hover:text-[#222222]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => (session?.user ? signOut?.() : signIn?.())}
              className="rounded-md border border-[#D4D5D1] bg-white px-3 py-2 text-left text-sm font-medium text-[#222222]"
            >
              {session?.user ? 'Sign out' : 'Sign in'}
            </button>
          </div>
        </div>
      ) : null}

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}

export default Header;