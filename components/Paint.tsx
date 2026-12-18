import type { MediaSlot } from '@/content/site';

/** Real photo/video when the slot has a file, a flat tone otherwise. */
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
    <div role="img" aria-label={slot.alt} className={`absolute inset-0 ${dark ? 'bg-navy-2' : 'bg-sand-line'} ${className}`}>
      {label ? <span className={`absolute bottom-4 start-4 end-4 text-xs ${dark ? 'text-mist' : 'text-ink'}`}>{label}</span> : null}
    </div>
  );
}
