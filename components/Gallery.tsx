'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dict } from '@/content/en';
import { gallery, M } from '@/content/site';

const ARROW = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/**
 * Project strip. Touch: native swipe with snapping. Mouse: drag with momentum, then settle on the nearest card.
 * Trackpad and shift+wheel scroll it sideways. Arrows move one card at a time.
 */
export default function Gallery({ t }: { t: Dict }) {
  const g = t.gallery;
  const rtl = t.dir === 'rtl';
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });
  const dragged = useRef(false);

  // scrollLeft is negative in RTL in modern browsers: normalise to 0..max
  const pos = (el: HTMLDivElement) => Math.abs(el.scrollLeft);
  const update = useCallback(() => {
    const el = track.current; if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? pos(el) / max : 0;
    setProgress(p);
    setEnds({ start: p < 0.01, end: p > 0.99 });
  }, []);

  useEffect(() => {
    const el = track.current; if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [update]);

  const cardStep = () => {
    const el = track.current!;
    const card = el.querySelector<HTMLElement>('figure');
    return card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '16') : el.clientWidth * 0.8;
  };
  const nudge = (d: 1 | -1) => track.current?.scrollBy({ left: cardStep() * d * (rtl ? -1 : 1), behavior: 'smooth' });

  // Mouse drag with momentum
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = track.current!;
    const startX = e.clientX, startLeft = el.scrollLeft;
    let lastX = e.clientX, lastT = performance.now(), v = 0;
    dragged.current = false;
    el.style.scrollSnapType = 'none';
    el.style.scrollBehavior = 'auto';
    el.style.cursor = 'grabbing';
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 4) dragged.current = true;
      el.scrollLeft = startLeft - dx;
      const now = performance.now();
      v = (ev.clientX - lastX) / Math.max(1, now - lastT);
      lastX = ev.clientX; lastT = now;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.style.cursor = '';
      // glide, then let snapping take the nearest card
      let vel = -v * 16;
      const glide = () => {
        if (Math.abs(vel) < 0.5) { el.style.scrollSnapType = ''; el.style.scrollBehavior = ''; return; }
        el.scrollLeft += vel; vel *= 0.92; requestAnimationFrame(glide);
      };
      requestAnimationFrame(glide);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  // Vertical wheel over the strip keeps scrolling the page; horizontal wheel/trackpad scrolls the strip
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
  };

  const btn = (d: 1 | -1, disabled: boolean) => (
    <button type="button" onClick={() => nudge(d)} disabled={disabled} aria-label={d === 1 ? 'Next projects' : 'Previous projects'}
      className="btn-soft !h-12 !w-12 !p-0 disabled:pointer-events-none disabled:opacity-40">
      <span className={d === -1 ? 'rotate-180 rtl:rotate-0' : 'rtl:rotate-180'}>{ARROW}</span>
    </button>
  );

  return (
    <section className="ground-sand relative py-20 md:py-28" aria-label={g.title}>
      <div className="mx-auto flex max-w-[1600px] items-end justify-between gap-6 px-5 md:px-10 lg:px-14">
        <div data-reveal-scroll className="flex flex-col gap-3">
          <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-light leading-tight tracking-[-0.02em] rtl:tracking-normal">{g.title}</h2>
          <p className="text-base text-ink md:text-lg">{g.sub}</p>
        </div>
        <div className="hidden gap-3 md:flex">{btn(-1, ends.start)}{btn(1, ends.end)}</div>
      </div>

      <div
        ref={track}
        data-lenis-prevent-wheel
        onPointerDown={onPointerDown}
        onWheel={onWheel}
        onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; } }}
        className="gallery-track no-scrollbar mt-10 flex cursor-grab snap-x snap-mandatory scroll-px-5 md:scroll-px-10 lg:scroll-px-14 gap-4 overflow-x-auto overscroll-x-contain scroll-smooth px-5 pb-4 md:gap-6 md:px-10 lg:px-14"
      >
        {gallery.map((k) => (
          <figure key={k} className="group relative m-0 w-[78vw] max-w-[440px] shrink-0 snap-start sm:w-[46vw] lg:w-[30vw]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] shadow-[0_24px_48px_-24px_rgb(31_42_68/0.55)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={M(`${k}.jpg`)} alt={g.captions[k]} loading="lazy" decoding="async" draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.05]" />
            </div>
            <figcaption className="px-2 pt-3 text-[15px] text-ink">{g.captions[k]}</figcaption>
          </figure>
        ))}
      </div>

      <div className="mx-auto mt-6 max-w-[1600px] px-5 md:px-10 lg:px-14">
        <div className="neu-in relative h-1.5 overflow-hidden rounded-full">
          <div className="absolute inset-y-0 start-0 w-1/4 rounded-full bg-[linear-gradient(90deg,#1f2a44,#2b3a5e)] transition-transform duration-200"
            style={{ transform: `translateX(${(rtl ? -1 : 1) * progress * 300}%)` }} />
        </div>
      </div>
    </section>
  );
}
