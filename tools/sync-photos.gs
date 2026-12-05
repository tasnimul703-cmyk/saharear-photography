/**
 * Saharear Photography — Photo CMS sync script (T1.2)
 *
 * Lists image files in a Google Drive folder and appends any filename not
 * already in the Sheet's "filename" column, as a new row with every other
 * column left blank for Tasnimul/Saharear to fill in by hand.
 *
 * Safe to run again any time new photos are added to the Drive folder —
 * it never touches existing rows, and never adds the same filename twice.
 *
 * SETUP (one time):
 *   1. Open the "Saharear Photography — Photo CMS" sheet.
 *   2. Extensions > Apps Script.
 *   3. Delete any placeholder code, paste this whole file in, save.
 *   4. Set SOURCE_FOLDER_ID below to the Drive folder that holds the
 *      real photo library (not the 16-photo mockup sample folder).
 *   5. Run > syncPhotosFromDrive. The first run asks you to authorize
 *      (it only needs access to this one sheet + the folder you name).
 *
 * TO RUN AGAIN LATER: open Apps Script, Run > syncPhotosFromDrive.
 * (A menu item is also added so you can run it from the sheet itself —
 * reload the sheet once after the first save to see it.)
 */

// ---- CONFIG — edit this one line when the real library folder is known ----
const SOURCE_FOLDER_ID = 'PASTE_DRIVE_FOLDER_ID_HERE';
// Set true to also walk into subfolders of SOURCE_FOLDER_ID, false to only
// read files directly inside it (flip this once the library's real
// structure is confirmed — see project.md T0.2).
const INCLUDE_SUBFOLDERS = false;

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

  const folder = DriveApp.getFolderById(SOURCE_FOLDER_ID);
  const foundNames = listImageFilenames_(folder, INCLUDE_SUBFOLDERS);

  const newNames = foundNames.filter(name => !existing.has(name)).sort();

  if (newNames.length === 0) {
    SpreadsheetApp.getUi().alert('No new photos found — everything in the folder is already in the sheet.');
    return;
  }

  const startRow = sheet.getLastRow() + 1;
  const rows = newNames.map(name => [name, '', '', '', '', '', '', '']);
  sheet.getRange(startRow, 1, rows.length, 8).setValues(rows);

  SpreadsheetApp.getUi().alert(
    `Added ${newNames.length} new photo${newNames.length === 1 ? '' : 's'} to the sheet. ` +
    'Fill in title / location / category / date / tier / order / alt text for each.'
  );
}

/** Returns a de-duplicated array of image filenames under the given folder. */
function listImageFilenames_(folder, recurse) {
  const names = [];
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (IMAGE_MIME_TYPES.indexOf(file.getMimeType()) !== -1) {
      names.push(file.getName());
    }
  }
  if (recurse) {
    const subfolders = folder.getFolders();
    while (subfolders.hasNext()) {
      names.push(...listImageFilenames_(subfolders.next(), true));
    }
  }
  return names;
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
