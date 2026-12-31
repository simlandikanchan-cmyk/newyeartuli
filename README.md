# Happy New Year, Tuli ♡

A personal, offline-ready New Year keepsake built around your 5 photos, in a candlelit wine-and-gold palette sampled from the images themselves. Every word comes from your own 8-part note.

## Open it
Double-click `index.html` (or serve the folder with any static server). No build step, no dependencies, no account needed — it works offline.

## Make it yours
- `PERSONALIZE` at the top of `app.js` holds `to: "Tuli"`, `from` (the letter sign-off), and `year: "2027"` — these fill every `[data-personalize]` slot in `index.html`.
- The `steps` array in `app.js` controls the opening screen's suspenseful lines.
- `STARTER_WISHES` in `app.js` holds the six "A few little wishes from me" tags.
- Photo captions and the four illustrated memory cards are in `index.html` (marked with `✏️` comments where you might want to tweak wording).
- Optimized photo copies live in `images/opt/*.webp` (your originals are untouched). If you swap a photo, regenerate its WebP or remove the `<source>` line so the original is used.

## What's inside
1. **Opening screen** — flickering flame, drawn line and your opening lines, ending with "Ready, Tuli?" and **Open Your Little Surprise 🌹** (which also starts the gentle music); `skip` or `Esc` skips it.
2. **Rose reveal** — `images/littlerose.jpg` taped as a print onto a full-bleed sheet of warm stationery (ruled lines, paper grain, fold crease, ink text); it comes into focus as you scroll, and tapping it replays the moment. "I know orchids have your heart, but today I picked a rose."
3. **The personal letter** — "Dear Tuli," with your full letter unfolding line by line as you scroll.
4. **Our little memories** — a five-card scrapbook of conversations and small moments, with hand-drawn illustrations, date stamps and Polaroid frames. Click a card to open its full story; the last card is an empty Polaroid with a small rose.
5. **Stuff I love about you** — six taped paper slips ("A Few Things I Adore About You"); tap one to unfold the words underneath.
6. **Our little memories** — four illustrated cards for 04 December, 06 December, Christmas and the moment at church, each with a small hand-drawn scene that animates on tap, plus "A Few Moments Worth Keeping".
7. **A wish for 2027** — a taped writing card and a hanging string of paper wish tags seeded with your six wishes; typing a new one releases a glowing lantern and saves it locally.
8. **Final fireworks + one last little thing** — the artistic "And That's My Little Wish for You..." slip, a "fireworks, one more time" button, and **Save This Little Memory ♡** with Web Share / copy-link support.

## Modern web tech used
Native Web Platform only (zero frameworks/CDN JS): View Transitions API, CSS `@property` + scroll-driven `animation-timeline: view()`, `@supports`, `color`/`clamp` fluid layout, Canvas 2D procedural particles, Web Audio API generative music box, Web Animations API, IntersectionObserver, Web Share API, `<picture>` with WebP + tiny blur-up LQIP placeholders, `localStorage`, and full `prefers-reduced-motion` + keyboard accessibility.
