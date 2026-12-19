# Bulletin: slideshow viewer + show/hide posters

Date: 2026-12-19 · Branch: `feature/bulletin-slideshow`

## Why

Church feedback: the bulletin should present like Canva slides. Today, tapping a poster opens one
zoomed image; to see the next you close it and tap again. Volunteers also need to take a poster down
for a while without deleting it ("Hide slide"), optionally on a schedule.

## Goals

1. **Slideshow viewer**: tapping any poster opens a full-screen viewer on that poster; prev/next by
   side arrow buttons, swipe (phone), ←/→ keys; counter "3 / 7"; close by X, Esc, or tapping outside the
   poster; whole poster fitted (no cropping) on a dark background; quick slide animation, none under
   `prefers-reduced-motion`; posters shown at original resolution so links/QR codes stay readable.
2. **Show/hide per poster**: an on/off switch that keeps the poster (and its spot on the board);
   optional "show from" / "hide after" dates.
3. **Order**: decided by board position (Chan picked option A). Slides follow reading order
   (top-to-bottom, left-to-right, the existing `sortReadingOrder`), the same order as the phone view.
   Rearranging = dragging a poster on the admin board, as today.
4. **Accessibility**: labelled buttons, alt text per poster, dialog semantics, keyboard-only use.

## Non-goals / anti-goals

- No separate slide-order list (option B, rejected: a second order that can drift from the board).
- No change to the board's look, poster positions, notes, or the phone list layout.
- A hidden poster must never reach the public page's HTML (filter on the server, not just CSS).

## Approaches considered

- **A. Order from board position** — chosen. Nothing new to learn; board and slideshow cannot disagree.
- **B. Explicit numbered list in admin** — rejected (drift, more UI for volunteers).

## Design

### Data (one migration, run before deploy)

`bulletin_items` gains, all applying to both posters and notes:

| column | type | meaning |
|---|---|---|
| `hidden` | `boolean not null default false` | manual off switch |
| `show_from` | `date null` | first day it appears (Korea time, from 00:00) |
| `hide_after` | `date null` | last day it appears (Korea time, through 23:59) |
| `alt_text` | `text null` | poster description for screen readers, ≤ 300 chars |

Dates are calendar days interpreted in `Asia/Seoul`. Old code ignores the new columns, and the layout
POST upserts only the columns it sends, so running the migration before the deploy is safe.

### Visibility

- `isLive(item, now)` in `src/lib/bulletin.ts`: not `hidden`, and today (Seoul) is within
  `show_from..hide_after` when set.
- Public `/bulletin`: `loadBoard` filters to live items on the server (page is already
  `force-dynamic`, so dates take effect without a redeploy).
- Admin: sees everything. Hidden or out-of-schedule items render dimmed (≈35% opacity) with a small
  badge: "Hidden", "Shows from Dec 24", or "Ended Dec 31".
- A hidden poster keeps its x/y, so turning it back on returns it to the same spot. While hidden, the
  public board shows the empty space where it was (expected; the volunteer can drag others over it).

### Admin controls

- Each poster in edit mode gets an **eye button** next to the existing delete button: one tap toggles
  hidden.
- Selecting a poster shows a **poster bar** (like the note format bar): Show/Hide switch,
  "Description (for screen readers)" text box, "Show from" and "Hide after" date pickers with clear
  buttons. Notes get the eye button and dates in their existing format bar.
- Changes take effect on **Save Layout**, like every other board edit. Layout POST validates the new
  fields (boolean, `YYYY-MM-DD` or null, `hide_after ≥ show_from`, alt ≤ 300).

### Slideshow (`BulletinSlideshow.tsx`, replaces `BulletinLightbox.tsx`)

- Slides = live image items in reading order. Notes are not slides. Opening from a poster starts at
  that poster's index; same from the phone list.
- Layout: `fixed inset-0`, `bg-black/90`, poster `max-w-[min(92vw,…)] max-h-[85vh] object-contain`
  using the original Blob URL (`<img>`, not `next/image`). Arrow buttons vertically centred left/right
  (hidden at the ends, no wrap-around), X top-right, counter bottom-centre.
- Navigation: buttons; ←/→ keys; swipe via pointer events (horizontal move > 50px or a fast flick;
  vertical-dominant drags ignored so the page never scrolls behind). Poster follows the finger while
  dragging.
- Animation: horizontal slide, ~250ms ease-out; under `prefers-reduced-motion: reduce` it switches
  instantly. The current grow-from-poster open animation is kept (also skipped for reduced motion).
- Neighbouring posters are preloaded so flipping is instant.
- The existing scroll-wheel/+/- zoom is dropped: it conflicts with swipe, and fitted posters are
  readable. Phone users can still pinch-zoom the page if needed.
- Accessibility: `role="dialog" aria-modal="true" aria-label="Announcement slideshow"`; focus moves to
  the dialog on open, Tab is trapped inside, focus returns to the poster that opened it on close;
  buttons labelled "Previous poster", "Next poster", "Close"; counter is an `aria-live="polite"`
  "Poster 3 of 7"; `<img alt>` = `alt_text` or "Announcement poster 3 of 7". Posters on the board are
  buttons (keyboard-focusable, Enter opens) with the same alt. Body scroll locked while open.

## Constraints

- Local dev and previews share the production Supabase DB: no saving from local/preview without
  asking Chan. Migration runs in the Supabase dashboard (no psql).
- Must work on iPhone Safari, Android Chrome, desktop browsers.
- Typecheck "clean" = no errors in bulletin files (pre-existing errors elsewhere).

## Verification

Playwright on desktop and phone viewport (local dev, port 3001, read-only): open from any poster,
arrows/keys/swipe, ends, counter, Esc/X/backdrop, reduced motion, focus return. After migration +
preview deploy: hide/show and dates round-trip (with Chan's OK to save), then real iPhone Safari check.

## Left to the builder

Exact swipe thresholds, animation curve, badge styling, and how the poster bar sits in the toolbar
area.

## Calls made while building (for Chan's review)

Built before the plan, at Chan's request, so it can be judged by using it. Each line is a call Claude
made that Chan has not confirmed.

1. **Slides are posters only, in board reading order.** Notes stay on the board as headings and are skipped.
2. **No wrap-around.** The arrow disappears at the first/last poster; swiping past the end rubber-bands.
3. **Zoom removed** from the viewer (scroll-wheel and +/−). Posters are shown at full resolution, fitted.
4. **Phone layout:** poster nearly edge to edge; prev/next arrows float over its sides in dark circles
   (vertically centred, away from corner QR codes). Desktop keeps the arrows in the side margins.
5. **Tap outside closes; tapping the poster itself does not** (so a mis-tap while reading doesn't close it).
6. **Opening still grows out of the poster's spot on the board**; closing shrinks back only if you are
   still on the poster you opened. Both are skipped under reduce-motion, and slides switch instantly.
7. **Hide/show and dates work on notes too**, not just posters.
8. **Eye button** shows on the selected item, and stays visible on every hidden item so they are easy
   to find and bring back. Hidden/scheduled items are dimmed with a "Hidden" / "Shows from Jan 5" /
   "Ended Dec 31" badge, only in admin.
9. **Dates are whole days in Korea time**: "Show from Dec 20" = from midnight on Dec 20; "Hide after
   Dec 31" = still visible all of Dec 31. Stored as `date`, not timestamps.
10. **Changes apply on "Save Layout"**, like every other board edit (no instant save from the switch).
11. **Description box is optional.** Empty falls back to "Announcement poster 3 of 7" for screen readers.
12. **Hidden posters are removed on the server** before the page is sent, so they are not in the public
    HTML at all. The layout GET endpoint (public, unused by the app) also returns live items only.
13. **A hidden poster leaves its gap** on the public board (it keeps its spot for when it returns).
14. **Admin is still desktop-only** for editing (unchanged): on a phone the admin page shows the list
    without controls, so the eye button and bar need a computer or tablet in landscape.

## Verified (local, sample posters, no database)

Production secrets were not pulled to this machine (auto mode blocked `vercel env pull`), so checks ran
on a temporary page rendering the real `BulletinBoard` with seven sample posters containing small text
and QR codes. Headless Chrome, desktop 1400×900 and iPhone 13 emulation with real touch events:

- open on the tapped poster with the right counter; ←/→; Next/Previous buttons; disabled at the ends
- swipe left/right, short drag snaps back, fast flick advances, vertical drag ignored
- Esc, X, tapping outside close; tapping the poster doesn't; page scroll restored
- focus moves into the dialog, Tab stays inside, focus returns to the opening poster; Enter opens from
  the keyboard; live region announces "Poster 2 of 5"
- reduce-motion: no transitions, instant switch
- admin: switch toggles, badges, dimming, eye buttons; no console errors anywhere

Not yet verified: against the real board and database (needs the migration + a preview deploy), saving
hidden/date/description fields, real iPhone Safari and Android Chrome.
