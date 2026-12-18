'use client';

import { useEffect, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { site } from '@/content/site';
import { haptic } from '@/lib/haptic';
import { ArrowRight, ChatText, Phone } from './Icons';

/** Phone-only action bar in the thumb zone: call, book, chat. Hides while the booking form is on screen. */
export default function MobileBar({ t, audience, show }: { t: Dict; audience: Audience; show: boolean }) {
  const [bookVisible, setBookVisible] = useState(false);
  useEffect(() => {
    const el = document.getElementById('book');
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setBookVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const visible = show && !bookVisible;
  const cta = audience === 'builder' ? t.booking.builder.button : t.booking.owner.button;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 transition-[transform,opacity] duration-600 ease-[var(--ease-out)] md:hidden ${visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'}`}
      aria-hidden={!visible || undefined}
      inert={!visible || undefined}
    >
      <div className="flex items-stretch gap-2 bg-navy-deep px-3 pt-3 text-sand shadow-[0_-1px_0_var(--color-navy-line)]" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
        {site.phone ? (
          <a href={`tel:${site.phone}`} onClick={() => haptic()} aria-label={t.nav.call} className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[2px] shadow-[inset_0_0_0_1px_var(--color-navy-line)] active:bg-navy">
            <Phone size={22} aria-hidden="true" />
          </a>
        ) : null}
        <a href="#book" onClick={() => haptic()} className="btn btn-gold !min-h-[52px] flex-1 text-[16px]">{cta}<span className="btn-arrow"><ArrowRight size={18} aria-hidden="true" /></span></a>
        <button type="button" onClick={() => { haptic(); window.dispatchEvent(new Event('sq:chat-open')); }} aria-label={t.chat.open} className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[2px] shadow-[inset_0_0_0_1px_var(--color-navy-line)] active:bg-navy">
          <ChatText size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
