# Pocket Kingdom — SPEC

Original 718labs game. Client-only PWA, zero build, vanilla JS modules.
Style: Five Dice / Five Letters / Solitaire collection — mobile-first,
responsive, modern, clean, gamey. Mouse/trackpad/touch/pen via unified
Pointer Events (drag primary, tap-tap secondary).

## Game
- 5×5 kingdom, 25 turns. Draft 1 of 3 tiles each turn:
  Farm, Forest, Village, Castle, River, Road, Mine, Shrine (original SVG art).
- Orthogonal adjacency scoring only. Placement points = board-score delta,
  so boosting neighbors counts and is previewed/explained.
- Scoring: Farm +2/Village|River; Forest +2/Forest|Shrine;
  Village +3/Farm +1/Road; Castle 5 +3/Road|Village;
  River +2/River|Farm (+2 chain at 2+ River neighbors);
  Road +2/Road|Castle|Village; Mine 6, 0 beside Village;
  Shrine +4/Forest|River −2/Mine.
- Royal Decree: one scoring twist per full game (doubles, Castles +10,
  Mines worthless).
- Modes: Guided first game (5 tile types, no decree), Daily Kingdom
  (date-seeded identical drafts+decree, streak), Solo, Pass & Play 2–4
  (own kingdoms, same draft offers each round).
- One undo per game, score titles, best/stats, share result, save/restore
  via localStorage. Sounds (WebAudio), themes dark/light/forest.

## Clarity (first-class requirement)
- Plain-language "How it works" at top of page.
- First-run 3-step tutorial overlay (draft → place/preview → fill/title).
- Preview +score badge on every empty square once a tile is chosen/dragged.
- Placement status explains why ("Village +6 — next to 2 Farms, also
  boosts 1 neighbor").
- One-line hint on every draft tile; full How to Play section + dialog
  with tile guide; permanent Install-on-your-phone section.

## PWA
manifest.webmanifest (standalone, 192/512/maskable), sw.js precache +
network-first navigation, skipWaiting/clients.claim, old caches deleted.
Asset version `20261223-pk00001` in index.html, module imports, SW cache —
bump together. Favicons PNG/ICO/Apple-touch. Install button/hint via pwa.js.

## Tests
`npm test` — engine scoring/decree/daily/guided/pass-play/preview/titles,
PWA shell/icons/tutorial/install, drag wiring. `npm run check` syntax.
