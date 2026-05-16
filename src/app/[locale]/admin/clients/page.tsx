import { getTranslations } from 'next-intl/server';
import { createAdminClient } from '@/lib/supabase/server';
import PromoteButton from './PromoteButton';

export default async function AdminClientsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'admin' });

  const supabase = await createAdminClient();

  // Get all users with their profiles and saved dress counts
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*, saved:saved_dresses(count)')
    .order('created_at', { ascending: false });

  // Get emails from auth.users via admin client
  const { data: { users } } = await supabase.auth.admin.listUsers();
  const emailMap = new Map(users.map((u) => [u.id, u.email]));

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('clients')}</h1>

      <div className="bg-matrons-surface border border-matrons-border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-matrons-border">
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('clientName')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide hidden sm:table-cell">{t('clientEmail')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('savedDresses')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide hidden md:table-cell">{t('joinDate')}</th>
              <th className="text-left px-4 py-3 text-xs text-white/40 font-body uppercase tracking-wide">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-matrons-border">
            {(profiles || []).map((profile) => (
              <tr key={profile.id} className="hover:bg-white/5 transition-colors">
                <td className="px-4 py-3 font-body text-white/80 text-xs">
                  <div>{profile.full_name || '—'}</div>
                  <div className="text-white/30 mt-0.5">{profile.role === 'admin' ? '🔑 Admin' : 'Client'}</div>
                </td>
                <td className="px-4 py-3 font-body text-white/40 text-xs hidden sm:table-cell">
                  {emailMap.get(profile.id) ?? '—'}
                </td>
                <td className="px-4 py-3 font-body text-white/60 text-xs">
                  {(profile.saved as any)?.[0]?.count ?? 0}
                </td>
                <td className="px-4 py-3 font-body text-white/30 text-xs hidden md:table-cell">
                  {new Date(profile.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  {profile.role !== 'admin' && (
                    <PromoteButton profileId={profile.id} />
                  )}
                </td>
              </tr>
            ))}
            {!profiles?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-white/30 font-body text-sm">{t('noClientsYet')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
