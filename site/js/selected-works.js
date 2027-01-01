/* ============================================================
   selected-works.js — Selected Works page (T4.3)
   Renders a category filter nav + a grid, both driven entirely
   from data/photos.json (plus photos-export.json once T3.4 wires
   it in) -- no category list or filenames hard-coded here, per the
   "zero lock-in" constraint in project.md section 3. A category
   simply appears once a photo entry in the data carries it.
   ============================================================ */

const ALL_LABEL = "All";

// T6.5 fix (Option A, Tasnimul 2027-01-01): see main.js for the full
// rationale -- a filename-as-title or "Location TBD" is not real content,
// so a caption only shows the parts that are genuinely known.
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

async function loadPhotos() {
  const res = await fetch("data/photos.json");
  if (!res.ok) throw new Error("Could not load data/photos.json");
  return res.json();
}

function allPhotos(data) {
  // hero + featured together are today's full "selected" pool. hero is
  // now always featured[0] (T3.4), so de-dupe by filename -- avoids
  // showing the same photo twice in the grid.
  const seen = new Set();
  return [data.hero, ...data.featured].filter(Boolean).filter((p) => {
    if (seen.has(p.filename)) return false;
    seen.add(p.filename);
    return true;
  });
}

// 2026-12-18 DECISION CHANGE: the lightbox used to always step through the
// full unfiltered photo set (old T4.4 sub-task 6 choice), even with a
// category filter active. Now it's built from whatever list is currently
// rendered (see renderGrid/filterPhotos below), so it matches the active
// filter the same way Archive's lightbox already does.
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

function uniqueCategories(photos) {
  const seen = new Set();
  photos.forEach((p) => seen.add(p.category || "Uncategorized"));
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

function renderFilterNav(categories, onSelect) {
  const mount = document.querySelector("[data-filter-nav]");
  const labels = [ALL_LABEL, ...categories];

  labels.forEach((label, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-chip";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", String(i === 0));
    if (i === 0) btn.classList.add("is-active");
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

function photoCard(photo, index, lightboxList) {
  const figure = document.createElement("figure");
  figure.className = "figure works-card";

  const frame = document.createElement("div");
  frame.className = "photo-frame works-frame";
  frame.style.setProperty(
    "--placeholder-bg",
    photo.mood === "dark" ? "var(--color-bg-dusk)" : "var(--color-paper-soft)"
  );
  // T-grid.3: masonry card keeps the photo's own ratio instead of a fixed
  // 4:5 crop; falls back to the CSS default (4:5) if a photo has no
  // width/height yet (older data, pre T-grid.2).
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

// T-grid.3 (revised): shortest-column placement instead of CSS columns --
// avoids the blank-gap artifact CSS multi-column masonry produced. Column
// width is equal (flex: 1 1 0 in CSS) so each photo's intrinsic h/w ratio
// is a valid stand-in for its rendered height when comparing columns.
function columnCount() {
  return window.matchMedia("(min-width: 48rem)").matches ? 3 : 2;
}

function filterPhotos(photos, label) {
  if (label === ALL_LABEL) return photos;
  return photos.filter((p) => (p.category || "Uncategorized") === label);
}

// Rebuilds the grid from scratch for whichever photo list is passed in
// (full pool, or one category's subset) -- this is also what fixes the
// lightbox filter-scope: buildLightboxList() below always reflects exactly
// what's on screen right now, same pattern as archive.js.
function renderGrid(photos) {
  const mount = document.querySelector("[data-works-grid]");
  mount.innerHTML = "";
  const empty = document.querySelector("[data-works-empty]");
  empty.hidden = photos.length > 0;
  if (photos.length === 0) return;

  const count = columnCount();
  const cols = [];
  const heights = new Array(count).fill(0);
  for (let i = 0; i < count; i++) {
    const col = document.createElement("div");
    col.className = "works-col";
    mount.appendChild(col);
    cols.push(col);
  }

  const lightboxList = buildLightboxList(photos);
  photos.forEach((photo, index) => {
    const shortest = heights.indexOf(Math.min(...heights));
    cols[shortest].appendChild(photoCard(photo, index, lightboxList));
    heights[shortest] += photo.width && photo.height ? photo.height / photo.width : 1.25;
  });
  observeBlurUp();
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
    const photos = allPhotos(data);
    const categories = uniqueCategories(photos);
    renderFilterNav(categories, (label) => renderGrid(filterPhotos(photos, label)));
    renderGrid(photos);
  } catch (err) {
    console.warn(err.message, "— serve this folder over http to see the gallery render.");
  }
}

document.addEventListener("DOMContentLoaded", init);
