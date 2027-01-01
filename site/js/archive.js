/* ============================================================
   archive.js — Archive page (T4.5)
   Full photo set, filterable by category AND location (combined,
   not either/or), rendered in "Load more" batches of BATCH_SIZE
   so the full ~1000-photo library is never loaded into the DOM
   at once (project.md section 15, T4.5 data-strategy decision).

   Nothing photo-specific is hard-coded: categories, locations and
   the photo list itself all come from data/photos.json. Once T3.4
   processes the 86 now-categorized photos (T1.3) into real site
   data, this same code renders and filters them with no changes --
   same "zero lock-in" pattern already used in selected-works.js.

   Lightbox (keyboard/swipe) is out of scope here -- its own later
   micro-task, per the T4.5 decision note in project.md.
   ============================================================ */

const ALL_LABEL = "All";
const BATCH_SIZE = 24;

// Sentinel used elsewhere in the project (site/data/photos.json) for a photo
// whose real location is not yet known -- see project.md section 9 /
// decisions log, 2026-11-30. Not a real location, so it is excluded when
// deciding whether the location filter has anything meaningful to show.
const UNKNOWN_LOCATION = "Location TBD";

// T6.5 fix (Option A, Tasnimul 2027-01-01): see main.js for the full
// rationale -- a filename-as-title or "Location TBD" is not real content,
// so a caption only shows the parts that are genuinely known.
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

let allItems = [];      // every photo in data/photos.json, unfiltered
let filtered = [];      // allItems after the current category+location filter
let visibleCount = 0;   // how many of `filtered` are currently rendered
let activeCategory = ALL_LABEL;
let activeLocation = ALL_LABEL;

// T-grid.4 (revised, same reasoning as selected-works.js): shortest-column
// placement, persisted across "Load more" batches so a new batch continues
// balancing into the same columns rather than restarting them.
let cols = [];
let colHeights = [];
function columnCount() {
  return window.matchMedia("(min-width: 48rem)").matches ? 3 : 2;
}

async function loadPhotos() {
  const res = await fetch("data/photos.json");
  if (!res.ok) throw new Error("Could not load data/photos.json");
  return res.json();
}

function allPhotos(data) {
  // Same pool selected-works.js uses (hero + featured), de-duped by
  // filename since hero is now always featured[0] (T3.4).
  const seen = new Set();
  return [data.hero, ...data.featured].filter(Boolean).filter((p) => {
    if (seen.has(p.filename)) return false;
    seen.add(p.filename);
    return true;
  });
}

function uniqueValues(photos, field, fallback) {
  const seen = new Set();
  photos.forEach((p) => seen.add(p[field] || fallback));
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

function renderFilterGroup(mountSelector, values, getActive, onSelect) {
  const mount = document.querySelector(mountSelector);
  if (!mount) return;
  mount.innerHTML = "";
  const labels = [ALL_LABEL, ...values];

  labels.forEach((label) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-chip";
    btn.textContent = label;
    const isActive = label === getActive();
    btn.setAttribute("aria-pressed", String(isActive));
    if (isActive) btn.classList.add("is-active");
    btn.addEventListener("click", () => {
      mount.querySelectorAll(".filter-chip").forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      onSelect(label);
    });
    mount.appendChild(btn);
  });
}

// T4.4 sub-task 6: lightbox steps through `filtered` (today's category +
// location selection), not the whole library -- matches what's on screen.
function buildLightboxList(photos) {
  return photos.map((p) => ({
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

function photoCard(photo, index, lightboxList) {
  const figure = document.createElement("figure");
  figure.className = "figure works-card";

  const frame = document.createElement("div");
  frame.className = "photo-frame works-frame";
  frame.style.setProperty(
    "--placeholder-bg",
    photo.mood === "dark" ? "var(--color-bg-dusk)" : "var(--color-paper-soft)"
  );
  // T-grid.4: same masonry ratio as Selected Works (T-grid.3) -- shares
  // the .works-frame CSS, so only the JS side needs repeating here.
  if (photo.width && photo.height) {
    frame.style.setProperty("--frame-ratio", `${photo.width} / ${photo.height}`);
  }

  const img = document.createElement("img");
  img.src = photo.filename;
  img.alt = photo.alt || "";
  img.loading = "lazy";
  img.decoding = "async";
  if (photo.focus) img.style.objectPosition = photo.focus;
  frame.appendChild(img);

  figure.appendChild(frame);
  wireLightboxOpen(frame, lightboxList, index);

  const { hasTitle, hasLocation } = captionParts(photo);
  if (hasTitle || hasLocation) {
    const caption = document.createElement("figcaption");
    caption.className = "caption";
    caption.innerHTML = hasTitle
      ? `${photo.title}${hasLocation ? `<br><span class="caption-loc">${photo.location}</span>` : ""}`
      : `<span class="caption-loc">${photo.location}</span>`;
    figure.appendChild(caption);
  }

  return figure;
}

function applyFilters() {
  filtered = allItems.filter((p) => {
    const categoryOk = activeCategory === ALL_LABEL || (p.category || "Uncategorized") === activeCategory;
    const locationOk = activeLocation === ALL_LABEL || (p.location || UNKNOWN_LOCATION) === activeLocation;
    return categoryOk && locationOk;
  });
  visibleCount = 0; // filters reset to the first batch, per the T4.5 decision
  renderNextBatch();
}

function renderNextBatch() {
  const grid = document.querySelector("[data-archive-grid]");
  const empty = document.querySelector("[data-archive-empty]");
  const loadMoreWrap = document.querySelector("[data-archive-load-more-wrap]");

  if (visibleCount === 0) {
    grid.innerHTML = "";
    const count = columnCount();
    cols = [];
    colHeights = new Array(count).fill(0);
    for (let i = 0; i < count; i++) {
      const col = document.createElement("div");
      col.className = "works-col";
      grid.appendChild(col);
      cols.push(col);
    }
  }

  const startIndex = visibleCount;
  const nextSlice = filtered.slice(visibleCount, visibleCount + BATCH_SIZE);
  const lightboxList = buildLightboxList(filtered);
  nextSlice.forEach((photo, i) => {
    const shortest = colHeights.indexOf(Math.min(...colHeights));
    cols[shortest].appendChild(photoCard(photo, startIndex + i, lightboxList));
    colHeights[shortest] += photo.width && photo.height ? photo.height / photo.width : 1.25;
  });
  visibleCount += nextSlice.length;

  empty.hidden = filtered.length > 0;
  loadMoreWrap.hidden = visibleCount >= filtered.length;

  observeBlurUp();
}

function observeBlurUp() {
  // Only newly-added frames lack this marker class; already-revealed ones
  // are left alone so re-running this after each batch doesn't re-animate them.
  const frames = document.querySelectorAll(".photo-frame:not([data-observed])");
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
  frames.forEach((f) => {
    f.dataset.observed = "true";
    io.observe(f);
  });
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

function wireLoadMore() {
  const btn = document.querySelector("[data-archive-load-more]");
  if (!btn) return;
  btn.addEventListener("click", renderNextBatch);
}

async function init() {
  wireNavToggle();
  wireLoadMore();
  try {
    const data = await loadPhotos();
    allItems = allPhotos(data);

    const categories = uniqueValues(allItems, "category", "Uncategorized");
    renderFilterGroup(
      "[data-filter-nav-category]",
      categories,
      () => activeCategory,
      (label) => {
        activeCategory = label;
        applyFilters();
      }
    );

    // Real locations only (excludes the "not known yet" sentinel) -- if
    // nothing real exists yet, there is nothing useful to filter by, so the
    // whole location filter group stays hidden rather than showing a single
    // placeholder chip. Appears automatically once real locations land.
    const realLocations = uniqueValues(allItems, "location", UNKNOWN_LOCATION).filter(
      (loc) => loc !== UNKNOWN_LOCATION
    );
    const locationMount = document.querySelector("[data-filter-nav-location]");
    if (realLocations.length > 0) {
      renderFilterGroup(
        "[data-filter-nav-location]",
        realLocations,
        () => activeLocation,
        (label) => {
          activeLocation = label;
          applyFilters();
        }
      );
    } else if (locationMount) {
      locationMount.hidden = true;
    }

    applyFilters();
  } catch (err) {
    console.warn(err.message, "— serve this folder over http to see the gallery render.");
  }
}

document.addEventListener("DOMContentLoaded", init);
