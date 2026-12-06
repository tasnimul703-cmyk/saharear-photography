#!/usr/bin/env python3
"""
Saharear Photography — image pipeline resize script (T3.2)

For each source photo, produces:
  - <slug>.webp              "large" size, max 1600px on the long edge, never upscaled
  - <slug>-thumb.webp         "thumb" size, max 400px on the long edge, never upscaled
  - <slug>-medium.webp        (optional, --medium) max 900px on the long edge
  - a blurred base64 data-URI placeholder for each photo, collected into
    blur-placeholders.json (one entry per output photo) for instant
    blur-up rendering before the real image loads

Order of operations per photo, in this order on purpose:
  1. Apply EXIF orientation (so a sideways phone photo isn't resized sideways)
  2. Resize (longest-edge fit, never upscale past the original)
  3. Watermark (large + medium only, never on thumb) -- skipped per-photo if
     that photo is listed in --baked-signature-list (one filename per line)
  4. Convert + save as WebP at the given quality

Usage:
  python3 resize_photos.py --input ./photos_in --output ./site/images/processed \\
      [--medium] [--quality 82] [--watermark-text "Saharear Photography"] \\
      [--baked-signature-list baked.txt] [--limit 20]

--limit N processes only the first N files alphabetically -- use this for
the T3.3 "test on 20 photos" step before the full T3.4 run.

Filenames are slugified the same way T2.5's sample batch was (lowercase,
spaces/underscores to hyphens, original extension dropped) so output
matches the existing site/images/samples/ naming convention.
"""

import argparse
import base64
import io
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps, ImageDraw, ImageFont, ImageFilter

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".tif", ".tiff"}


def slugify(stem: str) -> str:
    s = stem.strip().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s or "photo"


def resize_longest_edge(img: Image.Image, max_edge: int) -> Image.Image:
    """Resize so the longest edge is max_edge, preserving aspect ratio.
    Never upscales: if the image is already smaller than max_edge, it's
    returned unchanged."""
    w, h = img.size
    longest = max(w, h)
    if longest <= max_edge:
        return img
    scale = max_edge / longest
    new_size = (max(1, round(w * scale)), max(1, round(h * scale)))
    return img.resize(new_size, Image.LANCZOS)


def add_watermark(img: Image.Image, text: str) -> Image.Image:
    """Composites `text` onto the bottom-right corner, semi-transparent.
    Font size scales with image width so it reads consistently across
    different output sizes."""
    img = img.convert("RGBA")
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    font_size = max(14, round(img.width * 0.025))
    try:
        font = ImageFont.truetype("DejaVuSerif.ttf", font_size)
    except OSError:
        font = ImageFont.load_default()

    margin = round(img.width * 0.02)
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    x = img.width - text_w - margin
    y = img.height - text_h - margin

    # Soft dark shadow then the text itself, both semi-transparent, so it
    # reads on both light and dark photos without a hard box behind it.
    draw.text((x + 1, y + 1), text, font=font, fill=(0, 0, 0, 90))
    draw.text((x, y), text, font=font, fill=(255, 255, 255, 170))

    return Image.alpha_composite(img, overlay).convert("RGB")


def make_blur_placeholder(img: Image.Image, edge: int = 24, quality: int = 40) -> str:
    """Returns a tiny, heavily blurred JPEG as a base64 data URI, for
    instant inline blur-up rendering before the real image loads."""
    small = resize_longest_edge(img.convert("RGB"), edge)
    small = small.filter(ImageFilter.GaussianBlur(radius=2))
    buf = io.BytesIO()
    small.save(buf, format="JPEG", quality=quality)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{b64}"


def process_one(path: Path, out_dir: Path, slug: str, args, baked_signatures: set):
    img = Image.open(path)
    img = ImageOps.exif_transpose(img)  # step 1: orientation, before any resize
    if img.mode not in ("RGB", "L"):
        img = img.convert("RGB")

    skip_watermark = path.name in baked_signatures

    results = {}

    # Blur placeholder from the original (pre-resize) pixels, smallest/cheapest.
    results["blur"] = make_blur_placeholder(img)

    # Large
    large = resize_longest_edge(img, 1600)
    if not skip_watermark:
        large = add_watermark(large, args.watermark_text)
    large_path = out_dir / f"{slug}.webp"
    large.save(large_path, format="WEBP", quality=args.quality)
    results["large"] = str(large_path)

    # Medium (optional)
    if args.medium:
        medium = resize_longest_edge(img, 900)
        if not skip_watermark:
            medium = add_watermark(medium, args.watermark_text)
        medium_path = out_dir / f"{slug}-medium.webp"
        medium.save(medium_path, format="WEBP", quality=args.quality)
        results["medium"] = str(medium_path)

    # Thumb -- never watermarked, it's too small to read a mark anyway
    thumb = resize_longest_edge(img, 400)
    thumb_path = out_dir / f"{slug}-thumb.webp"
    thumb.save(thumb_path, format="WEBP", quality=args.quality)
    results["thumb"] = str(thumb_path)

    return results


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--input", required=True, help="Folder of source photos")
    ap.add_argument("--output", required=True, help="Folder to write processed WebP files + blur-placeholders.json into")
    ap.add_argument("--medium", action="store_true", help="Also generate a 900px-edge medium size")
    ap.add_argument("--quality", type=int, default=82, help="WebP quality (default 82, matching the T2.5 sample batch)")
    ap.add_argument("--watermark-text", default="Saharear Photography", help="Text baked onto large/medium outputs")
    ap.add_argument("--baked-signature-list", default=None, help="Text file, one original filename per line, of photos that already have Saharear's own signature baked in -- watermarking is skipped for these")
    ap.add_argument("--limit", type=int, default=None, help="Only process the first N files (alphabetically) -- for a quick test batch")
    args = ap.parse_args()

    in_dir = Path(args.input)
    out_dir = Path(args.output)
    out_dir.mkdir(parents=True, exist_ok=True)

    baked_signatures = set()
    if args.baked_signature_list:
        baked_signatures = {
            line.strip() for line in Path(args.baked_signature_list).read_text().splitlines() if line.strip()
        }

    files = sorted(p for p in in_dir.iterdir() if p.suffix.lower() in IMAGE_EXTENSIONS)
    if args.limit:
        files = files[: args.limit]

    if not files:
        print(f"No image files found in {in_dir}", file=sys.stderr)
        sys.exit(1)

    manifest = {}
    for i, path in enumerate(files, 1):
        slug = slugify(path.stem)
        print(f"[{i}/{len(files)}] {path.name} -> {slug}")
        try:
            result = process_one(path, out_dir, slug, args, baked_signatures)
            manifest[path.name] = {"slug": slug, **result}
        except Exception as e:
            print(f"  FAILED: {e}", file=sys.stderr)
            manifest[path.name] = {"slug": slug, "error": str(e)}

    # Separate, lightweight file: just filename -> blur data URI, so it can
    # be inlined into the site's data without re-reading every webp.
    blur_only = {name: v.get("blur") for name, v in manifest.items() if "blur" in v}
    (out_dir / "blur-placeholders.json").write_text(json.dumps(blur_only, indent=2))

    manifest_no_blur = {name: {k: v for k, v in entry.items() if k != "blur"} for name, entry in manifest.items()}
    (out_dir / "resize-manifest.json").write_text(json.dumps(manifest_no_blur, indent=2))

    ok = sum(1 for v in manifest.values() if "error" not in v)
    print(f"\nDone: {ok}/{len(files)} succeeded. Manifest: {out_dir / 'resize-manifest.json'}")


if __name__ == "__main__":
    main()
