'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';

export default function LoginPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || `/${locale}`;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(t('loginError'));
    } else {
      router.push(returnUrl);
      router.refresh();
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl text-white">{t('loginTitle')}</h1>
          <p className="mt-2 text-sm text-white/40 font-body">{t('loginSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">{t('email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              required
              className="w-full bg-matrons-surface border border-matrons-border rounded px-4 py-3 text-sm text-white font-body placeholder:text-white/20 outline-none focus:border-gold/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">{t('password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordPlaceholder')}
              required
              className="w-full bg-matrons-surface border border-matrons-border rounded px-4 py-3 text-sm text-white font-body placeholder:text-white/20 outline-none focus:border-gold/50 transition-colors"
            />
          </div>
          <Button type="submit" loading={loading} className="w-full mt-2">
            {t('loginButton')}
          </Button>
        </form>

        <div className="mt-6 space-y-2 text-center">
          <Link href={`/${locale}/forgot-password`} className="block text-xs text-gold/60 hover:text-gold font-body transition-colors">
            {t('forgotLink')}
          </Link>
          <Link href={`/${locale}/signup`} className="block text-xs text-white/40 hover:text-white/70 font-body transition-colors">
            {t('signupLink')}
          </Link>
        </div>
      </div>
    </div>
  );
}
