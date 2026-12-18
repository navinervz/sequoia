'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { media, site } from '@/content/site';
import { Media } from './Paint';
import { ArrowLeft, ArrowRight, Check, Phone } from './Icons';
import { haptic } from '@/lib/haptic';

type Phase = 'doors' | 'opening' | 'open' | 'closing';
type Rect = { top: number; left: number; width: number; height: number; radius: number };

const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Hero({ t, active, onActive }: { t: Dict; active: Audience | null; onActive: (a: Audience | null) => void }) {
  const hero = useRef<HTMLElement>(null);
  const doorsLayer = useRef<HTMLDivElement>(null);
  const doorRefs = { owner: useRef<HTMLButtonElement>(null), builder: useRef<HTMLButtonElement>(null) };
  const worldRefs = { owner: useRef<HTMLDivElement>(null), builder: useRef<HTMLDivElement>(null) };
  const startRect = useRef<Rect | null>(null);
  const [phase, setPhase] = useState<Phase>(active ? 'open' : 'doors');

  const measure = (a: Audience): Rect | null => {
    const d = doorRefs[a].current, h = hero.current;
    if (!d || !h) return null;
    const inner = (d.firstElementChild as HTMLElement) ?? d;
    const r = inner.getBoundingClientRect(), hr = h.getBoundingClientRect();
    return { top: r.top - hr.top, left: r.left - hr.left, width: r.width, height: r.height, radius: parseFloat(getComputedStyle(inner).borderTopLeftRadius) || 2 };
  };
  const insetFor = (rect: Rect, el: HTMLElement) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    return `inset(${rect.top}px ${w - rect.left - rect.width}px ${h - rect.top - rect.height}px ${rect.left}px round ${rect.radius}px)`;
  };
  const FULL = 'inset(0px 0px 0px 0px round 0px)';

  const open = useCallback((a: Audience) => {
    haptic(12);
    startRect.current = measure(a);
    onActive(a);
    setPhase(reducedMotion() || !startRect.current ? 'open' : 'opening');
    const url = new URL(window.location.href);
    url.searchParams.set('for', a);
    window.history.replaceState(null, '', url);
  }, [onActive]);

  const close = useCallback(() => {
    if (!active) return;
    const el = worldRefs[active].current;
    const rect = measure(active);
    const url = new URL(window.location.href);
    url.searchParams.delete('for');
    window.history.replaceState(null, '', url);
    const done = () => { const a = active; setPhase('doors'); onActive(null); requestAnimationFrame(() => doorRefs[a].current?.focus()); };
    if (!el || !rect || reducedMotion()) { done(); return; }
    setPhase('closing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const tl = gsap.timeline({ onComplete: done });
    tl.to(el.querySelectorAll('[data-reveal]'), { autoAlpha: 0, y: 16, duration: 0.3, stagger: 0.03, ease: 'power2.in' })
      .to(el, { clipPath: insetFor(rect, el), duration: 0.9, ease: 'expo.inOut' }, 0.1)
      .to(doorsLayer.current, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'expo.out' }, 0.4);
  }, [active, onActive]);

  // Opening animation: the chosen door grows into its world.
  useIsoLayout(() => {
    if (phase !== 'opening' || !active) return;
    const el = worldRefs[active].current, rect = startRect.current;
    if (!el || !rect) { setPhase('open'); return; }
    const ctx = gsap.context(() => {
      gsap.set(el, { clipPath: insetFor(rect, el) });
      gsap.set(el.querySelectorAll('[data-reveal]'), { autoAlpha: 0, y: 36 });
      const tl = gsap.timeline({ onComplete: () => { gsap.set(el, { clearProps: 'clipPath' }); setPhase('open'); el.querySelector<HTMLElement>('[data-back]')?.focus({ preventScroll: true }); } });
      tl.to(el, { clipPath: FULL, duration: 1.15, ease: 'expo.inOut' })
        .to(doorsLayer.current, { autoAlpha: 0.25, scale: 0.97, duration: 1, ease: 'expo.inOut' }, 0)
        .fromTo(el.querySelectorAll('[data-media] img'), { scale: 1.12 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
        .to(el.querySelectorAll('[data-reveal]'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, 0.6);
    });
    return () => ctx.revert();
  }, [phase, active]);

  // Deep link: /?for=builder opens straight into a world (for ads).
  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get('for');
    if ((a === 'owner' || a === 'builder') && !active) { onActive(a); setPhase('open'); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onDark = phase === 'doors' ? true : active === 'builder';
  const doorsHidden = phase === 'open';

  return (
    <section ref={hero} className="relative grid" aria-label={t.doors.title}>
      <header className={`absolute inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-4 px-5 md:h-20 md:px-10 lg:px-14 ${onDark ? 'text-sand' : 'text-navy'} transition-colors duration-500`}>
        <a href="./" className="wordmark text-[15px] md:text-[17px]" aria-label={site.name}>SEQUOIA</a>
        <nav className="flex items-center gap-6 text-sm md:gap-8 md:text-[15px]">
          <a href={`../${t.nav.otherLang}/`} lang={t.nav.otherLang} className={`link link-plain ${t.nav.otherLang === 'fa' ? 'font-[family-name:var(--font-fa)]' : 'font-[family-name:var(--font-sans)]'}`}>{t.nav.other}</a>
          {site.phone ? (
            <a href={`tel:${site.phone}`} className="link link-plain num">
              <Phone size={17} aria-hidden="true" className="max-sm:hidden" />
              <span className="sr-only">{t.nav.call} </span><span dir="ltr" className="font-[family-name:var(--font-sans)]">{site.phoneDisplay}</span>
            </a>
          ) : null}
        </nav>
      </header>

      {/* Doors */}
      <div
        ref={doorsLayer}
        className={`flex min-h-[100dvh] flex-col bg-navy-deep text-sand [grid-area:1/1] ${doorsHidden ? 'invisible absolute inset-x-0 top-0' : 'relative'}`}
        aria-hidden={doorsHidden || undefined}
        inert={doorsHidden || undefined}
      >
        <div className="flex items-end px-5 pb-7 pt-24 md:px-10 md:pb-9 md:pt-32 lg:px-14">
          <h1 className="sr-only">{t.meta.title}</h1>
          <p className="display text-[clamp(2.1rem,4.6vw,4.2rem)]">{t.doors.title}</p>
        </div>
        <div className="doors flex flex-1 flex-col gap-3 px-5 pb-5 md:gap-4 lg:flex-row md:px-10 md:pb-10 lg:px-14 lg:pb-14">
          {(['owner', 'builder'] as Audience[]).map((a) => {
            const d = t.doors[a];
            const dark = a === 'builder';
            return (
              <button
                key={a}
                ref={doorRefs[a]}
                type="button"
                onClick={() => open(a)}
                aria-label={d.aria}
                className="door group relative flex min-h-[260px] flex-1 basis-0 text-start md:min-h-[320px] lg:min-h-[400px]"
              >
                <span className="relative flex h-full w-full flex-col overflow-hidden rounded-[2px]">
                  <span className="relative block flex-1 overflow-hidden">
                    <Media slot={media[a === 'owner' ? 'doorOwner' : 'doorBuilder']} dark={dark} className="door-img transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.04]" />
                  </span>
                  <span className={`flex items-center justify-between gap-4 px-5 py-4 md:px-7 md:py-5 ${dark ? 'bg-navy text-sand shadow-[inset_0_1px_0_var(--color-gold)]' : 'bg-sand text-navy'}`}>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-[19px] font-semibold leading-tight tracking-[-0.015em] rtl:tracking-normal md:text-[24px]">{d.label}</span>
                      <span className={`text-sm md:text-[15px] ${dark ? 'text-mist' : 'text-ink'}`}>{d.sub}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-sm font-semibold md:text-[15px]">
                      <span className="max-sm:sr-only">{t.doors.enter}</span>
                      <span className={`flex h-11 w-11 items-center justify-center rounded-[2px] transition-colors duration-500 md:h-12 md:w-12 ${dark ? 'bg-gold text-navy-deep' : 'bg-navy text-sand group-hover:bg-gold group-hover:text-navy-deep'}`}>
                        <ArrowRight size={20} aria-hidden="true" className="transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-0.5 rtl:-scale-x-100" />
                      </span>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Worlds */}
      {(['owner', 'builder'] as Audience[]).map((a) =>
        active === a ? (
          <div key={a} ref={worldRefs[a]} className="relative z-10 [grid-area:1/1]" onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
            {a === 'owner' ? <OwnerWorld t={t} onBack={close} /> : <BuilderWorld t={t} onBack={close} />}
          </div>
        ) : null,
      )}
    </section>
  );
}

function BackButton({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <button type="button" data-back data-reveal onClick={onBack} className="link link-plain text-[15px] font-medium">
      <ArrowLeft size={18} aria-hidden="true" className="rtl:-scale-x-100" />
      {label}
    </button>
  );
}

function OwnerWorld({ t, onBack }: { t: Dict; onBack: () => void }) {
  const o = t.owner;
  return (
    <div className="relative bg-paper text-navy md:min-h-[100dvh]">
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 content-start gap-6 px-5 pb-10 pt-20 md:min-h-[100dvh] md:gap-8 md:px-10 md:pt-24 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:content-stretch lg:gap-x-14 lg:gap-y-0 lg:px-14 lg:pb-14">
        <div className="lg:col-span-5 lg:row-start-1"><BackButton label={o.back} onBack={onBack} /></div>
        <figure data-reveal className="m-0 flex flex-col gap-3 max-md:-mx-5 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <div data-media className="relative aspect-[4/5] overflow-hidden rounded-[2px] max-md:rounded-none md:aspect-[16/10] lg:aspect-auto lg:min-h-[560px] lg:flex-1">
            <Media slot={media.worldOwner} />
          </div>
          <figcaption className="flex flex-wrap gap-x-3 text-sm text-ink max-md:hidden"><span className="font-medium text-navy">{o.caption}</span><span>{o.captionSub}</span></figcaption>
        </figure>
        <div className="flex flex-col justify-between gap-10 lg:col-span-5 lg:row-start-2 lg:pt-12 max-md:relative max-md:z-10 max-md:-mx-5 max-md:-mt-14 max-md:rounded-t-[6px] max-md:bg-paper max-md:px-5 max-md:pt-8">
          <div className="flex flex-col gap-6 md:gap-8">
            <h2 data-reveal className="display text-[clamp(2.5rem,5.2vw,4.6rem)]">
              {o.h1a} <span className="font-[650] rtl:font-[800]">{o.h1b}</span>
            </h2>
            <p data-reveal className="max-w-[30rem] text-[17px] leading-relaxed text-ink md:text-lg">{o.sub}</p>
            <div data-reveal className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#book" className="btn btn-dark">{o.cta}<span className="btn-arrow"><ArrowRight size={18} aria-hidden="true" /></span></a>
              <a href="#compare" className="link text-[15px] font-medium">{o.cta2}</a>
            </div>
          </div>
          <ul data-reveal className="flex flex-wrap gap-x-6 gap-y-3 border-t border-sand-line pt-5 text-[15px]">
            {o.proofs.map((p) => <li key={p} className="flex items-center gap-2"><Check size={16} weight="bold" aria-hidden="true" className="text-gold-deep" />{p}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function BuilderWorld({ t, onBack }: { t: Dict; onBack: () => void }) {
  const b = t.builder;
  return (
    <div className="relative bg-navy-deep text-sand md:min-h-[100dvh]">
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 content-start gap-6 px-5 pb-10 pt-20 md:min-h-[100dvh] md:gap-8 md:px-10 md:pt-24 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:content-stretch lg:gap-x-14 lg:gap-y-0 lg:px-14 lg:pb-14">
        <div className="flex lg:col-span-6 lg:col-start-7 lg:row-start-1"><BackButton label={b.back} onBack={onBack} /></div>
        <figure data-reveal className="m-0 flex flex-col gap-3 max-md:-mx-5 lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div data-media className="relative aspect-[4/5] overflow-hidden rounded-[2px] max-md:rounded-none md:aspect-[16/10] lg:aspect-auto lg:min-h-[560px] lg:flex-1">
            <Media slot={media.worldBuilder} dark />
          </div>
          <figcaption className="flex flex-wrap gap-x-3 text-sm text-mist max-md:hidden"><span className="font-medium text-sand">{b.caption}</span><span>{b.captionSub}</span></figcaption>
        </figure>
        <div className="flex flex-col justify-end gap-7 md:gap-9 lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:pt-12 max-md:relative max-md:z-10 max-md:-mx-5 max-md:-mt-14 max-md:rounded-t-[6px] max-md:bg-navy-deep max-md:px-5 max-md:pt-8">
          <h2 data-reveal className="display text-[clamp(2.3rem,4.6vw,4.1rem)]">
            {b.h1a} <span className="text-gold">{b.h1b}</span> {b.h1c}
          </h2>
          <ul data-reveal className="grid grid-cols-1 gap-x-8 border-t border-navy-line text-[15px] sm:grid-cols-2">
            {b.points.map((p) => (
              <li key={p} className="flex items-start gap-3 border-b border-navy-line py-3.5"><Check size={16} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0 text-gold" />{p}</li>
            ))}
          </ul>
          <div data-reveal className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#book" className="btn btn-gold">{b.cta}<span className="btn-arrow"><ArrowRight size={18} aria-hidden="true" /></span></a>
            <a href="#compare" className="link text-[15px] font-medium">{b.cta2}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
