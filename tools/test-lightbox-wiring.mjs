// T4.4 sub-task 6: verify each page's photo cards call window.Lightbox.open()
// with the right (list, index) on click. Uses jsdom, not a real browser --
// Playwright's Chromium download is blocked in this sandbox's network
// allowlist, and this check is pure logic (no visual design to confirm),
// so jsdom is the lighter, sufficient tool here.
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "site");

const PHOTOS = {
  hero: { filename: "images/samples/a.webp", alt: "A", title: "Hero Shot", location: "Sylhet" },
  featured: [
    { filename: "images/samples/b.webp", alt: "B", title: "B", location: "Dhaka", category: "Nature" },
    { filename: "images/samples/c.webp", alt: "C", title: "C", location: "Sylhet", category: "Wildlife" },
    { filename: "images/samples/d.webp", alt: "D", title: "D", location: "Location TBD", category: "Nature" },
  ],
};

function makeFetch() {
  return async (url) => {
    if (url.includes("photos.json")) {
      return { ok: true, json: async () => PHOTOS };
    }
    throw new Error("unexpected fetch: " + url);
  };
}

async function runPage(htmlFile, jsFile, pageName) {
  const html = fs.readFileSync(path.join(ROOT, htmlFile), "utf8");
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://localhost/" });
  const { window } = dom;

  const calls = [];
  let fetchCount = 0;
  window.Lightbox = { open: (list, index) => calls.push({ list, index }) };
  window.fetch = async (...args) => { fetchCount++; return makeFetch()(...args); };
  // IntersectionObserver isn't in jsdom; stub it so render code doesn't throw.
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
  };

  const code = fs.readFileSync(path.join(ROOT, jsFile), "utf8");
  window.eval(code);

  // jsdom fires DOMContentLoaded itself once the document finishes parsing --
  // dispatching it again here double-fires init(). Just wait for the real
  // one (and the fetch().then() chain it kicks off) to settle.
  await new Promise((r) => setTimeout(r, 30));

  const frames = window.document.querySelectorAll(
    pageName === "home" ? ".photo-frame" : ".works-frame"
  );

  const results = { page: pageName, frameCount: frames.length, clicks: [], fetchCount };
  frames.forEach((frame, i) => {
    frame.dispatchEvent(new window.Event("click", { bubbles: true }));
  });
  results.clicks = calls;
  return results;
}

const out = [];
out.push(await runPage("index.html", "js/main.js", "home"));
out.push(await runPage("selected-works.html", "js/selected-works.js", "selected-works"));
out.push(await runPage("archive.html", "js/archive.js", "archive"));

let allOk = true;
for (const r of out) {
  const expected = r.page === "home" ? 4 : 4; // hero + 3 featured on every page's pool
  const ok =
    r.frameCount === expected &&
    r.clicks.length === expected &&
    r.clicks.every((c, i) => c.index === i && Array.isArray(c.list) && c.list.length === expected && c.list[i].src);
  if (!ok) allOk = false;
  console.log(
    JSON.stringify({ page: r.page, frameCount: r.frameCount, clickCount: r.clicks.length, fetchCount: r.fetchCount, indices: r.clicks.map((c) => c.index), ok })
  );
}

console.log(allOk ? "ALL_OK" : "FAILED");
process.exit(allOk ? 0 : 1);
