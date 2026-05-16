'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';

export default function ForgotPasswordPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/${locale}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success(t('checkEmail'));
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl text-white">{t('forgotTitle')}</h1>
          <p className="mt-2 text-sm text-white/40 font-body">{t('forgotSubtitle')}</p>
        </div>

        {sent ? (
          <div className="text-center space-y-4">
            <p className="text-gold font-body text-sm">{t('checkEmail')}</p>
            <Link href={`/${locale}/login`} className="block text-xs text-white/40 hover:text-white/70 font-body transition-colors">
              {t('backToLogin')}
            </Link>
          </div>
        ) : (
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
            <Button type="submit" loading={loading} className="w-full">
              {t('forgotButton')}
            </Button>
            <div className="text-center">
              <Link href={`/${locale}/login`} className="text-xs text-white/40 hover:text-white/70 font-body transition-colors">
                {t('backToLogin')}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
