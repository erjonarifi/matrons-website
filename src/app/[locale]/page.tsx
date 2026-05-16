import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressGrid from '@/components/dresses/DressGrid';
import { DressGridSkeleton } from '@/components/ui/Skeleton';
import { Suspense } from 'react';
import type { Dress, Collection } from '@/types';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  return { title: `Matrons — ${t('heroTitle')}` };
}

async function FeaturedDresses({ locale }: { locale: string }) {
  const supabase = await createClient();
  const { data: dresses } = await supabase
    .from('dresses')
    .select('*, collection:collections(*), images:dress_images(*)')
    .eq('is_featured', true)
    .eq('is_visible', true)
    .order('display_order')
    .limit(8);

  if (!dresses?.length) return null;
  return <DressGrid dresses={dresses as Dress[]} />;
}

async function CollectionsGrid({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'home' });
  const supabase = await createClient();
  const { data: collections } = await supabase
    .from('collections')
    .select('*')
    .eq('is_visible', true)
    .order('display_order')
    .limit(6);

  if (!collections?.length) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {collections.map((col: Collection) => (
        <Link
          key={col.id}
          href={`/${locale}/collections/${col.slug}`}
          className="group relative aspect-[4/3] overflow-hidden rounded-sm"
        >
          {col.cover_image_url ? (
            <Image
              src={col.cover_image_url}
              alt={col.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full bg-matrons-border" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="font-heading text-lg text-white">{col.name}</h3>
            <p className="text-xs text-gold font-body mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {t('viewCollection')} →
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });
  const tCommon = await getTranslations({ locale, namespace: 'common' });

  const supabase = await createClient();
  const { data: settingsRow } = await supabase.from('settings').select('data').eq('id', 1).single();
  const settings = settingsRow?.data ?? {};
  const headline = settings.homepage_headline || t('heroTitle');
  const subtitle = settings.homepage_subtitle || t('heroSubtitle');

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-matrons-bg" />
        <div className="relative z-10 text-center px-4 animate-fadeIn">
          <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white leading-none tracking-tight">
            {headline}
          </h1>
          <p className="mt-4 text-white/60 font-body text-sm sm:text-base max-w-md mx-auto">
            {subtitle}
          </p>
          <Link
            href={`/${locale}/dresses`}
            className="mt-8 inline-block px-8 py-3 border border-gold/60 text-gold font-body text-xs uppercase tracking-widest hover:bg-gold/10 transition-colors rounded"
          >
            {t('exploreButton')}
          </Link>
        </div>
      </section>

      {/* Featured dresses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl text-white">{t('featuredTitle')}</h2>
          <Link href={`/${locale}/dresses`} className="text-xs text-gold/70 hover:text-gold font-body uppercase tracking-widest transition-colors">
            {t('viewAll')} →
          </Link>
        </div>
        <Suspense fallback={<DressGridSkeleton count={4} />}>
          <FeaturedDresses locale={locale} />
        </Suspense>
      </section>

      {/* Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <h2 className="font-heading text-3xl text-white mb-8">{t('collectionsTitle')}</h2>
        <Suspense fallback={<div className="h-48 bg-matrons-surface animate-pulse rounded" />}>
          <CollectionsGrid locale={locale} />
        </Suspense>
      </section>
    </div>
  );
}
