// First-touch attribution: kept for the visit so every lead carries where it came from.
const KEY = 'sq_attr';
export type Attribution = { utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_term?: string; utm_content?: string; gclid?: string; fbclid?: string; referrer?: string; landing?: string; first_seen?: string };

export function captureAttribution() {
  if (typeof window === 'undefined') return;
  try {
    if (sessionStorage.getItem(KEY)) return;
    const q = new URLSearchParams(window.location.search);
    const a: Attribution = { referrer: document.referrer || undefined, landing: window.location.pathname + window.location.search, first_seen: new Date().toISOString() };
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'] as const) {
      const v = q.get(k);
      if (v) a[k] = v;
    }
    sessionStorage.setItem(KEY, JSON.stringify(a));
  } catch { /* storage unavailable: attribution is best effort */ }
}

export function getAttribution(): Attribution {
  try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch { return {}; }
}

export function newId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; }
}

export async function postJSON(url: string, body: unknown) {
  if (!url) {
    // No webhook configured (local preview): behave as success so the flow can be reviewed.
    console.warn('[sequoia] webhook not configured, payload:', body);
    await new Promise((r) => setTimeout(r, 600));
    return { ok: true, data: null as unknown };
  }
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let data: unknown = null;
  try { data = await res.json(); } catch { /* empty body is fine */ }
  return { ok: res.ok, data };
}
