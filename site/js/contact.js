/* ============================================================
   contact.js — Saharear Photography
   Nothing to render here (no photos.json dependency) -- just the
   same mobile nav toggle every other page wires on its own. Kept
   as its own small file rather than loading main.js, which also
   tries to render the hero/featured sections main.js and would
   silently no-op (fail inside a try/catch) on this page.
   ============================================================ */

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

document.addEventListener("DOMContentLoaded", wireNavToggle);
