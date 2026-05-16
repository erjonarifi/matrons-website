import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import DressGrid from '@/components/dresses/DressGrid';
import FilterBar from '@/components/dresses/FilterBar';
import { DressGridSkeleton } from '@/components/ui/Skeleton';
import type { Dress, FilterCategory } from '@/types';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ filter?: string | string[] }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'dresses' });
  return { title: `Matrons — ${t('title')}` };
}

export default async function DressesPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { filter } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'dresses' });

  const supabase = await createClient();

  // Load filter categories
  const { data: categories } = await supabase
    .from('filter_categories')
    .select('*, options:filter_options(*)')
    .order('display_order');

  // Load user to check saved dresses
  const { data: { user } } = await supabase.auth.getUser();
  let savedIds = new Set<string>();
  if (user) {
    const { data: saved } = await supabase
      .from('saved_dresses')
      .select('dress_id')
      .eq('user_id', user.id);
    savedIds = new Set((saved || []).map((s) => s.dress_id));
  }

  // Build query with filters
  const activeFilters = Array.isArray(filter) ? filter : filter ? [filter] : [];

  let query = supabase
    .from('dresses')
    .select('*, collection:collections(*), images:dress_images(*)')
    .eq('is_visible', true)
    .order('display_order');

  // Apply filter: must match at least one option per category selected
  // We do this post-fetch for simplicity (could be done with SQL for large datasets)
  const { data: allDresses } = await query;

  let dresses = (allDresses || []) as Dress[];

  if (activeFilters.length > 0) {
    // Load filter relationships
    const { data: dfos } = await supabase
      .from('dress_filter_options')
      .select('dress_id, filter_option_id')
      .in('filter_option_id', activeFilters);

    // Group filters by category for AND-within-category logic
    const catMap = new Map<string, string[]>();
    (categories || []).forEach((cat: FilterCategory) => {
      const catFilters = activeFilters.filter((f) => cat.options?.some((o) => o.id === f));
      if (catFilters.length > 0) catMap.set(cat.id, catFilters);
    });

    dresses = dresses.filter((dress) => {
      const dressFilterIds = new Set(
        (dfos || []).filter((d) => d.dress_id === dress.id).map((d) => d.filter_option_id)
      );
      // For each category that has active filters, dress must match at least one
      const passes = Array.from(catMap.values()).every((filterIds) =>
        filterIds.some((fid: string) => dressFilterIds.has(fid))
      );
      return passes;
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-heading text-4xl text-white mb-8">{t('title')}</h1>

      {/* Filters */}
      {categories && categories.length > 0 && (
        <div className="mb-8">
          <Suspense fallback={null}>
            <FilterBar categories={categories as FilterCategory[]} />
          </Suspense>
        </div>
      )}

      {dresses.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-heading text-2xl text-white/30">{t('noResults')}</p>
          <p className="text-sm text-white/20 font-body mt-2">{t('noResultsDesc')}</p>
        </div>
      ) : (
        <DressGrid dresses={dresses} savedIds={savedIds} isLoggedIn={!!user} />
      )}
    </div>
  );
}
