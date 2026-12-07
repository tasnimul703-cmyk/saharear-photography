/* ============================================================
   lightbox.js — shared lightbox scaffold (T4.4 sub-task 1 of 9)
   Builds and mounts the lightbox markup once per page. Shared
   across Selected Works, Archive, and Home so a future fix only
   needs to happen once (see T4.1's three-file nav-toggle
   duplication this is meant to avoid for the lightbox).

   Scope of THIS sub-task only: static markup + CSS, mounted
   hidden. No behavior yet -- open/close, keyboard nav, swipe,
   preloading, and wiring each page's photo cards to open it are
   separate sub-tasks (T4.4 2-6).
   ============================================================ */

function mountLightbox() {
  if (document.querySelector("[data-lightbox]")) return document.querySelector("[data-lightbox]"); // idempotent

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

document.addEventListener("DOMContentLoaded", mountLightbox);
