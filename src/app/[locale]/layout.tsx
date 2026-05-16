import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { createClient } from '@/lib/supabase/server';
import { locales, type Locale } from '@/types';
import type { SiteSettings } from '@/types';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();

  // Fetch auth and settings server-side
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let profile = null;
  let settings: SiteSettings | null = null;

  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    profile = data;
  }

  const { data: settingsRow } = await supabase
    .from('settings')
    .select('data')
    .eq('id', 1)
    .single();
  settings = settingsRow?.data ?? null;

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div className="flex flex-col min-h-screen">
        <Navbar profile={profile} />
        <main className="flex-1 pt-16">
          {children}
        </main>
        <Footer instagramUrl={settings?.instagram_profile_url} />
      </div>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#141414',
            color: '#fff',
            border: '1px solid #222',
            fontFamily: 'var(--font-montserrat)',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#C9A84C', secondary: '#000' } },
        }}
      />
    </NextIntlClientProvider>
  );
}
