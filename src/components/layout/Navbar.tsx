'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import type { Profile } from '@/types';

interface NavbarProps {
  profile?: Profile | null;
}

export default function Navbar({ profile }: NavbarProps) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  const base = `/${locale}`;
  const isAdmin = profile?.role === 'admin';

  const links = [
    { href: base, label: t('home') },
    { href: `${base}/dresses`, label: t('dresses') },
    { href: `${base}/collections`, label: t('collections') },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-matrons-bg/90 backdrop-blur-sm border-b border-matrons-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href={base} className="flex items-center gap-2 shrink-0">
          <Image
            src="/logo.png"
            alt="Matrons"
            width={36}
            height={36}
            className="object-contain"
            priority
          />
          <span className="font-heading text-xl text-gold tracking-widest hidden sm:block">
            MATRONS
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-body text-white/70 hover:text-gold transition-colors tracking-wide uppercase"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Right controls */}
        <div className="hidden md:flex items-center gap-4">
          <LanguageSwitcher />
          {profile ? (
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link
                  href={`${base}/admin`}
                  className="text-sm font-body text-gold/70 hover:text-gold transition-colors"
                >
                  {t('admin')}
                </Link>
              )}
              <Link
                href={`${base}/dashboard`}
                className="text-sm font-body text-white/70 hover:text-white transition-colors"
              >
                {t('dashboard')}
              </Link>
              <form action={`/api/auth/logout`} method="POST">
                <button
                  type="submit"
                  className="text-sm font-body text-white/40 hover:text-white/70 transition-colors"
                >
                  {t('logout')}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href={`${base}/login`}
                className="text-sm font-body text-white/70 hover:text-white transition-colors"
              >
                {t('login')}
              </Link>
              <Link
                href={`${base}/signup`}
                className="px-4 py-1.5 border border-gold/50 text-gold text-sm font-body rounded hover:bg-gold/10 transition-colors"
              >
                {t('signup')}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-white/70 hover:text-white p-1"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-matrons-surface border-t border-matrons-border px-4 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="text-sm font-body text-white/70 hover:text-gold uppercase tracking-wide"
            >
              {l.label}
            </Link>
          ))}
          <hr className="border-matrons-border" />
          {profile ? (
            <>
              {isAdmin && (
                <Link href={`${base}/admin`} onClick={() => setOpen(false)} className="text-sm font-body text-gold/70">
                  {t('admin')}
                </Link>
              )}
              <Link href={`${base}/dashboard`} onClick={() => setOpen(false)} className="text-sm font-body text-white/70">
                {t('dashboard')}
              </Link>
            </>
          ) : (
            <>
              <Link href={`${base}/login`} onClick={() => setOpen(false)} className="text-sm font-body text-white/70">{t('login')}</Link>
              <Link href={`${base}/signup`} onClick={() => setOpen(false)} className="text-sm font-body text-gold">{t('signup')}</Link>
            </>
          )}
          <LanguageSwitcher />
        </div>
      )}
    </header>
  );
}
