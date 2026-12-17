# T3.4 baked-signature filename check — working progress

Checked by downloading each file via Drive connector + cropping the bottom-right
corner (~30% width x 18% height) + visual check, folder by folder. Cross-checked
against Tasnimul's manual count table (2026-12-12) — Street & Portrait matched
exactly (1 yes / 6 no), high confidence in this method.

## Street & Portrait (7/7 done) — table said 1 yes / 6 no — MATCHED
- HAS signature: IMG_3521.JPG
- no signature: IMG_3951.JPG, IMG_3519.JPG, IMG_0230.JPG, IMG_0228.JPG, 20191101100551_IMG_1372.jpg, 20191101094622_IMG_1320.jpg

## Abstract (16/16 done) — table says 8 yes / 8 no — MATCHED
- HAS signature: 1656472683361.jpg, 1656475375199.jpg, 1656475607750.jpg, 1647781473082.jpg, 1648746248369.jpg, IMG_20191021_191623.jpg, IMG_20160822_075529.jpg, IMG_20190506_124922_20190506125253140.jpg
- no signature: IMG_7563.JPG, IMG_20240721_123041.jpg, IMG_1264.JPG, IMG_8163.JPG, 20200215075627_IMG_4223.jpg, 20191102105706_IMG_1465_20191103135959628.jpg, IMG_20190514_152652.jpg, IMG_20190327_090951.jpg

## Wildlife (24/24 done) — RECONCILED with Saharear's own manual check (2026-12-17), overrides this session's visual check (which differed on 2 files: IMG_20171213_145156_20171213161656692.jpg, IMG_20190417_094402.jpg — Saharear's answer treated as final, he owns the photos)
- HAS signature (14): 1647718526790.jpg, 20191024170405_IMG_1107.jpg, IMG_0004.JPG, IMG_20160816_193315.jpg, IMG_20160916_143928_20161015191223533.jpg, IMG_20170224_163835_20170225185035253.jpg, IMG_20170326_083807.jpg, IMG_20170326_130510_20170402193352216.jpg, IMG_20170722_115506.jpg, IMG_20170918_125222.jpg, IMG_4417.JPG, IMG_9926.JPG, IMG_20171213_145156_20171213161656692.jpg, IMG_20190417_094402.jpg
- no signature (10, per Saharear 2026-12-17): IMG_1657.JPG, IMG_1325.JPG, IMG_0751.jpg, IMG_0459.JPG, IMG_0429.JPG, IMG_0281.JPG, 20191017145913_IMG_0270.jpg, IMG_0050.JPG, IMG_0062.JPG, IMG_0130.JPG

## Landscape (22/22 done, from Saharear's own manual check 2026-12-17, not session visual check) — no-list includes the 2 previously-separate 10MB+ files (confirmed by Saharear)
- no signature (10): 1656384649455.jpg, IMG_1656.JPG, IMG_2364.JPG, IMG_3954.JPG, IMG_9188.JPG, IMG_9199.JPG, IMG_9204.JPG, IMG_9238.JPG, IMG_9247.JPG, IMG_20240723_174051.jpg
- HAS signature: remaining 12 files (full folder listing not yet pulled — derive at script-run time via Drive folder listing minus the above)

## Flower (17/17 done, from Saharear's own manual check 2026-12-17) — supersedes old table (16 yes/1 no); real count is lower-yes than the old estimate
- no signature (6): IMG_20161108_084811_20161110173022975.jpg, IMG_20170809_103406_504.JPG, IMG_20171223_122456.jpg, IMG_20180115_163733.jpg, IMG_20180209_082247.jpg, IMG_20190113_115113.jpg
- HAS signature: remaining 11 files (full folder listing not yet pulled — derive at script-run time via Drive folder listing minus the above)

## Sample Selection — SKIPPED, confirmed by Saharear 2026-12-17: these 16 photos are not going on the final site, excluded from T3.4 entirely (not part of the 86-photo categorized set)

## Nature — 0 photos, skip

## STATUS: baked-signature check COMPLETE for all 5 real categories (86 photos total: 7+16+24+22+17). Ready for the actual full resize_photos.py run.
