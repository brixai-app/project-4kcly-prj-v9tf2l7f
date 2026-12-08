import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Instagram, Linkedin, Mail, Twitter } from 'lucide-react';

export function Footer({ className = '' }: { className?: string }) {
  const year = new Date().getFullYear();
  const links = [
    { to: '/products', label: 'Products' },
    { to: '/brand-story', label: 'Brand Story' },
    { to: '/contact', label: 'Contact' },
  ];
  const socials = [
    { href: 'https://instagram.com', label: 'Instagram', icon: Instagram },
    { href: 'https://twitter.com', label: 'Twitter', icon: Twitter },
    { href: 'https://linkedin.com', label: 'LinkedIn', icon: Linkedin },
    { href: 'https://github.com', label: 'GitHub', icon: Github },
  ];

  return (
    <footer className={`border-t border-[#D4D5D1] bg-[#F1F1EE] text-[#222222] ${className}`}>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <p className="font-['Playfair_Display',serif] text-3xl font-light tracking-tight">ElectroWave Showcase</p>
          <p className="max-w-md text-sm leading-6 text-[#62666B]">
            Editorial electronics for modern living, shaped with precise materials, quiet performance, and electric-blue interaction cues.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#62666B]">
            <span>LibSQL-backed</span>
            <span>Hono API</span>
            <span>Radix Dialog</span>
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#62666B]">Navigate</p>
          <div className="flex flex-col gap-2.5">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className="group flex items-center justify-between gap-3 text-sm text-[#222222] transition-colors hover:text-[#007AFF]">
                <span className="min-w-0 truncate">{link.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#62666B]">Press & Social</p>
          <div className="flex flex-col gap-2.5">
            <a href="mailto:hello@electrowave.showcase" className="group flex items-center justify-between gap-3 text-sm text-[#222222] transition-colors hover:text-[#007AFF]">
              <span className="min-w-0 truncate">hello@electrowave.showcase</span>
              <Mail className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="group flex items-center justify-between gap-3 text-sm text-[#222222] transition-colors hover:text-[#007AFF]">
                  <span className="min-w-0 truncate">{social.label}</span>
                  <Icon className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-[#D4D5D1]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 text-xs text-[#62666B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} ElectroWave Showcase</p>
          <p className="font-mono tracking-[0.18em] uppercase">Built for editorial commerce</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;