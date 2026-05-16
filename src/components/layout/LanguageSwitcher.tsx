'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { locales, type Locale } from '@/types';

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale(next: Locale) {
    if (next === locale) return;
    // pathname looks like /sq/dresses/123 — replace the locale segment
    const segments = pathname.split('/');
    segments[1] = next;
    const newPath = segments.join('/');
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000`;
    router.push(newPath);
  }

  return (
    <div className="flex items-center gap-1">
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => switchLocale(l)}
          className={`px-2 py-0.5 text-xs font-body uppercase tracking-wider rounded transition-colors ${
            l === locale
              ? 'bg-gold text-black font-semibold'
              : 'text-white/50 hover:text-white'
          }`}
          aria-label={`Switch to ${l}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
