'use client';

import { useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { X, ChevronDown } from 'lucide-react';
import type { FilterCategory } from '@/types';

interface FilterBarProps {
  categories: FilterCategory[];
}

export default function FilterBar({ categories }: FilterBarProps) {
  const t = useTranslations('filters');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const activeFilters = searchParams.getAll('filter');

  function toggleFilter(optionId: string) {
    const params = new URLSearchParams(searchParams.toString());
    const existing = params.getAll('filter');
    if (existing.includes(optionId)) {
      params.delete('filter');
      existing.filter((f) => f !== optionId).forEach((f) => params.append('filter', f));
    } else {
      params.append('filter', optionId);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function clearFilters() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('filter');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="space-y-3">
      {/* Horizontal scrollable category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={clearFilters}
          className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-body uppercase tracking-wide border transition-colors ${
            activeFilters.length === 0
              ? 'border-gold bg-gold/10 text-gold'
              : 'border-matrons-border text-white/50 hover:text-white hover:border-white/30'
          }`}
        >
          {t('all')}
        </button>

        {categories.map((cat) => {
          const catActive = cat.options?.some((o) => activeFilters.includes(o.id));
          return (
            <div key={cat.id} className="relative flex-shrink-0">
              <button
                onClick={() => setOpenCategory(openCategory === cat.id ? null : cat.id)}
                className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-xs font-body uppercase tracking-wide border transition-colors ${
                  catActive
                    ? 'border-gold bg-gold/10 text-gold'
                    : 'border-matrons-border text-white/50 hover:text-white hover:border-white/30'
                }`}
              >
                {cat.name}
                <ChevronDown size={12} className={`transition-transform ${openCategory === cat.id ? 'rotate-180' : ''}`} />
              </button>

              {openCategory === cat.id && (
                <div className="absolute top-full left-0 mt-1 bg-matrons-surface border border-matrons-border rounded-lg p-2 min-w-[160px] z-20 shadow-xl">
                  {cat.options?.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => { toggleFilter(opt.id); }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-body rounded transition-colors ${
                        activeFilters.includes(opt.id)
                          ? 'text-gold bg-gold/10'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {opt.value}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs text-white/30 font-body">{t('activeFilters')}:</span>
          {categories.flatMap((cat) =>
            (cat.options || [])
              .filter((o) => activeFilters.includes(o.id))
              .map((o) => (
                <button
                  key={o.id}
                  onClick={() => toggleFilter(o.id)}
                  className="flex items-center gap-1 px-2 py-0.5 bg-gold/10 border border-gold/30 text-gold text-xs rounded-full font-body"
                >
                  {o.value}
                  <X size={10} />
                </button>
              ))
          )}
          <button
            onClick={clearFilters}
            className="text-xs text-white/30 hover:text-white/60 font-body underline"
          >
            {t('remove')} all
          </button>
        </div>
      )}
    </div>
  );
}
