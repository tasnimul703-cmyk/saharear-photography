/* ============================================================
   main.js — Saharear Photography (mockup, T2.5 stage 2)
   Renders the hero + featured pairs FROM data/photos.json —
   nothing photo-specific is hard-coded in index.html, per the
   "zero lock-in" constraint in project.md section 3.

   T2.5 stage 2: real sample photos replace the stage-1 placeholder
   blocks. Each photo is now a real <img>, lazy-loaded, with the
   same blur-up reveal as before.

   2026-12-18 double-watermark fix: the CSS overlay watermark that
   used to live here (driven by hasBakedSignature) is removed.
   resize_photos.py already bakes a pixel watermark into every photo
   whose signature list doesn't cover it, so the overlay was stacking
   a second mark on top in grid cards. The pixel watermark is now the
   single source — nothing here decides whether a mark shows.

   Still placeholder/mockup-grade: no responsive srcset/sizes yet
   (one 1600px-wide WebP per photo) and no real pagination/
   virtualization — that is Phase 3/4 work (project.md T3.x/T4.5),
   not this stage.
   ============================================================ */

async function loadPhotos() {
  const res = await fetch("data/photos.json");
  if (!res.ok) throw new Error("Could not load data/photos.json");
  return res.json();
}

// T6.5 fix (Option A, Tasnimul 2027-01-01): a photo's filename (e.g.
// "1647718526790") is not a real title, and "Location TBD" is not a real
// location -- until Saharear's T1.5 pass fills these in, most/all photos
// have neither, so showing them read as unfinished placeholder text. Now a
// caption only appears for the parts that are genuinely known; a photo with
// neither gets no caption at all and the image speaks for itself. Recorded
// in project.md T6.5 decisions log.
const UNKNOWN_LOCATION = "Location TBD";
// Normalized compare, not exact: a title like "Img 0004" is just the
// filename "img-0004" reformatted (hyphens to spaces, capitalized), not a
// real title, so an exact-string check would miss it. Stripping everything
// but letters/digits and lowercasing both sides catches that.
function norm(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function captionParts(photo) {
  const stem = (photo.filename || "").split("/").pop().replace(/\.[^.]+$/, "");
  const hasTitle = Boolean(photo.title) && norm(photo.title) !== norm(stem);
  const hasLocation = Boolean(photo.location) && photo.location !== UNKNOWN_LOCATION;
  return { hasTitle, hasLocation };
}
function formatCaption(photo) {
  const { hasTitle, hasLocation } = captionParts(photo);
  if (hasTitle && hasLocation) return `${photo.title} — ${photo.location}`;
  if (hasTitle) return photo.title;
  if (hasLocation) return photo.location;
  return "";
}

// T4.4 sub-task 6: hero + featured, in render order, is the set the
// lightbox steps through on this page (hero is index 0).
function buildLightboxList(data) {
  // hero is now always featured[0] (T3.4), so de-dupe by filename -- avoids
  // showing the same photo twice when hero and featured overlap.
  const seen = new Set();
  const pool = [data.hero, ...data.featured].filter(Boolean).filter((p) => {
    if (seen.has(p.filename)) return false;
    seen.add(p.filename);
    return true;
  });
  return pool.map((p) => ({
    src: p.filename,
    alt: p.alt || "",
    caption: formatCaption(p),
  }));
}

function wireLightboxOpen(frame, lightboxList, index) {
  if (!window.Lightbox) return;
  frame.style.cursor = "pointer";
  frame.setAttribute("tabindex", "0");
  frame.setAttribute("role", "button");
  frame.setAttribute("aria-label", "View larger");
  const open = () => window.Lightbox.open(lightboxList, index);
  frame.addEventListener("click", open);
  frame.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });
}

function photoFrame(photo, extraClass) {
  const frame = document.createElement("div");
  frame.className = `photo-frame ${extraClass || ""}`;
  // mood -> background tint behind the image while it loads, so a
  // dark/dramatic photo never flashes a flat cream square first
  // (Design Critic condition, T2.3).
  frame.style.setProperty(
    "--placeholder-bg",
    photo.mood === "dark" ? "var(--color-bg-dusk)" : "var(--color-paper-soft)"
  );

  const img = document.createElement("img");
  img.src = photo.filename;
  img.alt = photo.alt || "";
  img.loading = "lazy";
  img.decoding = "async";
  // Optional per-photo crop anchor for wide/landscape shots dropped into a
  // tighter portrait grid slot (object-fit: cover crops left/right by
  // default from the center — "focus" shifts that anchor so the subject
  // isn't cut off). Data-driven: set in photos.json, nothing photo-specific
  // hard-coded here (T2.6 fix, friend-review feedback on the bulbul photo).
  if (photo.focus) img.style.objectPosition = photo.focus;
  frame.appendChild(img);

  return frame;
}

// T4.12: hero slideshow. `hero` is always slide 0 and loads first; the other
// slides (data.heroSlides = list of filenames, resolved against hero+featured)
// are only requested after slide 0 has loaded, so the first paint is unchanged.
// Max 5 slides. Reduced-motion or a single slide = static hero, no timer.
const HERO_SLIDE_MS = 2000; // Tasnimul's choice 2026-12-30 (was 6000)
const HERO_SWIPE_PX = 40;
const HERO_MAX_SLIDES = 5;

function resolveHeroSlides(data) {
  const pool = [data.hero, ...(data.featured || [])].filter(Boolean);
  const out = [data.hero];
  (data.heroSlides || []).forEach((fn) => {
    const hit = pool.find((p) => p.filename === fn);
    if (hit && !out.includes(hit)) out.push(hit);
  });
  return out.slice(0, HERO_MAX_SLIDES);
}

function makeSlideImg(photo, active) {
  const img = document.createElement("img");
  img.className = "hero-slide" + (active ? " is-active" : "");
  img.src = photo.filename;
  img.alt = active ? photo.alt || "" : "";
  img.decoding = "async";
  if (!active) img.setAttribute("aria-hidden", "true");
  if (photo.focus) img.style.objectPosition = photo.focus;
  return img;
}

function renderHero(slides, lightboxList) {
  // The frame element already exists in index.html with fixed height
  // (see hero-frame CSS) so layout never collapses if this fails.
  const frame = document.querySelector("[data-hero-frame]");
  const hero = slides[0];
  frame.style.setProperty(
    "--placeholder-bg",
    hero.mood === "dark" ? "var(--color-bg-dusk)" : "var(--color-paper-soft)"
  );
  frame.innerHTML = "";

  const first = makeSlideImg(hero, true);
  frame.appendChild(first);

  let current = 0;
  const imgs = [first];

  if (lightboxList && window.Lightbox) {
    // Click opens the lightbox on whichever slide is showing right now.
    frame.style.cursor = "pointer";
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("role", "button");
    frame.setAttribute("aria-label", "View larger");
    const open = () => {
      const i = lightboxList.findIndex((l) => l.src === slides[current].filename);
      window.Lightbox.open(lightboxList, i < 0 ? 0 : i);
    };
    frame.addEventListener("click", open);
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (slides.length < 2 || reduce) return;

  const startSlideshow = () => {
    slides.slice(1).forEach((p) => {
      const img = makeSlideImg(p, false);
      frame.appendChild(img);
      imgs.push(img);
    });
    let timer = null;
    let swiped = false;
    const show = (n) => {
      const next = imgs[n];
      if (!next.complete) return false; // never fade to a half-loaded slide
      imgs[current].classList.remove("is-active");
      imgs[current].setAttribute("aria-hidden", "true");
      current = n;
      next.classList.add("is-active");
      next.removeAttribute("aria-hidden");
      return true;
    };
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        if (!document.hidden) show((current + 1) % imgs.length);
      }, HERO_SLIDE_MS);
    };
    start();

    // Swipe left = next, right = prev (horizontal only, so page scroll is untouched).
    let x0 = 0, y0 = 0;
    frame.addEventListener("touchstart", (e) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      swiped = false;
    }, { passive: true });
    frame.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) < HERO_SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
      swiped = true; // stops the click that follows from opening the lightbox
      show((current + (dx < 0 ? 1 : imgs.length - 1)) % imgs.length);
      start(); // restart the timer so the new slide gets its full time
    }, { passive: true });
    frame.addEventListener("click", (e) => {
      if (swiped) { e.stopImmediatePropagation(); swiped = false; }
    }, true);
  };
  if (first.complete) startSlideshow();
  else first.addEventListener("load", startSlideshow, { once: true });
}

function renderFeatured(list, lightboxList) {
  const mount = document.querySelector("[data-featured]");
  for (let i = 0; i < list.length; i += 2) {
    const pairData = list.slice(i, i + 2);
    const pair = document.createElement("div");
    pair.className = "pair" + (i % 4 === 2 ? " pair--reverse" : "");

    pairData.forEach((photo, j) => {
      const figure = document.createElement("figure");
      figure.className = "figure";
      const frame = photoFrame(photo);
      figure.appendChild(frame);
      // Hero occupies index 0 of lightboxList, so featured photo i+j sits at i+j+1.
      if (lightboxList) wireLightboxOpen(frame, lightboxList, i + j + 1);

      const { hasTitle, hasLocation } = captionParts(photo);
      if (hasTitle || hasLocation) {
        const caption = document.createElement("figcaption");
        caption.className = "caption";
        caption.innerHTML = hasTitle
          ? `${photo.title}${hasLocation ? `<br><span class="caption-loc">${photo.location}</span>` : ""}`
          : `<span class="caption-loc">${photo.location}</span>`;
        figure.appendChild(caption);
      }

      pair.appendChild(figure);
    });

    mount.appendChild(pair);
  }
}

function observeBlurUp() {
  const frames = document.querySelectorAll(".photo-frame");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-loaded");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px" }
  );
  frames.forEach((f) => io.observe(f));
}

function wireNavToggle() {
  const btn = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-site-nav]");
  if (!btn || !nav) return;
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Close" : "Menu";
  });
}

async function init() {
  wireNavToggle();
  try {
    const data = await loadPhotos();
    const lightboxList = buildLightboxList(data);
    renderHero(resolveHeroSlides(data), lightboxList);
    renderFeatured(data.featured, lightboxList);
  } catch (err) {
    // If opened directly as a file:// URL, fetch() is blocked by the
    // browser. Serve it instead, e.g.: python3 -m http.server
    console.warn(err.message, "— serve this folder over http to see the gallery render.");
  }
  // Re-observe on a short delay too: images inserted above are already
  // in the DOM by the time this runs, since render is synchronous.
  observeBlurUp();
}

document.addEventListener("DOMContentLoaded", init);
