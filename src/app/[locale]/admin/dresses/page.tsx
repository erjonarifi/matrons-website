import Link from 'next/link';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Plus, Pencil, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDressesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  const supabase = await createClient();
  const { data: dresses } = await supabase
    .from('dresses')
    .select('*, collection:collections(name)')
    .order('display_order');

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-3xl text-white">{t('dresses')}</h1>
        <Link
          href={`/${locale}/admin/dresses/new`}
          className="flex items-center gap-2 bg-gold text-black text-xs font-body uppercase tracking-widest px-4 py-2 rounded hover:bg-gold-light transition-colors"
        >
          <Plus size={14} />
          {t('addDress')}
        </Link>
      </div>

      <div className="bg-matrons-surface border border-matrons-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-matrons-border">
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">Image</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('title_field')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide hidden sm:table-cell">{t('collection')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('visibility')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-matrons-border">
            {(dresses || []).map((dress) => (
              <tr key={dress.id} className="hover:bg-white/5 transition-colors">
                <td className="px-4 py-3">
                  <div className="w-10 h-10 bg-matrons-border rounded overflow-hidden">
                    {dress.cover_image_url && (
                      <Image src={dress.cover_image_url} alt={dress.title} width={40} height={40} className="object-cover w-full h-full" />
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-body text-white/80 truncate max-w-[200px]">{dress.title}</td>
                <td className="px-4 py-3 font-body text-white/40 hidden sm:table-cell text-xs">{(dress.collection as any)?.name ?? '—'}</td>
                <td className="px-4 py-3">
                  {dress.is_visible
                    ? <Eye size={14} className="text-green-400" />
                    : <EyeOff size={14} className="text-white/20" />
                  }
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/${locale}/admin/dresses/${dress.id}/edit`}
                    className="flex items-center gap-1 text-gold/70 hover:text-gold text-xs font-body transition-colors"
                  >
                    <Pencil size={12} />
                    {t('editDress')}
                  </Link>
                </td>
              </tr>
            ))}
            {!dresses?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-white/30 font-body text-sm">{t('noDressesYet')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
