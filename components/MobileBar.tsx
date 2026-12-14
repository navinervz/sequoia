'use client';

import { useEffect, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { site } from '@/content/site';
import { haptic } from '@/lib/haptic';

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
      className={`fixed inset-x-3 z-30 transition-[transform,opacity] duration-700 ease-[var(--ease-soft)] md:hidden ${visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[140%] opacity-0'}`}
      style={{ bottom: 'calc(12px + env(safe-area-inset-bottom))' }}
      aria-hidden={!visible || undefined}
      inert={!visible || undefined}
    >
      <div className="flex items-center gap-2 rounded-full border border-white/50 bg-[rgb(232_220_200/0.72)] p-1.5 shadow-[0_18px_40px_-12px_rgb(31_42_68/0.45),inset_0_1px_0_rgb(255_255_255/0.7)] backdrop-blur-xl">
        {site.phone ? (
          <a href={`tel:${site.phone}`} onClick={() => haptic()} aria-label={t.nav.call} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/50 text-navy active:scale-95">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" /></svg>
          </a>
        ) : null}
        <a href="#book" onClick={() => haptic()} className="btn-primary !min-h-12 flex-1 !py-3 !text-[15px]">{cta}</a>
        <button type="button" onClick={() => { haptic(); window.dispatchEvent(new Event('sq:chat-open')); }} aria-label={t.chat.open} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/50 text-navy active:scale-95">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 5h16v11H8l-4 3z" /><path d="M8 10h8M8 13h5" /></svg>
        </button>
      </div>
    </div>
  );
}
