import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressForm from '@/components/admin/DressForm';
import type { Collection, FilterCategory } from '@/types';

export default async function NewDressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  const supabase = await createClient();
  const [{ data: collections }, { data: filterCategories }] = await Promise.all([
    supabase.from('collections').select('*').eq('is_visible', true).order('display_order'),
    supabase.from('filter_categories').select('*, options:filter_options(*)').order('display_order'),
  ]);

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('addDress')}</h1>
      <DressForm
        collections={(collections || []) as Collection[]}
        filterCategories={(filterCategories || []) as FilterCategory[]}
      />
    </div>
  );
}
