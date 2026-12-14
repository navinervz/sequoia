// Business facts and integrations. Anything in [brackets] or null must be confirmed with Majid before launch.
export const site = {
  name: 'Sequoia Interior Millwork',
  legalName: 'Sequoia Interior Millwork Ltd.',
  url: 'https://sequoiainteriors.ca',
  address: {
    street: '608 Belmont St',
    city: 'New Westminster',
    region: 'BC',
    postal: 'V3M 0G8',
    country: 'CA',
  },
  // Tracked call number (Twilio / CallRail). Set before launch; the site hides the phone link while null.
  // Current business line. Swap for the tracked number once it is set up.
  phone: '+17786837900' as string | null,
  phoneDisplay: '(778) 683-7900' as string | null,
  email: 'info@sequoiainteriors.ca',
  instagram: 'https://www.instagram.com/sequoiamillwork/',
  // Webhooks (n8n). Set in .env.local / hosting env.
  leadWebhook: process.env.NEXT_PUBLIC_LEAD_WEBHOOK || '',
  uploadWebhook: process.env.NEXT_PUBLIC_UPLOAD_WEBHOOK || '',
  chatWebhook: process.env.NEXT_PUBLIC_CHAT_WEBHOOK || '',
};

// Photos are real Sequoia jobs (from their Instagram, cropped to remove text and old logos).
// Paths are relative to /en/ and /fa/ so the site works under any folder.
export const M = (f: string) => `../media/${f}`;
export type MediaSlot = { src: string | null; poster?: string | null; kind: 'image' | 'video'; alt: string };
export const media: Record<string, MediaSlot> = {
  doorOwner: { src: M('door-owner.jpg'), kind: 'image', alt: 'Oak panel fireplace wall with marble surround and floating shelves by Sequoia' },
  doorBuilder: { src: M('door-builder.jpg'), kind: 'image', alt: 'Floating stairs with glass rail built by Sequoia' },
  worldOwner: { src: M('fireplace-white-builtins.jpg'), kind: 'image', alt: 'White fireplace surround with built-in cabinets and floating oak shelves' },
  worldBuilder: { src: M('yoga7-reception.jpg'), kind: 'image', alt: 'Curved fluted reception desk built by Sequoia for Yoga 7' },
};

// Photos per category. `before` + `after` gives a drag slider; otherwise `photos` gives a swipeable viewer.
export type CategoryMedia = { before?: string; after?: string; photos?: string[] };
export const comparePairs: Record<string, CategoryMedia> = {
  // Same room, before and after, taken from Sequoia's own renovation videos
  kitchen: { before: M('ba-kitchen-before.jpg'), after: M('ba-kitchen-after.jpg') },
  refinish: { before: M('ba-repaint-before.jpg'), after: M('ba-repaint-after.jpg') },
  remodel: { before: M('ba-remodel-before.jpg'), after: M('ba-remodel-after.jpg') },
  bath: { before: M('ba-bath-before.jpg'), after: M('ba-bath-after.jpg') },
  builtin: { before: M('ba-builtin-before.jpg'), after: M('ba-builtin-after.jpg') },
  commercial: { photos: [M('yoga7-reception.jpg')] },
};

export const gallery = [
  'stairs-floating-glass', 'kitchen-west-van', 'wardrobe-stone', 'vanity-walnut', 'french-doors',
  'stairs-spindles', 'media-wall-dark', 'fireplace-dark', 'wardrobe-sliding', 'builtin-white', 'stairs-elevator',
];
