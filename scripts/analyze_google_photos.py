#!/usr/bin/env python3
r"""
analyze_google_photos.py — Eliza-Wrapped 2026 Google Takeout Photos Analyzer

Analyzes a Google Takeout "Google Photos" export folder for a target year (default: 2026)
and generates:
  1. Summary metrics (Total photos/videos, Phone vs. 2007 Orange Point & Shoot,
     busiest month, unique GPS clusters, dog/Odin photo count & %).
  2. Monthly breakdown (Jan–Dec) matching the exact rows of `2026 in numbers` -> `Google Photos`.
  3. Camera model discovery table (so you can verify the exact EXIF string of your 2007 camera).
  4. A clean JSON file (`src/data/google_photos_2026.json`) consumed directly by the web app.

Zero external dependencies required (uses Python 3 stdlib; parses JPEG EXIF natively,
and uses Pillow automatically if installed for HEIC/other formats).

Usage:
  python3 scripts/analyze_google_photos.py /path/to/Takeout/Google\ Photos
  python3 scripts/analyze_google_photos.py /path/to/Takeout/Google\ Photos \\
      --digicam-match "PowerShot,DSC,EXILIM" \\
      --dog-count 412 \\
      --out-json src/data/google_photos_2026.json
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import os
import re
import struct
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

MONTH_LABELS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

DEFAULT_PHONE_KEYWORDS = (
    "iphone", "pixel", "samsung", "sm-", "galaxy", "oneplus", "xiaomi", "huawei", "motorola", "nothing"
)

DEFAULT_DIGICAM_KEYWORDS = (
    "powershot", "ixus", "elph", "cybershot", "dsc-", "coolpix", "exilim",
    "finepix", "lumix", "olympus", "pentax", "kodak", "casio", "canon", "nikon", "sony", "fujifilm",
    "point & shoot", "point and shoot", "digicam", "orange",
)

VIDEO_EXTENSIONS = {".mp4", ".mov", ".m4v", ".avi", ".mkv", ".webm", ".3gp"}
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp", ".gif"}


def read_jpeg_exif_make_model(path: Path) -> tuple[str, str]:
    """Lightweight pure-Python JPEG APP1 EXIF parser for Make (0x010F) and Model (0x0110)."""
    try:
        with path.open("rb") as f:
            if f.read(2) != b"\xff\xd8":
                return "", ""
            while True:
                marker = f.read(2)
                if len(marker) < 2 or marker[0] != 0xFF:
                    break
                if marker[1] == 0xDA:  # Start of Scan
                    break
                size_bytes = f.read(2)
                if len(size_bytes) < 2:
                    break
                seg_len = struct.unpack(">H", size_bytes)[0]
                if seg_len < 2:
                    break
                data = f.read(seg_len - 2)
                if marker[1] == 0xE1 and data.startswith(b"Exif\x00\x00"):
                    return _parse_tiff_make_model(data[6:])
    except Exception:
        return "", ""
    return "", ""


def _parse_tiff_make_model(tiff: bytes) -> tuple[str, str]:
    if len(tiff) < 8:
        return "", ""
    endian = "<" if tiff[:2] == b"II" else ">" if tiff[:2] == b"MM" else ""
    if not endian:
        return "", ""
    ifd_offset = struct.unpack(endian + "I", tiff[4:8])[0]
    if ifd_offset + 2 > len(tiff):
        return "", ""
    num_entries = struct.unpack(endian + "H", tiff[ifd_offset : ifd_offset + 2])[0]
    make = ""
    model = ""
    for i in range(num_entries):
        entry_off = ifd_offset + 2 + i * 12
        if entry_off + 12 > len(tiff):
            break
        tag, dtype, count, val_off = struct.unpack(
            endian + "HHII", tiff[entry_off : entry_off + 12]
        )
        if tag in (0x010F, 0x0110) and dtype == 2:  # ASCII string
            if count <= 4:
                raw = tiff[entry_off + 8 : entry_off + 8 + count]
            else:
                if val_off + count > len(tiff):
                    continue
                raw = tiff[val_off : val_off + count]
            text = raw.split(b"\x00", 1)[0].decode("utf-8", errors="ignore").strip()
            if tag == 0x010F:
                make = text
            elif tag == 0x0110:
                model = text
    return make, model


def extract_camera_info(media_path: Path | None, meta: dict[str, Any]) -> str:
    """Return best-effort camera Make/Model string from EXIF or JSON metadata."""
    # 1. Try image EXIF if sibling media file exists
    if media_path and media_path.exists() and media_path.suffix.lower() in {".jpg", ".jpeg"}:
        make, model = read_jpeg_exif_make_model(media_path)
        if make or model:
            return f"{make} {model}".strip() if make.lower() not in model.lower() else model

    # 2. Optional Pillow fallback for HEIC / PNG / TIFF
    if media_path and media_path.exists() and media_path.suffix.lower() in IMAGE_EXTENSIONS:
        try:
            from PIL import Image  # type: ignore

            with Image.open(media_path) as img:
                exif = img.getexif()
                if exif:
                    make = str(exif.get(271, "")).strip()
                    model = str(exif.get(272, "")).strip()
                    if make or model:
                        return f"{make} {model}".strip() if make.lower() not in model.lower() else model
        except Exception:
            pass

    # 3. Check Takeout JSON hints (googlePhotosOrigin / deviceType / custom exif)
    origin = meta.get("googlePhotosOrigin") or {}
    mobile = origin.get("mobileUpload") or {}
    device_type = mobile.get("deviceType")
    if device_type:
        return f"Mobile ({device_type})"
    if origin.get("webUpload"):
        return "Web Upload"

    return ""


def find_sibling_media(json_path: Path, title: str) -> Path | None:
    """Locate the photo/video file corresponding to a Takeout sidecar JSON."""
    parent = json_path.parent
    candidates = []
    if title:
        candidates.append(parent / title)
    # Strip `.supplemental-metadata.json` or `.json`
    stem = json_path.name
    for suffix in (".supplemental-metadata.json", ".supplemental-meta.json", ".json"):
        if stem.endswith(suffix):
            candidates.append(parent / stem[: -len(suffix)])
    for cand in candidates:
        if cand.exists() and cand.is_file():
            return cand
    return None


def classify_camera(
    camera_str: str,
    title: str,
    description: str,
    folder_name: str,
    digicam_keywords: tuple[str, ...],
    phone_keywords: tuple[str, ...],
) -> str:
    """Classify a media item as 'digicam', 'phone', or 'other'."""
    haystack = " ".join([camera_str, title, description, folder_name]).lower()
    cam_low = camera_str.lower()
    title_low = title.lower()

    # Check explicit digicam keywords first (camera model, album name, or filename hints)
    for kw in digicam_keywords:
        kw = kw.strip().lower()
        if not kw:
            continue
        if kw in cam_low or kw in folder_name.lower() or kw in description.lower():
            return "digicam"
        # Filename prefixes typical of 2000s digicams (DSCN, DSCF, CIMG, P10, SDC)
        if kw in ("dsc", "dscn", "dscf", "cimg", "sdc") and re.match(rf"^{re.escape(kw)}\d", title_low):
            return "digicam"

    # Check phone keywords or standard phone filename patterns (PXL_, IMG_HEIC, etc.)
    for kw in phone_keywords:
        if kw in cam_low:
            return "phone"
    if "mobile (" in cam_low:
        return "phone"
    if title_low.startswith("pxl_") or title_low.endswith((".heic", ".heif")):
        return "phone"
    if re.match(r"^img_\d{4}\.(heic|jpg|jpeg|mov)$", title_low) and "web upload" not in cam_low:
        return "phone"

    # Fallback: web uploads from an SD card often lack mobileUpload origin
    if "web upload" in cam_low and re.match(r"^(dsc|img_|p\d|cimg|sdc)", title_low):
        return "digicam"

    return "other"


def cluster_gps(points: list[tuple[float, float]], radius_km: float = 25.0) -> list[dict[str, Any]]:
    """Simple greedy spatial clustering of (lat, lon) points to count unique cities/trips."""
    clusters: list[dict[str, Any]] = []

    def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        r = 6371.0
        p1, p2 = math.radians(lat1), math.radians(lat2)
        dp = math.radians(lat2 - lat1)
        dl = math.radians(lon2 - lon1)
        a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
        return 2 * r * math.asin(math.sqrt(a))

    for lat, lon in points:
        matched = False
        for c in clusters:
            if haversine_km(lat, lon, c["lat"], c["lon"]) <= radius_km:
                n = c["count"]
                c["lat"] = (c["lat"] * n + lat) / (n + 1)
                c["lon"] = (c["lon"] * n + lon) / (n + 1)
                c["count"] += 1
                matched = True
                break
        if not matched:
            clusters.append({"lat": lat, "lon": lon, "count": 1})

    clusters.sort(key=lambda c: -c["count"])
    return [
        {"lat": round(c["lat"], 3), "lon": round(c["lon"], 3), "count": c["count"]}
        for c in clusters
    ]


def analyze_takeout(
    root: Path,
    year: int = 2026,
    digicam_keywords: tuple[str, ...] = DEFAULT_DIGICAM_KEYWORDS,
    dog_count_override: int | None = None,
) -> dict[str, Any]:
    monthly = {
        m: {"month": f"{MONTH_LABELS[m - 1]} {year}", "monthIndex": m, "total": 0, "phone": 0, "digicam": 0, "other": 0}
        for m in range(1, 13)
    }

    seen_keys: set[str] = set()
    camera_models: Counter[str] = Counter()
    gps_points: list[tuple[float, float]] = []
    photo_count = 0
    video_count = 0
    dog_tagged = 0

    for dirpath, _, filenames in os.walk(root):
        folder_name = Path(dirpath).name
        for fname in filenames:
            if not fname.endswith(".json"):
                continue
            if fname in ("metadata.json", "print-subscriptions.json", "shared_album_comments.json", "user-generated-memory-titles.json"):
                continue

            json_path = Path(dirpath) / fname
            try:
                with json_path.open("r", encoding="utf-8") as f:
                    meta = json.load(f)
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
            # Deduplicate items that appear in both a yearly folder and a custom album
            dedupe_key = f"{ts_raw}::{title.lower()}"
            if dedupe_key in seen_keys:
                continue
            seen_keys.add(dedupe_key)

            ext = Path(title).suffix.lower()
            is_video = ext in VIDEO_EXTENSIONS
            if is_video:
                video_count += 1
            else:
                photo_count += 1

            description = str(meta.get("description") or "").strip()
            media_path = find_sibling_media(json_path, title)
            camera_str = extract_camera_info(media_path, meta)
            camera_models[camera_str or "(Unknown)"] += 1

            bucket = classify_camera(
                camera_str=camera_str,
                title=title,
                description=description,
                folder_name=folder_name,
                digicam_keywords=digicam_keywords,
                phone_keywords=DEFAULT_PHONE_KEYWORDS,
            )

            m_row = monthly[dt.month]
            m_row["total"] += 1
            m_row[bucket] += 1

            # GPS coordinates (prefer geoDataExif if non-zero)
            geo = meta.get("geoDataExif") or meta.get("geoData") or {}
            lat = float(geo.get("latitude") or 0.0)
            lon = float(geo.get("longitude") or 0.0)
            if abs(lat) > 0.001 or abs(lon) > 0.001:
                gps_points.append((lat, lon))

            # Optional dog / Odin text detection
            if any(word in f"{title} {description} {folder_name}".lower() for word in ("odin", "dog", "puppy")):
                dog_tagged += 1

    total = photo_count + video_count
    phone_total = sum(m["phone"] for m in monthly.values())
    digicam_total = sum(m["digicam"] for m in monthly.values())
    other_total = sum(m["other"] for m in monthly.values())

    busiest = max(monthly.values(), key=lambda m: m["total"]) if total > 0 else None
    clusters = cluster_gps(gps_points)

    final_dog_count = dog_count_override if dog_count_override is not None else dog_tagged
    dog_pct = round((final_dog_count / total) * 100, 1) if total > 0 and final_dog_count > 0 else None

    return {
        "year": year,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourcePath": str(root),
        "summary": {
            "totalMedia": total,
            "photos": photo_count,
            "videos": video_count,
            "phonePhotos": phone_total,
            "digicamPhotos": digicam_total,
            "otherPhotos": other_total,
            "digicamSharePct": round((digicam_total / total) * 100, 1) if total > 0 else 0.0,
            "busiestMonth": busiest["month"] if busiest and busiest["total"] > 0 else "",
            "busiestMonthCount": busiest["total"] if busiest else 0,
            "uniqueGpsClusters": len(clusters),
            "dogPhotos": final_dog_count,
            "dogSharePct": dog_pct,
        },
        "monthly": [monthly[m] for m in range(1, 13)],
        "topCameras": [{"camera": k, "count": v} for k, v in camera_models.most_common(15)],
        "gpsClusters": clusters[:25],
    }


def write_tsv(result: dict[str, Any], path: Path) -> None:
    s = result["summary"]
    with path.open("w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t")
        w.writerow(["Metric", f"{result['year']} Value", "Notes"])
        w.writerow(["Total photos & videos taken", s["totalMedia"], f"{s['photos']} photos, {s['videos']} videos"])
        w.writerow(["Phone photos", s["phonePhotos"], ""])
        w.writerow(["2007 Orange Point & Shoot photos", s["digicamPhotos"], f"{s['digicamSharePct']}% of 2026 roll"])
        w.writerow(["Busiest photo month", s["busiestMonth"], f"{s['busiestMonthCount']} items"])
        w.writerow(["Unique cities / GPS clusters", s["uniqueGpsClusters"], "~25km clustering radius"])
        dog_note = f"{s['dogSharePct']}% of camera roll" if s["dogSharePct"] is not None else "Pass --dog-count N from Google Photos search"
        w.writerow(["Dog photos (Odin)", s["dogPhotos"], dog_note])
        w.writerow([])
        w.writerow(["Month", "Total Photos", "Phone", "2007 Point & Shoot", "Other"])
        for row in result["monthly"]:
            w.writerow([row["month"], row["total"], row["phone"], row["digicam"], row["other"]])


def print_report(result: dict[str, Any]) -> None:
    s = result["summary"]
    print(f"\n=== Google Photos Analysis ({result['year']}) ===")
    print(f"Total photos & videos : {s['totalMedia']:,} ({s['photos']:,} photos, {s['videos']:,} videos)")
    print(f"Phone                 : {s['phonePhotos']:,}")
    print(f"2007 Orange Digicam   : {s['digicamPhotos']:,} ({s['digicamSharePct']}%)")
    print(f"Other / Unclassified  : {s['otherPhotos']:,}")
    print(f"Busiest month         : {s['busiestMonth']} ({s['busiestMonthCount']:,})")
    print(f"Unique GPS clusters   : {s['uniqueGpsClusters']}")
    if s["dogPhotos"]:
        pct = f" ({s['dogSharePct']}%)" if s["dogSharePct"] is not None else ""
        print(f"Dog photos (Odin)     : {s['dogPhotos']:,}{pct}")

    print("\nMonthly Breakdown:")
    print(f"{'Month':<10} {'Total':>7} {'Phone':>7} {'Digicam':>9} {'Other':>7}")
    for row in result["monthly"]:
        print(f"{row['month']:<10} {row['total']:>7} {row['phone']:>7} {row['digicam']:>9} {row['other']:>7}")

    print("\nDetected Camera Models (pass exact model to --digicam-match if needed):")
    for item in result["topCameras"][:10]:
        print(f"  - {item['camera']}: {item['count']}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze Google Takeout Photos metadata for Eliza-Wrapped 2026.")
    parser.add_argument("takeout_dir", type=Path, help="Path to unzipped Google Takeout 'Google Photos' directory")
    parser.add_argument("--year", type=int, default=2026, help="Target year to analyze (default: 2026)")
    parser.add_argument(
        "--digicam-match",
        type=str,
        default="",
        help="Comma-separated camera Make/Model or album substrings for the 2007 Orange Point & Shoot (e.g. 'PowerShot,Canon')",
    )
    parser.add_argument(
        "--dog-count",
        type=int,
        default=None,
        help="Optional count of Odin/dog photos from searching 'dog' in Google Photos",
    )
    parser.add_argument(
        "--out-json",
        type=Path,
        default=Path("src/data/google_photos_2026.json"),
        help="Output JSON path for the Eliza-Wrapped web app",
    )
    parser.add_argument(
        "--out-tsv",
        type=Path,
        default=None,
        help="Optional TSV output path for pasting into Google Sheets",
    )
    args = parser.parse_args()

    if not args.takeout_dir.exists():
        print(f"Error: directory not found: {args.takeout_dir}", file=sys.stderr)
        return 1

    extra = tuple(k.strip() for k in args.digicam_match.split(",") if k.strip())
    digicam_keywords = extra if extra else DEFAULT_DIGICAM_KEYWORDS

    result = analyze_takeout(
        root=args.takeout_dir,
        year=args.year,
        digicam_keywords=digicam_keywords,
        dog_count_override=args.dog_count,
    )
    print_report(result)

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(f"\nSaved web-app JSON -> {args.out_json}")

    if args.out_tsv:
        args.out_tsv.parent.mkdir(parents=True, exist_ok=True)
        write_tsv(result, args.out_tsv)
        print(f"Saved sheet TSV    -> {args.out_tsv}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
