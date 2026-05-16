import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressGrid from '@/components/dresses/DressGrid';
import type { Dress } from '@/types';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('collections').select('name').eq('slug', slug).single();
  return { title: data ? `${data.name} — Matrons` : 'Matrons' };
}

export default async function CollectionPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: 'dresses' });

  const supabase = await createClient();
  const { data: collection } = await supabase
    .from('collections')
    .select('*')
    .eq('slug', slug)
    .eq('is_visible', true)
    .single();

  if (!collection) notFound();

  const { data: dresses } = await supabase
    .from('dresses')
    .select('*, collection:collections(*), images:dress_images(*)')
    .eq('collection_id', collection.id)
    .eq('is_visible', true)
    .order('display_order');

  const { data: { user } } = await supabase.auth.getUser();
  let savedIds = new Set<string>();
  if (user) {
    const { data: saved } = await supabase.from('saved_dresses').select('dress_id').eq('user_id', user.id);
    savedIds = new Set((saved || []).map((s) => s.dress_id));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-10">
        <h1 className="font-heading text-4xl text-white">{collection.name}</h1>
        {collection.description && (
          <p className="mt-2 text-white/50 font-body text-sm max-w-xl">{collection.description}</p>
        )}
      </div>

      {!dresses?.length ? (
        <p className="text-white/30 font-body">{t('noResults')}</p>
      ) : (
        <DressGrid dresses={dresses as Dress[]} savedIds={savedIds} isLoggedIn={!!user} />
      )}
    </div>
  );
}
