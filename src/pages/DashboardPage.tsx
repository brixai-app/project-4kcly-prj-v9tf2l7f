import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Package, Shield, User } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { OrderHistorySection, ProfileSection } from '@/components/AuthModal';
import type { Order } from '@/types';

export function DashboardPage() {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const userId = session?.user?.id ?? '';
  const isAuthed = Boolean(userId);

  useEffect(() => {
    if (!isAuthed) {
      setOrders([]);
      return;
    }
    const controller = new AbortController();
    setLoadingOrders(true);
    fetch('/api/orders', { signal: controller.signal, credentials: 'include' })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        return res.ok ? (json?.data ?? json ?? []) : [];
      })
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
    return () => controller.abort();
  }, [isAuthed, userId]);

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);

  if (status === 'loading') {
    return <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 text-sm text-[#68635F]">Loading dashboard…</div>;
  }

  if (!isAuthed) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 rounded-md border border-[#D8D2CB] bg-[#F0EDE8] p-8 md:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#68635F]">Account access</p>
            <h1 className="font-['Bodoni_Moda'] text-4xl font-light tracking-tight text-[#222222] md:text-6xl">Your private Voltique dashboard.</h1>
            <p className="max-w-xl text-sm leading-7 text-[#68635F]">Sign in to review your profile, track orders, and manage your luxury electronics account.</p>
            <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#0077FF]">
              Return home <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="rounded-md border border-[#D8D2CB] bg-[#FAF9F6] p-6">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-[#0077FF]" />
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">Secure session required</p>
            </div>
            <p className="mt-4 text-sm leading-7 text-[#68635F]">Use the sign-in controls in the header to continue.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <div className="mb-8 flex flex-col gap-3 border-b border-[#D8D2CB] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#68635F]">Dashboard</p>
          <h1 className="font-['Bodoni_Moda'] text-4xl font-light tracking-tight text-[#222222] md:text-6xl">Welcome back, {session?.user?.name ?? 'Guest'}</h1>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">
          <User className="h-4 w-4 text-[#0077FF]" />
          <span className="truncate">{session?.user?.email ?? 'Signed in'}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-md border border-[#D8D2CB] bg-[#FAF9F6] p-5">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-[#0077FF]" />
            <h2 className="min-w-0 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">Profile</h2>
          </div>
          <ProfileSection />
        </section>

        <section className="rounded-md border border-[#D8D2CB] bg-[#FAF9F6] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#0077FF]" />
              <h2 className="min-w-0 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">Order history</h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#68635F]">
              <Clock className="h-4 w-4" />
              <span>{loadingOrders ? 'Refreshing' : `${orders.length} orders`}</span>
            </div>
          </div>
          <OrderHistorySection />
          <div className="mt-6 space-y-3">
            {recentOrders.map((order) => (
              <div key={order.id} className="rounded-md border border-[#D8D2CB] bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#222222]">Order {order.id}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.22em] text-[#68635F]">{order.status}</p>
                  </div>
                  <p className="text-sm font-semibold text-[#222222]">₹{order.total.toLocaleString()}</p>
                </div>
              </div>
            ))}
            {!loadingOrders && recentOrders.length === 0 ? <p className="text-sm text-[#68635F]">No orders yet.</p> : null}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;