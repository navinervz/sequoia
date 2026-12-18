import type { Metadata, Viewport } from 'next';
import '../globals.css';
import { getDict, locales } from '@/lib/dict';
import { site } from '@/content/site';

export const dynamicParams = false;
export function generateStaticParams() { return locales.map((locale) => ({ locale })); }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDict(locale);
  return {
    metadataBase: new URL(site.url),
    title: t.meta.title,
    description: t.meta.description,
    alternates: { canonical: `/${locale}/`, languages: { en: '/en/', fa: '/fa/', 'x-default': '/en/' } },
    openGraph: { title: t.meta.title, description: t.meta.description, type: 'website', locale: locale === 'fa' ? 'fa_IR' : 'en_CA', siteName: site.name },
  };
}

export const viewport: Viewport = { themeColor: '#1F2A44', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = getDict(locale);
  const a = site.address;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: site.name,
    url: site.url,
    address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.city, addressRegion: a.region, postalCode: a.postal, addressCountry: a.country },
    areaServed: 'Greater Vancouver',
    sameAs: [site.instagram],
    ...(site.phone ? { telephone: site.phone } : {}),
  };
  return (
    <html lang={t.lang} dir={t.dir} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
