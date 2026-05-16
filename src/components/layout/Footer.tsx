import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import InstagramIcon from '@/components/ui/InstagramIcon';

export default function Footer({ instagramUrl }: { instagramUrl?: string }) {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const base = `/${locale}`;
  const year = new Date().getFullYear();

  return (
    <footer className="bg-matrons-surface border-t border-matrons-border mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand */}
        <div>
          <p className="font-heading text-2xl text-gold tracking-widest mb-3">MATRONS</p>
          <p className="text-sm text-white/40 font-body">{t('tagline')}</p>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-white/50 hover:text-gold transition-colors"
            >
              <InstagramIcon size={18} />
              <span className="text-sm font-body">{t('followUs')}</span>
            </a>
          )}
        </div>

        {/* Quick links */}
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70 mb-4 font-body">{t('quickLinks')}</p>
          <ul className="space-y-2">
            {[
              { href: base, label: tNav('home') },
              { href: `${base}/dresses`, label: tNav('dresses') },
              { href: `${base}/collections`, label: tNav('collections') },
              { href: `${base}/login`, label: tNav('login') },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-white/50 hover:text-white font-body transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-xs uppercase tracking-widest text-gold/70 mb-4 font-body">{t('contact')}</p>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-white/50 hover:text-gold transition-colors font-body"
            >
              <InstagramIcon size={14} />
              Instagram
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-matrons-border px-4 sm:px-6 py-4 text-center">
        <p className="text-xs text-white/20 font-body">
          &copy; {year} Matrons. {t('rights')}.
        </p>
      </div>
    </footer>
  );
}
