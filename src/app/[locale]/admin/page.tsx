import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Shirt, Layers, Users, Filter } from 'lucide-react';

export default async function AdminOverviewPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  const supabase = await createClient();
  const [
    { count: dressCount },
    { count: collectionCount },
    { count: clientCount },
    { data: recentDresses },
  ] = await Promise.all([
    supabase.from('dresses').select('*', { count: 'exact', head: true }),
    supabase.from('collections').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'client'),
    supabase.from('dresses').select('id, title, cover_image_url, created_at').order('created_at', { ascending: false }).limit(5),
  ]);

  const stats = [
    { label: t('totalDresses'), value: dressCount ?? 0, icon: Shirt, href: `/${locale}/admin/dresses` },
    { label: t('totalCollections'), value: collectionCount ?? 0, icon: Layers, href: `/${locale}/admin/collections` },
    { label: t('totalClients'), value: clientCount ?? 0, icon: Users, href: `/${locale}/admin/clients` },
  ];

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('title')}</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {stats.map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className="bg-matrons-surface border border-matrons-border rounded-lg p-5 flex items-center gap-4 hover:border-gold/30 transition-colors"
          >
            <div className="p-2 bg-gold/10 rounded">
              <stat.icon size={20} className="text-gold" />
            </div>
            <div>
              <p className="text-2xl font-heading text-white">{stat.value}</p>
              <p className="text-xs text-white/40 font-body mt-0.5">{stat.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent dresses */}
      <div>
        <h2 className="font-heading text-xl text-white mb-4">{t('recentDresses')}</h2>
        <div className="bg-matrons-surface border border-matrons-border rounded-lg divide-y divide-matrons-border">
          {(recentDresses || []).map((dress) => (
            <Link
              key={dress.id}
              href={`/${locale}/admin/dresses/${dress.id}/edit`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors"
            >
              <div className="w-10 h-10 bg-matrons-border rounded overflow-hidden shrink-0">
                {dress.cover_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={dress.cover_image_url} alt={dress.title} className="w-full h-full object-cover" />
                )}
              </div>
              <span className="text-sm font-body text-white/70 flex-1 truncate">{dress.title}</span>
              <span className="text-xs text-white/30 font-body shrink-0">
                {new Date(dress.created_at).toLocaleDateString()}
              </span>
            </Link>
          ))}
          {!recentDresses?.length && (
            <p className="px-4 py-6 text-sm text-white/30 font-body text-center">{t('noDressesYet')}</p>
          )}
        </div>
      </div>
    </div>
  );
}
