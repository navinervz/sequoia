# Sequoia Interior Millwork website

Concept 09 "Two Doors". Next.js 15 (static export), Tailwind v4, GSAP. English at `/en/`, Persian (RTL) at `/fa/`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000/en/
npm run build      # static site in ./out, upload anywhere (Vercel, Netlify, any server)
```

## Configure before launch

Create `.env.local` (and the same variables on the host):

```
NEXT_PUBLIC_LEAD_WEBHOOK=https://n8n.example.com/webhook/sequoia-lead
NEXT_PUBLIC_UPLOAD_WEBHOOK=https://n8n.example.com/webhook/sequoia-upload
NEXT_PUBLIC_CHAT_WEBHOOK=https://n8n.example.com/webhook/sequoia-chat
```

Without them the site still works for review: the form shows its thank-you screen and the chat says it is offline.

Edit `content/site.ts`:

- `phone` / `phoneDisplay`: the tracked call number. Hidden everywhere while `null`.
- `media`: door and world photos or videos. Put files in `public/media/` and set `src` (e.g. `/media/door-owner.mp4`). Use short muted loops, 1080p max, H.264, under 4 MB each, plus a `poster` image.
- `comparePairs`: before and after image per category (`/media/compare/kitchens-before.jpg` etc.).

Copy lives in `content/en.ts` and `content/fa.ts`. Every `[bracketed]` value needs confirming with Majid (timelines, price ranges, project names, WCB/insurance).

## Webhook payloads

Lead (`POST` JSON): `lead_id, audience (owner|builder), project, city, contact, contact_type, locale, page, submitted_at`, plus first-touch `utm_*, gclid, fbclid, referrer, landing, first_seen`.

Upload (`POST` multipart): `lead_id` + up to 8 `files`.

Chat (`POST` JSON): `session_id, message, history[{role,text}], locale, audience, page` + attribution. Must answer `{ "reply": "..." }`.

## Deep links for ads

- `/en/?for=owner` opens straight into the homeowner side
- `/en/?for=builder` opens straight into the builder and designer side
- Same on `/fa/`. UTM parameters are kept with the lead.

## Notes

- Doors open with a GSAP clip-path from the exact door rectangle, measured at click time, so it lines up on every screen size.
- Doors sit side by side from 1024px, stacked below. Hover widening only on devices with a mouse.
- Reduced-motion users get an instant switch. Escape or "Change door" returns.
- Privacy page is a draft and must be reviewed before launch.
