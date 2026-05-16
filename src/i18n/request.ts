import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { locales, defaultLocale, type Locale } from '../types';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !locales.includes(locale as Locale)) {
    locale = defaultLocale;
  }

  // Persist locale preference in cookie
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get('NEXT_LOCALE')?.value;
  if (cookieLocale !== locale) {
    // We can't set cookies in a server component context here,
    // but the middleware handles this via the locale prefix
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
