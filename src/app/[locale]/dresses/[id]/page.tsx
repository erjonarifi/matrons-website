import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ChevronLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import DressGallery from '@/components/dresses/DressGallery';
import ContentBlocks from '@/components/dresses/ContentBlocks';
import { stripHtml } from '@/lib/utils';
import type { Dress } from '@/types';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { locale, id } = await params;
  const supabase = await createClient();
  const { data: dress } = await supabase
    .from('dresses')
    .select('title, content_blocks')
    .eq('id', id)
    .eq('is_visible', true)
    .single();

  if (!dress) return { title: 'Matrons' };

  const firstParagraph = (dress.content_blocks || []).find((b: { type: string; html?: string }) => b.type === 'paragraph');
  const description = firstParagraph?.html ? stripHtml(firstParagraph.html).slice(0, 160) : undefined;

  return {
    title: `${dress.title} — Matrons`,
    description,
    openGraph: { title: dress.title, description },
  };
}

export default async function DressDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: 'dresses' });
  const supabase = await createClient();

  const { data: dress } = await supabase
    .from('dresses')
    .select('*, collection:collections(*), images:dress_images(*)')
    .eq('id', id)
    .eq('is_visible', true)
    .single();

  if (!dress) notFound();

  const d = dress as Dress;

  // Build gallery images: cover first, then gallery images
  const galleryImages = [
    ...(d.cover_image_url ? [{ url: d.cover_image_url, alt: d.title }] : []),
    ...(d.images || [])
      .sort((a, b) => a.display_order - b.display_order)
      .map((img) => ({ url: img.image_url, alt: d.title })),
  ];

  const { data: settingsRow } = await supabase.from('settings').select('data').eq('id', 1).single();
  const fallbackInstagram = settingsRow?.data?.instagram_profile_url ?? null;
  const instagramUrl = d.instagram_url || fallbackInstagram;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {/* Back */}
      <Link
        href={`/${locale}/dresses`}
        className="inline-flex items-center gap-1 text-xs text-white/40 hover:text-white/70 font-body uppercase tracking-wide mb-6 transition-colors"
      >
        <ChevronLeft size={14} />
        {t('backToDresses')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Gallery */}
        <div>
          <DressGallery images={galleryImages} />
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="font-heading text-3xl sm:text-4xl text-white">{d.title}</h1>
          {d.collection && (
            <Link
              href={`/${locale}/collections/${d.collection.slug}`}
              className="inline-block text-xs text-gold/70 hover:text-gold font-body uppercase tracking-widest transition-colors"
            >
              {d.collection.name}
            </Link>
          )}
          <ContentBlocks blocks={d.content_blocks || []} instagramUrl={instagramUrl} />

          {/* Fallback Instagram button if no instagram_dm block */}
          {!(d.content_blocks || []).some((b: { type: string }) => b.type === 'instagram_dm') && instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 w-full bg-gold text-black font-body text-sm uppercase tracking-widest px-6 py-4 rounded hover:bg-gold-light transition-colors mt-6"
            >
              {t('inquire')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
