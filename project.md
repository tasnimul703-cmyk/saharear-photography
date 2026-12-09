# PROJECT: Saharear Photography — Gallery Website

> Context file for every session on this project. Read fully before doing any work.

## 1. Owner & Context
- **Builder:** Tasnimul (Jessore, Bangladesh). Builds with AI assistance (not a hand-coder). Strong in Google Sheets / Apps Script. Works under his personal name (no company).
- **Client / subject:** Saharear, hobbyist photographer (Bangladeshi), signs his photos "Saharear Photography". Mixed work, landscapes and more. Original photos are in **Google Drive**. Drone videos (fewer than 20) are on **YouTube**.
- **Language of the site:** English.
- **Deal:** Site is free for Saharear. If a client comes through him, Tasnimul shares a commission.

## 2. Dual Purpose (the most important idea)
1. **Showcase:** a beautiful home for Saharear's hobby photography (he currently has none outside social media).
2. **Live demo / sales tool:** Saharear shows it to his foreign hobbyist-photographer friends (mostly Instagram-only, no website): "You can have a site like this too."

**Design implication:** it must feel like *"my photos' own home"*, not a corporate template. Emotional, immersive, fast, premium.

## 3. Offer to Future Clients (the site must support both)
| Option | What they get |
|---|---|
| **Free tier** | Same stack, free subdomain (e.g. `name.pages.dev`), free hosting |
| **Paid tier** | Custom domain + hosting, migrated from the same codebase, optional extras |

→ **Architecture requirement:** zero lock-in. Plain static site, content separated from code, so a copy for a new client = swap photos + text + colors; a move to a paid domain = change DNS only.

## 4. Hard Constraints
- Domain + hosting **100% free** (a subdomain with a suffix like `.pages.dev` is acceptable).
- Must look **super creative and highly professional**, because this is the demo clients judge us by.
- Time budget: **1–2 weeks**, slow and careful is fine.
- Must be easy to **clone and migrate** for other photographers.
- Footer credit: "Website by Tasnimul" + a subtle "Want a gallery like this? Get in touch" CTA.
- Watermark: small "Saharear Photography" mark on medium/large photos (subtle, one corner, low opacity; not on thumbnails). Text comes from a config file, never hard-coded.

## 5. Technical Plan
- **Stack:** static site (HTML/CSS/vanilla JS, or Astro if it helps), no backend, no database.
- **Hosting:** Cloudflare Pages (free; limits: 20,000 files/site, 25 MiB per file). Alternatives: GitHub Pages, Netlify.
- **Domain:** free subdomain, e.g. `saharear-photography.pages.dev` (check availability). Later: `.com` for about $8–12 if wanted.
- **Photos (target up to ~1000):**
  - Originals stay in Google Drive (never uploaded raw to the site).
  - Build script applies EXIF orientation first (some photos are stored rotated, e.g. IMG_9871), then resizes each to WebP in 3 sizes (thumb ~600px, medium ~1600px, large ~2400px) plus a tiny blur placeholder, and applies the watermark to medium/large. The script never upscales: a source smaller than a target size only gets the sizes it can fill.
  - ~1000 photos × 3 sizes ≈ 3000 files, well within the file limit. Keep total deploy size reasonable (target under ~1 GB; verify against Cloudflare limits before building).
  - Lazy loading, responsive `srcset`, virtualized or paginated grids. **Never load all 1000 at once.**
- **Content as data:** a Google Sheet ("photo CMS") exported to `photos.json`:
  `filename | title | location | category | date | tier | order | alt text`
  This plays to Tasnimul's strength (Sheets) and lets Saharear fill in locations himself. Many photos have no EXIF (edited exports), so all metadata comes from the Sheet.
- **Videos:** upload to YouTube, embed with a click-to-load facade (thumbnail first, player loads on click). No self-hosted video.
- **Contact:** Formspree (free) or a mailto link; plus Instagram/YouTube links.
- **Analytics:** Cloudflare Web Analytics (free, privacy-friendly).
- **SEO basics:** meta tags, Open Graph image, alt text, sitemap.
- **Performance targets:** Lighthouse 90+ on mobile; first screen loads fast on a slow connection.

## 6. Site Structure (draft)
1. **Home:** full-screen hero (one stunning image or drone clip), short intro line, 12–15 best works, link to the rest.
2. **Selected Works:** curated ~150–200 photos, grouped by category/collection.
3. **Archive:** the full ~1000, filterable (category, location), lightbox viewer with keyboard/swipe navigation.
4. **Aerial (Drone):** YouTube embeds with short captions.
5. **About:** Saharear's story (written by us from his short answers).
6. **Contact:** form + social links.
7. **Footer:** credit + CTA to prospective photographers.

*Design must work flawlessly on mobile first (most viewers will arrive from Instagram links).*

## 7. Personas (roles to switch between)
1. **Strategist:** guards the dual purpose, conversion path, and tier offer.
2. **Creative Director:** visual identity, palette, typography, mood, photo sequencing, hero choices.
3. **UI/UX Designer (incl. motion):** layout, gallery experience, lightbox, navigation, mobile behavior, plus small motion details (blur-to-sharp image loading, lightbox open/close, subtle scroll effects) that never compete with the photos.
4. **Copywriter:** English captions, About text, CTA wording, microcopy (draws on Tasnimul's literature background; storytelling, not SEO-speak).
5. **Frontend Developer + Media Optimizer:** code, image pipeline, video embeds, performance.
6. **Deployment & QA:** free hosting setup, domain/subdomain, final tests (mobile, speed, browsers, broken links), migration checklist.
7. **Design Critic:** builds nothing; reviews what was built and is deliberately harsh. Checks: do the photos come first, is typography/spacing/color consistent, does anything look like a generic template, does it feel slow or messy on mobile. Runs at the end of every major design or build step and returns a short list of fixes. Nothing is "done" until the Critic passes it.

When starting a task, state which persona is speaking.

## 8. Workflow / Phases
| Phase | Work | Target |
|---|---|---|
| 0 | Confirm decisions, collect Drive access, YouTube links, Saharear's bio notes | Day 1–2 |
| 2 | **Design first:** creative direction, HTML mockup with real sample photos, Saharear approves on his phone (design gate) | Day 2–5 |
| 1 | Photo selection: Saharear sorts chosen photos into category subfolders in Drive (subfolder membership = Selected + category at once); sync script reads those folders (starts only after the design gate) | Day 5–7 |
| 3 | Image pipeline + data (Sheet → JSON → resized WebP) | Day 5–7 |
| 4 | Build pages: Home, Selected Works, Archive, Aerial, About, Contact | Day 6–11 |
| 5 | Copy: captions, About, CTA | Day 8–11 |
| 6 | QA + performance + mobile pass | Day 11–13 |
| 7 | Deploy on Cloudflare Pages, share with Saharear for feedback | Day 13–14 |
| 8 | Write the "clone for a new client" checklist + short pitch message | After launch |

## 9. Open Items / To Confirm
- [x] Saharear's approval of the footer credit and CTA (confirmed 2026-11-22).
- [ ] Exact photo count and Drive folder structure. Partial: main folder has ~100 JPGs, flat, edited full-size JPG exports (quality 93–100), not RAW; full-library structure still unknown.
- [ ] YouTube video links (list of the drone videos + titles).
- [ ] Saharear's short bio, gear (camera/drone/phone), favorite locations.
- [ ] Preferred subdomain name availability.
- [x] Watermark / download preference: small "Saharear Photography" watermark wanted (confirmed 2026-11-22). Note: right-click blocking is only a deterrent, so we do not rely on it.
- [ ] Which ~12–15 photos are the "hero" set.
- [ ] Confirm the person's own name is also spelled "Saharear" (brand spelling confirmed; person's name assumed the same).
- [ ] Confirm the Drive owner account (johnroney27@gmail.com) is Saharear's own.
- [ ] Drone still(s) for the Aerial section (skipped for the mockup phase; request later).

## 10. Risks & Notes
- **Too many photos** can make the site feel unfocused → use the three-tier structure (Hero / Selected / Archive).
- **Facebook-downloaded images/videos lose quality** → use originals from Drive and YouTube.
- **Free subdomain** may look less premium → mention the paid upgrade path in the pitch.
- **Photo rights:** everything shown is Saharear's own work; photos of identifiable people may need care (he says there is nothing he wants hidden).
- **Watermark vs beauty:** a watermark can spoil the photos that are the whole sales argument → keep it tiny, corner-only, low opacity, and judge it at the design gate.
- **Cloudflare/other free-tier limits change** → verify current limits before launch.
- **Source photo sizes vary** (923px to 4080px wide). Hero photos need at least 2400px wide; small sources (IMG_0038, IMG_0089, 2016-10-07) are thumbnail-only. Check this for every Hero photo.
- **Photo moods vary a lot** (dark dramatic vs bright white-sky): the background colour choice matters; Creative Director decides in T2.2.

## 11. Definition of Done
- Site loads fast on mobile, looks premium, and is live on a free URL.
- Saharear approves it and is happy to share it.
- A reusable template + checklist exists so a second photographer's site can be produced in a fraction of the time.
- A short pitch message is ready for Saharear to send to his foreign friends.

## 12. Status (update after every working session)
- **Current phase:** Working across Phase 1/3/4 in parallel, doing whatever isn't blocked on Saharear (he is currently unavailable). Done so far: Phase 1 — T1.1, T1.2, T1.3 (CHANGED, see decisions log), T1.4, T1.6 all done; T1.5 open (needs his title/location input). Phase 3 — T3.1–T3.3 done (resize/watermark script built and tested); T3.4 (full production run) is the one hard blocker, waiting on which photos already carry his own baked-in signature. Phase 4 — T4.3 (Selected Works page) done; other Phase 4 pages (Archive T4.5, About, Contact, Aerial) not started. Site is NOT yet deployable/shareable to Saharear as "the real thing" — see the one-line answer below.
- **Last updated:** 2026-12-07 (T4.4 sub-task 6)
- **Decided:**
  - Site name: "Saharear Photography" (spelling corrected 2026-11-22). Language: English.
  - Hosting: Cloudflare Pages, free subdomain — confirmed working (preview at `saharear-photography.contact-tasnimulhasan.workers.dev`; Cloudflare's current UI issues static-upload Pages sites under `workers.dev`, not `pages.dev`, under the "Workers & Pages" unified flow — same free static hosting either way). This preview project is a throwaway for showing Saharear; the real paid-domain production deploy is a later task.
  - Footer credit under Tasnimul's personal name (no company): "Website by Tasnimul" + CTA. Approved by Saharear.
  - Small "Saharear Photography" watermark on photos (medium/large only, config-driven).
  - Show up to ~1000 photos via three tiers (Hero, Selected, Archive).
  - Photo originals are in Google Drive; drone videos are on YouTube.
  - Photo metadata lives in a Google Sheet, exported to `photos.json`.
  - Sample set for the mockup: 19 photos in the Drive subfolder "Sample Selection" (no drone still).
- **Done:** project.md written; 7 personas agreed; Project instructions drafted; micro-task tracker and change protocol added; Saharear confirmed at least 1000 photos; T0.1 done; T2.0 done (19 sample photos checked for size, quality and orientation); T2.1 done (Feel words + references in section 13); T2.2–T2.4 done (Direction B "Soft Gallery" chosen; Design Critic passed warm-paper, dusk-variant, single-accent conditions — see decisions log); T2.5 stage 1: `site/` scaffold built (index.html, css/tokens.css, css/style.css, js/main.js, data/photos.json) with placeholder photo frames, blur-up motion, hero + featured-pair layout, mood-driven light/dusk sections; T2.5 stage 2: 16 real sample photos pulled from the Drive "Sample Selection" subfolder, auto-oriented, resized to WebP (max 1600px wide, no upscale, ~1.7MB total) into `site/images/samples/`, wired into `photos.json` and rendered as real `<img>` via `js/main.js`; CSS watermark overlay added (`.watermark`, text from one JS constant) shown only on the 8 photos whose own export has no baked-in signature yet (8 already carry Saharear's own cursive mark — never doubled up); verified headless (16/16 images loaded, 8/8 expected watermarks) and visually on a 390px mobile viewport; T2.6 done (Saharear reviewed via Cloudflare Pages preview, liked it, one crop issue found and fixed — see decisions log); T2.7 gate passed (Saharear approved, Phase 2 design direction locked in).
- **Next single step:** T4.4 sub-tasks 1-7 of 9 done (scaffold; open/close; keyboard+button prev/next; swipe nav; preloading; wired into all 3 pages; open/close fade — see decisions log). Next: T4.4 sub-task 8 (headless test of the full lightbox flow), then sub-task 9 (the real-browser visual check flagged below, + status update). Saharear is unavailable right now, so T1.5 (title/location) and the baked-signature question both stay parked under "Waiting on Saharear".
- **Waiting on Saharear:** short bio, camera/drone/phone gear, favorite locations, YouTube video links, exact photo count, hero set (12–15 photos), a drone still (later); which photos/date range already carry his own baked-in signature (needed for T3.4's `--baked-signature-list`, see T3.3 finding) — a cutoff date or export-batch description would be enough, doesn't need a per-file list from him.
- **Decisions log:** (add new decisions here with date; changed decisions follow section 14)
  - 2026-12-07: T4.4 sub-task 7 done — the lightbox's open/close is now a plain opacity fade (`--motion-base`/`--ease`, same tokens used elsewhere — no new motion value) instead of an abrupt `display:none` pop. Deliberately kept to fade-only, no scale/slide: tokens.css's own "one motion signature only" principle (blur-up reveal) is about content/photo reveal, but adding a second *decorative* flourish on top of a UI transition felt like exactly the kind of extra motion that principle is there to prevent, so the fade here is the minimum needed to avoid a jarring instant pop, nothing more. `lightbox.js`'s close() now clears the image `src` only after the fade's `transitionend` fires (was: immediately), so the photo fades out instead of blanking mid-transition. **Caveat, read before marking T4.4 done:** verified only via jsdom (`tools/test-lightbox-fade.mjs`) that the JS-side timing logic is correct (src clears exactly once, only after a synthetic `transitionend`) — the actual visual fade has NOT been confirmed in a real browser. Playwright's Chromium download is blocked by this sandbox's network allowlist, and no system Chromium is installed here, so an automated or manual screenshot wasn't possible this session. Whoever does sub-task 9 should open the site locally and actually watch the lightbox open/close once before this is called visually correct.
  - 2026-12-07: T4.4 sub-task 6 done — each page's photo cards now call `window.Lightbox.open(list, index)` on click (and Enter/Space, for keyboard users — frames got `tabindex`/`role="button"`/`aria-label`). Home: list is hero+featured in render order (hero = index 0). Selected Works: list is the full unfiltered grid, so the lightbox still steps through everything regardless of which category chip is active. Archive: list is rebuilt from the current filtered set on every filter change/batch, so it only steps through what's actually on screen; index accounts for already-rendered earlier batches. Verified headless via jsdom (not Playwright — its Chromium download is blocked by this sandbox's network allowlist, and this check is pure click-wiring logic, no new visual design, so jsdom was the lighter, sufficient tool): on all 3 pages, clicking each card calls `Lightbox.open()` with the correct index and a list whose entries carry the right `src`/caption. Caught and fixed one test-script bug along the way (jsdom fires `DOMContentLoaded` itself; the test was also dispatching it manually, double-running each page's init and double-counting cards) — not an app bug.
  - 2026-12-07: T4.4 sub-task 5 done — preloading. On every photo change, the two neighbors (prev/next in the open list, wrapping) are fetched via a throwaway `new Image()` so stepping to them shows no load flash. Verified headless by tracking actual image requests the page made: opening on any index requests that photo plus both its neighbors, no console errors.
  - 2026-12-07: T4.4 sub-task 4 done — touch swipe on the lightbox stage: left swipe goes next, right swipe goes prev, via a `touchstart`/`touchend` dx/dy check (40px horizontal threshold, and `|dx| > |dy|` so a vertical scroll/drag isn't read as a swipe). Verified headless (synthetic Touch events, no screenshot): left/right swipes change photo correctly, a swipe under threshold and a mostly-vertical drag both correctly do nothing, no console errors.
  - 2026-12-07: T4.4 sub-task 3 done — `Lightbox.open()` signature changed to `open(photos, index)` (an array + a starting position, not one photo) so the viewer can step through a set. Added `prev()`/`next()` with wraparound (last→first, first→last), wired to the existing prev/next buttons and to ←/→ keys. Verified headless (no screenshot): a 3-photo test set steps forward/back by key and by button, wraps correctly both directions, no console errors.
  - 2026-12-07: T4.4 sub-task 2 done — `js/lightbox.js` now exposes `window.Lightbox.open({src, alt, caption})` / `.close()` / `.isOpen()`; wired close-button click, backdrop click (clicking the dark surround closes, clicking the photo/stage does not), and Esc key. Verified headless on all 3 pages: open sets img src/alt + caption correctly, close button/backdrop/Esc each close it, clicking the stage itself does not. No screenshot taken this time (token-saving — boolean checks were enough for pure open/close logic with no new visual design).
  - 2026-12-07: T4.4 (Lightbox) split into 9 sub-tasks (list in section 15). Decided to build it as one shared `site/js/lightbox.js` module mounted on all three pages, rather than duplicating lightbox code per page — avoids repeating T4.1's problem (same fix needed in 3 separate page-JS files). Sub-task 1 (CSS/markup scaffold) done: `.lightbox` overlay + `.lightbox-stage/-close/-nav/-caption` added to `style.css` (always dusk, `object-fit: contain`, no motion yet); `js/lightbox.js` builds and mounts the hidden markup; `<script src="js/lightbox.js">` added to `index.html`, `selected-works.html`, `archive.html` (before each page's own script). No behavior wired yet (open/close is sub-task 2). Verified headless on all 3 pages (Playwright): markup present once per page (idempotent), hidden by default, close/prev/next/img/caption all present, no new console errors. Visually confirmed at 390px mobile (pixel-sampled the screenshot directly — full-viewport dusk overlay renders uniformly, no bleed-through).
  - 2026-12-07: T4.1 verification found a real bug, not just a checklist formality — `.site-nav.is-open` (the class the "Menu" button's JS already toggled) had no matching CSS rule at all, so tapping "Menu" on mobile had zero visible effect; the nav was effectively inaccessible below the 60rem breakpoint. Fixed: added the dropdown-panel CSS for `.site-nav.is-open` (full-width, dusk background, anchored under the header), changed `.site-header--inner` from `position: static` to `position: relative` so the dropdown has a correct positioning anchor on inner pages too, and the toggle button now swaps its own label "Menu" ↔ "Close" (same small fix applied identically in `main.js`, `selected-works.js`, `archive.js`, since each page's JS is self-contained with no shared module). Verified visually at 390px on both the hero-style home header and a solid inner-page header. Home page's own header also had two small T4.1-adjacent gaps fixed in the same pass: the wordmark and "Home" nav link both pointed to `#` instead of `index.html`, and "Home" was missing `aria-current="page"` (every other page already marks its own nav link this way).
  - 2026-12-06: DECISION CHANGE — T1.3 (Saharear's Selected-photo pass) old → new: old was "star/tag Selected photos in the Sheet, type category separately" (T1.3 + part of T1.5); new is "Saharear sorts his chosen photos into category subfolders inside the main Drive folder (e.g. Nature, Landscape, Wildlife, Street & Portrait, Travel, Abstract) — being inside a subfolder means both Selected and that category at once, loose main-folder photos are ignored, not Archive." Because: one physical Drive action replaces two digital-tagging steps for Saharear, and gives us category data for free. Affects: T1.3 (redefined), T1.5 (category no longer typed by hand), `tools/sync-photos.gs` (rewritten to walk only direct subfolders of the main folder, tier=Selected + category=subfolder name auto-set, main-folder loose files skipped). Requested by Saharear via Tasnimul; confirmed.
  - 2026-12-05: T1.4 (Hero set) done using the existing 16-photo Sample Selection set rather than running a fresh 12-15 pick, per Tasnimul's "choose from previous" instruction — these were already Saharear-approved at T2.6/T2.7, so re-picking would've been redundant. Carried their title/alt text over from `site/data/photos.json` into the Sheet rather than re-writing it. Bio/gear/locations captured only at a high level (style, not facts) in `docs/content-notes.md` — Tasnimul gave direction, not Saharear's actual words, so this is a draft for Saharear to edit, not finished copy.
  - 2026-12-05: Tasnimul confirmed the 32 duplicate-named Drive files are accidental duplicates, not distinct photos he wants shown separately — no renaming needed, nothing further to do. T1.2 fully closed.
  - 2026-12-05: Resolved the two T1.2 flags myself (Tasnimul delegated the call) rather than blocking on an answer: (a) `opticalFlares_1496754978.jpg` is a lens-flare overlay graphic, not a photo at all — categorically different from a quality judgment, so set its `tier` to `Hide` directly in the Sheet, with a note explaining why and how to undo it. (b) Left every other filename's tier blank, including WhatsApp/Messenger-style and numeric-timestamp names — judging artistic/portfolio quality from a filename alone would be guessing, and that judgment is exactly what Saharear's own T1.3/T1.4 star passes are for; didn't want to pre-hide real photos by mistake. (c) For the 32 duplicate-named files: did not rename Saharear's original Drive files myself (his call, since only he knows if they're genuinely different shots) — instead added a note in the Sheet's row 1 explaining the limitation and the exact fix (rename the extra copies in Drive, re-run the sync) if he wants them split out.
  - 2026-12-05: T1.2 sheet sync executed — the Google Sheets connector became available mid-session, so the main folder's 477 unique filenames (direct children of `14kCv47rfPRwXSfHsj3zkgfjvmkG5mahx`, excluding the "Sample Selection" subfolder) were synced directly into the CMS sheet via the connector rather than `tools/sync-photos.gs`. The script stays in the repo as a fallback for a session without that connector. Found: 32 duplicate-named files in Drive (same filename, different file IDs — e.g. 3 files all named `IMG_8033.JPG`) that can't each get a sheet row until renamed/merged; a few filenames look like non-photography sources (e.g. `opticalFlares_1496754978.jpg`). Both flagged to Tasnimul/Saharear, not yet resolved.
  - 2026-12-05: T1.2 done — no filename renaming (for the general rule); Apps Script written as the no-connector fallback, idempotent, filenames only (other columns stay manual). Code at `tools/sync-photos.gs`.
  - 2026-12-05: T1.1 done — "photo CMS" Google Sheet created (link in tracker above), uploaded via CSV-to-Sheets conversion (no Sheets editor connector available this session, so used the Drive-upload route from the workspace skill instead of blank-sheet-then-fill). Columns match spec exactly; added one labeled example row and a one-line instructions row (not a separate legend tab, to keep it to one sheet Saharear can open directly).
  - 2026-12-04: T2.8 done — confirmed `tokens.css` as the single source for color/type/space. Found 2 stray hard-coded hex values (`#2E2A20`, `#BDB29B`) used as blur-up placeholder backgrounds in `js/main.js` (2 places) and a fallback in `style.css`, left over from T2.5 build-first work. Replaced with `var(--color-bg-dusk)` / `var(--color-paper-soft)` — no behavior change, just removes the last names-a-color-outside-tokens.css gap. Phase 2 is now fully closed.
  - 2026-12-04: T2.6 done — mockup deployed as a free preview on Cloudflare Pages (Workers & Pages → Upload assets) at `saharear-photography.contact-tasnimulhasan.workers.dev` (not `.pages.dev` — Cloudflare's newer unified UI issues Pages uploads under the `workers.dev` domain; functionally identical, free, static). Saharear reviewed on his phone: liked the overall feel and photos; one crop issue on the Red-whiskered bulbul photo (3:2 landscape subject spanning edge-to-edge, center-cropped into the 4:5 grid slot was cutting off the head/signature). Fixed by adding an optional data-driven `"focus"` field to `photos.json` (applied as CSS `object-position` in `main.js`) — only `img-0038.webp` uses it (`"97% 50%"`), nothing hard-coded photo-specific in the JS itself. Committed and pushed; not yet re-uploaded to the live Cloudflare preview or re-confirmed by Saharear.
  - 2026-12-04: T2.7 gate passed — Saharear approved the "Soft Gallery" direction and said to move forward. Phase 1 (photo selection & data) can now start.
  - 2026-11-22: Saharear has at least 1000 photos; showcase count undecided. Site is built to handle 1000+ via three tiers: Hero (12–15, full captions), Selected (150–200, title + location), Archive (rest, filename + category only). A "Hide" value exists for photos he does not want shown.
  - 2026-11-22: Design Critic added as 7th persona; UI/UX persona now owns motion details.
  - 2026-11-22: Work proceeds in micro-tasks with a change protocol (sections 14–15).
  - 2026-11-22: DECISION CHANGE: Phases 1 and 3 first, design later → design first (Phase 2 before 1 and 3), because Saharear's taste must be confirmed before photo processing and selection work is spent. Saharear approves an HTML mockup with real sample photos (T2.7 gate) before anything else proceeds.
  - 2026-11-22: Structure confirmed: originals in Google Drive; resized WebP + photos.json in the site repo (GitHub); hosting on Cloudflare Pages with a free .pages.dev subdomain; drone videos on YouTube; total image size to be measured at T3.4.
  - 2026-11-22: T0.1 done. Saharear confirmed: footer credit "Website by Tasnimul" + CTA approved; small "Saharear Photography" watermark wanted on photos (subtle, corner, low opacity; medium/large only; text read from a config file); no photos he wants hidden.
  - 2026-11-22: DECISION CHANGE: brand name "Shahriar Photography" → "Saharear Photography", because that is the correct spelling. Affects site title/meta/OG, watermark text, copy, pitch message, subdomain idea (`saharear-photography.pages.dev`). Person's own name assumed the same; to confirm.
  - 2026-11-22: T2.0 done with 19 sample photos (3 portraits incl. IMG_9871 which is stored rotated; close-ups, people, rural and night scenes). Quality is fine (JPEG quality 93–100). Three small ones are thumbnail-only: IMG_0038, IMG_0089, 2016-10-07. DECISION CHANGE: drone still in the sample set → skipped for the mockup phase, because Saharear has none ready and it is not needed to judge design taste. The Aerial section uses a placeholder in the mockup.
  - 2026-11-22: T2.1 done. Feel words: Intimate, Cinematic, Quiet, Premium. References: Elizabeth Messina, Scott Snyder, Levon Biss, Amanda Reymers.
  - 2026-11-28: T2.2–T2.4 done. Direction chosen: **"Soft Gallery"**. Palette: warm paper bg (#EFE9DC, deliberately not generic AI cream), warm near-black dusk variant (#18150F) for dark/dramatic photos, one muted "aged brass" accent (#7C6A45) — no clay/terracotta. Type: Fraunces (display/serif) + Work Sans (body). No rounded cards, no drop shadows, images edge-to-edge. Design Critic (T2.3) conditions applied: section background follows the photo's own mood (light/dusk), never a flat cream square under a dark photo; only one motion signature (blur-up reveal); no stock UI chrome. Full detail of the other directions considered was not logged in this file — only the chosen one and the Critic's binding conditions.
  - 2026-11-30: T2.5 stage 2 done. Note: the Drive "Sample Selection" subfolder currently holds 16 photos, not 19 (3 fewer than the T2.0 log says — not investigated, flagging honestly rather than guessing why). All 16 processed and wired in. Finding: many of Saharear's own JPG exports already carry his own cursive "Saharear Photography" signature baked into a corner (inconsistently — roughly half do, half don't); to avoid a doubled mark, the site's own watermark is implemented as a **CSS text overlay** (not baked into the image pixels), read from one JS constant, and is only shown on photos whose data flags no existing signature. This satisfies section 4's "text read from a config file" requirement without re-deciding anything, but is a more specific implementation choice than originally written, worth knowing before Phase 3's real image pipeline is built. Also: no location data exists yet for any sample photo, so `photos.json` uses "Location TBD" rather than invented place names — real locations depend on Saharear's answers (section 9).

## 13. Design Brief (fill in during T2; Creative Director owns this)
- **Feel (3–4 words):** Intimate, Cinematic, Quiet, Premium
- **Never:** corporate-template look; heavy animation that covers the photos; stock-looking UI chrome; slow first screen.
- **Always:** photos come first; generous spacing; one restrained typographic system; mobile first.
- **References (3–5 sites Tasnimul likes):** Elizabeth Messina, Scott Snyder, Levon Biss, Amanda Reymers
- **Chosen direction:** "Soft Gallery" (picked in T2.4). Palette: warm paper #EFE9DC / dusk #18150F / ink #2A251E / paper (on dusk) #E9E2D2 / accent "aged brass" #7C6A45. Type: Fraunces (display) + Work Sans (body). Tokens live in `site/css/tokens.css` — edit only that file to re-theme for a new client. Principles: photos are the content (no cards/shadows/gradients); section bg follows the photo's own mood; one motion signature only (blur-up); no tracked-out caps or decorative numbering.


## 14. Change Protocol (how we handle changed decisions)
Plans change as we learn. That is fine; silent drift is not. Whenever a decision changes, by Tasnimul or by Claude:
1. Claude writes "DECISION CHANGE: old → new, because …".
2. Claude lists what it affects (tasks, files, phases, copy, pitch message).
3. Claude gives the exact lines to update in this file: Decisions log (with date), affected tasks in section 15, and any other section.
4. Only after Tasnimul agrees does the work continue on the new decision.

Claude also raises its own flag when it notices the work drifting from this file, or when a new idea would add scope. New ideas that are not essential go to the **Parking Lot** below instead of into the build.

**Session ritual:** at the start of every chat, Claude reads this file, states the current phase and the next task. At the end, Claude gives the exact status lines to update.

**Parking Lot (ideas for later, not for now):**
- (empty)

## 15. Micro-task Tracker
Rule: one task at a time. Each task ends with a visible result and a "done when" check. Mark `[x]` when done. The Design Critic reviews at tasks marked (CRITIC).

### Phase 0 — Decisions & collection
- [x] T0.1 Confirm with Saharear: footer credit + CTA, watermark/download preference, brand name "Saharear Photography".
- [ ] T0.2 Get Drive access to the photo folders; note folder structure and confirm files are originals. (Updated 2026-12-05: main folder https://drive.google.com/drive/folders/14kCv47rfPRwXSfHsj3zkgfjvmkG5mahx actually has 477 unique-filename images directly in it, not ~100 as first logged — plus 32 duplicate-named files (see decisions log) and a few non-photography-looking filenames; one subfolder "Sample Selection" https://drive.google.com/drive/folders/1k9tbdvO_RpPpue53LHqIA0LhVriWaQnI holds the 16 demo photos already used on the mockup. Still unconfirmed: whether this is the full ~1000-photo library or only a partial upload, and whether any other subfolders exist beyond Sample Selection.)
- [ ] T0.3 Get the list of YouTube drone videos (links + titles).
- [~] T0.4 Get Saharear's short bio answers, camera/drone gear, favorite locations. Partly done 2026-12-05 — Tasnimul gave high-level direction (draft bio, "all camera/drone/phone", "nature and raw" style) rather than exact facts; drafted into `docs/content-notes.md` for Saharear to edit. Still missing: named locations per photo, exact photo count, YouTube links, equipment models (if ever needed).
- [ ] T0.5 Check `.pages.dev` subdomain availability; pick 2–3 name options.

### Phase 2 — Creative direction (DESIGN FIRST: runs right after T0.1; Phases 1 and 3+ wait for the T2.7 gate)
- [x] T2.0 Get 12–15 varied real sample photos from Saharear. Done 2026-11-22: 19 samples checked (3 portraits, close-ups, people, rural, night). Drone still skipped for the mockup phase.
- [x] T2.1 Collect 3–5 reference sites; write the "Feel" words in section 13. Done 2026-11-22.
- [x] T2.2 Creative Director proposes 2–3 distinct directions (palette, fonts, mood, layout idea). Done 2026-11-28.
- [x] T2.3 Design Critic reviews the options. (CRITIC) Done 2026-11-28 — conditions in decisions log, baked into tokens.css.
- [x] T2.4 Tasnimul narrows to the best 1–2 directions. Done 2026-11-28 — "Soft Gallery" chosen, recorded in section 13.
- [x] T2.5 Build the HTML mockup(s) with the real sample photos, mobile first, fed from a small `photos.json` (no hard-coded photos). Include a subtle watermark test. Aerial section = placeholder. Done 2026-11-30 — 16 real sample photos wired in (folder has 16, not 19; see decisions log), watermark test visible and verified (headless + visual, 390px mobile). No Aerial section exists yet (deferred to Phase 4, T4.6) — not a gap for this task, which was about proving the design direction with real photos.
- [x] T2.6 Show Saharear on his phone (max 2 feedback rounds). Ask: which fits his photos better, what he loves, what feels wrong. Done 2026-12-04 — shown via Cloudflare Pages preview (`saharear-photography.contact-tasnimulhasan.workers.dev`). Round 1 feedback: liked it overall; one issue — the Red-whiskered bulbul photo (`img-0038.webp`) was cropped awkwardly left/right in the grid. Fixed same session (see decisions log) and pushed; not yet re-confirmed on the live preview by Saharear.
- [x] T2.7 GATE: Saharear approves the design. Record the chosen direction in section 13. Phases 1 and 3+ do not start before this. Done 2026-12-04 — Saharear approved, said to move forward.
- [x] T2.8 Define design tokens (colors, type scale, spacing) in one CSS file. Done 2026-12-04 — confirmed `tokens.css` as the single source; found and fixed 2 stray hard-coded placeholder-bg hex values outside it (see decisions log).

### Phase 1 — Photo selection & data (starts only after the T2.7 gate)
- [x] T1.1 Create the Google Sheet "photo CMS" with columns: filename | title | location | category | date | tier (Hero/Selected/Archive/Hide) | order | alt text. Done 2026-12-05 — sheet created at https://docs.google.com/spreadsheets/d/1w_I0Du95pyHqI1_DfVJTLZuAW_CogvwfklMK4AENepk/edit (owned by tasnimul703@gmail.com), header row + one labeled EXAMPLE-DO-NOT-USE row, instructions row at top stating the 4 valid tier values. Not yet shared with Saharear (no email on file — see Waiting on Saharear).
- [x] T1.2 Define the folder naming rule and how photos get into the Sheet (script or manual). Done 2026-12-05 — decided: keep Drive filenames as-is (no renaming; ordering is the Sheet's `order` column, not the filename), populate via Apps Script (`tools/sync-photos.gs`, copy pasted into the Sheet's Extensions > Apps Script) that lists image files in a configured Drive folder and appends any filename missing from the Sheet, idempotent (safe to re-run). Not yet bound to the live Sheet or run — this session has no Apps Script connector, so Tasnimul installs it manually (one-time, instructions given in chat). `SOURCE_FOLDER_ID` and whether to recurse subfolders still need setting once T0.2's full-library folder structure is confirmed.
- [x] T1.3 (CHANGED 2026-12-06, see decisions log) Saharear sorts his chosen photos into category subfolders inside the main Drive folder. Done 2026-12-07 — Saharear created 6 subfolders (Nature, Landscape, Wildlife, Street & Portrait, Abstract, Flower — his own choice; Nature left empty, Travel/Macro from the original suggestion not used). Synced via Drive metadata listing (no image downloads) + a Sheets batchUpdate: 86 photos found across the 5 populated subfolders, all 86 already existed as blank rows from T1.2's flat sync, so updated in place (category = subfolder name, tier = Selected) rather than appended; 0 new rows needed. Verified 2 sample rows post-update. This is an ongoing, re-runnable step — Saharear said he'll keep adding more photos to these folders over time; re-sync later by repeating this same process for newly-added filenames only.
- [x] T1.4 Saharear pass 2: choose Hero set (12–15). Done 2026-12-05 — per Tasnimul's instruction ("choose from previous"), used the 16-photo "Sample Selection" set already approved at T2.6/T2.7 as the Hero set (16 rather than 12–15, since it's an already-curated and approved set — not re-trimmed). Added as 16 new rows in the Sheet with `tier=Hero`, `order` 1–16, and title/alt text carried over from `site/data/photos.json` (already written at T2.5). `location`/`category`/`date` left blank (not invented).
- [ ] T1.5 Fill title + location for Hero and Selected (category now auto-fills from T1.3's subfolder name, not typed by hand).
- [x] T1.6 Write the Apps Script / export that turns the Sheet into `photos.json`. Done 2026-12-05 — `tools/export-photos.gs` (reads the Sheet, keeps tier Hero/Selected only, sorted Hero-then-Selected by `order`, excludes the EXAMPLE row/Archive/Hide/blank, writes a JSON file next to the Sheet in Drive). Also ran the equivalent export directly (Sheets connector available this session) to `site/data/photos-export.json` as a first real artifact — currently 16 entries (Hero only, since T1.3's Selected pass hasn't happened). This file is explicitly NOT the site's live data source; Phase 4 decides how/whether it replaces `site/data/photos.json` (mood, hasBakedSignature, and processed-image filenames are Phase 3/4 concerns not in the Sheet).

### Phase 3 — Image pipeline
- [x] T3.1 Set up the project folder and Git repo structure (content separate from code; site name and watermark text in one config file). Retroactively confirmed done 2026-12-05 — already satisfied since T2.5 (`site/{css,js,data,images}` structure; `SITE_NAME` in `site/js/main.js` is the single re-brand point).
- [x] T3.2 Write the resize script: apply EXIF orientation first, then WebP, thumb + large (medium if needed), blur placeholder, watermark on medium/large, never upscale. Done 2026-12-06 — `tools/resize_photos.py` (Python/Pillow). Order: EXIF orientation -> longest-edge resize (never upscale) -> watermark (large/medium only, skippable per-photo via `--baked-signature-list`) -> WebP save. Also generates a base64 blur placeholder per photo and two manifest JSONs. Smoke-tested on synthetic images (not real photos) in this session: no-upscale logic confirmed correct, watermark renders legibly bottom-right with a readable shadow, thumb correctly has no watermark. NOT yet tested on real photos — that's T3.3, blocked this run by a session rate limit (see Risks).
- [x] T3.3 Test on 20 photos; check quality, size, speed. Done 2026-12-06 — reduced to 5 real photos (process change, see decisions log: 20 real downloads cost ~230k tokens and didn't finish). 5/5 succeeded, orientation correct, watermark legible on large/medium and absent on thumb, blur placeholders valid, ~5 sec processing for 5 photos. **Found:** some source photos already carry Saharear's own baked-in cursive signature (confirmed visually on IMG_2311.JPG) — running the script without `--baked-signature-list` double-marks these. T3.4 (full run) must first identify which filenames already have a baked signature and pass them via `--baked-signature-list`.
- [ ] T3.4 Run on the full set; check total size against Cloudflare Pages limits (verify current limits).

### Phase 4 — Build pages
- [x] T4.1 Base layout, navigation, footer (credit + CTA), mobile menu.
- [ ] T4.2 Home: hero + intro line + 12–15 Hero works + link onward.
- [x] T4.3 Selected Works page, grouped by category/collection. Done 2026-12-07 — `site/selected-works.html` + `site/js/selected-works.js`: category filter chips (built from the data, nothing hard-coded) + a responsive grid, reusing the existing photo-frame/watermark/blur-up pattern from the home page. Headless-checked (16/16 cards render, filter toggling works, no JS errors). Currently all 16 sample photos show one category ("Uncategorized" — honest, these predate T1.3's category subfolders); once T3.4 processes the 86 now-categorized photos and they're wired into the data, real category chips (Wildlife/Landscape/Abstract/Flower/Street & Portrait) will appear automatically, no code change needed.
- [ ] T4.4 Lightbox: keyboard, swipe, preloading, close behavior. Split into 9 sub-tasks (decided 2026-12-07): 1 CSS/markup scaffold (shared across pages), 2 open/close + click-outside/Esc, 3 keyboard nav, 4 swipe nav, 5 preloading, 6 wire into all pages via a shared `lightbox.js` module, 7 motion pass, 8 headless test, 9 visual check + status update. Sub-tasks 1-7 done 2026-12-07 — see decisions log. **Real-browser visual check still outstanding** (see decisions log, sub-task 7) — do this before calling T4.4 fully done.
- [x] T4.5 Archive page: filters (category, location), paginated or virtualized, lazy loading. Data strategy decided 2026-12-07 — "Load more" batch rendering (24 photos/batch, grid-friendly), not a virtualization library: keeps the "never load all photos at once" rule without adding a heavy dependency. Category/location filters reset to the first batch. Lightbox (keyboard/swipe) deferred to its own later micro-task, out of scope here. Sub-task 2 (HTML scaffold) done 2026-12-07 — `site/archive.html` built reusing the header/footer/nav pattern from `selected-works.html`; category filter placeholder + a separate location filter placeholder (left empty on purpose, no location data exists yet — Saharear unreachable to confirm, see section 9) + grid container + a "Load more" button. Also pointed the "Archive" nav link on `index.html` and `selected-works.html` at `archive.html` (previously `href="#"` placeholders). Sub-task 3 (JS logic) done 2026-12-07 — `site/js/archive.js`: category + location filters combine with AND logic (not either/or), both chip lists derived from `data/photos.json` (nothing hard-coded, same zero-lock-in pattern as T4.3); "Load more" renders in batches of 24, appending only the new slice (already-revealed cards aren't re-animated); changing a filter resets to the first batch, per the decided strategy. The location filter group stays hidden until at least one real (non-"Location TBD") location exists in the data, so visitors never see a placeholder chip — reappears automatically once real locations land, no code change needed. Currently renders the same 16 real sample photos used everywhere else (all "Uncategorized" / "Location TBD" today); the 86 now-categorized photos from T1.3 join this same array once T3.4 processes them into site data. Node syntax-checked. Sub-task 4 (headless test) done 2026-12-07 — `tools/test-archive.mjs` (Playwright, numbers/booleans only, no screenshots): served `site/` locally, confirmed 16/16 cards render as real loaded images, category chips show (All, Uncategorized), location filter group correctly auto-hidden, clicking the "Uncategorized" chip still shows all 16 (expected, every sample shares that one category today), Load-more correctly hidden (16 < 24 batch size — true pagination-at-scale testing waits for T3.4's larger real dataset). One console message appeared (`net::ERR_NAME_NOT_RESOLVED` for the Google Fonts preconnect) — this is the sandboxed test environment having no outbound network to `fonts.googleapis.com`, not an app bug; no errors from `archive.js` itself. Sub-task 5 (CSS) done 2026-12-07 — only genuinely new classes added, all token-driven: spacing between the two stacked filter groups, a light-section `.btn--outline` (no rounded corners, matches "no card chrome" principle) for the Load-more button, `.archive-load-more` wrapper. Visually checked (390px mobile crop of the filter area, and the Load-more button force-shown) — consistent with the Soft Gallery direction. Sub-task 6 is this status update itself. T4.5 is now fully complete.
- [ ] T4.6 Aerial page: YouTube click-to-load facade + captions.
- [ ] T4.7 About page.
- [ ] T4.8 Contact page: Formspree or mailto + Instagram/YouTube links.
- [ ] T4.9 Motion pass: blur-to-sharp loading, lightbox transitions, subtle scroll effects.
- [ ] T4.10 Design Critic review of all pages on mobile and desktop. (CRITIC)

### Phase 5 — Copy
- [ ] T5.1 About text from Saharear's answers (storytelling, not SEO-speak).
- [ ] T5.2 Hero intro line, section intros, microcopy.
- [ ] T5.3 Captions for Hero and Selected photos.
- [ ] T5.4 Footer CTA wording ("Want a gallery like this? Get in touch").
- [ ] T5.5 Alt text for all photos shown.

### Phase 6 — QA & performance
- [ ] T6.1 Lighthouse on mobile (target 90+); fix the biggest issues.
- [ ] T6.2 Test on a slow connection and a low-end phone.
- [ ] T6.3 Browser check (Chrome, Safari, Firefox) and broken-link check.
- [ ] T6.4 SEO basics: meta tags, Open Graph image, sitemap, robots.
- [ ] T6.5 Final Design Critic pass. (CRITIC)

### Phase 7 — Launch
- [ ] T7.1 Deploy to Cloudflare Pages; connect Cloudflare Web Analytics.
- [ ] T7.2 Test the live URL on mobile from an Instagram link.
- [ ] T7.3 Share with Saharear; collect feedback; apply fixes.

### Phase 8 — After launch
- [ ] T8.1 Write the "clone for a new client" checklist (swap photos, text, colors, domain).
- [ ] T8.2 Write the short pitch message for Saharear to send to his foreign friends.
- [ ] T8.3 Write the free-vs-paid offer summary (what each tier includes).

## 16. Site File Map (orientation only — read this, not the code, to see what exists; read the actual file only when editing it)
Rule: update this table in the same commit that adds, renames, or meaningfully changes a file. One line per file, not a diff.

| File | What's in it | Last touched |
|---|---|---|
| `site/index.html` | Home page: header/nav (wordmark + "Home" now correctly link to `index.html`, "Home" marked `aria-current="page"`), hero (full-bleed photo + headline straddling it), "Selected moments" section (featured pairs mounted from JS), footer (credit + CTA + social links). Now also loads `js/lightbox.js` (T4.4 sub-task 1). | T4.4 (script tag only; page content last touched T4.1) |
| `site/selected-works.html` + `site/js/selected-works.js` | Selected Works page: category filter chips + responsive grid, both built entirely from `data/photos.json`'s `category` field — no category list hard-coded. Reuses the `.photo-frame`/watermark/blur-up pattern from the home page. Mobile nav toggle label now swaps "Menu" ↔ "Close" (T4.1). Loads `js/lightbox.js` (T4.4 sub-task 1); each card now wires `window.Lightbox.open(list, index)` on click, `list` = the full unfiltered grid so the lightbox browses everything regardless of the active category chip (T4.4 sub-task 6). | T4.4 sub-task 6 |
| `site/archive.html` + `site/js/archive.js` | Archive page: header/nav/footer reused from `selected-works.html`; category + location filter chips (AND logic, both derived from data, location group auto-hides until real location data exists) + "Load more" batching (24/batch, appends only the new slice). Currently shows the 16 real sample photos; scales to the full library once T3.4/T1.3 data lands, no code change needed. Mobile nav toggle label now swaps "Menu" ↔ "Close" (T4.1). Loads `js/lightbox.js` (T4.4 sub-task 1); each card now wires `window.Lightbox.open(list, index)` on click, `list` rebuilt from the current filtered set on every filter change/batch so the lightbox only steps through what's actually on screen (T4.4 sub-task 6). | T4.4 sub-task 6 |
| `site/js/lightbox.js` | Shared lightbox, one module for all pages (Home/Selected Works/Archive) so a future fix happens once, not three times (T4.1's nav-toggle problem this avoids). Sub-task 1: mounts hidden overlay markup. Sub-task 2: close-button + backdrop-click + Esc close it, clicking the photo/stage does not. Sub-task 3: `window.Lightbox.open(photos, index)` takes a photo list + starting position; `prev()`/`next()` step through it with wraparound, wired to ←/→ keys and the nav buttons. Sub-task 4: touch swipe on the stage (left = next, right = prev, 40px horizontal threshold so vertical scroll isn't mistaken for a swipe). Sub-task 5: preloads the two neighbor photos (prev/next, wrapping) via a throwaway `Image()` on every photo change. Sub-task 6: no change to this file itself — each page's own JS now calls `window.Lightbox.open(list, index)` directly. Sub-task 7: `close()` now waits for the CSS fade's `transitionend` before clearing the image src (the fade itself lives in `style.css`), so the photo fades out instead of blanking instantly. | T4.4 sub-task 7 |
| `tools/test-archive.mjs` | Headless Playwright check for `archive.html` (dev tool, not shipped to the site): render/image-load count, filter-chip behavior, location-group auto-hide, load-more visibility, console-error capture. Run with a local static server; outputs one JSON summary, no screenshots. | T4.5 |
| `tools/test-lightbox-wiring.mjs` | Headless jsdom check (dev tool, not shipped) for T4.4 sub-task 6: loads each page's real HTML+JS in jsdom (no browser binary needed — Playwright's Chromium download is blocked by this sandbox's network allowlist), stubs `window.Lightbox`/`fetch`/`IntersectionObserver`, clicks every card, asserts `Lightbox.open()` got the right `(list, index)` on all 3 pages. No screenshots. | T4.4 sub-task 6 |
| `tools/test-lightbox-fade.mjs` | Headless jsdom check (dev tool, not shipped) for T4.4 sub-task 7: confirms `close()`'s image-src clearing is deferred until a `transitionend(opacity)` fires, not immediate. Logic-only — jsdom doesn't run real CSS transitions, so the actual visual fade is unverified (see decisions log). | T4.4 sub-task 7 |
| `site/css/tokens.css` | Design tokens for the "Soft Gallery" direction: color palette (warm paper + dusk variants, one brass accent), type (Fraunces + Work Sans), spacing scale, motion durations. Edit ONLY this file to re-theme for a new client. | T2.2–T2.4 |
| `site/css/style.css` | All layout/structure/motion CSS: header, hero, section light/dusk variants, gallery pair layout, blur-up reveal animation, footer, `.watermark` overlay, stacked filter-group spacing, `.btn--outline` + `.archive-load-more`, mobile-menu dropdown (`.site-nav.is-open`), and `.lightbox`/`.lightbox-stage`/`.lightbox-close`/`.lightbox-nav`/`.lightbox-caption` (always-dusk full-viewport overlay, `object-fit: contain` so photos show uncropped). `.lightbox`/`.lightbox[hidden]` now fade via opacity instead of an abrupt `display:none` (T4.4 sub-task 7) — visual result not yet confirmed in a real browser, see decisions log. No hard-coded colors (reads tokens.css). | T4.4 sub-task 7 |
| `site/js/main.js` | Fetches `data/photos.json`, renders hero + featured pairs as real `<img>` (lazy-loaded) into `.photo-frame` divs, wires blur-up reveal (IntersectionObserver), mobile nav toggle (button label now swaps "Menu" ↔ "Close"), and a CSS watermark overlay (text in the `SITE_NAME` constant — edit here to re-theme for a new client) shown only when a photo's `hasBakedSignature` is false. Now also wires every frame (hero + each featured) to `window.Lightbox.open(list, index)` on click/Enter/Space, `list` = hero+featured in render order (T4.4 sub-task 6). Still single-size images, no responsive srcset yet — that's Phase 3. | T4.4 sub-task 6 |
| `site/data/photos.json` | Real content: hero + 15 featured entries, the 16 photos currently in the Drive "Sample Selection" subfolder (processed at T2.5 stage 2). Locations are "Location TBD" (not yet known). Full schema (category/date/tier/order) still arrives via the Phase 1 Google Sheet export. | T2.5 stage 2 |
| `site/images/samples/*.webp` | 16 processed sample photos (auto-oriented, resized to max 1600px wide, no upscale, WebP q82, ~1.7MB total). Source: Drive folder `1k9tbdvO_RpPpue53LHqIA0LhVriWaQnI`. Filenames are slugged from the original Drive filenames. | T2.5 stage 2 |
| `tools/resize_photos.py` | Image pipeline: EXIF orientation -> resize (thumb ≤400px, large ≤1600px, optional medium ≤900px, never upscale) -> watermark (large/medium, skippable via `--baked-signature-list`) -> WebP save; also emits a base64 blur placeholder per photo. Not yet run on real photos (only synthetic smoke-test so far) — see T3.3. | T3.2 |
| `site/data/photos-export.json` | First real output of `tools/export-photos.gs` — Hero/Selected rows from the Photo CMS Sheet, filtered/sorted. Not the site's live data source (that's still `site/data/photos.json` for now); Phase 4 decides the handoff. Currently 16 entries (Hero only). | T1.6 |
| `tools/export-photos.gs` | Apps Script, pasted alongside `sync-photos.gs` into the Photo CMS Sheet's Extensions > Apps Script (only one `onOpen()` total — see the note in each file). Exports tier Hero/Selected rows to a JSON file in Drive next to the Sheet. | T1.6 |
| `docs/content-notes.md` | Draft bio, gear, and favorite-locations copy for the About section, from Tasnimul's high-level direction (not Saharear's own words yet). Saharear to edit before use. | T0.4 |
| `tools/sync-photos.gs` | Apps Script, pasted into the photo CMS Google Sheet (Extensions > Apps Script). Lists image files in a configured Drive folder (`SOURCE_FOLDER_ID`) and appends any filename missing from the sheet's `filename` column; idempotent, safe to re-run. Not yet installed/run. | T1.2 |
