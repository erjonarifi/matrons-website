'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Shirt, Layers, Filter, Settings, Users } from 'lucide-react';

export default function AdminSidebar() {
  const t = useTranslations('admin');
  const locale = useLocale();
  const pathname = usePathname();
  const base = `/${locale}/admin`;

  const links = [
    { href: base, label: t('overview'), icon: LayoutDashboard, exact: true },
    { href: `${base}/dresses`, label: t('dresses'), icon: Shirt },
    { href: `${base}/collections`, label: t('collections'), icon: Layers },
    { href: `${base}/filters`, label: t('filters'), icon: Filter },
    { href: `${base}/settings`, label: t('settings'), icon: Settings },
    { href: `${base}/clients`, label: t('clients'), icon: Users },
  ];

  return (
    <aside className="w-56 shrink-0 hidden md:block">
      <nav className="sticky top-20 space-y-1">
        {links.map((l) => {
          const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 px-3 py-2 rounded text-sm font-body transition-colors ${
                active
                  ? 'bg-gold/10 text-gold'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              <l.icon size={16} />
              {l.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
