import type { Dict } from '@/content/en';
import { site } from '@/content/site';

export default function Footer({ t }: { t: Dict }) {
  const a = site.address;
  return (
    <footer className="ground-sand px-5 pb-28 pt-10 text-sm text-ink md:px-10 md:pb-28 lg:px-14">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-medium text-navy">{site.legalName}</span>
          <span dir="ltr" className="rtl:text-right">{a.street}, {a.city}, {a.region} {a.postal}</span>
        </div>
        <span>{t.footer.line}</span>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 [&>a]:whitespace-nowrap">
          {site.phone ? <a href={`tel:${site.phone}`} dir="ltr" className="underline-offset-4 hover:underline">{site.phoneDisplay}</a> : null}
          <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">{site.email}</a>
          <a href={site.instagram} rel="noopener" target="_blank" className="underline-offset-4 hover:underline">{t.footer.instagram}</a>
          <a href="privacy/" className="underline-offset-4 hover:underline">{t.footer.privacy}</a>
        </nav>
      </div>
    </footer>
  );
}
