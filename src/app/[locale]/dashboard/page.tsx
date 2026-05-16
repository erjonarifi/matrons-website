import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressGrid from '@/components/dresses/DressGrid';
import type { Dress } from '@/types';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  return { title: `Matrons — ${t('title')}` };
}

export default async function DashboardPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dashboard' });
  const tDresses = await getTranslations({ locale, namespace: 'dresses' });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login?returnUrl=/${locale}/dashboard`);
  }

  const { data: saved } = await supabase
    .from('saved_dresses')
    .select('dress_id, dress:dresses(*, collection:collections(*), images:dress_images(*))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const dresses = ((saved || []).map((s) => s.dress).filter(Boolean) as unknown[]) as Dress[];
  const savedIds = new Set(dresses.map((d) => d.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-10">
        <h1 className="font-heading text-4xl text-white">{t('title')}</h1>
        <p className="mt-2 text-sm text-white/40 font-body">{t('subtitle')}</p>
      </div>

      {dresses.length === 0 ? (
        <div className="text-center py-20 space-y-4">
          <p className="font-heading text-2xl text-white/30">{t('empty')}</p>
          <p className="text-sm text-white/20 font-body">{t('emptyDesc')}</p>
          <Link
            href={`/${locale}/dresses`}
            className="inline-block px-6 py-2 border border-gold/50 text-gold text-sm font-body uppercase tracking-widest hover:bg-gold/10 transition-colors rounded"
          >
            {t('exploreDresses')}
          </Link>
        </div>
      ) : (
        <DressGrid dresses={dresses} savedIds={savedIds} isLoggedIn />
      )}
    </div>
  );
}
