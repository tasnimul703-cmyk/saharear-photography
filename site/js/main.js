/* ============================================================
   main.js — Saharear Photography (mockup, T2.5 stage 2)
   Renders the hero + featured pairs FROM data/photos.json —
   nothing photo-specific is hard-coded in index.html, per the
   "zero lock-in" constraint in project.md section 3.

   T2.5 stage 2: real sample photos replace the stage-1 placeholder
   blocks. Each photo is now a real <img>, lazy-loaded, with the
   same blur-up reveal as before. A watermark test is included:
   SITE_NAME below is read from one place (swap it to re-brand a
   clone for another client), and it is only overlaid on photos
   whose photos.json entry says hasBakedSignature: false — many of
   Saharear's own exports already carry his own cursive signature,
   so we never stack a second mark on top of it.

   Still placeholder/mockup-grade: no responsive srcset/sizes yet
   (one 1600px-wide WebP per photo) and no real pagination/
   virtualization — that is Phase 3/4 work (project.md T3.x/T4.5),
   not this stage.
   ============================================================ */

const SITE_NAME = "Saharear Photography";

async function loadPhotos() {
  const res = await fetch("data/photos.json");
  if (!res.ok) throw new Error("Could not load data/photos.json");
  return res.json();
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
    caption: p.location ? `${p.title} — ${p.location}` : p.title,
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

  if (!photo.hasBakedSignature) {
    const mark = document.createElement("span");
    mark.className = "watermark";
    mark.textContent = SITE_NAME;
    mark.setAttribute("aria-hidden", "true");
    frame.appendChild(mark);
  }

  return frame;
}

function renderHero(hero, lightboxList) {
  // The frame element already exists in index.html with fixed height
  // (see hero-frame CSS) so layout never collapses if this fails.
  const frame = document.querySelector("[data-hero-frame]");
  frame.style.setProperty(
    "--placeholder-bg",
    hero.mood === "dark" ? "var(--color-bg-dusk)" : "var(--color-paper-soft)"
  );
  frame.innerHTML = "";

  const img = document.createElement("img");
  img.src = hero.filename;
  img.alt = hero.alt || "";
  img.decoding = "async";
  if (hero.focus) img.style.objectPosition = hero.focus;
  frame.appendChild(img);

  if (!hero.hasBakedSignature) {
    const mark = document.createElement("span");
    mark.className = "watermark";
    mark.textContent = SITE_NAME;
    mark.setAttribute("aria-hidden", "true");
    frame.appendChild(mark);
  }

  if (lightboxList) wireLightboxOpen(frame, lightboxList, 0);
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

      const caption = document.createElement("figcaption");
      caption.className = "caption";
      caption.innerHTML = `${photo.title}<br><span class="caption-loc">${photo.location}</span>`;
      figure.appendChild(caption);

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
    renderHero(data.hero, lightboxList);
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
