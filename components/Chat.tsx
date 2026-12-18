'use client';

import { useEffect, useRef, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { site } from '@/content/site';
import { getAttribution, newId, postJSON } from '@/lib/track';
import { ChatText, X } from './Icons';

type Msg = { role: 'user' | 'assistant'; text: string };

export default function Chat({ t, audience, show = true }: { t: Dict; audience: Audience | null; show?: boolean }) {
  const c = t.chat;
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState('');
  const session = useRef('');
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => { session.current = newId(); const o = () => setOpen(true); window.addEventListener('sq:chat-open', o); return () => window.removeEventListener('sq:chat-open', o); }, []);
  useEffect(() => {
    if (open && msgs.length === 0) setMsgs([{ role: 'assistant', text: audience === 'builder' ? c.greetingBuilder : c.greetingOwner }]);
    if (open) requestAnimationFrame(() => input.current?.focus());
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [msgs, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...msgs, { role: 'user' as const, text: q }];
    setMsgs(next);
    setDraft('');
    setBusy(true);
    try {
      if (!site.chatWebhook) throw new Error('offline');
      const res = await postJSON(site.chatWebhook, { session_id: session.current, message: q, history: next.slice(-12), locale: t.lang, audience: audience ?? 'unknown', page: window.location.pathname, ...getAttribution() });
      const reply = (res.data as { reply?: string } | null)?.reply;
      if (!res.ok || !reply) throw new Error('bad reply');
      setMsgs((m) => [...m, { role: 'assistant', text: reply }]);
    } catch {
      setMsgs((m) => [...m, { role: 'assistant', text: c.offline }]);
    } finally {
      setBusy(false);
    }
  }

  const close = () => { setOpen(false); requestAnimationFrame(() => opener.current?.focus()); };

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="sq-chat"
        className={`fixed bottom-6 end-6 z-40 hidden h-12 items-center gap-2.5 rounded-[2px] bg-navy px-5 text-[15px] font-semibold text-sand shadow-[inset_0_0_0_1px_rgb(232_220_200/0.22),0_12px_30px_-8px_rgb(10_14_26/0.5)] transition-[transform,opacity,background-color,color] duration-500 ease-[var(--ease-out)] hover:bg-gold hover:text-navy-deep md:flex ${open || !show ? 'pointer-events-none translate-y-4 opacity-0' : ''}`}
        tabIndex={show ? undefined : -1}
      >
        <ChatText size={20} aria-hidden="true" />
        <span className="sr-only md:not-sr-only">{c.open}</span>
      </button>

      <div
        id="sq-chat"
        role="dialog"
        aria-modal="false"
        aria-label={c.title}
        hidden={!open}
        onKeyDown={(e) => { if (e.key === 'Escape') close(); }}
        className="sheet-up fixed inset-x-0 bottom-0 z-50 flex h-[min(86dvh,640px)] flex-col overflow-hidden rounded-t-[6px] pb-[env(safe-area-inset-bottom)] bg-paper text-navy shadow-[0_-20px_60px_rgb(10_14_26/0.35)] md:inset-x-auto md:bottom-6 md:end-6 md:h-[min(78dvh,620px)] md:w-[400px] md:rounded-[4px]"
      >
        <div className="flex items-center justify-between gap-3 bg-navy-deep px-5 py-4 text-sand">
          <div className="flex flex-col">
            <span className="text-base font-medium">{c.title}</span>
            <span className="text-xs text-mist">{c.label}</span>
          </div>
          <button type="button" onClick={close} aria-label={c.close} className="flex h-10 w-10 items-center justify-center rounded-[2px] transition-colors hover:bg-white/10">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div ref={list} className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-5" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[85%] whitespace-pre-line rounded-[4px] px-4 py-3 text-[15px] leading-relaxed ${m.role === 'user' ? 'self-end bg-navy text-sand' : 'self-start bg-sand'}`}>{m.text}</div>
          ))}
          {busy ? <div className="self-start rounded-[4px] bg-sand px-4 py-3 text-[15px] text-ink" aria-label="…"><span className="inline-flex gap-1"><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink [animation-delay:120ms]" /><span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink [animation-delay:240ms]" /></span></div> : null}
          {msgs.length <= 1 && !busy ? (
            <div className="mt-1 flex flex-wrap gap-2">
              {c.quick.map((q) => <button key={q} type="button" onClick={() => send(q)} className="rounded-[2px] px-3.5 py-2 text-sm shadow-[inset_0_0_0_1px_rgb(31_42_68/0.22)] transition-colors hover:bg-navy hover:text-sand">{q}</button>)}
            </div>
          ) : null}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(draft); }} className="flex items-end gap-2 border-t border-navy/10 p-3">
          <label htmlFor="sq-chat-input" className="sr-only">{c.placeholder}</label>
          <textarea
            id="sq-chat-input"
            ref={input}
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft); } }}
            placeholder={c.placeholder}
            className="max-h-32 min-h-12 flex-1 resize-none rounded-[2px] bg-white/60 px-4 py-3 text-[16px] shadow-[inset_0_0_0_1px_rgb(31_42_68/0.18)] placeholder:text-ink/70 focus:shadow-[inset_0_0_0_2px_var(--color-gold)] focus:outline-none"
          />
          <button type="submit" disabled={busy || !draft.trim()} className="btn btn-dark !min-h-12 shrink-0 !px-5 text-sm">{c.send}</button>
        </form>
      </div>
    </>
  );
}
