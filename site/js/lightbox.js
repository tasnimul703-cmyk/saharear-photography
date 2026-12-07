/* ============================================================
   lightbox.js — shared lightbox (T4.4, 9 sub-tasks)
   Mounted once, shared across Home / Selected Works / Archive so
   a future fix happens once, not three times (the T4.1 nav-toggle
   problem this is meant to avoid).

   Sub-task 1 (done): markup + CSS scaffold, mounted hidden.
   Sub-task 2 (done): open/close -- close button, backdrop click,
   Esc key.
   Sub-task 3 (this one): the lightbox now holds a photo LIST +
   current index (not just one photo); prev()/next() step through
   it with wraparound, wired to the nav buttons and the ←/→ keys.
   Still to come: swipe (4), preloading (5), wiring each page's own
   photo cards to call Lightbox.open() (6), motion (7).

   window.Lightbox = { open, close, isOpen } -- open's signature
   changed this sub-task: open(photos, index), not open({src,...}).
   ============================================================ */

let currentPhotos = [];
let currentIndex = -1;

function mountLightbox() {
  const existing = document.querySelector("[data-lightbox]");
  if (existing) return existing; // idempotent

  const el = document.createElement("div");
  el.className = "lightbox";
  el.setAttribute("data-lightbox", "");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.hidden = true;
  el.innerHTML = `
    <button type="button" class="lightbox-close" data-lightbox-close aria-label="Close">Close</button>
    <button type="button" class="lightbox-nav lightbox-nav--prev" data-lightbox-prev aria-label="Previous photo">&#8249;</button>
    <div class="lightbox-stage">
      <img data-lightbox-img src="" alt="">
      <p class="lightbox-caption" data-lightbox-caption></p>
    </div>
    <button type="button" class="lightbox-nav lightbox-nav--next" data-lightbox-next aria-label="Next photo">&#8250;</button>
  `;
  document.body.appendChild(el);
  return el;
}

function renderCurrent() {
  const el = document.querySelector("[data-lightbox]");
  const photo = currentPhotos[currentIndex];
  if (!el || !photo) return;
  el.querySelector("[data-lightbox-img]").src = photo.src;
  el.querySelector("[data-lightbox-img]").alt = photo.alt || "";
  el.querySelector("[data-lightbox-caption]").textContent = photo.caption || "";
}

/** photos: array of {src, alt, caption}. index: which one to start on. */
function openLightbox(photos, index = 0) {
  const el = document.querySelector("[data-lightbox]");
  if (!el || !Array.isArray(photos) || !photos.length) return;
  currentPhotos = photos;
  currentIndex = ((index % photos.length) + photos.length) % photos.length;
  renderCurrent();
  el.hidden = false;
}

function closeLightbox() {
  const el = document.querySelector("[data-lightbox]");
  if (!el || el.hidden) return;
  el.hidden = true;
  el.querySelector("[data-lightbox-img]").src = ""; // avoid a stale-image flash next open
}

function isLightboxOpen() {
  const el = document.querySelector("[data-lightbox]");
  return !!el && !el.hidden;
}

function nextPhoto() {
  if (!isLightboxOpen() || !currentPhotos.length) return;
  currentIndex = (currentIndex + 1) % currentPhotos.length;
  renderCurrent();
}

function prevPhoto() {
  if (!isLightboxOpen() || !currentPhotos.length) return;
  currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
  renderCurrent();
}

function wireLightbox(el) {
  el.querySelector("[data-lightbox-close]").addEventListener("click", closeLightbox);
  el.querySelector("[data-lightbox-prev]").addEventListener("click", prevPhoto);
  el.querySelector("[data-lightbox-next]").addEventListener("click", nextPhoto);

  // Backdrop click closes; a click that lands on the stage (the photo
  // or caption) must NOT close -- only clicks on the dark surround do.
  el.addEventListener("click", (e) => {
    if (e.target === el) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!isLightboxOpen()) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") nextPhoto();
    else if (e.key === "ArrowLeft") prevPhoto();
  });
}

function initLightbox() {
  const el = mountLightbox();
  wireLightbox(el);
}

document.addEventListener("DOMContentLoaded", initLightbox);

window.Lightbox = { open: openLightbox, close: closeLightbox, isOpen: isLightboxOpen };
