// T4.4 sub-task 8: combined headless test for the whole lightbox module
// (sub-tasks 2-7 together, as one real session, not isolated unit checks).
// jsdom only -- Playwright's Chromium download is blocked by this
// sandbox's network allowlist and no system Chromium is installed, so
// this checks JS logic/state only. The actual visual fade/layout still
// needs a real-browser look -- that's sub-task 9, flagged in project.md.
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "site");
const dom = new JSDOM("<!doctype html><html><body></body></html>", { runScripts: "outside-only" });
const { window } = dom;

// Spy on Image() so preloading can be checked by what actually got requested.
const createdImageSrcs = [];
const OrigImage = window.Image;
function SpyImage() {
  const img = new OrigImage();
  const origSetSrc = Object.getOwnPropertyDescriptor(OrigImage.prototype, "src")?.set;
  Object.defineProperty(img, "src", {
    set(v) {
      createdImageSrcs.push(v);
      if (origSetSrc) origSetSrc.call(img, v);
    },
    get() {
      return img.getAttribute?.("src") || "";
    },
    configurable: true,
  });
  return img;
}
SpyImage.prototype = OrigImage.prototype;
window.Image = SpyImage;

window.eval(fs.readFileSync(path.join(ROOT, "js", "lightbox.js"), "utf8"));
window.document.dispatchEvent(new window.Event("DOMContentLoaded"));

const el = window.document.querySelector("[data-lightbox]");
const img = el.querySelector("[data-lightbox-img]");
const stage = el.querySelector(".lightbox-stage");
const closeBtn = el.querySelector("[data-lightbox-close]");
const nextBtn = el.querySelector("[data-lightbox-next]");
const prevBtn = el.querySelector("[data-lightbox-prev]");

const photos = [
  { src: "p0.webp", alt: "0", caption: "Zero" },
  { src: "p1.webp", alt: "1", caption: "One" },
  { src: "p2.webp", alt: "2", caption: "Two" },
];

function fireTransitionEnd() {
  const ev = new window.Event("transitionend");
  Object.defineProperty(ev, "propertyName", { value: "opacity" });
  Object.defineProperty(ev, "target", { value: el });
  el.dispatchEvent(ev);
}

function fireKey(key) {
  window.document.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true }));
}

// jsdom has no real Touch/TouchEvent constructor with coordinates wired up
// the way browsers expose them, so build a minimal event shape the
// handler actually reads (touches[0].clientX/Y, changedTouches[0]...).
function makeTouchEvent(type, x, y) {
  const ev = new window.Event(type, { bubbles: true });
  const touch = { clientX: x, clientY: y };
  ev.touches = type === "touchstart" ? [touch] : [];
  ev.changedTouches = [touch];
  return ev;
}

const checks = [];
const check = (label, pass) => checks.push([label, !!pass]);

// --- open ---
window.Lightbox.open(photos, 0);
check("open: hidden=false", el.hidden === false);
check("open: shows photo 0", img.src.endsWith("p0.webp"));
check("open: caption set", el.querySelector("[data-lightbox-caption]").textContent === "Zero");
check(
  "open: preloads both neighbors (p1 + p2, wrap)",
  createdImageSrcs.some((s) => s.endsWith("p1.webp")) && createdImageSrcs.some((s) => s.endsWith("p2.webp"))
);

// --- next/prev buttons ---
nextBtn.dispatchEvent(new window.Event("click", { bubbles: true }));
check("next button: advances to photo 1", img.src.endsWith("p1.webp"));
prevBtn.dispatchEvent(new window.Event("click", { bubbles: true }));
check("prev button: back to photo 0", img.src.endsWith("p0.webp"));

// --- keyboard nav + wraparound ---
fireKey("ArrowLeft");
check("ArrowLeft: wraps back to photo 2 (last)", img.src.endsWith("p2.webp"));
fireKey("ArrowRight");
check("ArrowRight: wraps forward to photo 0 (first)", img.src.endsWith("p0.webp"));

// --- swipe ---
stage.dispatchEvent(makeTouchEvent("touchstart", 200, 100));
stage.dispatchEvent(makeTouchEvent("touchend", 150, 100)); // 50px left = next
check("swipe left: advances to photo 1", img.src.endsWith("p1.webp"));
stage.dispatchEvent(makeTouchEvent("touchstart", 150, 100));
stage.dispatchEvent(makeTouchEvent("touchend", 200, 100)); // 50px right = prev
check("swipe right: back to photo 0", img.src.endsWith("p0.webp"));
stage.dispatchEvent(makeTouchEvent("touchstart", 150, 100));
stage.dispatchEvent(makeTouchEvent("touchend", 155, 100)); // 5px, under threshold
check("swipe under threshold: no change", img.src.endsWith("p0.webp"));

// --- click on stage must NOT close ---
stage.dispatchEvent(new window.Event("click", { bubbles: true }));
check("click on stage: stays open", el.hidden === false);

// --- backdrop click closes, with fade-timing deferred src clear ---
el.dispatchEvent(new window.Event("click", { bubbles: true }));
check("backdrop click: closes (hidden=true)", el.hidden === true);
check("backdrop click: src NOT cleared yet (fade pending)", img.src.endsWith("p0.webp"));
fireTransitionEnd();
check("after transitionend: src cleared", img.src === "");

// --- reopen, close via button ---
window.Lightbox.open(photos, 1);
check("reopen at index 1: shows photo 1", img.src.endsWith("p1.webp"));
closeBtn.dispatchEvent(new window.Event("click", { bubbles: true }));
check("close button: closes", el.hidden === true);
fireTransitionEnd();

// --- reopen, close via Escape ---
window.Lightbox.open(photos, 2);
fireKey("Escape");
check("Escape: closes", el.hidden === true);
fireTransitionEnd();

let ok = true;
checks.forEach(([label, pass]) => {
  if (!pass) ok = false;
  console.log(`${pass ? "OK " : "FAIL"} - ${label}`);
});
console.log(ok ? `ALL_OK (${checks.length} checks)` : "FAILED");
process.exit(ok ? 0 : 1);
