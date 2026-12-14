'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { haptic } from '@/lib/haptic';

/** Soft glass listbox that replaces the native <select>. Keyboard: arrows, Home/End, Enter/Space, Escape, type-ahead. */
export default function Select({
  name, label, options, value, onChange, className = '',
}: { name: string; label: string; options: string[]; value: string; onChange: (v: string) => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(Math.max(0, options.indexOf(value)));
  const id = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: '', t: 0 });

  useEffect(() => {
    if (!open) return;
    setHi(Math.max(0, options.indexOf(value)));
    const onDoc = (e: PointerEvent) => {
      if (!btn.current?.contains(e.target as Node) && !list.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc);
    requestAnimationFrame(() => list.current?.focus({ preventScroll: true }));
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (i: number) => { haptic(); onChange(options[i]); setOpen(false); requestAnimationFrame(() => btn.current?.focus()); };

  const onListKey = (e: React.KeyboardEvent) => {
    const n = options.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => (h + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => (h - 1 + n) % n); }
    else if (e.key === 'Home') { e.preventDefault(); setHi(0); }
    else if (e.key === 'End') { e.preventDefault(); setHi(n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(hi); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') btn.current?.focus(); }
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current.s = (now - typed.current.t > 600 ? '' : typed.current.s) + e.key.toLowerCase();
      typed.current.t = now;
      const i = options.findIndex((o) => o.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) setHi(i);
    }
  };

  return (
    <span className={`relative inline-flex max-w-full align-baseline ${open ? 'z-40' : 'z-10'} ${className}`}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${value}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); } }}
        className="field-pill group inline-flex max-w-full items-center gap-3 pe-4 md:gap-4 md:pe-5"
      >
        <span className="truncate">{value}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/15 transition-transform duration-500 ease-[var(--ease-soft)] md:h-9 md:w-9 ${open ? 'rotate-180' : ''}`}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      <span className="listbox-backdrop" data-open={open || undefined} aria-hidden="true" onClick={() => setOpen(false)} />
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        tabIndex={-1}
        aria-label={label}
        aria-activedescendant={open ? `${id}-o${hi}` : undefined}
        onKeyDown={onListKey}
        data-open={open || undefined}
        className="listbox absolute start-0 top-[calc(100%+10px)] z-30 m-0 flex min-w-full max-w-[min(92vw,420px)] list-none flex-col gap-1 rounded-[24px] p-2 text-[17px] font-normal leading-normal tracking-normal md:text-lg"
      >
        {options.map((o, i) => {
          const sel = o === value;
          return (
            <li
              key={o}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={sel}
              onPointerEnter={() => setHi(i)}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-6 whitespace-nowrap rounded-[18px] px-4 py-3 transition-colors duration-200 ${i === hi ? 'bg-sand/[0.12] text-sand' : 'text-sand/90'} ${sel ? 'font-medium text-gold' : ''}`}
              style={{ transitionDelay: open ? `${i * 18}ms` : '0ms' }}
            >
              {o}
              {sel ? <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C6A75E" strokeWidth="2"><path d="M5 12l5 5 9-10" /></svg> : null}
            </li>
          );
        })}
      </ul>
    </span>
  );
}
