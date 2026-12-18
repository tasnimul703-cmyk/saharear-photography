# Handoff: Re-process Wildlife photos (fix double-watermark bug)

Standalone instructions — works from any AI assistant or by hand, no project
context needed. Run on Tasnimul's own Linux Mint laptop (not a sandbox).

## Background
`tools/wildlife_signed.txt` (list of filenames that already have Saharear's
own signature baked in -> script should skip watermarking these) had 9
entries missing the `IMG_` filename prefix, so they didn't match the real
files. Result: those 9 Wildlife photos got a second watermark stamped on top
of the original signature. The list is now fixed (commit `cdb1b11`) — this
doc just re-runs the Wildlife folder through the resize script.

## Steps

1. Get latest code:
   ```
   cd ~/saharear-photography
   git pull
   ```

2. Confirm the Wildlife source photos are still at `~/photos_in/wildlife`
   (24 files expected):
   ```
   ls ~/photos_in/wildlife | wc -l
   ```
   If missing/empty: re-download the Wildlife folder from Google Drive
   (select all 24 → ⋮ → Download → extract the zip into
   `~/photos_in/wildlife`).

3. Re-run the resize script for Wildlife only (overwrites old outputs):
   ```
   cd ~/saharear-photography
   python3 tools/resize_photos.py \
     --input ~/photos_in/wildlife \
     --output ~/photos_out/wildlife \
     --medium \
     --baked-signature-list tools/wildlife_signed.txt
   ```
   Wait for `Done: 24/24 succeeded.`

4. Copy fresh output over the old processed files:
   ```
   cp ~/photos_out/wildlife/*.webp site/images/processed/wildlife/
   cp ~/photos_out/wildlife/resize-manifest.json site/images/processed/wildlife/
   cp ~/photos_out/wildlife/blur-placeholders.json site/images/processed/wildlife/
   ```

5. Rebuild `site/data/photos.json`'s blur placeholders for Wildlife (the
   base64 blur strings changed since the images changed). Ask whichever AI
   session you're using to do this step for you — it needs to open
   `site/images/processed/wildlife/blur-placeholders.json` and
   `site/data/photos.json` and replace each Wildlife photo's `"blur"` field
   with the new value, keyed by the same `filename` match used elsewhere in
   `photos.json`. (If no AI session is handy: this step can wait — the site
   still works without it, just shows the old blur preview for a split
   second before the new image loads.)

6. Verify locally:
   ```
   cd ~/saharear-photography/site
   python3 -m http.server 8000
   ```
   Open `http://localhost:8000`, check a few Wildlife photos on Archive/
   Selected Works — signature should appear once only.

7. Commit and push:
   ```
   cd ~/saharear-photography
   git add site/images/processed/wildlife site/data/photos.json
   git commit -m "Re-process Wildlife: fix double-watermark on 9 photos (wildlife_signed.txt prefix bug)"
   git push
   ```
   (Enter GitHub username + a Personal Access Token as the password when
   asked, same as before.)

## Still open after this (tell the next AI session)
- Home page "Selected moments" currently shows all 86 photos starting with
  Wildlife (not a curated mixed-genre set) — needs a real curated
  hero/featured subset, separate task, not done yet.
- `project.md` section 15 task list + decisions log need the usual short
  status-line update after this is done.
