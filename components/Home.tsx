'use client';

import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { captureAttribution } from '@/lib/track';
import Hero from './Hero';
import Compare from './Compare';
import Gallery from './Gallery';
import Reviews from './Reviews';
import Booking from './Booking';
import Chat from './Chat';
import Footer from './Footer';
import MobileBar from './MobileBar';

export default function Home({ t }: { t: Dict }) {
  const [active, setActive] = useState<Audience | null>(null);
  // Sections below the hero keep the last chosen side, even after "Change door".
  const [audience, setAudience] = useState<Audience>('owner');
  const [reached, setReached] = useState(false);

  useEffect(() => { captureAttribution(); }, []);

  // No copying: block selection, copy, cut and the long-press / right-click menu outside form fields.
  useEffect(() => {
    const editable = (n: EventTarget | null) => n instanceof HTMLElement && !!n.closest('input, textarea, [contenteditable="true"]');
    const block = (e: Event) => { if (!editable(e.target)) e.preventDefault(); };
    const evs = ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'] as const;
    evs.forEach((n) => document.addEventListener(n, block));
    return () => evs.forEach((n) => document.removeEventListener(n, block));
  }, []);
  useEffect(() => { if (active) setAudience(active); }, [active]);

  // The chat button waits until a door is chosen or the visitor scrolls past the doors.
  useEffect(() => {
    const el = document.getElementById('main');
    if (!el || !('IntersectionObserver' in window)) { setReached(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setReached(true); }, { rootMargin: '0px 0px -40% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Smooth scrolling and gentle reveals. Both switch off for reduced motion.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.15, easing: (x) => 1 - Math.pow(1 - x, 4), touchMultiplier: 1.4, prevent: (node: HTMLElement) => !!node.closest?.('[data-lenis-prevent],[data-lenis-prevent-wheel],[role=listbox],#sq-chat') });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // in-page anchors go through Lenis so they glide too
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const target = document.querySelector(a.getAttribute('href')!);
      if (target) { e.preventDefault(); lenis.scrollTo(target as HTMLElement, { offset: -8 }); }
    };
    document.addEventListener('click', onClick);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal-scroll]').forEach((el) => {
        gsap.fromTo(el, { autoAlpha: 0, y: 40, filter: 'blur(6px)' }, {
          autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        });
      });
    });
    return () => { document.removeEventListener('click', onClick); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-sand">{t.nav.skip}</a>
      <Hero t={t} active={active} onActive={setActive} />
      <main id="main">
        <Compare t={t} audience={audience} />
        <Gallery t={t} />
        <Reviews t={t} />
        <Booking t={t} audience={audience} />
      </main>
      <Footer t={t} />
      <Chat t={t} audience={active ?? audience} show={reached || active !== null} />
      <MobileBar t={t} audience={active ?? audience} show={reached || active !== null} />
      <svg className="grain" aria-hidden="true" width="100%" height="100%">
        <filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0.12 0 0 0 0 0.16 0 0 0 0 0.27 0 0 0 1 0" /></filter>
        <rect width="100%" height="100%" filter="url(#grainF)" />
      </svg>
    </>
  );
}
