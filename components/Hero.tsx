'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { media, site } from '@/content/site';
import { Media, Paint } from './Paint';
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
    return { top: r.top - hr.top, left: r.left - hr.left, width: r.width, height: r.height, radius: parseFloat(getComputedStyle(inner).borderTopLeftRadius) || 32 };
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
      .to(doorsLayer.current, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'expo.out' }, 0.4);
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
        .to(doorsLayer.current, { autoAlpha: 0.2, scale: 0.94, filter: 'blur(6px)', duration: 1, ease: 'expo.inOut' }, 0)
        .fromTo(el.querySelectorAll('[data-media] img'), { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0)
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
      <header className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-5 py-5 md:px-10 lg:px-14 ${onDark ? 'text-sand' : 'text-navy'} transition-colors duration-500`}>
        <a href="./" className="text-base font-semibold tracking-[0.22em] md:text-lg" aria-label={site.name}>SEQUOIA</a>
        <nav className="flex items-center gap-5 text-sm md:gap-7 md:text-[15px]">
          <a href={`../${t.nav.otherLang}/`} lang={t.nav.otherLang} className={`underline-offset-4 hover:underline ${t.nav.otherLang === 'fa' ? 'font-[family-name:var(--font-fa)]' : 'font-[family-name:var(--font-sans)]'}`}>{t.nav.other}</a>
          {site.phone ? <a href={`tel:${site.phone}`} className="underline-offset-4 hover:underline"><span className="sr-only">{t.nav.call} </span><span dir="ltr">{site.phoneDisplay}</span></a> : null}
        </nav>
      </header>

      {/* Doors */}
      <div
        ref={doorsLayer}
        className={`flex min-h-[100dvh] flex-col [grid-area:1/1] ${doorsHidden ? 'invisible absolute inset-x-0 top-0' : 'relative'}`}
        aria-hidden={doorsHidden || undefined}
        inert={doorsHidden || undefined}
      >
        <div className="ground-navy relative flex min-h-[clamp(150px,24dvh,240px)] items-end px-5 pb-6 pt-24 text-sand md:px-10 md:pb-8 lg:px-14">
          <h1 className="sr-only">{t.meta.title}</h1>
          <p className="relative z-10 text-[clamp(1.75rem,3.4vw,2.9rem)] font-light leading-tight tracking-[-0.015em] rtl:tracking-normal">{t.doors.title}</p>
          <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 top-full h-10 w-full md:h-14">
            <defs><filter id="bandEdge" x="-5%" y="-50%" width="110%" height="200%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.3" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={22} /></filter></defs>
            <g filter="url(#bandEdge)"><path d="M-20 -10 H1460 V22 L-20 40Z" fill="#1F2A44" /><path d="M-20 34 L1460 18 V30 L-20 48Z" fill="#C6A75E" opacity=".5" /></g>
          </svg>
        </div>
        <div className="doors flex flex-1 flex-col gap-4 px-5 pb-5 pt-12 md:gap-5 lg:flex-row md:px-10 md:pb-10 md:pt-16 lg:px-14 lg:pb-12">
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
                className="door neu group relative flex min-h-[230px] flex-1 basis-0 rounded-[34px] p-2 text-start md:min-h-[300px] lg:min-h-[380px] md:rounded-[48px] md:p-2.5"
              >
                <span className="relative block h-full w-full overflow-hidden rounded-[28px] md:rounded-[40px]">
                  <Media slot={media[a === 'owner' ? 'doorOwner' : 'doorBuilder']} dark={dark} className="transition-transform duration-[1.6s] ease-[var(--ease-soft)] group-hover:scale-[1.06]" />
                  <span aria-hidden="true" className={`absolute inset-0 ${dark ? 'bg-[linear-gradient(180deg,rgb(31_42_68/0.15)_0%,rgb(31_42_68/0.25)_45%,rgb(20_27_46/0.85)_100%)]' : 'bg-[linear-gradient(180deg,rgb(31_42_68/0)_40%,rgb(31_42_68/0.35)_100%)]'}`} />
                  <span className={`absolute inset-x-3 bottom-3 flex items-center justify-between gap-4 rounded-[22px] px-5 py-4 md:inset-x-4 md:bottom-4 md:rounded-[28px] md:px-7 md:py-5 ${dark ? 'glass-dark !bg-[rgb(20_27_46/0.55)] text-sand' : 'glass !bg-white/75 text-navy'}`}>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-xl font-medium leading-tight md:text-[26px]">{d.label}</span>
                      <span className="text-sm opacity-80 md:text-[15px]">{d.sub}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-sm font-semibold md:text-[15px]">
                      {t.doors.enter}
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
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

function BackButton({ label, onBack, dark }: { label: string; onBack: () => void; dark?: boolean }) {
  return (
    <button type="button" data-back data-reveal onClick={onBack} className={`btn-glass !gap-2 !px-5 !py-3 !text-sm ${dark ? 'text-sand lg:self-end' : 'text-navy !bg-white/30 !border-white/60'}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="rtl:-scale-x-100"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
      {label}
    </button>
  );
}

function OwnerWorld({ t, onBack }: { t: Dict; onBack: () => void }) {
  const o = t.owner;
  return (
    <div className="ground-sand relative overflow-hidden text-navy md:min-h-[100dvh]">
      <Paint preset="ownerWorld" />
      <div className="relative mx-auto grid max-w-[1600px] md:min-h-[100dvh] grid-cols-1 content-start gap-6 px-5 pb-10 pt-24 md:gap-8 md:px-10 md:pt-28 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:content-stretch lg:gap-x-12 lg:gap-y-0 lg:px-14 lg:pb-14">
        <div className="lg:col-span-5 lg:row-start-1"><BackButton label={o.back} onBack={onBack} /></div>
        <figure data-reveal data-media className="relative m-0 aspect-[4/3] overflow-hidden rounded-[28px] shadow-[0_30px_60px_rgb(31_42_68/0.22)] max-md:-mx-5 max-md:aspect-[4/5] max-md:rounded-none max-md:shadow-none md:aspect-[16/10] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:min-h-[520px]">
          <Media slot={media.worldOwner} />
          <figcaption className="glass !bg-white/75 absolute bottom-4 start-4 max-md:bottom-20 rounded-[20px] px-5 py-3.5 text-sm leading-snug md:bottom-6 md:start-6">{o.caption}<br /><span className="opacity-75">{o.captionSub}</span></figcaption>
        </figure>
        <div className="flex flex-col justify-between gap-10 lg:col-span-5 lg:row-start-2 lg:pt-10 max-md:relative max-md:z-10 max-md:-mx-5 max-md:-mt-16 max-md:rounded-t-[34px] max-md:bg-sand max-md:px-5 max-md:pt-9 max-md:shadow-[0_-24px_40px_-24px_rgb(31_42_68/0.4)]">
          <div className="flex flex-col gap-6 md:gap-7">
            <h2 data-reveal className="text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-[1.04] tracking-[-0.02em] rtl:leading-[1.35] rtl:tracking-normal">
              {o.h1a} <span className="font-semibold">{o.h1b}</span>
            </h2>
            <p data-reveal className="max-w-[30rem] text-[17px] leading-relaxed text-ink md:text-lg">{o.sub}</p>
            <div data-reveal className="flex flex-wrap gap-3 md:gap-4">
              <a href="#book" className="btn-primary">{o.cta}<span className="btn-ico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></a>
              <a href="#compare" className="btn-soft">{o.cta2}</a>
            </div>
          </div>
          <ul data-reveal className="flex flex-wrap gap-2.5 text-sm">
            {o.proofs.map((p) => <li key={p} className="glass rounded-full px-4 py-2.5">{p}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function BuilderWorld({ t, onBack }: { t: Dict; onBack: () => void }) {
  const b = t.builder;
  return (
    <div className="ground-navy relative overflow-hidden text-sand md:min-h-[100dvh]">
      <Paint preset="builderWorld" />
      <div className="relative mx-auto grid max-w-[1600px] md:min-h-[100dvh] grid-cols-1 content-start gap-6 px-5 pb-10 pt-24 md:gap-8 md:px-10 md:pt-28 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:content-stretch lg:gap-x-12 lg:gap-y-0 lg:px-14 lg:pb-14">
        <div className="flex lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:justify-end"><BackButton label={b.back} onBack={onBack} dark /></div>
        <figure data-reveal data-media className="relative m-0 aspect-[4/3] overflow-hidden rounded-[28px] border border-gold/45 max-md:-mx-5 max-md:aspect-[4/5] max-md:rounded-none max-md:border-0 md:aspect-[16/10] lg:col-span-6 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:min-h-[520px]">
          <Media slot={media.worldBuilder} dark />
          <figcaption className="absolute bottom-4 start-4 max-md:bottom-20 border border-gold/30 bg-navy/85 text-sand backdrop-blur-md rounded-[20px] px-5 py-3.5 text-sm leading-snug md:bottom-6 md:start-6">{b.caption}<br /><span className="opacity-75">{b.captionSub}</span></figcaption>
        </figure>
        <div className="flex flex-col justify-end gap-6 md:gap-7 lg:col-span-6 lg:col-start-7 lg:row-start-2 lg:pt-10 max-md:relative max-md:z-10 max-md:-mx-5 max-md:-mt-16 max-md:rounded-t-[34px] max-md:bg-navy max-md:px-5 max-md:pt-9 max-md:shadow-[0_-24px_40px_-24px_rgb(0_0_0/0.5)]">
          <h2 data-reveal className="text-[clamp(2.2rem,4.4vw,3.9rem)] font-light leading-[1.05] tracking-[-0.02em] rtl:leading-[1.35] rtl:tracking-normal">
            {b.h1a} <span className="gold-text font-semibold">{b.h1b}</span> {b.h1c}
          </h2>
          <ul data-reveal className="glass-dark grid grid-cols-1 gap-3 rounded-[24px] px-6 py-5 text-[15px] leading-snug sm:grid-cols-2 sm:gap-x-6">
            {b.points.map((p) => (
              <li key={p} className="flex items-start gap-2.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6A75E" strokeWidth="2" aria-hidden="true" className="mt-0.5 shrink-0"><path d="M5 12l5 5 9-10" /></svg>{p}</li>
            ))}
          </ul>
          <div data-reveal className="flex flex-wrap gap-3 md:gap-4">
            <a href="#book" className="btn-gold">{b.cta}<span className="btn-ico"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span></a>
            <a href="#compare" className="btn-glass text-sand">{b.cta2}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
