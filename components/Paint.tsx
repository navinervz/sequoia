import { useId } from 'react';
import type { MediaSlot } from '@/content/site';

type Stroke = { d: string; fill: string; opacity?: number };

const presets: Record<string, { freq: string; scale: number; seed: number; strokes: Stroke[] }> = {
  doorsTop: {
    freq: '0.05 0.006', scale: 60, seed: 9,
    strokes: [
      { d: 'M-60 -60 L1500 -60 L1500 120 L-60 210Z', fill: '#1F2A44', opacity: 0.94 },
      { d: 'M-60 150 L1500 80 L1500 140 L-60 240Z', fill: '#C6A75E', opacity: 0.45 },
    ],
  },
  ownerWorld: {
    freq: '0.008 0.05', scale: 70, seed: 7,
    strokes: [
      { d: 'M1180 -40 L1500 -40 L1500 900 L1320 900Z', fill: '#C6A75E', opacity: 0.5 },
      { d: 'M-40 820 L700 760 L720 900 L-40 900Z', fill: '#C6A75E', opacity: 0.35 },
    ],
  },
  builderWorld: {
    freq: '0.01 0.04', scale: 80, seed: 3,
    strokes: [
      { d: 'M-40 -40 L420 -40 L260 900 L-40 900Z', fill: '#2A3757' },
      { d: 'M-40 846 L1500 818 L1500 834 L-40 870Z', fill: '#C6A75E', opacity: 0.8 },
    ],
  },
  booking: {
    freq: '0.009 0.05', scale: 70, seed: 11,
    strokes: [
      { d: 'M1000 -40 L1500 -40 L1500 340 L1180 440Z', fill: '#2A3757' },
      { d: 'M1180 420 L1500 330 L1500 352 L1190 440Z', fill: '#C6A75E', opacity: 0.9 },
      { d: 'M-40 560 L340 640 L300 900 L-40 900Z', fill: '#26324F' },
    ],
  },
  placeholderLight: {
    freq: '0.012 0.07', scale: 50, seed: 4,
    strokes: [
      { d: 'M-40 -40 L700 -40 L420 900 L-40 900Z', fill: '#B9AA8E', opacity: 0.6 },
      { d: 'M900 -40 L1500 -40 L1500 900 L1100 900Z', fill: '#D9CBB2', opacity: 0.9 },
    ],
  },
  placeholderDark: {
    freq: '0.012 0.07', scale: 50, seed: 6,
    strokes: [
      { d: 'M-40 -40 L600 -40 L380 900 L-40 900Z', fill: '#34446A' },
      { d: 'M1000 500 L1500 300 L1500 900 L900 900Z', fill: '#3A4A72' },
    ],
  },
};

/** Painted brush-stroke texture. Static SVG, rendered once, never animated. */
export function Paint({ preset, className = '' }: { preset: keyof typeof presets; className?: string }) {
  const id = useId().replace(/:/g, '');
  const p = presets[preset];
  return (
    <svg aria-hidden="true" viewBox="0 0 1440 860" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full rtl:-scale-x-100 ${className}`}>
      <defs>
        <filter id={`p${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency={p.freq} numOctaves={3} seed={p.seed} />
          <feDisplacementMap in="SourceGraphic" scale={p.scale} />
        </filter>
      </defs>
      <g filter={`url(#p${id})`}>
        {p.strokes.map((s, i) => (
          <path key={i} d={s.d} fill={s.fill} opacity={s.opacity ?? 1} />
        ))}
      </g>
    </svg>
  );
}

/** Real photo/video when the slot has a file, painted placeholder otherwise. */
export function Media({ slot, dark = false, label, className = '' }: { slot: MediaSlot | { src: string | null; kind: 'image' | 'video'; alt: string; poster?: string | null }; dark?: boolean; label?: string; className?: string }) {
  if (slot.src) {
    return slot.kind === 'video' ? (
      <video className={`absolute inset-0 h-full w-full object-cover ${className}`} src={slot.src} poster={slot.poster ?? undefined} autoPlay muted loop playsInline preload="metadata" aria-label={slot.alt} />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={`absolute inset-0 h-full w-full object-cover ${className}`} src={slot.src} alt={slot.alt} loading="lazy" decoding="async" />
    );
  }
  return (
    <div role="img" aria-label={slot.alt} className={`absolute inset-0 overflow-hidden ${dark ? 'bg-navy-3' : 'bg-[#CDBFA6]'} ${className}`}>
      <Paint preset={dark ? 'placeholderDark' : 'placeholderLight'} />
      {label ? <span className={`absolute bottom-4 start-4 end-4 text-xs ${dark ? 'text-mist/70' : 'text-navy/55'}`}>{label}</span> : null}
    </div>
  );
}
