// T4.4 sub-task 7: verify close() defers clearing the image src until the
// CSS fade-out's transitionend fires (style.css), instead of blanking the
// photo mid-fade. jsdom doesn't run real CSS transitions, so this
// dispatches a synthetic transitionend to check the JS-side timing logic
// only -- the actual visual fade still needs a real browser to confirm,
// which this sandbox can't launch (Playwright's Chromium download is
// blocked by the network allowlist, and no system Chromium is installed).
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "site");
const dom = new JSDOM("<!doctype html><html><body></body></html>", { runScripts: "outside-only" });
const { window } = dom;

const code = fs.readFileSync(path.join(ROOT, "js", "lightbox.js"), "utf8");
window.eval(code);
window.document.dispatchEvent(new window.Event("DOMContentLoaded"));

const photos = [
  { src: "a.webp", alt: "A", caption: "A" },
  { src: "b.webp", alt: "B", caption: "B" },
];
window.Lightbox.open(photos, 0);

const el = window.document.querySelector("[data-lightbox]");
const img = el.querySelector("[data-lightbox-img]");

const checks = [];
checks.push(["open sets hidden=false", el.hidden === false]);
checks.push(["open sets img src", img.src.endsWith("a.webp")]);

window.Lightbox.close();
checks.push(["close sets hidden=true immediately", el.hidden === true]);
checks.push(["src NOT cleared yet (fade still in progress)", img.src.endsWith("a.webp")]);

// Simulate the fade-out finishing.
el.dispatchEvent(new window.Event("transitionend", { bubbles: false }));
Object.defineProperty(window.Event.prototype, "propertyName", { value: "opacity", configurable: true });
const ev = new window.Event("transitionend");
Object.defineProperty(ev, "propertyName", { value: "opacity" });
Object.defineProperty(ev, "target", { value: el });
el.dispatchEvent(ev);

checks.push(["src cleared after transitionend(opacity)", img.src === ""]);

let ok = true;
checks.forEach(([label, pass]) => {
  if (!pass) ok = false;
  console.log(`${pass ? "OK " : "FAIL"} - ${label}`);
});
console.log(ok ? "ALL_OK" : "FAILED");
process.exit(ok ? 0 : 1);
