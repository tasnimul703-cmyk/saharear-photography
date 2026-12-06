/**
 * Saharear Photography — Photo CMS sync script (T1.2, updated 2026-12-06 for T1.3 v2)
 *
 * CATEGORY-SUBFOLDER MODE (current): SOURCE_FOLDER_ID is the main library
 * folder. Only photos inside its *direct subfolders* (e.g. Nature,
 * Landscape, Wildlife...) count as Selected -- each such photo is appended
 * with tier=Selected and category = that subfolder's name, already filled
 * in. Any photo sitting loose in the main folder itself (not inside a
 * category subfolder) is ignored entirely -- not added as a blank row,
 * because it isn't an approved/selected photo yet, just unsorted.
 *
 * Safe to run again any time Saharear adds more photos to a category
 * folder -- it never touches existing rows, and never adds the same
 * filename twice (matched by filename only, so don't reuse a filename
 * across two different category folders).
 *
 * SETUP (one time):
 *   1. Open the "Saharear Photography — Photo CMS" sheet.
 *   2. Extensions > Apps Script.
 *   3. Delete any placeholder code, paste this whole file in, save.
 *   4. Set SOURCE_FOLDER_ID below to the main Drive library folder (the
 *      one whose direct subfolders are the categories).
 *   5. Run > syncPhotosFromDrive. The first run asks you to authorize
 *      (it only needs access to this one sheet + the folder you name).
 *
 * TO RUN AGAIN LATER: open Apps Script, Run > syncPhotosFromDrive.
 * (A menu item is also added so you can run it from the sheet itself —
 * reload the sheet once after the first save to see it.)
 */

// ---- CONFIG — edit this one line when the real library folder is known ----
const SOURCE_FOLDER_ID = 'PASTE_DRIVE_FOLDER_ID_HERE';

const IMAGE_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/tiff'
];

function syncPhotosFromDrive() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const data = sheet.getDataRange().getValues();

  // Find the header row (the row whose first cell is exactly "filename"),
  // rather than assuming a fixed row number, so the script keeps working
  // even if someone adds a note row above it.
  let headerRow = -1;
  for (let i = 0; i < data.length; i++) {
    if (String(data[i][0]).trim().toLowerCase() === 'filename') {
      headerRow = i;
      break;
    }
  }
  if (headerRow === -1) {
    throw new Error('Could not find a header row with "filename" in column A.');
  }

  // Collect every filename already in the sheet (below the header),
  // so we never add a duplicate row.
  const existing = new Set();
  for (let i = headerRow + 1; i < data.length; i++) {
    const name = String(data[i][0]).trim();
    if (name) existing.add(name);
  }

  const mainFolder = DriveApp.getFolderById(SOURCE_FOLDER_ID);
  const found = listCategorizedPhotos_(mainFolder); // [{name, category}, ...], subfolders only

  const toAdd = found.filter(p => !existing.has(p.name));

  if (toAdd.length === 0) {
    SpreadsheetApp.getUi().alert('No new categorized photos found — everything already in a category subfolder is already in the sheet.');
    return;
  }

  const startRow = sheet.getLastRow() + 1;
  // filename | title | location | category | date | tier | order | alt
  const rows = toAdd.map(p => [p.name, '', '', p.category, '', 'Selected', '', '']);
  sheet.getRange(startRow, 1, rows.length, 8).setValues(rows);

  SpreadsheetApp.getUi().alert(
    `Added ${toAdd.length} new photo${toAdd.length === 1 ? '' : 's'} to the sheet, tier=Selected, category filled in from its folder. ` +
    'Fill in title / location / date / order / alt text for each.'
  );
}

/**
 * Walks the DIRECT subfolders of mainFolder only (one level — a category
 * subfolder's own subfolders, if any, are not walked, to keep "category"
 * unambiguous). Returns [{name, category}] for every image file found,
 * category = the subfolder's name. Files sitting loose in mainFolder
 * itself (not in any subfolder) are not included.
 */
function listCategorizedPhotos_(mainFolder) {
  const results = [];
  const subfolders = mainFolder.getFolders();
  while (subfolders.hasNext()) {
    const sub = subfolders.next();
    const category = sub.getName();
    const files = sub.getFiles();
    while (files.hasNext()) {
      const file = files.next();
      if (IMAGE_MIME_TYPES.indexOf(file.getMimeType()) !== -1) {
        results.push({ name: file.getName(), category: category });
      }
    }
  }
  return results;
}

/**
 * Adds a "Photo CMS" menu to the sheet so this (and export-photos.gs, if
 * also installed) can be run without opening the script editor.
 * NOTE: only one onOpen() may exist per Apps Script project -- if you
 * install export-photos.gs too, delete its onOpen() (it has a comment
 * marking it) and keep this one, which already lists both items.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Photo CMS')
    .addItem('Sync new photos from Drive', 'syncPhotosFromDrive')
    .addItem('Export Hero + Selected to JSON', 'exportPhotosJson')
    .addToUi();
}
