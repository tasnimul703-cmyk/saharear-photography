/* ============================================================
   lightbox.js — shared lightbox (T4.4, 9 sub-tasks)
   Mounted once, shared across Home / Selected Works / Archive so
   a future fix happens once, not three times (the T4.1 nav-toggle
   problem this is meant to avoid).

   Sub-task 1 (done): markup + CSS scaffold, mounted hidden.
   Sub-task 2 (this one): open/close -- Lightbox.open(), .close(),
   close button, click-outside (backdrop, not the photo), Esc key.
   Still to come: keyboard prev/next (3), swipe (4), preloading (5),
   wiring each page's own photo cards to call Lightbox.open() (6),
   motion (7).

   window.Lightbox = { open, close, isOpen } is the public API sub-
   task 6 (and this sub-task's own test) calls.
   ============================================================ */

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

function openLightbox({ src, alt = "", caption = "" } = {}) {
  const el = document.querySelector("[data-lightbox]");
  if (!el || !src) return;
  el.querySelector("[data-lightbox-img]").src = src;
  el.querySelector("[data-lightbox-img]").alt = alt;
  el.querySelector("[data-lightbox-caption]").textContent = caption;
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

function wireLightboxClose(el) {
  el.querySelector("[data-lightbox-close]").addEventListener("click", closeLightbox);

  // Backdrop click closes; a click that lands on the stage (the photo
  // or caption) must NOT close -- only clicks on the dark surround do.
  el.addEventListener("click", (e) => {
    if (e.target === el) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isLightboxOpen()) closeLightbox();
  });
}

function initLightbox() {
  const el = mountLightbox();
  wireLightboxClose(el);
}

document.addEventListener("DOMContentLoaded", initLightbox);

window.Lightbox = { open: openLightbox, close: closeLightbox, isOpen: isLightboxOpen };
