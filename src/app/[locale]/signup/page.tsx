'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';

export default function SignupPage() {
  const t = useTranslations('auth');
  const locale = useLocale();
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    setLoading(false);
    if (error) {
      toast.error(t('signupError'));
    } else {
      toast.success('Account created! Please check your email.');
      router.push(`/${locale}/login`);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl text-white">{t('signupTitle')}</h1>
          <p className="mt-2 text-sm text-white/40 font-body">{t('signupSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">{t('fullName')}</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t('fullNamePlaceholder')}
              required
              className="w-full bg-matrons-surface border border-matrons-border rounded px-4 py-3 text-sm text-white font-body placeholder:text-white/20 outline-none focus:border-gold/50 transition-colors"
            />
          </div>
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
              minLength={6}
              className="w-full bg-matrons-surface border border-matrons-border rounded px-4 py-3 text-sm text-white font-body placeholder:text-white/20 outline-none focus:border-gold/50 transition-colors"
            />
          </div>
          <Button type="submit" loading={loading} className="w-full mt-2">
            {t('signupButton')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href={`/${locale}/login`} className="text-xs text-white/40 hover:text-white/70 font-body transition-colors">
            {t('loginLink')}
          </Link>
        </div>
      </div>
    </div>
  );
}
