'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { comparePairs } from '@/content/site';
import { haptic } from '@/lib/haptic';

const ARROW = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** Drag slider. Works with mouse, touch and pen; keyboard via the hidden range. Position lives in a CSS variable, so dragging never re-renders React. */
function Slider({ before, after, labelBefore, labelAfter, drag, name }: { before: string; after: string; labelBefore: string; labelAfter: string; drag: string; name: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const hinted = useRef(false);

  const apply = useCallback((p: number) => {
    const v = Math.max(2, Math.min(98, p));
    frame.current?.style.setProperty('--pos', `${v}%`);
    if (range.current) range.current.value = String(Math.round(v));
  }, []);
  const at = (x: number) => { const r = frame.current!.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const startX = e.clientX, startY = e.clientY;
    let dragging = e.pointerType === 'mouse';
    let raf = 0, x = e.clientX;
    if (dragging) { e.preventDefault(); apply(at(x)); frame.current!.dataset.drag = '1'; }
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      x = ev.clientX;
      if (!dragging) {
        // on touch, decide between a horizontal drag and a vertical page scroll
        const dx = Math.abs(ev.clientX - startX), dy = Math.abs(ev.clientY - startY);
        if (dy > 10 && dy > dx) { stop(); return; }
        if (dx > 6) { dragging = true; frame.current!.dataset.drag = '1'; haptic(6); }
        else return;
      }
      if (ev.cancelable) ev.preventDefault();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => apply(at(x)));
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      if (frame.current) delete frame.current.dataset.drag;
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  // A small nudge the first time the slider comes into view, so people see it moves.
  useEffect(() => {
    const el = frame.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || hinted.current) return;
      hinted.current = true;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400);
        apply(50 + Math.sin(k * Math.PI * 2) * 12 * (1 - k));
        if (k < 1 && !el.dataset.drag) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [apply]);

  return (
    <div
      ref={frame}
      onPointerDown={onPointerDown}
      style={{ ['--pos' as string]: '50%', touchAction: 'pan-y' }}
      className="group relative aspect-[4/5] cursor-ew-resize select-none overflow-hidden rounded-[28px] shadow-[0_30px_60px_-20px_rgb(31_42_68/0.45)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-gold max-lg:max-h-[78dvh] max-lg:w-full"
      dir="ltr"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={`${labelAfter}: ${name}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: 'inset(0 calc(100% - var(--pos)) 0 0)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={`${labelBefore}: ${name}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-sand shadow-[0_0_24px_rgb(0_0_0/0.35)]" style={{ left: 'var(--pos)' }} />
      <div className="glass pointer-events-none absolute top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-navy transition-transform duration-300 group-data-[drag]:scale-110 md:h-16 md:w-16" style={{ left: 'var(--pos)' }}>
        <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M7 1 1 7l6 6M19 1l6 6-6 6" /></svg>
      </div>
      <span className="glass pointer-events-none absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-navy md:left-5 md:top-5">{labelBefore}</span>
      <span className="glass pointer-events-none absolute right-4 top-4 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-navy md:right-5 md:top-5">{labelAfter}</span>
      <label className="sr-only" htmlFor="compare-range">{drag}</label>
      <input id="compare-range" ref={range} type="range" min={2} max={98} defaultValue={50} onChange={(e) => apply(Number(e.target.value))} className="sr-only" />
    </div>
  );
}

/** Photo viewer for categories without a before/after pair: crossfade, arrows, thumbnails, swipe. */
function Viewer({ photos, name, rtl }: { photos: string[]; name: string; rtl: boolean }) {
  const [i, setI] = useState(0);
  const n = photos.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  return (
    <div
      className="relative aspect-[4/5] select-none overflow-hidden rounded-[28px] bg-navy shadow-[0_30px_60px_-20px_rgb(31_42_68/0.45)] max-lg:max-h-[78dvh] max-lg:w-full"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; }}
      onPointerUp={(e) => {
        const s = swipe.current; swipe.current = null;
        if (!s || s.id !== e.pointerId || n < 2) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
      }}
    >
      {photos.map((src, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={`${name} ${k + 1}/${n}`}
          draggable={false}
          loading={k === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-[var(--ease-soft)] ${k === i ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'}`}
        />
      ))}
      {n > 1 ? (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(transparent,rgb(20_27_46/0.55))]" />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 md:inset-x-5 md:bottom-5">
            <div className="glass flex gap-1.5 rounded-[18px] p-1.5">
              {photos.map((src, k) => (
                <button key={src} type="button" onClick={() => setI(k)} aria-label={`${k + 1} / ${n}`} aria-current={k === i || undefined} className={`relative h-11 w-14 overflow-hidden rounded-[12px] transition-all duration-500 ease-[var(--ease-soft)] md:h-12 md:w-16 ${k === i ? 'ring-2 ring-gold' : 'opacity-60 hover:opacity-100'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="glass flex h-11 w-11 items-center justify-center rounded-full text-navy transition-transform hover:scale-105 md:h-12 md:w-12"><span className="rotate-180 rtl:rotate-0">{ARROW}</span></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="glass flex h-11 w-11 items-center justify-center rounded-full text-navy transition-transform hover:scale-105 md:h-12 md:w-12"><span className="rtl:rotate-180">{ARROW}</span></button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default function Compare({ t, audience }: { t: Dict; audience: Audience }) {
  const c = t.compare;
  const group = c[audience];
  const [tab, setTab] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setTab(0); }, [audience]);
  const item = group.items[Math.min(tab, group.items.length - 1)];
  const m = comparePairs[item.key] ?? {};
  const pick = (i: number) => {
    setTab(i);
    haptic();
    // keep the chosen tab in view on small screens
    const btn = tabsRef.current?.children[i] as HTMLElement | undefined;
    btn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };
  const thumb = (key: string) => { const x = comparePairs[key] ?? {}; return x.after ?? x.photos?.[0] ?? ''; };

  const details = (
    <>
      <p className="text-base leading-relaxed text-ink">{item.body}</p>
      <dl className="grid grid-cols-1 gap-3 text-[15px] sm:grid-cols-2">
        <div className="neu-in flex justify-between gap-3 rounded-2xl px-5 py-3.5"><dt className="text-ink/80">{c.timeline}</dt><dd className="font-semibold">{item.time}</dd></div>
        <div className="neu-in flex justify-between gap-3 rounded-2xl px-5 py-3.5"><dt className="text-ink/80">{c.ballpark}</dt><dd className="font-semibold">{c.from}</dd></div>
      </dl>
      <a href="#book" className="btn-primary w-full sm:w-auto sm:self-start">{group.cta}<span className="btn-ico">{ARROW}</span></a>
    </>
  );

  return (
    <section id="compare" className="ground-sand relative scroll-mt-4 px-5 py-20 md:px-10 md:py-28 lg:px-14 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="mb-8 text-[clamp(2.2rem,4.6vw,3.8rem)] font-light leading-[1.04] tracking-[-0.02em] rtl:leading-[1.3] rtl:tracking-normal md:mb-12">{group.title}</h2>

        {/* phones and tablets: tab bar */}
        <div ref={tabsRef} role="tablist" aria-label={group.title} data-lenis-prevent className="neu-in no-scrollbar -mx-1 mb-6 flex gap-1.5 overflow-x-auto rounded-full p-1.5 lg:hidden">
          {group.items.map((it, i) => {
            const on = i === tab;
            return (
              <button key={it.key} role="tab" aria-selected={on} type="button" onClick={() => pick(i)}
                className={`shrink-0 rounded-full px-5 py-3 text-[15px] font-medium transition-all duration-500 ease-[var(--ease-soft)] ${on ? 'bg-[linear-gradient(180deg,#2b3a5e,#1f2a44)] text-sand shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_8px_18px_-4px_rgb(31_42_68/0.45)]' : 'text-navy'}`}>
                {it.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-12 lg:gap-12">
          <div key={item.key} className="compare-fade relative mx-auto w-full max-w-[560px] lg:col-span-5 lg:max-w-none">
            {m.before && m.after ? (
              <Slider before={m.before} after={m.after} labelBefore={c.before} labelAfter={c.after} drag={c.drag} name={item.name} />
            ) : (
              <Viewer photos={m.photos ?? []} name={item.name} rtl={t.dir === 'rtl'} />
            )}
          </div>

          {/* phones and tablets: one detail card */}
          <div key={`p-${item.key}`} className="compare-fade neu flex flex-col gap-5 rounded-[28px] p-7 md:p-9 lg:hidden">
            <h3 className="text-2xl font-medium leading-tight md:text-[28px]">{item.name}</h3>
            {details}
          </div>

          {/* desktop: the list of projects, the open one shows its details */}
          <div role="tablist" aria-orientation="vertical" aria-label={group.title} className="hidden flex-col gap-3 lg:col-span-7 lg:flex">
            {group.items.map((it, i) => {
              const on = i === tab;
              return (
                <div key={it.key} className={`rounded-[26px] transition-all duration-700 ease-[var(--ease-soft)] ${on ? 'neu p-6' : 'p-0'}`}>
                  <button role="tab" aria-selected={on} type="button" onClick={() => pick(i)}
                    className={`group flex w-full items-center gap-5 rounded-[22px] text-start transition-colors duration-300 ${on ? '' : 'px-4 py-3 hover:bg-white/30'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb(it.key)} alt="" draggable={false} className={`shrink-0 rounded-[16px] object-cover transition-all duration-700 ease-[var(--ease-soft)] ${on ? 'h-20 w-20' : 'h-14 w-14 opacity-80 group-hover:opacity-100'}`} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm text-ink/75">{it.label}</span>
                      <span className={`font-medium leading-snug ${on ? 'text-2xl' : 'text-lg'}`}>{it.name}</span>
                    </span>
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-500 ${on ? 'bg-navy text-sand' : 'text-navy/50 group-hover:text-navy'}`}><span className="rtl:rotate-180">{ARROW}</span></span>
                  </button>
                  {on ? <div className="compare-fade mt-5 flex flex-col gap-5 ps-[100px]">{details}</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
