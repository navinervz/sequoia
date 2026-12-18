'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { comparePairs } from '@/content/site';
import { haptic } from '@/lib/haptic';

import { ArrowRight, CaretLeft, CaretRight } from './Icons';

const ARROW = <ArrowRight size={18} aria-hidden="true" />;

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
      className="group relative aspect-[4/5] cursor-ew-resize select-none overflow-hidden rounded-[2px] bg-navy focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-gold max-lg:max-h-[78dvh] max-lg:w-full"
      dir="ltr"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={`${labelAfter}: ${name}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0" style={{ clipPath: 'inset(0 calc(100% - var(--pos)) 0 0)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={`${labelBefore}: ${name}`} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-sand" style={{ left: 'var(--pos)' }} />
      <div className="pointer-events-none absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-0 rounded-full bg-sand text-navy shadow-[0_6px_20px_rgb(10_14_26/0.35)] transition-[transform,background-color] duration-300 group-data-[drag]:scale-110 group-data-[drag]:bg-gold md:h-14 md:w-14" style={{ left: 'var(--pos)' }}>
        <CaretLeft size={16} weight="bold" aria-hidden="true" /><CaretRight size={16} weight="bold" aria-hidden="true" />
      </div>
      <span className="pointer-events-none absolute left-0 top-0 bg-navy-deep/80 px-3 py-1.5 text-[13px] font-medium text-sand">{labelBefore}</span>
      <span className="pointer-events-none absolute right-0 top-0 bg-navy-deep/80 px-3 py-1.5 text-[13px] font-medium text-sand">{labelAfter}</span>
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
      className="relative aspect-[4/5] select-none overflow-hidden rounded-[2px] bg-navy max-lg:max-h-[78dvh] max-lg:w-full"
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
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(transparent,rgb(22_30_51/0.6))]" />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 md:inset-x-5 md:bottom-5">
            <div className="flex gap-1.5">
              {photos.map((src, k) => (
                <button key={src} type="button" onClick={() => setI(k)} aria-label={`${k + 1} / ${n}`} aria-current={k === i || undefined} className={`relative h-11 w-14 overflow-hidden rounded-[2px] transition-all duration-500 ease-[var(--ease-out)] md:h-12 md:w-16 ${k === i ? 'outline-2 outline-offset-2 outline-gold' : 'opacity-60 hover:opacity-100'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" draggable={false} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="ctl bg-sand text-navy"><span className="rotate-180 rtl:rotate-0 flex">{ARROW}</span></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="ctl bg-sand text-navy"><span className="rtl:rotate-180 flex">{ARROW}</span></button>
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
      <p className="max-w-[36rem] text-base leading-relaxed text-ink md:text-[17px]">{item.body}</p>
      <dl className="grid grid-cols-2 gap-6 border-t border-sand-line pt-4 text-[15px]">
        <div className="flex flex-col gap-1"><dt className="text-sm text-ink">{c.timeline}</dt><dd className="num font-semibold">{item.time}</dd></div>
        <div className="flex flex-col gap-1"><dt className="text-sm text-ink">{c.ballpark}</dt><dd className="font-semibold">{c.from}</dd></div>
      </dl>
      <a href="#book" className="btn btn-dark w-full sm:w-auto sm:self-start">{group.cta}<span className="btn-arrow">{ARROW}</span></a>
    </>
  );

  return (
    <section id="compare" className="relative scroll-mt-4 bg-sand px-5 py-20 md:px-10 md:py-28 lg:px-14 lg:py-32">
      <div className="mx-auto max-w-[1400px]">
        <div data-rise className="mb-8 md:mb-14"><h2 className="display text-[clamp(2.3rem,4.8vw,4rem)]">{group.title}</h2></div>

        {/* phones and tablets: tab bar */}
        <div ref={tabsRef} role="tablist" aria-label={group.title} data-lenis-prevent className="no-scrollbar -mx-5 mb-6 flex gap-7 overflow-x-auto border-b border-sand-line px-5 md:-mx-10 md:px-10 lg:hidden">
          {group.items.map((it, i) => {
            const on = i === tab;
            return (
              <button key={it.key} role="tab" aria-selected={on} type="button" onClick={() => pick(i)}
                className={`relative shrink-0 py-3.5 text-[16px] font-medium transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:origin-left after:bg-navy after:transition-transform after:duration-500 after:ease-[var(--ease-out)] rtl:after:origin-right ${on ? 'text-navy after:scale-x-100' : 'text-ink/70 after:scale-x-0'}`}>
                {it.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-7 md:gap-8 lg:grid-cols-12 lg:gap-14">
          <div key={item.key} className="swap-img relative mx-auto w-full max-w-[560px] lg:col-span-5 lg:max-w-none">
            {m.before && m.after ? (
              <Slider before={m.before} after={m.after} labelBefore={c.before} labelAfter={c.after} drag={c.drag} name={item.name} />
            ) : (
              <Viewer photos={m.photos ?? []} name={item.name} rtl={t.dir === 'rtl'} />
            )}
          </div>

          {/* phones and tablets: details of the open project */}
          <div key={`p-${item.key}`} className="swap flex flex-col gap-5 lg:hidden">
            <h3 className="text-2xl font-semibold leading-tight tracking-[-0.02em] rtl:tracking-normal md:text-[28px]">{item.name}</h3>
            {details}
          </div>

          {/* desktop: the list of projects, the open one shows its details */}
          <div role="tablist" aria-orientation="vertical" aria-label={group.title} className="hidden flex-col border-t border-sand-line lg:col-span-7 lg:flex">
            {group.items.map((it, i) => {
              const on = i === tab;
              return (
                <div key={it.key} className={`relative border-b border-sand-line transition-colors duration-500 ${on ? 'bg-paper' : ''}`}>
                  <span aria-hidden="true" className={`absolute inset-y-0 start-0 w-[2px] origin-top bg-gold transition-transform duration-700 ease-[var(--ease-out)] ${on ? 'scale-y-100' : 'scale-y-0'}`} />
                  <button role="tab" aria-selected={on} type="button" onClick={() => pick(i)}
                    className="group flex w-full items-center gap-5 px-5 py-4 text-start">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={thumb(it.key)} alt="" draggable={false} className={`h-14 w-14 shrink-0 rounded-[2px] object-cover transition-opacity duration-500 ${on ? '' : 'opacity-70 group-hover:opacity-100'}`} />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-sm text-ink">{it.label}</span>
                      <span className="text-xl font-semibold leading-snug tracking-[-0.015em] rtl:tracking-normal">{it.name}</span>
                    </span>
                    <span className={`flex transition-[transform,opacity] duration-500 ease-[var(--ease-out)] ${on ? 'opacity-0' : 'opacity-40 group-hover:translate-x-1 group-hover:opacity-100 rtl:group-hover:-translate-x-1'}`}><span className="flex rtl:rotate-180">{ARROW}</span></span>
                  </button>
                  {on ? <div className="swap flex flex-col gap-5 pb-7 pe-6 ps-[96px]">{details}</div> : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
