#!/usr/bin/env python3
"""
analyze_takeout_zips.py — Streaming Google Takeout Photos ZIP Analyzer (2026)

Scans multi-part Google Takeout Photos `.zip` archives (local files or Google Drive file IDs)
WITHOUT extracting gigabytes of photos/videos to disk:
  - Reads `.json` sidecar metadata directly from each zip archive
  - Reads only the first 64 KB of each JPEG directly from the zip stream to extract
    native EXIF Make/Model (for Phone vs. 2007 Orange Point & Shoot detection!)
  - Deletes downloaded Drive temp zips immediately after scanning each part

Usage:
  python3 scripts/analyze_takeout_zips.py /path/to/takeout-*.zip --year 2026
  python3 scripts/analyze_takeout_zips.py --drive-ids ID1 ID2 ... --out-json src/data/google_photos_2026.json
"""

from __future__ import annotations

import argparse
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
import zipfile
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Reuse helpers from sibling analyze_google_photos.py
sys.path.insert(0, str(Path(__file__).resolve().parent))
from analyze_google_photos import (
    DEFAULT_DIGICAM_KEYWORDS,
    DEFAULT_PHONE_KEYWORDS,
    MONTH_LABELS,
    VIDEO_EXTENSIONS,
    _parse_tiff_make_model,
    classify_camera,
    cluster_gps,
    print_report,
    write_tsv,
)


def read_jpeg_exif_from_bytes(buf: bytes) -> tuple[str, str]:
    """Parse JPEG APP1 EXIF Make/Model from an in-memory byte prefix (<= 64 KB)."""
    if len(buf) < 4 or buf[:2] != b"\xff\xd8":
        return "", ""
    pos = 2
    n = len(buf)
    while pos + 4 <= n:
        if buf[pos] != 0xFF:
            break
        marker = buf[pos + 1]
        pos += 2
        if marker == 0xDA or marker == 0xD9:
            break
        if marker in (0x00, 0x01) or (0xD0 <= marker <= 0xD7):
            continue
        if pos + 2 > n:
            break
        seg_len = struct.unpack(">H", buf[pos : pos + 2])[0]
        if seg_len < 2:
            break
        seg_end = pos + seg_len
        data = buf[pos + 2 : min(seg_end, n)]
        if marker == 0xE1 and data.startswith(b"Exif\x00\x00"):
            return _parse_tiff_make_model(data[6:])
        pos = seg_end
    return "", ""


def scan_zip_file(
    zip_path: Path,
    year: int,
    exif_cache: dict[str, str],
    records: dict[str, dict[str, Any]],
) -> tuple[int, int]:
    """Scan a single Takeout zip archive, updating exif_cache and 2026 records in-place."""
    json_hits = 0
    jpeg_hits = 0
    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            name = info.filename
            low = name.lower()

            # 1. JPEG EXIF header extraction (read only first 64 KB)
            if low.endswith((".jpg", ".jpeg")):
                base_key = Path(name).name.lower()
                if base_key not in exif_cache:
                    try:
                        with zf.open(info, "r") as fp:
                            head = fp.read(65536)
                        make, model = read_jpeg_exif_from_bytes(head)
                        if make or model:
                            cam = f"{make} {model}".strip() if make.lower() not in model.lower() else model
                            exif_cache[base_key] = cam
                            jpeg_hits += 1
                    except Exception:
                        pass
                continue

            # 2. JSON sidecar parsing
            if not low.endswith(".json"):
                continue
            fname = Path(name).name
            if fname in (
                "metadata.json",
                "print-subscriptions.json",
                "shared_album_comments.json",
                "user-generated-memory-titles.json",
            ):
                continue
            if "google photos" not in low:
                continue

            try:
                with zf.open(info, "r") as fp:
                    meta = json.load(fp)
            except Exception:
                continue

            if not isinstance(meta, dict) or ("photoTakenTime" not in meta and "creationTime" not in meta):
                continue

            ts_raw = (meta.get("photoTakenTime") or {}).get("timestamp") or (meta.get("creationTime") or {}).get("timestamp")
            if not ts_raw:
                continue
            try:
                dt = datetime.fromtimestamp(int(ts_raw), tz=timezone.utc)
            except Exception:
                continue

            if dt.year != year:
                continue

            title = str(meta.get("title") or "").strip()
            folder_name = Path(name).parent.name
            dedupe_key = f"{ts_raw}::{title.lower()}"

            # Keep album hint if item appears in multiple folders (e.g., yearly + custom album)
            existing = records.get(dedupe_key)
            if existing:
                if folder_name and folder_name not in existing["folders"]:
                    existing["folders"].append(folder_name)
                continue

            origin = meta.get("googlePhotosOrigin") or {}
            mobile = origin.get("mobileUpload") or {}
            origin_cam = ""
            if mobile.get("deviceType"):
                origin_cam = f"Mobile ({mobile['deviceType']})"
            elif origin.get("webUpload"):
                origin_cam = "Web Upload"

            geo = meta.get("geoDataExif") or meta.get("geoData") or {}
            lat = float(geo.get("latitude") or 0.0)
            lon = float(geo.get("longitude") or 0.0)

            records[dedupe_key] = {
                "title": title,
                "month": dt.month,
                "day": dt.strftime("%Y-%m-%d"),
                "description": str(meta.get("description") or "").strip(),
                "folders": [folder_name],
                "originCam": origin_cam,
                "lat": lat,
                "lon": lon,
            }
            json_hits += 1

    return json_hits, jpeg_hits


def classify_eliza_camera(camera_str: str, title: str, description: str, folder_name: str, digicam_keywords: tuple[str, ...]) -> str:
    """Classify into 'digicam' (2007 Orange FinePix Z10fd), 'sony' (RX100 VII / a6700), 'phone', or 'other'."""
    cam_low = (camera_str or "").lower()
    t_low = (title or "").lower()
    ctx = f"{cam_low} {t_low} {(description or '').lower()} {(folder_name or '').lower()}"

    # 1. 2007 Orange Point & Shoot (FUJIFILM FinePix Z10fd -> DSCFxxxx.JPG)
    if any(k in cam_low for k in ("finepix", "z10fd")) or re.match(r"^dscf\d+", t_low):
        return "digicam"
    if digicam_keywords != DEFAULT_DIGICAM_KEYWORDS and any(k.lower() in ctx for k in digicam_keywords):
        return "digicam"

    # 2. Sony Dedicated Cameras (SONY DSC-RX100M7A, SONY ILCE-6700 -> DSC0xxxx.JPG / ARW)
    if any(k in cam_low for k in ("sony", "rx100", "ilce")) or re.match(r"^dsc0\d+", t_low):
        return "sony"

    # 3. Other retro/dedicated cameras (e.g., Fujifilm X100V, Canon PowerShot, Olympus, etc.)
    if any(k in cam_low for k in ("fujifilm", "powershot", "cybershot", "coolpix", "lumix", "exilim", "olympus", "kodak", "pentax", "canon", "nikon", "leica")):
        return "digicam"

    # 4. Phone (Google Pixel 10 Pro Fold, iPhone, PXL_*, Mobile Android/iOS)
    if (
        any(k in cam_low for k in DEFAULT_PHONE_KEYWORDS)
        or "mobile (" in cam_low
        or t_low.startswith(("pxl_", "img_", "mvimg_", "vid_"))
    ):
        return "phone"

    return "other"


def finalize_records(
    records: dict[str, dict[str, Any]],
    exif_cache: dict[str, str],
    year: int,
    digicam_keywords: tuple[str, ...],
    dog_count_override: int | None = None,
) -> dict[str, Any]:
    monthly = {
        m: {"month": f"{MONTH_LABELS[m - 1]} {year}", "monthIndex": m, "total": 0, "phone": 0, "sony": 0, "digicam": 0, "other": 0}
        for m in range(1, 13)
    }
    camera_models: Counter[str] = Counter()
    albums: Counter[str] = Counter()
    gps_points: list[tuple[float, float]] = []
    photo_count = 0
    video_count = 0
    dog_tagged = 0

    for rec in records.values():
        title = rec["title"]
        ext = Path(title).suffix.lower()
        if ext in VIDEO_EXTENSIONS:
            video_count += 1
        else:
            photo_count += 1

        for fl in rec["folders"]:
            if fl and not fl.startswith("Photos from "):
                albums[fl] += 1

        camera_str = exif_cache.get(title.lower()) or rec["originCam"] or ""
        camera_models[camera_str or "(Unknown)"] += 1

        folder_str = " ".join(rec["folders"])
        bucket = classify_eliza_camera(
            camera_str=camera_str,
            title=title,
            description=rec["description"],
            folder_name=folder_str,
            digicam_keywords=digicam_keywords,
        )

        m_row = monthly[rec["month"]]
        m_row["total"] += 1
        m_row[bucket] += 1

        if abs(rec["lat"]) > 0.001 or abs(rec["lon"]) > 0.001:
            gps_points.append((rec["lat"], rec["lon"]))

        if any(w in f"{title} {rec['description']} {folder_str}".lower() for w in ("odin", "dog", "puppy")):
            dog_tagged += 1

    total = photo_count + video_count
    phone_total = sum(m["phone"] for m in monthly.values())
    sony_total = sum(m["sony"] for m in monthly.values())
    digicam_total = sum(m["digicam"] for m in monthly.values())
    other_total = sum(m["other"] for m in monthly.values())
    dedicated_total = sony_total + digicam_total
    busiest = max(monthly.values(), key=lambda m: m["total"]) if total > 0 else None
    clusters = cluster_gps(gps_points)

    final_dog = dog_count_override if dog_count_override is not None else dog_tagged
    dog_pct = round((final_dog / total) * 100, 1) if total > 0 and final_dog > 0 else None

    return {
        "year": year,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "totalMedia": total,
            "photos": photo_count,
            "videos": video_count,
            "phonePhotos": phone_total,
            "sonyPhotos": sony_total,
            "digicamPhotos": digicam_total,
            "otherPhotos": other_total,
            "digicamSharePct": round((digicam_total / total) * 100, 1) if total > 0 else 0.0,
            "dedicatedSharePct": round((dedicated_total / total) * 100, 1) if total > 0 else 0.0,
            "busiestMonth": busiest["month"] if busiest and busiest["total"] > 0 else "",
            "busiestMonthCount": busiest["total"] if busiest else 0,
            "uniqueGpsClusters": len(clusters),
            "dogPhotos": final_dog,
            "dogSharePct": dog_pct,
        },
        "monthly": [monthly[m] for m in range(1, 13)],
        "topCameras": [{"camera": k, "count": v} for k, v in camera_models.most_common(15)],
        "topAlbums": [{"album": k, "count": v} for k, v in albums.most_common(15)],
        "gpsClusters": clusters[:25],
    }


def process_drive_part(fid: str, idx: int, total: int, year: int, cache_dir: Path | None) -> tuple[dict[str, dict[str, Any]], dict[str, str]]:
    """Download, scan, and cache a single Drive Takeout zip part."""
    cache_file = (cache_dir / f"{fid}.json") if cache_dir else None
    if cache_file and cache_file.exists():
        cached = json.loads(cache_file.read_text(encoding="utf-8"))
        print(f"[{idx}/{total}] Loaded cached {fid} ({len(cached['records'])} 2026 items, {len(cached['exif'])} EXIF)", flush=True)
        return cached["records"], cached["exif"]

    part_exif: dict[str, str] = {}
    part_records: dict[str, dict[str, Any]] = {}
    with tempfile.TemporaryDirectory(prefix=f"takeout_p{idx:02d}_") as td:
        tmp_zip = Path(td) / f"part_{idx:02d}.zip"
        print(f"[{idx}/{total}] Downloading Drive file {fid} ...", flush=True)
        subprocess.run(["gdrive", "readonly", "download", fid, "--out", str(tmp_zip)], check=True)
        j, e = scan_zip_file(tmp_zip, year, part_exif, part_records)
        tmp_zip.unlink(missing_ok=True)
        print(f"[{idx}/{total}] Scanned {fid}: +{j} 2026 JSON items, +{e} EXIF headers", flush=True)

    if cache_file:
        cache_file.parent.mkdir(parents=True, exist_ok=True)
        cache_file.write_text(json.dumps({"records": part_records, "exif": part_exif}), encoding="utf-8")
    return part_records, part_exif


def main() -> int:
    from concurrent.futures import ThreadPoolExecutor, as_completed

    parser = argparse.ArgumentParser(description="Stream-analyze multi-part Google Takeout Photos ZIP archives.")
    parser.add_argument("zips", nargs="*", type=Path, help="Local Takeout zip files")
    parser.add_argument("--drive-ids", nargs="*", default=[], help="Google Drive file IDs to stream-download, scan, and remove")
    parser.add_argument("--workers", type=int, default=4, help="Parallel Drive download/scan workers (default: 4)")
    parser.add_argument("--cache-dir", type=Path, default=None, help="Optional directory to cache per-zip parsed JSON/EXIF metadata")
    parser.add_argument("--year", type=int, default=2026)
    parser.add_argument("--digicam-match", type=str, default="")
    parser.add_argument("--dog-count", type=int, default=None)
    parser.add_argument("--out-json", type=Path, default=Path("src/data/google_photos_2026.json"))
    parser.add_argument("--out-tsv", type=Path, default=None)
    args = parser.parse_args()

    extra = tuple(k.strip() for k in args.digicam_match.split(",") if k.strip())
    digicam_keywords = extra if extra else DEFAULT_DIGICAM_KEYWORDS

    exif_cache: dict[str, str] = {}
    records: dict[str, dict[str, Any]] = {}

    for zp in args.zips:
        print(f"Scanning local zip: {zp.name} ...", flush=True)
        j, e = scan_zip_file(zp, args.year, exif_cache, records)
        print(f"  -> +{j} 2026 JSON items, +{e} EXIF headers (total 2026: {len(records)})", flush=True)

    if args.drive_ids:
        total_parts = len(args.drive_ids)
        with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
            futs = [
                pool.submit(process_drive_part, fid, idx, total_parts, args.year, args.cache_dir)
                for idx, fid in enumerate(args.drive_ids, 1)
            ]
            for fut in as_completed(futs):
                part_records, part_exif = fut.result()
                for k, v in part_exif.items():
                    exif_cache.setdefault(k, v)
                for k, rec in part_records.items():
                    existing = records.get(k)
                    if existing:
                        for fl in rec["folders"]:
                            if fl and fl not in existing["folders"]:
                                existing["folders"].append(fl)
                    else:
                        records[k] = rec

    result = finalize_records(records, exif_cache, args.year, digicam_keywords, args.dog_count)
    print_report(result)
    if result["topAlbums"]:
        print("\nTop Custom Albums:")
        for a in result["topAlbums"][:10]:
            print(f"  - {a['album']}: {a['count']}")

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"\nSaved -> {args.out_json}", flush=True)

    if args.out_tsv:
        write_tsv(result, args.out_tsv)
        print(f"Saved -> {args.out_tsv}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
