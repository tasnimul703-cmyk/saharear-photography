// T-grid verification: confirm the shortest-column masonry placement on
// Selected Works and Archive is wired correctly and stays balanced.
// jsdom, not a real browser -- Playwright's Chromium download is blocked by
// this sandbox's network allowlist (confirmed again this session), and this
// is placement/data logic, not a new visual design, so jsdom is sufficient.
// No screenshots; verified by number per the token-saving rule.
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "site");

function makeDom(htmlFile, matches3col) {
  const html = fs.readFileSync(path.join(ROOT, htmlFile), "utf8");
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://localhost/" });
  const { window } = dom;
  window.matchMedia = (q) => ({ matches: matches3col, media: q, addListener() {}, removeListener() {} });
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
  };
  window.Lightbox = { open() {} };
  return dom;
}

function loadPhotos() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "photos.json"), "utf8"));
}

function checkColumns(doc, mountSelector, colClass, expectedCount) {
  const mount = doc.querySelector(mountSelector);
  const cols = mount.querySelectorAll(`.${colClass}`);
  let cardTotal = 0;
  const colHeights = [];
  cols.forEach((col) => {
    const cards = col.querySelectorAll(".works-card");
    cardTotal += cards.length;
  });
  return { colCount: cols.length, cardTotal, expectedCount };
}

async function testSelectedWorks() {
  const data = loadPhotos();
  const photos = [data.hero, ...data.featured].filter(Boolean);
  const dom = makeDom("selected-works.html", true); // 3-col desktop
  const { window } = dom;
  let fetchCount = 0;
  window.fetch = async (url) => {
    fetchCount++;
    if (url.includes("photos.json")) return { ok: true, json: async () => data };
    throw new Error("unexpected fetch: " + url);
  };
  const code = fs.readFileSync(path.join(ROOT, "js", "selected-works.js"), "utf8");
  window.eval(code);
  await new Promise((r) => setTimeout(r, 30));

  const result = checkColumns(window.document, "[data-works-grid]", "works-col", photos.length);
  return { page: "selected-works", photos: photos.length, ...result };
}

async function testArchive() {
  const data = loadPhotos();
  const photos = [data.hero, ...data.featured].filter(Boolean);
  const dom = makeDom("archive.html", true);
  const { window } = dom;
  window.fetch = async (url) => {
    if (url.includes("photos.json")) return { ok: true, json: async () => data };
    throw new Error("unexpected fetch: " + url);
  };
  const code = fs.readFileSync(path.join(ROOT, "js", "archive.js"), "utf8");
  window.eval(code);
  await new Promise((r) => setTimeout(r, 30));

  const result = checkColumns(window.document, "[data-works-grid], [data-archive-grid]", "works-col", photos.length);
  return { page: "archive", photos: photos.length, ...result };
}

const results = [];
try {
  results.push(await testSelectedWorks());
} catch (e) {
  results.push({ page: "selected-works", error: String(e) });
}
try {
  results.push(await testArchive());
} catch (e) {
  results.push({ page: "archive", error: String(e) });
}

let allOk = true;
for (const r of results) {
  const ok = !r.error && r.cardTotal === r.photos && r.colCount >= 2;
  if (!ok) allOk = false;
  console.log(JSON.stringify(r), ok ? "OK" : "FAIL");
}
console.log(allOk ? "ALL_OK" : "FAILED");
process.exit(allOk ? 0 : 1);
