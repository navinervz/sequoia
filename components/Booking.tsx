'use client';

import { useEffect, useState } from 'react';
import type { Dict } from '@/content/en';
import type { Audience } from '@/lib/dict';
import { site } from '@/content/site';
import { getAttribution, newId, postJSON } from '@/lib/track';
import { Paint } from './Paint';
import Select from './Select';

type State = 'idle' | 'sending' | 'sent' | 'error';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\-.\s\d]{7,}$/;

export default function Booking({ t, audience }: { t: Dict; audience: Audience }) {
  const b = t.booking;
  const g = b[audience];
  const [state, setState] = useState<State>('idle');
  const [invalid, setInvalid] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [upload, setUpload] = useState<'none' | 'sending' | 'done' | 'error'>('none');
  const [project, setProject] = useState(g.options[0]);
  useEffect(() => { setProject(g.options[0]); }, [audience]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get('company_website')) return; // honeypot
    const contact = String(f.get('contact') || '').trim();
    if (!EMAIL.test(contact) && !PHONE.test(contact)) { setInvalid(true); return; }
    setInvalid(false);
    setState('sending');
    const id = newId();
    try {
      const res = await postJSON(site.leadWebhook, {
        lead_id: id,
        audience,
        project,
        city: String(f.get('city') || '').trim(),
        contact,
        contact_type: EMAIL.test(contact) ? 'email' : 'phone',
        locale: t.lang,
        page: window.location.pathname,
        submitted_at: new Date().toISOString(),
        ...getAttribution(),
      });
      if (!res.ok) throw new Error('lead failed');
      setLeadId(id);
      setState('sent');
    } catch {
      setState('error');
    }
  }

  async function sendFiles(files: FileList | null) {
    if (!files?.length) return;
    setUpload('sending');
    try {
      if (!site.uploadWebhook) { await new Promise((r) => setTimeout(r, 600)); setUpload('done'); return; }
      const fd = new FormData();
      fd.append('lead_id', leadId);
      Array.from(files).slice(0, 8).forEach((file) => fd.append('files', file));
      const res = await fetch(site.uploadWebhook, { method: 'POST', body: fd });
      setUpload(res.ok ? 'done' : 'error');
    } catch { setUpload('error'); }
  }

  const field = 'field-pill max-w-full';

  return (
    <section id="book" className="ground-navy relative scroll-mt-4 overflow-hidden px-5 py-24 text-sand md:px-10 md:py-32 lg:px-14 lg:py-36">
      <Paint preset="booking" />
      <div className="relative mx-auto max-w-[1600px]">
        {state !== 'sent' ? (
          <form onSubmit={submit} noValidate className="max-w-[1180px]">
            <div className="text-[clamp(1.65rem,3.6vw,3rem)] font-light leading-[1.9] tracking-[-0.01em] rtl:tracking-normal">
              <span>{g.s1} </span>
              <Select name="project" label={b.projectLabel} options={g.options} value={project} onChange={setProject} />
              <span> {g.in} </span>
              <label htmlFor="bk-city" className="sr-only">{b.cityLabel}</label>
              <input id="bk-city" name="city" autoComplete="address-level2" placeholder={b.cityPh} className={`${field} w-[calc(100%-0.6em)] sm:w-[min(300px,100%)]`} />
              <span>. {g.s2} </span>
              <label htmlFor="bk-contact" className="sr-only">{b.contactLabel}</label>
              <input id="bk-contact" name="contact" required autoComplete="on" placeholder={b.contactPh} dir="ltr" aria-invalid={invalid || undefined} aria-describedby="bk-help" className={`${field} w-[calc(100%-0.6em)] sm:w-[min(440px,100%)]`} />
              <span>.</span>
            </div>
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <div className="mt-10 flex flex-col gap-5 md:mt-14 md:flex-row md:items-center md:gap-8">
              <button type="submit" disabled={state === 'sending'} className="btn-light self-start !px-8 !py-5 !text-lg disabled:opacity-70">
                {state === 'sending' ? b.sending : g.button}
              </button>
              <p id="bk-help" role={invalid || state === 'error' ? 'alert' : undefined} className={`max-w-[34rem] text-base leading-relaxed ${invalid || state === 'error' ? 'text-[#F0B79A]' : 'text-mist'}`}>
                {invalid ? b.invalid : state === 'error' ? b.error : b.helper}
              </p>
            </div>
          </form>
        ) : (
          <div className="flex max-w-[900px] flex-col gap-6" role="status">
            <h2 className="text-[clamp(2rem,4.4vw,3.6rem)] font-light leading-tight">{b.thanksA} <span className="font-medium text-gold">{b.thanksB}</span></h2>
            <p className="text-lg leading-relaxed text-mist">{b.thanksSub}</p>
            <div className="flex flex-wrap items-center gap-4">
              {upload === 'done' ? (
                <span className="glass-dark rounded-full px-6 py-4">{b.uploaded}</span>
              ) : (
                <label className="btn cursor-pointer rounded-full border border-dashed border-sand/40 px-7 py-4 text-base hover:border-gold focus-within:outline-2 focus-within:outline-gold">
                  {upload === 'sending' ? b.sending : b.addFiles}
                  <input type="file" multiple accept="image/*,application/pdf,.dwg,.dxf" className="sr-only" onChange={(e) => sendFiles(e.target.files)} />
                </label>
              )}
              <button type="button" onClick={() => { setState('idle'); setUpload('none'); }} className="text-base text-mist underline underline-offset-4 hover:text-sand">{b.restart}</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
