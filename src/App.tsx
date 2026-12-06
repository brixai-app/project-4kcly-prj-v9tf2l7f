import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { CartProvider } from '@/context/CartContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { AuthModal } from '@/components/AuthModal';
import { Home } from '@/pages/Home';
import { ShopPage } from '@/pages/ShopPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { useSession } from '@/lib/auth-client';

function AppShell() {
  const location = useLocation();
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const session = useSession?.() ?? null;

  useEffect(() => {
    const onOpenCart = () => setCartOpen(true);
    const onOpenAuth = (event: Event) => {
      const detail = (event as CustomEvent<{ mode?: 'sign-in' | 'sign-up' }>).detail;
      setAuthMode(detail?.mode ?? 'sign-in');
      setAuthOpen(true);
    };
    window.addEventListener('voltique:open-cart', onOpenCart as EventListener);
    window.addEventListener('voltique:open-auth', onOpenAuth as EventListener);
    return () => {
      window.removeEventListener('voltique:open-cart', onOpenCart as EventListener);
      window.removeEventListener('voltique:open-auth', onOpenAuth as EventListener);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const auth = params.get('auth');
    if (auth === 'login' || auth === 'signup') {
      setAuthMode(auth === 'signup' ? 'sign-up' : 'sign-in');
      setAuthOpen(true);
    }
  }, [location.search]);

  const key = useMemo(() => location.pathname + location.search, [location.pathname, location.search]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#222222]">
      <Header />
      <main className="min-h-[calc(100vh-8rem)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="min-h-full"
          >
            <Suspense fallback={<div className="px-4 py-16 text-sm text-[#68635F]">Loading…</div>}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<ShopPage />} />
                <Route path="/shop" element={<Navigate to="/products" replace />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/login" element={<Navigate to={`/?auth=${session?.data?.user ? 'login' : 'login'}`} replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultMode={authMode} />
      <Toaster position="top-right" richColors closeButton theme="light" />
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </HashRouter>
  );
}

export default App;