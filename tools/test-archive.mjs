// Headless check for site/archive.html (T4.5 sub-task 4).
// Reports counts/booleans only -- no screenshots, nothing printed inline.
import { chromium } from "playwright";

const BASE_URL = process.argv[2] || "http://localhost:8099";
const errors = [];

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto(`${BASE_URL}/archive.html`, { waitUntil: "networkidle" });

// 1) initial render: all 16 sample photos loaded as real images
const totalCards = await page.locator(".works-card").count();
const loadedImages = await page.locator(".works-card img").evaluateAll(
  (imgs) => imgs.filter((img) => img.complete && img.naturalWidth > 0).length
);

// 2) category filter chips exist and are clickable; default is "All"
const categoryChips = await page.locator("[data-filter-nav-category] .filter-chip").count();
const activeChipLabel = await page
  .locator("[data-filter-nav-category] .filter-chip.is-active")
  .textContent();

// 3) location filter group auto-hides (current data has no real locations yet)
const locationGroupHidden = await page.locator("[data-filter-nav-location]").isHidden();

// 4) click a non-"All" category chip and confirm the grid re-renders filtered
let filterWorks = null;
if (categoryChips > 1) {
  const secondChipLabel = await page
    .locator("[data-filter-nav-category] .filter-chip")
    .nth(1)
    .textContent();
  await page.locator("[data-filter-nav-category] .filter-chip").nth(1).click();
  await page.waitForTimeout(200);
  const visibleCards = await page.locator(".works-card:visible, .works-card:not([hidden])").count();
  filterWorks = { clickedLabel: secondChipLabel, visibleCardsAfterClick: visibleCards };
}

// 5) Load-more button hidden since total items (16) < batch size (24)
const loadMoreHidden = await page.locator("[data-archive-load-more-wrap]").isHidden();

await browser.close();

console.log(JSON.stringify(
  {
    totalCards,
    loadedImages,
    categoryChips,
    activeChipLabel,
    locationGroupHidden,
    filterWorks,
    loadMoreHidden,
    consoleErrors: errors,
  },
  null,
  2
));
