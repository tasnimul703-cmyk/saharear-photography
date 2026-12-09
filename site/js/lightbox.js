/* ============================================================
   lightbox.js — shared lightbox (T4.4, 9 sub-tasks)
   Mounted once, shared across Home / Selected Works / Archive so
   a future fix happens once, not three times (the T4.1 nav-toggle
   problem this is meant to avoid).

   Sub-task 1 (done): markup + CSS scaffold, mounted hidden.
   Sub-task 2 (done): open/close -- close button, backdrop click,
   Esc key.
   Sub-task 3 (done): the lightbox now holds a photo LIST +
   current index (not just one photo); prev()/next() step through
   it with wraparound, wired to the nav buttons and the ←/→ keys.
   Sub-task 4 (done): touch swipe on the stage -- left swipe
   goes next, right swipe goes prev. A horizontal threshold keeps a
   vertical scroll/tap from being mistaken for a swipe.
   Sub-task 5 (this one): preloading -- whenever the current photo
   changes, the neighbors (prev and next in the list) are fetched
   into the browser cache with a throwaway Image(), so stepping to
   them feels instant instead of showing a load flash.
   Still to come: wiring each page's own photo cards to call
   Lightbox.open() (6), motion (7).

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
  preloadNeighbors();
}

// Keeps references so the Image objects (and their in-flight fetches)
// aren't garbage-collected before the browser finishes caching them.
let preloadedImages = [];

function preloadNeighbors() {
  if (currentPhotos.length < 2) return;
  const nextIndex = (currentIndex + 1) % currentPhotos.length;
  const prevIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
  preloadedImages = [nextIndex, prevIndex].map((i) => {
    const img = new Image();
    img.src = currentPhotos[i].src;
    return img;
  });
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
  // Clear the image only once the CSS fade-out actually finishes (sub-task
  // 7's opacity transition) -- clearing it immediately would blank the
  // photo mid-fade instead of fading the photo itself out.
  const onFadeOut = (e) => {
    if (e.target !== el || e.propertyName !== "opacity") return;
    el.querySelector("[data-lightbox-img]").src = "";
    el.removeEventListener("transitionend", onFadeOut);
  };
  el.addEventListener("transitionend", onFadeOut);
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

const SWIPE_THRESHOLD_PX = 40; // minimum horizontal travel to count as a swipe, not a tap/scroll

function wireSwipe(stage) {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  stage.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  });

  stage.addEventListener("touchend", (e) => {
    if (!tracking) return;
    tracking = false;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    // Require the swipe to be mostly horizontal so a vertical
    // scroll/drag on the page isn't read as a photo change.
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextPhoto();
    else prevPhoto();
  });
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

  wireSwipe(el.querySelector(".lightbox-stage"));
}

function initLightbox() {
  const el = mountLightbox();
  wireLightbox(el);
}

document.addEventListener("DOMContentLoaded", initLightbox);

window.Lightbox = { open: openLightbox, close: closeLightbox, isOpen: isLightboxOpen };
