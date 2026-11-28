/* ============================================================
   main.js — Saharear Photography (mockup, T2.5 stage 1)
   Renders the hero + featured pairs FROM data/photos.json —
   nothing photo-specific is hard-coded in index.html, per the
   "zero lock-in" constraint in project.md section 3.

   Right now every photo is a .photo-frame placeholder div. When
   real photos arrive (T3.x), swap the placeholder div builder
   below for a real <picture>/<img srcset> and keep everything
   else (blur-up observer, pair layout) unchanged.
   ============================================================ */

async function loadPhotos() {
  const res = await fetch("data/photos.json");
  if (!res.ok) throw new Error("Could not load data/photos.json");
  return res.json();
}

function placeholderFrame(photo, extraClass) {
  const frame = document.createElement("div");
  frame.className = `photo-frame ${extraClass || ""}`;
  // mood -> background tint, so a dark/dramatic photo never sits on
  // a flat cream square (Design Critic condition, T2.3)
  frame.style.setProperty(
    "--placeholder-bg",
    photo.mood === "dark" ? "#2E2A20" : "#BDB29B"
  );
  const label = document.createElement("span");
  label.className = "placeholder-label";
  label.textContent = `${photo.filename} — ${photo.alt}`;
  frame.appendChild(label);
  return frame;
}

function renderHero(hero) {
  // The frame element already exists in index.html with fixed height
  // (see hero-frame CSS) so layout never collapses if this fails.
  const frame = document.querySelector("[data-hero-frame]");
  const label = document.querySelector("[data-hero-label]");
  frame.style.setProperty(
    "--placeholder-bg",
    hero.mood === "dark" ? "#2E2A20" : "#BDB29B"
  );
  label.textContent = `${hero.filename} — ${hero.alt}`;
}

function renderFeatured(list) {
  const mount = document.querySelector("[data-featured]");
  for (let i = 0; i < list.length; i += 2) {
    const pairData = list.slice(i, i + 2);
    const pair = document.createElement("div");
    pair.className = "pair" + (i % 4 === 2 ? " pair--reverse" : "");

    pairData.forEach((photo) => {
      const figure = document.createElement("figure");
      figure.className = "figure";
      figure.appendChild(placeholderFrame(photo));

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
  });
}

async function init() {
  wireNavToggle();
  try {
    const data = await loadPhotos();
    renderHero(data.hero);
    renderFeatured(data.featured);
  } catch (err) {
    // If opened directly as a file:// URL, fetch() is blocked by the
    // browser. Serve it instead, e.g.: python3 -m http.server
    console.warn(err.message, "— serve this folder over http to see the gallery render.");
  }
  observeBlurUp();
}

document.addEventListener("DOMContentLoaded", init);
