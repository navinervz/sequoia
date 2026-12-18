import type { Dict } from '@/content/en';
import { Star } from './Icons';

export default function Reviews({ t }: { t: Dict }) {
  const r = t.reviews;
  return (
    <section className="relative bg-sand px-5 py-20 md:px-10 md:py-28 lg:px-14" aria-label={r.title}>
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-10 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div data-rise><h2 className="display text-[clamp(2.1rem,4.2vw,3.6rem)]">{r.title}</h2></div>
          <div className="flex items-center gap-3">
            <span className="flex gap-0.5 text-gold-deep" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={18} weight="fill" />)}</span>
            <span className="text-[15px] font-semibold">{r.rating}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 border-t border-sand-line md:grid-cols-3">
          {r.items.map((it, i) => (
            <figure key={it.who} data-wipe className={`m-0 flex flex-col justify-between gap-8 py-8 md:px-8 md:py-10 ${i > 0 ? 'max-md:border-t md:border-s border-sand-line' : 'md:ps-0'} ${i === r.items.length - 1 ? 'md:pe-0' : ''}`}>
              <blockquote dir="ltr" lang="en" className="m-0 text-[18px] leading-[1.55] text-navy rtl:text-right md:text-[19px]">
                &ldquo;{it.text}&rdquo;
              </blockquote>
              <figcaption className="flex flex-col gap-0.5 text-[15px]">
                <span className="font-semibold">{it.who}</span>
                <span className="text-ink">{it.what}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
