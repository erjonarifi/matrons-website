import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressForm from '@/components/admin/DressForm';
import type { Dress, Collection, FilterCategory, DressImage } from '@/types';

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

export default async function EditDressPage({ params }: PageProps) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  const supabase = await createClient();
  const [
    { data: dress },
    { data: collections },
    { data: filterCategories },
    { data: activeDFOs },
  ] = await Promise.all([
    supabase.from('dresses').select('*').eq('id', id).single(),
    supabase.from('collections').select('*').order('display_order'),
    supabase.from('filter_categories').select('*, options:filter_options(*)').order('display_order'),
    supabase.from('dress_filter_options').select('filter_option_id').eq('dress_id', id),
  ]);

  if (!dress) notFound();

  const { data: galleryImages } = await supabase
    .from('dress_images')
    .select('*')
    .eq('dress_id', id)
    .order('display_order');

  const activeFilterOptionIds = (activeDFOs || []).map((d) => d.filter_option_id);

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('editDress')}</h1>
      <DressForm
        dress={dress as Dress}
        collections={(collections || []) as Collection[]}
        filterCategories={(filterCategories || []) as FilterCategory[]}
        existingImages={(galleryImages || []) as DressImage[]}
        activeFilterOptionIds={activeFilterOptionIds}
      />
    </div>
  );
}
