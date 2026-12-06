import React from 'react';
import { CheckoutExperience } from '@/components/CartDrawer';

export function CheckoutPage() {
  return (
    <main className="bg-[#FAF9F6] text-[#222222]">
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#68635F]">Checkout</p>
          <h1 className="font-['Bodoni_Moda',sans-serif] text-4xl font-light tracking-tight sm:text-5xl">
            Secure your order
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-[#68635F]">
            Complete your purchase with a streamlined, editorial checkout experience designed for fast, reliable order placement.
          </p>
        </div>
        <CheckoutExperience className="w-full" />
      </section>
    </main>
  );
}

export default CheckoutPage;