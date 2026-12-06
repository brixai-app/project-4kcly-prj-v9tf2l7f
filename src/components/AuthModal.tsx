import React, { useEffect, useMemo, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Eye, EyeOff, X, User, Mail, Lock, CheckCircle2, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { authClient, signIn, signUp, useSession } from '@/lib/auth-client';

export interface AuthModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultMode?: 'sign-in' | 'sign-up';
  className?: string;
}

export function AuthModal({ open = false, onOpenChange = () => {}, defaultMode = 'sign-in', className = '' }: AuthModalProps) {
  const { data: session } = useSession?.() ?? { data: null };
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => setMode(defaultMode), [defaultMode]);
  useEffect(() => {
    if (!open) {
      setPassword('');
      setShowPassword(false);
    }
  }, [open]);

  const canSubmit = useMemo(() => {
    const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
    const passwordOk = password.trim().length >= 8;
    return emailOk && passwordOk && (mode === 'sign-in' || name.trim().length >= 2);
  }, [email, password, mode, name]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || loading) return;
    setLoading(true);
    try {
      if (mode === 'sign-in') {
        await signIn?.({ email: email.trim(), password });
        toast.success('Signed in successfully');
      } else {
        await signUp?.({ name: name.trim(), email: email.trim(), password });
        toast.success('Account created successfully');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const ProfileSection = ({ compact = false }: { compact?: boolean }) => (
    <section className={cn('rounded-md border border-[#D8D2CB] bg-[#F0EDE8] p-4', compact && 'p-3')}>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#0077FF] text-black">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-semibold text-[#222222]">{session?.user?.name ?? 'Guest profile'}</p>
          <p className="truncate text-sm text-[#68635F]">{session?.user?.email ?? 'Sign in to sync orders and preferences'}</p>
        </div>
      </div>
    </section>
  );

  const OrderHistorySection = ({ compact = false }: { compact?: boolean }) => (
    <section className={cn('rounded-md border border-[#D8D2CB] bg-white p-4', compact && 'p-3')}>
      <div className="mb-3 flex items-center gap-2">
        <ClipboardList className="h-4 w-4 text-[#0077FF]" />
        <h3 className="font-semibold text-[#222222]">Order history</h3>
      </div>
      <div className="space-y-2 text-sm text-[#68635F]">
        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0 truncate">Recent orders</span>
          <CheckCircle2 className="h-4 w-4 text-[#0077FF]" />
        </div>
        <p className="leading-6">Your purchases, shipping updates, and invoices appear here after sign in.</p>
      </div>
    </section>
  );

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Dialog.Content className={cn('fixed left-1/2 top-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-md border border-[#D8D2CB] bg-[#FAF9F6] p-0 shadow-2xl outline-none', className)}>
          <div className="flex items-start justify-between border-b border-[#D8D2CB] px-5 py-4">
            <div className="min-w-0">
              <Dialog.Title className="font-serif text-2xl font-light tracking-tight text-[#222222]">
                {mode === 'sign-in' ? 'Welcome back' : 'Create your account'}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[#68635F]">
                {mode === 'sign-in' ? 'Access your profile, orders, and saved details.' : 'Join Voltique for a seamless checkout experience.'}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button type="button" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#D8D2CB] text-[#222222] transition-colors hover:bg-[#F0EDE8]">
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {mode === 'sign-up' && (
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#68635F]">Name</span>
                  <div className="flex items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2.5">
                    <User className="h-4 w-4 text-[#68635F]" />
                    <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]" placeholder="Your name" />
                  </div>
                </label>
              )}
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#68635F]">Email</span>
                <div className="flex items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2.5">
                  <Mail className="h-4 w-4 text-[#68635F]" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]" placeholder="you@example.com" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-[#68635F]">Password</span>
                <div className="flex items-center gap-2 rounded-md border border-[#D8D2CB] bg-white px-3 py-2.5">
                  <Lock className="h-4 w-4 text-[#68635F]" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]" placeholder="Minimum 8 characters" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-[#68635F] transition-colors hover:text-[#222222]">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              <button type="submit" disabled={!canSubmit || loading} className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-widest text-black transition-colors hover:bg-[#005FCC] disabled:cursor-not-allowed disabled:opacity-60">
                {loading ? 'Please wait' : mode === 'sign-in' ? 'Sign in' : 'Create account'}
              </button>

              <button type="button" onClick={() => setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')} className="w-full text-xs font-semibold uppercase tracking-widest text-[#68635F] transition-colors hover:text-[#222222]">
                {mode === 'sign-in' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
              </button>
            </form>

            <div className="space-y-3 border-t border-[#D8D2CB] bg-[#F0EDE8] p-5 md:border-l md:border-t-0">
              <ProfileSection />
              <OrderHistorySection />
              <div className="rounded-md border border-[#D8D2CB] bg-white p-4 text-sm text-[#68635F]">
                <p className="font-semibold text-[#222222]">Secure session handling</p>
                <p className="mt-1 leading-6">Voltique uses Better Auth via authClient for resilient email/password access and account continuity.</p>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export { ProfileSection, OrderHistorySection };
export default AuthModal;