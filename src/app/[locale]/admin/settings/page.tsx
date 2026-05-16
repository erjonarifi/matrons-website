'use client';

import { useState, useEffect, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import Button from '@/components/ui/Button';
import type { SiteSettings } from '@/types';

const defaultSettings: SiteSettings = {
  instagram_profile_url: '',
  homepage_headline: '',
  homepage_subtitle: '',
  about_text: '',
};

export default function AdminSettingsPage() {
  const t = useTranslations('admin');
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();
    supabase.from('settings').select('data').eq('id', 1).single().then(({ data }) => {
      if (data?.data) setSettings({ ...defaultSettings, ...data.data });
      setLoading(false);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase.from('settings').update({ data: settings, updated_at: new Date().toISOString() }).eq('id', 1);
      if (error) toast.error('Failed to save');
      else toast.success(t('settingsSaved'));
    });
  }

  if (loading) return <div className="text-white/30 font-body text-sm">Loading...</div>;

  const fields: { key: keyof SiteSettings; label: string; multiline?: boolean }[] = [
    { key: 'instagram_profile_url', label: t('instagram_profile') },
    { key: 'homepage_headline', label: t('homepage_headline') },
    { key: 'homepage_subtitle', label: t('homepage_subtitle') },
    { key: 'about_text', label: t('about_text'), multiline: true },
  ];

  return (
    <div>
      <h1 className="font-heading text-3xl text-white mb-8">{t('settings')}</h1>
      <form onSubmit={handleSave} className="bg-matrons-surface border border-matrons-border rounded-lg p-6 space-y-5 max-w-lg">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-white/50 font-body uppercase tracking-wide mb-1.5">{f.label}</label>
            {f.multiline ? (
              <textarea
                value={settings[f.key]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [f.key]: e.target.value }))}
                rows={3}
                className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50 resize-none"
              />
            ) : (
              <input
                type="text"
                value={settings[f.key]}
                onChange={(e) => setSettings((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full bg-black/40 border border-matrons-border rounded px-3 py-2 text-sm text-white font-body outline-none focus:border-gold/50"
              />
            )}
          </div>
        ))}
        <Button type="submit" loading={isPending}>{t('saveChanges')}</Button>
      </form>
    </div>
  );
}
