#!/usr/bin/env python3
"""
sync_from_sheet.py — One-command data refresh for Eliza-Wrapped 2026.

Pulls all tabs from the `2026 in numbers` Google Sheet (via `gsheets` CLI) and merges:
  - optional Goodreads CSV export (`--goodreads`)
  - optional Google Photos analyzer JSON (`--photos-json`, default `src/data/google_photos_2026.json`)
  - optional 2026 ADPList reviews JSON (`--reviews-json`, default `src/data/reviews_2026.json`)

Then writes `src/data/wrapped2026.json` so updating the entire site on Dec 31 takes one command:
  python3 scripts/sync_from_sheet.py
  python3 scripts/sync_from_sheet.py --goodreads ~/Downloads/goodreads_library_export.csv
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import subprocess
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

DEFAULT_SHEET_ID = "1CxWyPhjLPEtT9DORKBm8OnAOsYjXXykFk5IU59BjBrc"

MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def read_sheet_tab(sheet_id: str, tab: str, cell_range: str = "A1:J250") -> list[list[Any]]:
    cmd = ["gsheets", "readonly", "read", sheet_id, f"'{tab}'!{cell_range}", "--json"]
    raw = subprocess.check_output(cmd).decode("utf-8")
    return json.loads(raw)


def cell(row: list[Any], idx: int, default: Any = "") -> Any:
    return row[idx] if idx < len(row) and row[idx] is not None else default


def to_num(val: Any) -> float | None:
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val or "").strip().replace(",", "")
    if not s:
        return None
    try:
        return float(s)
    except ValueError:
        return None


def parse_goodreads_csv(csv_path: Path, year: int = 2026) -> list[dict[str, Any]]:
    """Parse a standard Goodreads library export CSV for books read in `year`."""
    books: list[dict[str, Any]] = []
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            shelf = (row.get("Exclusive Shelf") or "").strip().lower()
            date_read = (row.get("Date Read") or "").strip()
            if shelf != "read" or not date_read.startswith(str(year)):
                continue
            pages = int(to_num(row.get("Number of Pages")) or 0)
            my_rating = to_num(row.get("My Rating"))
            avg_rating = to_num(row.get("Average Rating")) or 0.0
            pub_year = int(to_num(row.get("Original Publication Year") or row.get("Year Published")) or 0)
            bookshelves = (row.get("Bookshelves") or "").lower()
            book_type = "Non-fiction" if "non-fiction" in bookshelves or "nonfiction" in bookshelves else "Fiction"
            books.append({
                "title": (row.get("Title") or "").strip(),
                "author": (row.get("Author") or "").strip(),
                "myRating": int(my_rating) if my_rating and my_rating > 0 else None,
                "avgRating": round(avg_rating, 2),
                "dateRead": date_read.replace("/", "-"),
                "pages": pages,
                "type": book_type,
                "genre": "General",
                "series": "#" in (row.get("Title") or ""),
                "publishedYear": pub_year,
            })
    books.sort(key=lambda b: b["dateRead"], reverse=True)
    return books


def parse_books_tab(rows: list[list[Any]]) -> list[dict[str, Any]]:
    header = [str(c).strip().lower() for c in (rows[4] if len(rows) > 4 else [])]
    has_started = any("started" in h for h in header)
    books: list[dict[str, Any]] = []
    for row in rows[5:]:
        title = str(cell(row, 0)).strip()
        if not title:
            continue
        if has_started:
            books.append({
                "title": title,
                "author": str(cell(row, 1)).strip(),
                "myRating": to_num(cell(row, 2)),
                "avgRating": to_num(cell(row, 3)) or 0,
                "dateStarted": str(cell(row, 4)).strip(),
                "dateRead": str(cell(row, 5)).strip(),
                "pages": int(to_num(cell(row, 6)) or 0),
                "type": str(cell(row, 7)).strip() or "Fiction",
                "genre": str(cell(row, 8)).strip() or "General",
                "series": str(cell(row, 9)).strip().lower() in ("yes", "true", "1"),
                "publishedYear": int(to_num(cell(row, 10)) or 0),
            })
        else:
            books.append({
                "title": title,
                "author": str(cell(row, 1)).strip(),
                "myRating": to_num(cell(row, 2)),
                "avgRating": to_num(cell(row, 3)) or 0,
                "dateRead": str(cell(row, 4)).strip(),
                "pages": int(to_num(cell(row, 5)) or 0),
                "type": str(cell(row, 6)).strip() or "Fiction",
                "genre": str(cell(row, 7)).strip() or "General",
                "series": str(cell(row, 8)).strip().lower() in ("yes", "true", "1"),
                "publishedYear": int(to_num(cell(row, 9)) or 0),
            })
    return books


def parse_goals_and_shifts(rows: list[list[Any]]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    goals: list[dict[str, Any]] = []
    shifts: list[dict[str, Any]] = []
    mode = ""
    for row in rows:
        first = str(cell(row, 0)).strip()
        if "PART 1:" in first:
            mode = "goals"
            continue
        if "PART 2:" in first:
            mode = "shifts"
            continue
        if not first and not str(cell(row, 1)).strip():
            continue
        if first in ("Goal", "Date / Month"):
            continue
        if mode == "goals" and first:
            goals.append({
                "goal": first,
                "status": str(cell(row, 1)).strip(),
                "progress": str(cell(row, 2)).strip(),
                "linkedTab": str(cell(row, 3)).strip(),
                "storyAngle": str(cell(row, 4)).strip(),
            })
        elif mode == "shifts" and str(cell(row, 1)).strip():
            shifts.append({
                "date": first or "2026",
                "milestone": str(cell(row, 1)).strip(),
                "category": str(cell(row, 2)).strip(),
                "note": str(cell(row, 3)).strip(),
                "dataConnection": str(cell(row, 4)).strip(),
            })
    return goals, shifts


def slugify_project(name: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return s


def parse_projects(rows: list[list[Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    img_dir = Path("public/projects")
    galleries_path = Path("src/data/project_galleries.json")
    galleries: dict[str, Any] = {}
    if galleries_path.exists():
        galleries = json.loads(galleries_path.read_text(encoding="utf-8"))

    for row in rows[5:]:
        name = str(cell(row, 0)).strip()
        if not name or name.startswith("[Add"):
            continue
        slug = slugify_project(name)
        gallery = galleries.get(slug)
        image_path = ""
        if gallery and gallery.get("cover"):
            image_path = gallery["cover"]
        elif img_dir.exists():
            for ext in (".jpg", ".jpeg", ".png", ".webp", ".gif"):
                cand = img_dir / f"{slug}{ext}"
                if cand.exists():
                    image_path = f"/projects/{cand.name}"
                    break
        items.append({
            "name": name,
            "slug": slug,
            "category": str(cell(row, 1)).strip(),
            "date": str(cell(row, 2)).strip(),
            "skills": str(cell(row, 3)).strip(),
            "sharedWith": str(cell(row, 4)).strip(),
            "status": str(cell(row, 5)).strip(),
            "link": str(cell(row, 6)).strip(),
            "notes": str(cell(row, 7)).strip(),
            "image": image_path,
            "gallery": gallery,
        })
    return items


def parse_travel(rows: list[list[Any]]) -> dict[str, Any]:
    weddings = int(to_num(cell(rows[6], 1)) or 0) if len(rows) > 6 else 0
    trips: list[dict[str, Any]] = []
    for row in rows[9:]:
        country = str(cell(row, 0)).strip()
        if not country:
            continue
        city_occ = str(cell(row, 1)).strip().replace("Fiscellas", "Family")
        trips.append({
            "country": country,
            "cityOccasion": city_occ,
            "dateLeft": str(cell(row, 2)).strip(),
            "dateBack": str(cell(row, 3)).strip(),
            "daysOut": int(to_num(cell(row, 4)) or 0),
        })
    unique_countries = sorted({t["country"] for t in trips})
    total_days = sum(t["daysOut"] for t in trips)
    return {
        "countriesCount": len(unique_countries),
        "countries": unique_countries,
        "daysOutOfUk": total_days,
        "weddingsAttended": weddings,
        "baseline2025": {"countriesCount": 6, "daysOutOfUk": 43, "weddingsAttended": 4},
        "trips": trips,
    }


def parse_events(rows: list[list[Any]]) -> list[dict[str, Any]]:
    # Privacy-safe: store only date + category (no private event names or personal locations)
    events: list[dict[str, Any]] = []
    for row in rows[5:]:
        name = str(cell(row, 1)).strip()
        if not name:
            continue
        cat = str(cell(row, 2)).strip() or "Other"
        events.append({
            "date": str(cell(row, 0)).strip(),
            "name": cat,
            "category": cat,
            "location": "",
            "highlight": "",
            "source": "",
        })
    return events


TRACKING_QUERY_PREFIXES = ("utm_", "gad_", "gbraid", "gclid", "fbclid")
MUSEUM_NAME_FIXES = {
    "Courtald Gallery": "Courtauld Gallery",
}


def clean_url(raw: str) -> str:
    url = raw.strip()
    if not url:
        return ""
    parts = urlsplit(url)
    kept_params = [
        (k, v)
        for k, v in parse_qsl(parts.query, keep_blank_values=True)
        if not any(k.lower().startswith(p) for p in TRACKING_QUERY_PREFIXES)
    ]
    return urlunsplit((parts.scheme, parts.netloc, parts.path, urlencode(kept_params), parts.fragment))


def parse_museum_date(raw: str, year: int = 2026) -> tuple[str, int]:
    s = raw.strip()
    if not s:
        return ("", 0)
    # ISO format YYYY-MM-DD
    if re.match(r"^\d{4}-\d{2}-\d{2}$", s):
        return (s, int(s[5:7]))
    # DD-Mon (e.g., 13-Nov, 06-Mar)
    for fmt in ("%d-%b", "%d %b", "%b %d", "%d-%B", "%b-%d"):
        try:
            dt = datetime.strptime(s, fmt).replace(year=year)
            return (dt.strftime("%Y-%m-%d"), dt.month)
        except ValueError:
            continue
    return (s, 0)


def parse_museums(rows: list[list[Any]], year: int = 2026) -> dict[str, Any]:
    start_idx = 3
    for i, row in enumerate(rows):
        if str(cell(row, 0)).strip().lower() == "museum":
            start_idx = i + 1
            break

    museum_img_dir = Path("public/museums")
    raw_items: list[dict[str, Any]] = []
    for row in rows[start_idx:]:
        museum = str(cell(row, 0)).strip()
        if not museum:
            continue
        museum = MUSEUM_NAME_FIXES.get(museum, museum)
        slug = slugify_project(museum)
        image_path = ""
        if museum_img_dir.exists():
            for ext in (".jpg", ".jpeg", ".png", ".webp"):
                cand = museum_img_dir / f"{slug}{ext}"
                if cand.exists():
                    image_path = f"/museums/{cand.name}"
                    break
        location = str(cell(row, 1)).strip()
        loc_parts = [p.strip() for p in location.split(",")]
        city = loc_parts[0] if loc_parts else location
        country = loc_parts[1] if len(loc_parts) > 1 else ""
        date_raw = str(cell(row, 2)).strip()
        date_iso, month_idx = parse_museum_date(date_raw, year=year)
        exhibit_raw = str(cell(row, 3)).strip()
        has_exhibit = bool(exhibit_raw) and exhibit_raw.lower() not in ("n/a", "na", "none", "-")
        exhibit = exhibit_raw if has_exhibit else ""
        link = clean_url(str(cell(row, 4)))
        raw_items.append({
            "museum": museum,
            "location": location,
            "city": city,
            "country": country,
            "dateRaw": date_raw,
            "dateIso": date_iso,
            "monthIndex": month_idx,
            "exhibit": exhibit,
            "hasExhibit": has_exhibit,
            "link": link,
            "image": image_path,
        })

    # Reverse sheet order first so same-day items listed newest-first stay chronological when sorted by dateIso
    items = list(reversed(raw_items))
    items.sort(key=lambda x: x["dateIso"] or "9999-99-99")

    monthly = [0] * 12
    city_counts: Counter[tuple[str, str]] = Counter()
    for item in items:
        if 1 <= item["monthIndex"] <= 12:
            monthly[item["monthIndex"] - 1] += 1
        city_counts[(item["city"], item["country"])] += 1

    cities = [
        {"city": city, "country": country, "count": count}
        for (city, country), count in city_counts.most_common()
    ]

    return {
        "total": len(items),
        "specialExhibitsCount": sum(1 for item in items if item["hasExhibit"]),
        "cities": cities,
        "monthly": monthly,
        "items": items,
    }


def parse_mentorship(rows: list[list[Any]], reviews: list[dict[str, Any]]) -> dict[str, Any]:
    stats: dict[str, Any] = {
        "minutes": to_num(cell(rows[4], 1)) if len(rows) > 4 else None,
        "sessions": to_num(cell(rows[5], 1)) if len(rows) > 5 else None,
        "uniqueDesigners": to_num(cell(rows[6], 1)) if len(rows) > 6 else None,
        "countriesCount": to_num(cell(rows[7], 1)) if len(rows) > 7 else None,
        "notes": {
            "minutes": str(cell(rows[4], 3)).strip() if len(rows) > 4 else "",
            "sessions": str(cell(rows[5], 3)).strip() if len(rows) > 5 else "",
            "uniqueDesigners": str(cell(rows[6], 3)).strip() if len(rows) > 6 else "",
            "countriesCount": str(cell(rows[7], 3)).strip() if len(rows) > 7 else "",
        },
    }
    topics: list[dict[str, str]] = []
    in_topics = False
    for row in rows:
        first = str(cell(row, 0)).strip()
        if first.startswith("Top Mentee Topics"):
            in_topics = True
            continue
        if in_topics and first:
            topics.append({
                "topic": first,
                "frequency": str(cell(row, 1)).strip(),
                "takeaway": str(cell(row, 2)).strip(),
            })

    badge_counts: Counter[str] = Counter()
    for rev in reviews:
        for b in rev.get("badges", []):
            badge_counts[b] += 1

    return {
        "ytd": stats,
        "baseline2025": {
            "minutes": 1980,
            "sessions": 66,
            "uniqueDesigners": 40,
            "countriesCount": 15,
        },
        "topics": topics,
        "topBadges": [{"badge": b, "count": c} for b, c in badge_counts.most_common(10)],
        "reviews": reviews,
    }


def parse_key_value_tab(rows: list[list[Any]], start_row: int = 4) -> list[dict[str, str]]:
    items: list[dict[str, str]] = []
    for row in rows[start_row:]:
        cat = str(cell(row, 0)).strip()
        if not cat:
            continue
        items.append({
            "category": cat,
            "value2026": str(cell(row, 1)).strip(),
            "baseline2025": str(cell(row, 2)).strip(),
            "link": str(cell(row, 3)).strip(),
        })
    return items


def parse_games(rows: list[list[Any]]) -> dict[str, Any]:
    games: list[dict[str, Any]] = []
    for row in rows[5:]:
        name = str(cell(row, 0)).strip()
        if not name:
            continue
        games.append({
            "name": name,
            "console": str(cell(row, 1)).strip(),
            "rawTime": str(cell(row, 2)).strip(),
            "hours": to_num(cell(row, 3)) or 0.0,
        })
    return {
        "totalHours": round(sum(g["hours"] for g in games), 1),
        "gamesCount": len(games),
        "baseline2025": {"totalHours": 480.1, "gamesCount": 18, "xboxHours": 400.2, "switchHours": 79.9},
        "games": games,
    }


def parse_photos_tab(rows: list[list[Any]], photos_json: dict[str, Any] | None) -> dict[str, Any]:
    if photos_json:
        safe = dict(photos_json)
        safe["gpsClusters"] = []
        return {
            "ready": True,
            **safe,
        }
    monthly = []
    for i, m in enumerate(MONTH_NAMES):
        row = rows[12 + i] if len(rows) > 12 + i else []
        monthly.append({
            "month": f"{m} 2026",
            "monthIndex": i + 1,
            "total": int(to_num(cell(row, 1)) or 0),
            "phone": int(to_num(cell(row, 2)) or 0),
            "digicam": int(to_num(cell(row, 3)) or 0),
            "note": str(cell(row, 4)).strip(),
        })
    total_media = int(to_num(cell(rows[4], 1)) or 0) if len(rows) > 4 else 0
    return {
        "ready": total_media > 0,
        "year": 2026,
        "summary": {
            "totalMedia": total_media,
            "phonePhotos": int(to_num(cell(rows[5], 1)) or 0) if len(rows) > 5 else 0,
            "digicamPhotos": int(to_num(cell(rows[6], 1)) or 0) if len(rows) > 6 else 0,
            "busiestMonth": str(cell(rows[7], 1)).strip() if len(rows) > 7 else "",
            "uniqueGpsClusters": int(to_num(cell(rows[8], 1)) or 0) if len(rows) > 8 else 0,
            "dogPhotos": int(to_num(cell(rows[9], 1)) or 0) if len(rows) > 9 else 0,
            "dogSharePct": None,
        },
        "monthly": monthly,
        "topCameras": [],
        "gpsClusters": [],
    }


def parse_quiz(rows: list[list[Any]]) -> list[dict[str, str]]:
    items: list[dict[str, str]] = []
    for row in rows[4:]:
        q = str(cell(row, 0)).strip()
        if not q:
            continue
        items.append({
            "question": q,
            "audience": str(cell(row, 1)).strip(),
            "dataTab": str(cell(row, 2)).strip(),
            "answer": str(cell(row, 3)).strip(),
            "revealNote": str(cell(row, 4)).strip(),
        })
    return items


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync `2026 in numbers` Google Sheet into src/data/wrapped2026.json")
    parser.add_argument("--sheet-id", default=DEFAULT_SHEET_ID, help="Google Spreadsheet ID")
    parser.add_argument("--goodreads", type=Path, default=None, help="Optional Goodreads CSV export to merge")
    parser.add_argument("--photos-json", type=Path, default=Path("src/data/google_photos_2026.json"))
    parser.add_argument("--health-json", type=Path, default=Path("src/data/google_health_2026.json"))
    parser.add_argument("--youtube-json", type=Path, default=Path("src/data/youtube_2026.json"))
    parser.add_argument("--reviews-json", type=Path, default=Path("src/data/reviews_2026.json"))
    parser.add_argument("--out", type=Path, default=Path("src/data/wrapped2026.json"))
    args = parser.parse_args()

    print(f"Syncing from Google Sheet {args.sheet_id} ...")
    goals_rows = read_sheet_tab(args.sheet_id, "Goals & Milestones")
    books_rows = read_sheet_tab(args.sheet_id, "Books")
    mentorship_rows = read_sheet_tab(args.sheet_id, "Mentorship")
    projects_rows = read_sheet_tab(args.sheet_id, "Projects & Skills")
    travel_rows = read_sheet_tab(args.sheet_id, "Travel")
    events_rows = read_sheet_tab(args.sheet_id, "Events")
    try:
        museums_rows = read_sheet_tab(args.sheet_id, "Museum Visits", "A1:F150")
    except subprocess.CalledProcessError:
        museums_rows = []
    photos_rows = read_sheet_tab(args.sheet_id, "Google Photos")
    spotify_rows = read_sheet_tab(args.sheet_id, "Spotify")
    youtube_rows = read_sheet_tab(args.sheet_id, "Youtube")
    games_rows = read_sheet_tab(args.sheet_id, "Video Games")
    quiz_rows = read_sheet_tab(args.sheet_id, "Quiz Ideas")

    goals, life_shifts = parse_goals_and_shifts(goals_rows)
    books_2026 = parse_goodreads_csv(args.goodreads, 2026) if args.goodreads else parse_books_tab(books_rows)

    reviews = []
    if args.reviews_json.exists():
        rev_data = json.loads(args.reviews_json.read_text(encoding="utf-8"))
        reviews = rev_data.get("reviews", rev_data) if isinstance(rev_data, dict) else rev_data

    photos_json = None
    if args.photos_json.exists():
        photos_json = json.loads(args.photos_json.read_text(encoding="utf-8"))

    health_json = None
    if args.health_json.exists():
        health_json = json.loads(args.health_json.read_text(encoding="utf-8"))

    youtube_json = None
    if args.youtube_json.exists():
        youtube_json = json.loads(args.youtube_json.read_text(encoding="utf-8"))

    books_ytd_count = len(books_2026) if books_2026 else 46
    books_is_csv_loaded = len(books_2026) > 0

    payload = {
        "meta": {
            "year": 2026,
            "theme": "Elizawrapped 2026",
            "subtitle": "Off social media since Jan 2026 · New dog (Odin) · New flat · New job · 2007 Orange Point & Shoot",
            "lastSynced": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
            "isYearEndFinal": False,
            "sheetUrl": f"https://docs.google.com/spreadsheets/d/{args.sheet_id}/edit",
        },
        "goals": goals,
        "lifeShifts": life_shifts,
        "books": {
            "goal": 50,
            "ytdCount": books_ytd_count,
            "csvLoaded": books_is_csv_loaded,
            "totalPages": sum(b["pages"] for b in books_2026),
            "yearlyComparison": [
                {"year": 2024, "books": 51, "pages": 19406},
                {"year": 2025, "books": 49, "pages": 21227},
                {"year": 2026, "books": books_ytd_count, "pages": sum(b["pages"] for b in books_2026), "inProgress": True},
            ],
            "carelessPeopleBridge": {
                "title": "Careless People: A Cautionary Tale of Power, Greed, and Lost Idealism",
                "author": "Sarah Wynn-Williams",
                "dateRead": "2025-12-31",
                "note": "Finished on Dec 31, 2025 — disabled social media the very next month.",
            },
            "items": books_2026,
        },
        "mentorship": parse_mentorship(mentorship_rows, reviews),
        "projects": parse_projects(projects_rows),
        "travel": parse_travel(travel_rows),
        "events": parse_events(events_rows),
        "museums": parse_museums(museums_rows),
        "photos": parse_photos_tab(photos_rows, photos_json),
        "health": {"ready": True, **health_json} if health_json else {"ready": False, "year": 2026},
        "media": {
            "spotify": {
                "ready": any(i["value2026"] for i in parse_key_value_tab(spotify_rows)),
                "rows": parse_key_value_tab(spotify_rows),
                "baseline2025": {
                    "minutes": 12969,
                    "genres": 38,
                    "listeningAge": 72,
                    "songs": 2498,
                    "albums": 15,
                    "artists": 1758,
                    "topArtist": "Turnstile (201 min)",
                    "topGenres": ["Punk", "Indie rock", "Tech house", "Classical", "Classic rock"],
                },
            },
            "youtube": {
                "ready": any(i["value2026"] for i in parse_key_value_tab(youtube_rows)),
                "rows": parse_key_value_tab(youtube_rows),
                "takeout": youtube_json,
                "baseline2025": {
                    "uniqueChannels": 2487,
                    "topChannels": ["Uri Tuchman (Top 0.4%)", "Mrwhosetheboss", "Rachel Maksy", "Morgan Eckroth", "Evan and Katelyn"],
                    "topInterests": ["Exploring tech gadgets", "Trying new recipes", "Watching travel vlogs", "Following design trends", "Discovering music"],
                },
            },
            "games": parse_games(games_rows),
        },
        "quizSheetPrompts": parse_quiz(quiz_rows),
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Synced successfully -> {args.out}")
    print(f"  Books: {payload['books']['ytdCount']} ({payload['books']['totalPages']:,} pages)")
    print(f"  Trips: {len(payload['travel']['trips'])} ({payload['travel']['daysOutOfUk']} days across {payload['travel']['countriesCount']} countries)")
    print(f"  Projects & Crafts: {len(payload['projects'])}")
    print(f"  Events: {len(payload['events'])}")
    print(f"  Museums: {payload['museums']['total']} ({payload['museums']['specialExhibitsCount']} special exhibitions across {len(payload['museums']['cities'])} cities)")
    print(f"  Mentorship YTD: {payload['mentorship']['ytd']['sessions']} sessions, {len(reviews)} reviews")
    if health_json:
        print(f"  Health (Fitbit): {health_json['summary']['totalSteps']:,} steps · {health_json['summary']['totalDistanceKm']} km · Odin {health_json['odinEffect']['deltaPct']:+}%")
    if youtube_json:
        print(f"  YouTube Takeout: {youtube_json['summary']['totalVideosWatched']:,} watches across {youtube_json['summary']['uniqueChannels']:,} channels")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
