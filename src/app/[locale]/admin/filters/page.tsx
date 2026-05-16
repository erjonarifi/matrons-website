'use client';

import { useState, useEffect, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import type { FilterCategory, FilterOption } from '@/types';

export default function AdminFiltersPage() {
  const t = useTranslations('admin');
  const [categories, setCategories] = useState<FilterCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');
  const [newOptions, setNewOptions] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  async function load() {
    const supabase = createClient();
    const { data } = await supabase
      .from('filter_categories')
      .select('*, options:filter_options(*)')
      .order('display_order');
    setCategories((data || []) as FilterCategory[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function addCategory() {
    if (!newCatName.trim()) return;
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.from('filter_categories').insert({ name: newCatName.trim(), display_order: categories.length });
      if (error) toast.error('Failed to add');
      else { toast.success('Category added'); setNewCatName(''); load(); }
    });
  }

  async function deleteCategory(cat: FilterCategory) {
    if (!confirm(`Delete "${cat.name}" and all its options?`)) return;
    const supabase = createClient();
    await supabase.from('filter_categories').delete().eq('id', cat.id);
    toast.success('Deleted');
    load();
  }

  async function addOption(catId: string) {
    const val = newOptions[catId]?.trim();
    if (!val) return;
    const supabase = createClient();
    const cat = categories.find((c) => c.id === catId);
    await supabase.from('filter_options').insert({ category_id: catId, value: val, display_order: (cat?.options?.length ?? 0) });
    toast.success('Option added');
    setNewOptions((prev) => ({ ...prev, [catId]: '' }));
    load();
  }

  async function deleteOption(opt: FilterOption) {
    const supabase = createClient();
    // Check usage
    const { count } = await supabase.from('dress_filter_options').select('*', { count: 'exact', head: true }).eq('filter_option_id', opt.id);
    if ((count ?? 0) > 0 && !confirm(`This option is used by ${count} dress(es). Delete anyway?`)) return;
    await supabase.from('filter_options').delete().eq('id', opt.id);
    toast.success('Option removed');
    load();
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('filters')}</h1>

      {/* Add category */}
      <div className="flex gap-2 mb-6">
        <input
          value={newCatName}
          onChange={(e) => setNewCatName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }}
          placeholder="New category name (e.g. Occasion)"
          className="flex-1 bg-matrons-surface border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50"
        />
        <Button size="sm" onClick={addCategory} loading={isPending}><Plus size={12} className="mr-1" />{t('addFilter')}</Button>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-matrons-surface border border-matrons-border rounded-lg overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => toggleExpand(cat.id)}>
              <span className="flex-1 font-body text-sm text-white/80">{cat.name}</span>
              <span className="text-xs text-white/30 font-body">{cat.options?.length ?? 0} options</span>
              <button onClick={(e) => { e.stopPropagation(); deleteCategory(cat); }} className="text-red-500/40 hover:text-red-400 transition-colors">
                <Trash2 size={14} />
              </button>
              {expanded.has(cat.id) ? <ChevronUp size={14} className="text-white/30" /> : <ChevronDown size={14} className="text-white/30" />}
            </div>

            {expanded.has(cat.id) && (
              <div className="border-t border-matrons-border px-4 py-3 space-y-2">
                {/* Options */}
                {(cat.options || []).map((opt) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <span className="flex-1 text-xs font-body text-white/60 px-2 py-1 bg-black/20 rounded">{opt.value}</span>
                    <button onClick={() => deleteOption(opt)} className="text-red-500/40 hover:text-red-400 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}

                {/* Add option */}
                <div className="flex gap-2 mt-2">
                  <input
                    value={newOptions[cat.id] || ''}
                    onChange={(e) => setNewOptions((prev) => ({ ...prev, [cat.id]: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addOption(cat.id); } }}
                    placeholder="Add option (e.g. Bridal)"
                    className="flex-1 bg-black/40 border border-matrons-border rounded px-2 py-1.5 text-xs text-white font-body outline-none focus:border-gold/50"
                  />
                  <button onClick={() => addOption(cat.id)} className="text-gold/60 hover:text-gold transition-colors">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {!loading && categories.length === 0 && (
          <p className="text-center py-8 text-sm text-white/30 font-body">{t('noFiltersYet')}</p>
        )}
      </div>
    </div>
  );
}
