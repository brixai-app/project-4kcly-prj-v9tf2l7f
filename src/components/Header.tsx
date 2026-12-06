import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@radix-ui/react-dialog';
import { useSession, signOut, authClient } from '@/lib/auth-client';
import { useCart } from '@/context/CartContext';
import AuthModal from '@/components/AuthModal';
import CartDrawer from '@/components/CartDrawer';
import { cn } from '@/lib/utils';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: session } = useSession?.() ?? { data: null };
  const { items = [] } = useCart?.() ?? { items: [] };
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const cartCount = useMemo(() => items.reduce((sum, item) => sum + (item?.quantity ?? 0), 0), [items]);
  const name = session?.user?.name ?? session?.user?.email ?? 'Guest';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop' },
    { to: '/dashboard', label: 'Account' },
  ];

  const handleSearch = () => {
    const q = query.trim();
    navigate(q ? `/shop?query=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  const handleSignOut = async () => {
    await signOut?.(authClient);
    setAuthOpen(false);
    setMobileOpen(false);
  };

  return (
    <header className={cn('sticky top-0 z-50 border-b border-[#D8D2CB] bg-[#FAF9F6]/95 backdrop-blur-md', scrolled && 'shadow-[0_1px_0_rgba(0,0,0,0.04)]')}>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D8D2CB] bg-white text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF] lg:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <Link to="/" className="min-w-0 flex-1 lg:flex-none">
          <div className="font-['Bodoni_Moda'] text-2xl font-light tracking-tight text-[#222222] sm:text-3xl">
            Voltique
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                'text-xs font-semibold uppercase tracking-[0.22em] text-[#68635F] transition hover:text-[#0077FF]',
                location.pathname === link.to && 'text-[#222222]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden min-w-0 flex-1 items-center justify-center px-4 lg:flex">
          <div className="flex w-full max-w-xl items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[#68635F]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search products"
              className="min-w-0 flex-1 bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]"
            />
            <button
              type="button"
              onClick={handleSearch}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0077FF] transition hover:text-[#005FCC]"
            >
              Go
            </button>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="hidden items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF] sm:inline-flex"
          >
            <User className="h-4 w-4" />
            {session?.user ? name : 'Sign In'}
          </button>

          {session?.user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden rounded-md border border-[#D8D2CB] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#68635F] transition hover:border-[#0077FF] hover:text-[#0077FF] sm:inline-flex"
            >
              Sign Out
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D8D2CB] bg-white text-[#222222] transition hover:border-[#0077FF] hover:text-[#0077FF]"
            aria-label="Open cart"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0077FF] px-1 text-[10px] font-semibold text-black">
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#D8D2CB] bg-[#FAF9F6] lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2">
              <Search className="h-4 w-4 shrink-0 text-[#68635F]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search products"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]"
              />
            </div>
            <div className="flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} className="flex items-center justify-between rounded-md border border-[#D8D2CB] bg-white px-3 py-3 text-sm font-medium text-[#222222]">
                  <span>{link.label}</span>
                  <ChevronDown className="h-4 w-4 text-[#68635F]" />
                </Link>
              ))}
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="flex items-center justify-between rounded-md border border-[#D8D2CB] bg-white px-3 py-3 text-sm font-medium text-[#222222]"
              >
                <span>{session?.user ? name : 'Sign In'}</span>
                <User className="h-4 w-4 text-[#68635F]" />
              </button>
              {session?.user ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center justify-between rounded-md border border-[#D8D2CB] bg-white px-3 py-3 text-sm font-medium text-[#222222]"
                >
                  <span>Sign Out</span>
                  <X className="h-4 w-4 text-[#68635F]" />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </header>
  );
}

export default Header;