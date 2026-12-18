import type { Dict } from '@/content/en';
import { site } from '@/content/site';

export default function Footer({ t }: { t: Dict }) {
  const a = site.address;
  return (
    <footer className="bg-navy-deep px-5 pb-32 text-sm text-mist md:px-10 md:pb-28 lg:px-14">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-5 border-t border-navy-line pt-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <span dir="ltr" className="font-semibold text-sand rtl:text-right">{site.legalName}</span>
          <span dir="ltr" className="rtl:text-right">{a.street}, {a.city}, {a.region} {a.postal}</span>
        </div>
        <span>{t.footer.line}</span>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 [&>a]:whitespace-nowrap">
          {site.phone ? <a href={`tel:${site.phone}`} dir="ltr" className="link link-plain font-[family-name:var(--font-sans)] hover:text-sand">{site.phoneDisplay}</a> : null}
          <a href={`mailto:${site.email}`} className="link link-plain hover:text-sand">{site.email}</a>
          <a href={site.instagram} rel="noopener" target="_blank" className="link link-plain hover:text-sand">{t.footer.instagram}</a>
          <a href="privacy/" className="link link-plain hover:text-sand">{t.footer.privacy}</a>
        </nav>
      </div>
    </footer>
  );
}
