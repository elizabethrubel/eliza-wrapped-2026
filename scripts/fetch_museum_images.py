#!/usr/bin/env python3
"""
fetch_museum_images.py — Fetches the official hero / og:image from each museum/exhibition link
in src/data/wrapped2026.json, saves crisp local JPEGs into public/museums/<slug>.jpg, and writes
a manifest src/data/museum_images.json.
"""

from __future__ import annotations

import html as html_lib
import io
import json
import re
import urllib.request
from pathlib import Path
from typing import Any
from urllib.parse import urljoin

from PIL import Image

WRAPPED_JSON = Path("/home/antigravity/eliza-wrapped-2026/src/data/wrapped2026.json")
OUT_DIR = Path("/home/antigravity/eliza-wrapped-2026/public/museums")
MANIFEST_OUT = Path("/home/antigravity/eliza-wrapped-2026/src/data/museum_images.json")

HEADERS = {
    "User-Agent": (
        "Elizawrapped2026Bot/1.0 (https://github.com/elizabethrubel; personal year-in-review project) "
        "Mozilla/5.0"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-GB,en;q=0.9",
}

# Clean high-res overrides for links that return 403 to automated fetchers, serve only a logo/text banner, or cap width
OVERRIDE_URLS: dict[str, list[str]] = {
    "national-portrait-gallery": [
        "https://upload.wikimedia.org/wikipedia/commons/a/a5/National_Portrait_Gallery%2C_London%2C_main_entrance.JPG",
        "https://upload.wikimedia.org/wikipedia/commons/0/0b/National_Portrait_Gallery%2C_London%2C_north_front.JPG",
    ],
    "british-museum": [
        "https://www.japansociety.org.uk/usercontent/e75552fc1d156ee971042203e7d46347/BM-Samurai-main.jpeg",
        "https://www.newexhibitions.com/uploads/0/8/large/6914786c79c43.png",
    ],
    "spanish-synagogue": [
        "https://upload.wikimedia.org/wikipedia/commons/1/10/Praha_Spanish_Synagogue_Interior_01.jpg",
        "https://upload.wikimedia.org/wikipedia/commons/a/aa/Spanish_synagogue_interior.jpg",
    ],
    "prague-castle": [
        "https://upload.wikimedia.org/wikipedia/commons/4/47/Prague_Castle_from_Vltava_bank.jpg",
    ],
    "golden-lane": [
        "https://upload.wikimedia.org/wikipedia/commons/1/10/Prague_-_Zlata_ulicka.jpg",
    ],
    "gravensteen-castle": [
        "https://upload.wikimedia.org/wikipedia/commons/f/fd/Gent_Gravensteen_R01.jpg",
    ],
    "design-museum": [
        "https://designmuseum.org/image/9f022611-7f0e-46be-a6fe-18e919d760e8?width=1200",
    ],
}


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def extract_image_candidates(page_html: str, base_url: str) -> list[str]:
    candidates: list[str] = []
    # 1. og:image / twitter:image meta tags (both attribute orderings)
    meta_patterns = [
        r'<meta[^>]+(?:property|name)=["\'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["\'][^>]+content=["\']([^"\']+)["\']',
        r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|og:image:secure_url|twitter:image|twitter:image:src)["\']',
    ]
    for pat in meta_patterns:
        for m in re.finditer(pat, page_html, flags=re.I):
            u = html_lib.unescape(m.group(1).strip())
            if u and not u.startswith("data:"):
                candidates.append(urljoin(base_url, u))

    # 2. JSON-LD image fields
    for m in re.finditer(r'"image"\s*:\s*"(https?://[^"]+)"', page_html):
        candidates.append(html_lib.unescape(m.group(1)))

    # 3. Large <img> src / data-src candidates (skip logos/icons/svgs)
    for m in re.finditer(r'<img[^>]+(?:src|data-src)=["\']([^"\']+)["\']', page_html, flags=re.I):
        u = html_lib.unescape(m.group(1).strip())
        low = u.lower()
        if not u or u.startswith("data:") or any(bad in low for bad in ("logo", "icon", "sprite", "svg", "pixel", "placeholder", "avatar", "spinner")):
            continue
        if any(ext in low for ext in (".jpg", ".jpeg", ".png", ".webp", "/media/", "/images/", "cloudfront", "ctfassets")):
            candidates.append(urljoin(base_url, u))

    seen: set[str] = set()
    out: list[str] = []
    for c in candidates:
        if c not in seen:
            seen.add(c)
            out.append(c)
    return out


def fetch_url(url: str, referer: str | None = None, limit: int = 12_000_000) -> bytes:
    hdrs = dict(HEADERS)
    if referer and "wikimedia.org" not in url:
        hdrs["Referer"] = referer
    req = urllib.request.Request(url, headers=hdrs)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.read(limit)


def save_image(raw: bytes, dest: Path) -> tuple[int, int]:
    im = Image.open(io.BytesIO(raw))
    if im.mode in ("RGBA", "P"):
        bg = Image.new("RGB", im.size, (255, 253, 248))
        if im.mode == "P":
            im = im.convert("RGBA")
        bg.paste(im, mask=im.split()[-1] if im.mode == "RGBA" else None)
        im = bg
    elif im.mode != "RGB":
        im = im.convert("RGB")
    im.thumbnail((1200, 1200), Image.Resampling.LANCZOS)
    im.save(dest, format="JPEG", quality=86, optimize=True)
    return im.size


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    data = json.loads(WRAPPED_JSON.read_text(encoding="utf-8"))
    museums = data.get("museums", {}).get("items", [])

    manifest: dict[str, Any] = {}
    if MANIFEST_OUT.exists():
        manifest = json.loads(MANIFEST_OUT.read_text(encoding="utf-8"))

    for i, item in enumerate(museums, 1):
        name = item["museum"]
        slug = slugify(name)
        url = item["link"]
        dest = OUT_DIR / f"{slug}.jpg"

        # If we already have a clean non-override image on disk, keep it unless it's in OVERRIDE_URLS
        if slug not in OVERRIDE_URLS and dest.exists() and slug in manifest:
            print(f"{i:02d} KEEP {name:28s} ({manifest[slug]['width']}x{manifest[slug]['height']})", flush=True)
            continue

        cands: list[str] = list(OVERRIDE_URLS.get(slug, []))
        if not cands:
            try:
                page_bytes = fetch_url(url, limit=600_000)
                page_html = page_bytes.decode("utf-8", errors="ignore")
                cands = extract_image_candidates(page_html, url)
            except Exception as e:
                print(f"{i:02d} ERR  {name:28s} -> {e} | {url}", flush=True)
                continue

        saved = False
        for cand in cands[:8]:
            try:
                img_bytes = fetch_url(cand, referer=url)
                im_check = Image.open(io.BytesIO(img_bytes))
                w0, h0 = im_check.size
                if w0 < 220 or h0 < 140:
                    continue
                w, h = save_image(img_bytes, dest)
                manifest[slug] = {
                    "slug": slug,
                    "museum": name,
                    "src": f"/museums/{slug}.jpg",
                    "sourceImageUrl": cand,
                    "width": w,
                    "height": h,
                }
                print(f"{i:02d} OK   {name:28s} ({w}x{h}) <- {cand[:90]}", flush=True)
                saved = True
                break
            except Exception as e:
                print(f"     skip {cand[:70]} -> {e}", flush=True)
                continue
        if not saved:
            print(f"{i:02d} MISS {name:28s} (checked {len(cands)} candidates)", flush=True)

    MANIFEST_OUT.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nSaved {len(manifest)}/{len(museums)} museum images -> {MANIFEST_OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
