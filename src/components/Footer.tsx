import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone, Instagram, Linkedin, Twitter, Github } from 'lucide-react';
import { toast } from 'sonner';

export function Footer() {
  const [email, setEmail] = React.useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = email.trim();
    if (!value || !value.includes('@')) {
      toast.error('Enter a valid email address.');
      return;
    }
    toast.success('Subscribed to Voltique updates.');
    setEmail('');
  };

  return (
    <footer className="border-t border-[#D8D2CB] bg-[#F0EDE8] text-[#222222]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1.1fr] lg:px-8">
        <div className="space-y-5">
          <div>
            <p className="font-['Bodoni_Moda'] text-3xl font-light tracking-tight">Voltique</p>
            <p className="mt-3 max-w-md font-['Lora'] text-sm leading-6 text-[#68635F]">
              Luxury electronics with an editorial point of view—precision devices, considered materials, and a calm
              shopping experience shaped for modern living.
            </p>
          </div>
          <div className="space-y-3 text-sm text-[#68635F]">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0077FF]" />
              <span>Studio 14, Lower Parel, Mumbai, India</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#0077FF]" />
              <span>+91 98765 43210</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#0077FF]" />
              <span>care@voltique.com</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#68635F]">Customer Care</h2>
          <nav className="flex flex-col gap-2.5 text-sm">
            <Link className="w-fit text-[#222222] transition-colors hover:text-[#0077FF]" to="/shop">
              Shop
            </Link>
            <Link className="w-fit text-[#222222] transition-colors hover:text-[#0077FF]" to="/dashboard">
              Account
            </Link>
            <Link className="w-fit text-[#222222] transition-colors hover:text-[#0077FF]" to="/checkout">
              Checkout
            </Link>
          </nav>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#68635F]">Shipping</h2>
          <div className="space-y-2 text-sm leading-6 text-[#68635F]">
            <p>Free insured delivery on qualifying orders.</p>
            <p>Dispatch within 24–48 hours for in-stock pieces.</p>
            <p>Easy returns within 7 days of delivery.</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#68635F]">Newsletter</h2>
            <p className="max-w-sm text-sm leading-6 text-[#68635F]">
              Receive product launches, private drops, and care notes from the Voltique studio.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="sr-only" htmlFor="footer-email">
              Email address
            </label>
            <div className="flex items-center gap-2 border border-[#D8D2CB] bg-[#FAF9F6] px-3 py-2">
              <Mail className="h-4 w-4 shrink-0 text-[#68635F]" />
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#222222] outline-none placeholder:text-[#68635F]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-[#0077FF] px-4 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-black transition-colors hover:bg-[#005FCC]"
            >
              Subscribe
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <div className="flex items-center gap-3 pt-2 text-[#68635F]">
            <a className="transition-colors hover:text-[#0077FF]" href="https://instagram.com" target="_blank" rel="noreferrer">
              <Instagram className="h-4 w-4" />
            </a>
            <a className="transition-colors hover:text-[#0077FF]" href="https://twitter.com" target="_blank" rel="noreferrer">
              <Twitter className="h-4 w-4" />
            </a>
            <a className="transition-colors hover:text-[#0077FF]" href="https://linkedin.com" target="_blank" rel="noreferrer">
              <Linkedin className="h-4 w-4" />
            </a>
            <a className="transition-colors hover:text-[#0077FF]" href="https://github.com" target="_blank" rel="noreferrer">
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;