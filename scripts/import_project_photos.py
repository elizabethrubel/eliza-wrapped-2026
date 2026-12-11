#!/usr/bin/env python3
"""
import_project_photos.py — Downloads, EXIF-sorts (earliest -> latest), auto-orients,
and optimizes all analog project progress photos from Google Drive into public/projects/<slug>/
and generates src/data/project_galleries.json.
"""

from __future__ import annotations

import json
import re
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

ROOT_FOLDER_ID = "11SnrZ8HUkSMJbI_4ggI0VxSn3JrY01yH"
OUT_ROOT = Path("/home/antigravity/eliza-wrapped-2026/public/projects")
MANIFEST_OUT = Path("/home/antigravity/eliza-wrapped-2026/src/data/project_galleries.json")

# Map Drive subfolder name -> exact slugified project key matching sync_from_sheet.py
FOLDER_TO_SLUG: dict[str, str] = {
    "Alexandra's Wedding Bag": "alexandra-s-wedding-bag",
    "Beetle Embroidery Class": "hand-lock-embroidery-class",
    "Belgium Mystery": "belgium-scavenger-hunt-murder-mystery",
    "D&D Dice Pouch": "d-d-dice-pouch",
    "Denim bag": "denim-handbag",
    "Dragon": "dragon-goldwork",
    "Elizabethan Blackwork": "elizabethan-blackwork-sweatshirt",
    "Genshin Guru": "genshinguru",
    "MV Sweatshirt": "patched-mv-sweatshirt",
    "Monogram Embroidery Class": "hand-lock-classical-monogramming",
    "Odin Cape": "odin-s-shakespeare-cape",
    "Painted Embroidery Class": "hand-lock-floral-painting-embroidery",
    "Powerpuff Dress": "powerpuff-girls-dress",
}

MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def gdrive_ls(folder_id: str) -> list[dict[str, Any]]:
    raw = subprocess.check_output(["gdrive", "readonly", "ls", folder_id, "--json"]).decode("utf-8")
    return json.loads(raw)


def extract_taken_dt(img_path: Path, orig_name: str) -> datetime:
    # 1. Try PIL EXIF DateTimeOriginal (36867) or DateTime (306)
    try:
        with Image.open(img_path) as im:
            exif = im.getexif()
            dt_str = None
            if exif:
                exif_ifd = exif.get_ifd(0x8769) if hasattr(exif, "get_ifd") else {}
                dt_str = (exif_ifd or {}).get(36867) or exif.get(36867) or exif.get(306)
            if dt_str and isinstance(dt_str, str):
                clean = dt_str.strip()[:19]
                return datetime.strptime(clean, "%Y:%m:%d %H:%M:%S")
    except Exception:
        pass

    # 2. Fallback to filename timestamps (macOS Screenshot 2026-11-29 at 11.20.42, PXL_20260419_110357743, etc.)
    m_mac = re.search(r"(202\d)-(\d{2})-(\d{2})\s+at\s+(\d{2})\.(\d{2})\.(\d{2})", orig_name)
    if m_mac:
        return datetime(int(m_mac.group(1)), int(m_mac.group(2)), int(m_mac.group(3)), int(m_mac.group(4)), int(m_mac.group(5)), int(m_mac.group(6)))
    m = re.search(r"(202\d)(\d{2})(\d{2})[_-](\d{2})(\d{2})(\d{2})", orig_name)
    if m:
        return datetime(int(m.group(1)), int(m.group(2)), int(m.group(3)), int(m.group(4)), int(m.group(5)), int(m.group(6)))
    m2 = re.search(r"(202\d)-?(\d{2})-?(\d{2})", orig_name)
    if m2:
        return datetime(int(m2.group(1)), int(m2.group(2)), int(m2.group(3)), 12, 0, 0)

    # 3. Fallback far future so undated items sort cleanly at end (or examine manually)
    return datetime(2026, 12, 31, 0, 0, 0)


def fmt_date_label(dt: datetime) -> str:
    return f"{MONTH_SHORT[dt.month - 1]} {dt.day}, {dt.year} · {dt.strftime('%H:%M')}"


def download_file(file_id: str, dest: Path) -> Path:
    subprocess.run(["gdrive", "readonly", "download", file_id, "--out", str(dest)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return dest


def save_web_image(src: Path, dest: Path, max_dim: int = 2048, quality: int = 90) -> tuple[int, int]:
    """Auto-orient via EXIF and save as crisp high-res JPEG (or preserve GIF if animated)."""
    if src.suffix.lower() == ".gif":
        dest_gif = dest.with_suffix(".gif")
        dest_gif.write_bytes(src.read_bytes())
        with Image.open(src) as im:
            return im.size

    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        if im.mode in ("RGBA", "P"):
            bg = Image.new("RGB", im.size, (255, 253, 248))
            if im.mode == "P":
                im = im.convert("RGBA")
            bg.paste(im, mask=im.split()[-1] if im.mode == "RGBA" else None)
            im = bg
        elif im.mode != "RGB":
            im = im.convert("RGB")
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        im.save(dest, format="JPEG", quality=quality, optimize=True)
        return im.size


def main() -> int:
    top_items = gdrive_ls(ROOT_FOLDER_ID)
    folders = [it for it in top_items if it.get("mimeType") == "application/vnd.google-apps.folder"]
    print(f"Found {len(folders)} project folders in Drive.", flush=True)

    # Collect all image download jobs
    jobs: list[tuple[str, str, str, str]] = []  # (folder_name, slug, file_id, filename)
    for fl in sorted(folders, key=lambda x: x["name"]):
        fname = fl["name"]
        slug = FOLDER_TO_SLUG.get(fname)
        if not slug:
            print(f"WARNING: unmapped folder {fname!r}", flush=True)
            continue
        sub_items = gdrive_ls(fl["id"])
        for it in sub_items:
            nm = it["name"]
            low = nm.lower()
            if low.endswith((".jpg", ".jpeg", ".png", ".webp", ".gif")):
                jobs.append((fname, slug, it["id"], nm))
            elif low.endswith(".heic"):
                print(f"  Note: skipping HEIC {fname}/{nm} (checking if needed)", flush=True)

    print(f"Downloading {len(jobs)} project progress photos with 8 parallel workers ...", flush=True)

    manifest: dict[str, Any] = {}
    with tempfile.TemporaryDirectory(prefix="proj_photos_") as td:
        td_path = Path(td)
        downloaded: dict[str, list[tuple[Path, str]]] = {}

        def _dl(job: tuple[str, str, str, str]) -> tuple[str, Path, str]:
            _, slug, fid, nm = job
            out_p = td_path / slug / f"{fid}_{nm}"
            out_p.parent.mkdir(parents=True, exist_ok=True)
            download_file(fid, out_p)
            return slug, out_p, nm

        with ThreadPoolExecutor(max_workers=8) as pool:
            futs = [pool.submit(_dl, j) for j in jobs]
            done = 0
            for fut in as_completed(futs):
                slug, p, nm = fut.result()
                downloaded.setdefault(slug, []).append((p, nm))
                done += 1
                if done % 25 == 0 or done == len(jobs):
                    print(f"  Downloaded {done}/{len(jobs)} ...", flush=True)

        # Sort chronologically by EXIF taken time -> save ordered files
        for slug, file_list in sorted(downloaded.items()):
            dated = []
            for p, orig_nm in file_list:
                dt = extract_taken_dt(p, orig_nm)
                dated.append((dt, orig_nm, p))
            dated.sort(key=lambda x: (x[0], x[1]))

            slug_dir = OUT_ROOT / slug
            slug_dir.mkdir(parents=True, exist_ok=True)
            # Clear old numbered files in slug_dir
            for old in slug_dir.glob("*"):
                old.unlink()

            photos_meta = []
            for idx, (dt, orig_nm, src_p) in enumerate(dated, 1):
                is_gif = src_p.suffix.lower() == ".gif"
                out_name = f"{idx:02d}.gif" if is_gif else f"{idx:02d}.jpg"
                out_file = slug_dir / out_name
                w, h = save_web_image(src_p, out_file, max_dim=2048, quality=90)
                photos_meta.append({
                    "step": idx,
                    "src": f"/projects/{slug}/{out_name}",
                    "origName": orig_nm,
                    "takenAt": dt.isoformat(),
                    "dateShort": f"{MONTH_SHORT[dt.month - 1]} {dt.day}",
                    "dateLabel": fmt_date_label(dt),
                    "width": w,
                    "height": h,
                    "isFinal": idx == len(dated),
                })

            final_photo = photos_meta[-1]
            # Also save a crisp JPEG cover at public/projects/<slug>.jpg
            cover_src = dated[-1][2]
            if cover_src.suffix.lower() == ".gif":
                with Image.open(cover_src) as im:
                    im = im.convert("RGB")
                    im.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
                    im.save(OUT_ROOT / f"{slug}.jpg", format="JPEG", quality=88, optimize=True)
            else:
                save_web_image(cover_src, OUT_ROOT / f"{slug}.jpg", max_dim=1200, quality=88)

            start_dt = dated[0][0]
            end_dt = dated[-1][0]
            manifest[slug] = {
                "slug": slug,
                "cover": final_photo["src"],
                "coverJpg": f"/projects/{slug}.jpg",
                "photoCount": len(photos_meta),
                "startDate": start_dt.strftime("%Y-%m-%d"),
                "endDate": end_dt.strftime("%Y-%m-%d"),
                "dateRangeLabel": (
                    f"{MONTH_SHORT[start_dt.month - 1]} {start_dt.day}"
                    if start_dt.date() == end_dt.date()
                    else f"{MONTH_SHORT[start_dt.month - 1]} {start_dt.day} – {MONTH_SHORT[end_dt.month - 1]} {end_dt.day}"
                ),
                "photos": photos_meta,
            }
            print(f"  [{slug}] {len(photos_meta):2d} photos | {manifest[slug]['startDate']} -> {manifest[slug]['endDate']} | final: {final_photo['origName']}", flush=True)

    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nSaved gallery manifest -> {MANIFEST_OUT} ({len(manifest)} projects)", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
