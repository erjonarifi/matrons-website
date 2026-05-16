import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import type { Collection } from '@/types';

export default async function CollectionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });

  const supabase = await createClient();
  const { data: collections } = await supabase
    .from('collections')
    .select('*')
    .eq('is_visible', true)
    .order('display_order');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-heading text-4xl text-white mb-10">{t('collectionsTitle')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(collections || []).map((col: Collection) => (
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
              {col.description && (
                <p className="text-xs text-white/50 font-body mt-0.5 line-clamp-2">{col.description}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
