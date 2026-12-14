import type { Dict } from '@/content/en';

const Star = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="#C6A75E" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" /></svg>;

export default function Reviews({ t }: { t: Dict }) {
  const r = t.reviews;
  return (
    <section className="ground-sand relative px-5 pb-24 pt-4 md:px-10 md:pb-32 lg:px-14" aria-label={r.title}>
      <div className="mx-auto max-w-[1600px]">
        <div data-reveal-scroll className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
          <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-light leading-tight tracking-[-0.02em] rtl:tracking-normal">{r.title}</h2>
          <div className="neu-sm inline-flex items-center gap-3 self-start rounded-full px-5 py-3">
            <span className="flex gap-0.5" aria-hidden="true"><Star /><Star /><Star /><Star /><Star /></span>
            <span className="text-[15px] font-medium">{r.rating}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {r.items.map((it, i) => (
            <figure key={it.who} data-reveal-scroll className={`neu m-0 flex flex-col justify-between gap-8 rounded-[28px] p-7 md:p-8 ${i === 1 ? 'md:translate-y-8' : ''}`}>
              <blockquote dir="ltr" lang="en" className="m-0 text-[17px] leading-relaxed text-navy rtl:text-right">
                <span className="gold-text me-1 font-serif text-4xl leading-none">&ldquo;</span>{it.text}
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[linear-gradient(180deg,#2b3a5e,#1f2a44)] text-base font-medium text-sand">{it.who.slice(0, 1)}</span>
                <span className="flex flex-col"><span className="font-medium">{it.who}</span><span className="text-sm text-ink/80">{it.what} · {r.note}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
