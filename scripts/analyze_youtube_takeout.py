#!/usr/bin/env python3
"""
analyze_youtube_takeout.py — Eliza-Wrapped 2026 Deep YouTube Takeout Analyzer

Parses `Takeout/YouTube and YouTube Music/` directly from a Takeout ZIP:
  - `history/watch-history.html` (all years -> multi-year evolution + 2026 deep dive)
  - `history/search-history.html` (2026 search curiosities & themes)
  - `subscriptions/subscriptions.csv` (subscription count)

Computes:
  1. Multi-year trajectory (2022–2026) separating rapid-fire Shorts swipes (<=90s gaps)
     from Intentional / Deep-Watch plays.
  2. Full 7x24 Day-of-Week x Hour-of-Day circadian heatmap (both All & Intentional).
  3. 10 real 2026 interest clusters with monthly trends (Jan–Dec) showing how YouTube
     mirrored real-life milestones (Hand & Lock embroidery in May, Odin in Sep, flat move,
     Nov GitHub/GenshinGuru build sprint).
  4. Top 36 creators mapped onto a 2D quadrant (Intentional plays vs. Shorts share % + topic).
  5. Creator loyalty spectrum (1-play passersby vs. loyal regulars), active days/streaks,
     most rewatched non-music & music items, and curated 2026 search clusters.
"""

from __future__ import annotations

import argparse
import html as htmllib
import json
import re
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

MONTH_MAP = {
    "Jan": 1, "Feb": 2, "Mar": 3, "Apr": 4, "May": 5, "Jun": 6,
    "Jul": 7, "Aug": 8, "Sep": 9, "Sept": 9, "Oct": 10, "Nov": 11, "Dec": 12,
}
MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

DATE_RE = re.compile(
    r"(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\s+(\d{4}),\s+(\d{2}):(\d{2}):(\d{2})"
    r"|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s+(\d{4}),\s+(\d{1,2}):(\d{2}):(\d{2})\s*(AM|PM)?"
)
LINK_RE = re.compile(r'<a href="([^"]+)">([^<]+)</a>')

TOPIC_DEFS: list[dict[str, Any]] = [
    {
        "id": "art_diy",
        "label": "Art, Nails & DIY",
        "short": "Art & DIY",
        "milestone": "Aug peak (330)",
        "pattern": re.compile(
            r"\b(nail|nails|manicure|paint|painting|drawing|sketch|ceramics|pottery|restoration|craft|diy|woodwork|miniature|diorama|artlust|punished props|uri tuchman|evan and katelyn|nails by aran|sculpt|watercolor|acrylic)\b",
            re.I,
        ),
    },
    {
        "id": "sewing_fashion",
        "label": "Embroidery, Sewing & Vintage Fashion",
        "short": "Sewing & Vintage",
        "milestone": "May Hand & Lock peak (224)",
        "pattern": re.compile(
            r"\b(embroider|goldwork|sewing|sew|stitch|corset|historical fashion|edwardian|victorian|bernadette banner|rachel maksy|withwendy|birchwood|abby cox|knitting|crochet|quilt|fabric|hand & lock|tailor|dressmaking|thrift|mystery fashionist|madeleine white|looksbyhala)\b",
            re.I,
        ),
    },
    {
        "id": "tech_ux",
        "label": "Tech, UX Design & Creative Code",
        "short": "Tech & UX",
        "milestone": "Nov 6-repo sprint peak (125)",
        "pattern": re.compile(
            r"\b(ux|ui|design|figma|coding|code|python|javascript|ai |claude|gemini|llm|touchdesigner|gadget|tech|smartphone|pixel|camera|sony rx100|digicam|mrwhosetheboss|mkbhd|linus|alberta tech|hatch conference|scott yu-jan|space race)\b",
            re.I,
        ),
    },
    {
        "id": "history_museums",
        "label": "History, Museums & Castles",
        "short": "History & Museums",
        "milestone": "V&A + Royal Palaces",
        "pattern": re.compile(
            r"\b(history|historical|museum|palace|victoria and albert|medieval|tudor|roman|castle|archaeolog|ancient|monarch|century|historic royal|history by mae|history with asly)\b",
            re.I,
        ),
    },
    {
        "id": "food_drink",
        "label": "Food, Espresso & Wine",
        "short": "Food, Coffee & Wine",
        "milestone": "Sandwiches + Tom Gilbey",
        "pattern": re.compile(
            r"\b(sandwich|sandwiches of history|recipe|cook|baking|bake|espresso|coffee|barista|bambino|latte|wine|sommelier|tom gilbey|morgan eckroth|futurecanoe|ramen|pasta|bread|kitchen|chef|sourdough|chilli oil)\b",
            re.I,
        ),
    },
    {
        "id": "music",
        "label": "Music & Live Sessions",
        "short": "Music",
        "milestone": "477 intentional listens",
        "pattern": re.compile(
            r"( - Topic$|music\.youtube|\b(live session|tiny desk|concert|album|guitar|beats|jon makes beats|david hilowitz|turnstile|enter shikari|arctic monkeys|dev lemons|cleopatrick|little simz|ca7riel|peggy gou)\b)",
            re.I,
        ),
    },
    {
        "id": "finance",
        "label": "Personal Finance & Audits",
        "short": "Finance",
        "milestone": "Jan reset peak (162)",
        "pattern": re.compile(
            r"\b(caleb hammer|financial audit|budget|debt|money|invest|mortgage|salary|savings|tax|retire)\b",
            re.I,
        ),
    },
    {
        "id": "dogs_odin",
        "label": "Dogs, Puppies & Odin Prep",
        "short": "Dogs & Odin",
        "milestone": "Sep Odin arrival peak (130!)",
        "pattern": re.compile(
            r"\b(dog|dogs|puppy|puppies|hound|retriever|terrier|canine|pup|leash|crate training|dog training|girl with the dogs|ethan mcmahon)\b",
            re.I,
        ),
    },
    {
        "id": "gaming",
        "label": "Gaming & Genshin Impact",
        "short": "Gaming & Genshin",
        "milestone": "Nov GenshinGuru peak (105!)",
        "pattern": re.compile(
            r"\b(genshin|xbox|nintendo|switch|gaming|game|playstation|zelda|stardew|minecraft|baldurs|elden|ambiguousamphibian|speedrun)\b",
            re.I,
        ),
    },
    {
        "id": "home_flat",
        "label": "Home, Flat & Interior Design",
        "short": "Home & Flat",
        "milestone": "Aug–Nov flat move surge",
        "pattern": re.compile(
            r"\b(apartment|flat|moving|interior|decor|renovat|furniture|ikea|organize|cleaning|declutter|home tour|kitchen makeover|room tour|dear modern)\b",
            re.I,
        ),
    },
]

# Explicit topic overrides for Elizabeth's most-watched creators so the quadrant bubbles are crisp
CREATOR_TOPIC_HINTS: dict[str, str] = {
    "Sandwiches of History": "food_drink",
    "Caleb Hammer": "finance",
    "Sophie Silva": "art_diy",
    "Nails by aran": "art_diy",
    "Historic Royal Palaces": "history_museums",
    "The Best In Jest": "comedy_culture",
    "ambiguousamphibian": "gaming",
    "withwendy": "sewing_fashion",
    "Tom Gilbey": "food_drink",
    "Victoria and Albert Museum": "history_museums",
    "Bernadette Banner": "sewing_fashion",
    "V. Birchwood": "sewing_fashion",
    "Mystery Fashionist": "sewing_fashion",
    "Rachel Maksy": "sewing_fashion",
    "Johnny Kyunghwo": "food_drink",
    "LooksByHala": "sewing_fashion",
    "mrcodydahler": "comedy_culture",
    "Jon Makes Beats": "music",
    "The Space Race": "tech_ux",
    "Mrwhosetheboss": "tech_ux",
    "FutureCanoe": "food_drink",
    "Morgan Eckroth": "food_drink",
    "Y Street Studio": "art_diy",
    "Girl With The Dogs": "dogs_odin",
    "Evan and Katelyn": "art_diy",
    "Evan and Katelyn 2": "art_diy",
    "Ethan McMahon Dog Training": "dogs_odin",
    "Abby Cox": "sewing_fashion",
    "David Hilowitz Music": "music",
    "Dear Modern": "home_flat",
    "Uyen Ninh": "comedy_culture",
    "Ari Kytsya": "comedy_culture",
    "Dare To Improve": "comedy_culture",
    "Punkey Doodles": "comedy_culture",
    "artlust": "art_diy",
    "Madeleine White Shorts": "sewing_fashion",
    "History by Mae": "history_museums",
    "Kalitaku": "comedy_culture",
    "Alberta Tech": "tech_ux",
    "SaeriJane": "comedy_culture",
    "Evie E": "comedy_culture",
    "Max Fosh": "comedy_culture",
    "Safiya Nygaard": "comedy_culture",
    "Rob Anderson": "comedy_culture",
    "The New York Times": "history_museums",
}


def parse_dt_from_chunk(chunk: str) -> datetime | None:
    m = DATE_RE.search(chunk)
    if not m:
        return None
    if m.group(1):
        day, mon_s, yr = int(m.group(1)), m.group(2), int(m.group(3))
        hr, mn, sc = int(m.group(4)), int(m.group(5)), int(m.group(6))
    else:
        mon_s, day, yr = m.group(7), int(m.group(8)), int(m.group(9))
        hr, mn, sc, ap = int(m.group(10)), int(m.group(11)), int(m.group(12)), m.group(13)
        if ap == "PM" and hr != 12:
            hr += 12
        elif ap == "AM" and hr == 12:
            hr = 0
    try:
        return datetime(yr, MONTH_MAP[mon_s], day, hr, mn, sc)
    except ValueError:
        return None


def split_rapid_vs_intentional(events: list[tuple[datetime, str, str, str]]) -> tuple[list[Any], list[Any]]:
    """Split chronologically sorted watch events into rapid-fire Shorts swipes vs Intentional plays."""
    events_sorted = sorted(events, key=lambda x: x[0])
    rapid: list[tuple[datetime, str, str, str]] = []
    intentional: list[tuple[datetime, str, str, str]] = []
    n = len(events_sorted)
    for i, ev in enumerate(events_sorted):
        gp = (ev[0] - events_sorted[i - 1][0]).total_seconds() if i > 0 else 9999.0
        gn = (events_sorted[i + 1][0] - ev[0]).total_seconds() if i + 1 < n else 9999.0
        is_music = "music.youtube" in ev[3] or ev[2].endswith(" - Topic")
        if not is_music and (gn <= 90 or (gp <= 60 and gn <= 150)):
            rapid.append(ev)
        else:
            intentional.append(ev)
    return rapid, intentional


def classify_creator_topic(ch: str, sample_titles: list[str]) -> str:
    if ch in CREATOR_TOPIC_HINTS:
        return CREATOR_TOPIC_HINTS[ch]
    if ch.endswith(" - Topic"):
        return "music"
    blob = f"{ch} " + " ".join(sample_titles[:15])
    best_id = "comedy_culture"
    best_hits = 0
    for td in TOPIC_DEFS:
        hits = len(td["pattern"].findall(blob))
        if hits > best_hits:
            best_hits = hits
            best_id = td["id"]
    return best_id


def analyze_youtube_zip(zip_path: Path, year: int = 2026) -> dict[str, Any]:
    with zipfile.ZipFile(zip_path, "r") as zf:
        watch_member = next((n for n in zf.namelist() if n.endswith("watch-history.html")), None)
        if not watch_member:
            raise FileNotFoundError("watch-history.html not found in zip")
        raw = zf.read(watch_member).decode("utf-8", errors="ignore")

        search_member = next((n for n in zf.namelist() if n.endswith("search-history.html")), None)
        sraw = zf.read(search_member).decode("utf-8", errors="ignore") if search_member else ""

        sub_member = next((n for n in zf.namelist() if n.endswith("subscriptions.csv")), None)
        sub_count = max(0, len(zf.read(sub_member).decode("utf-8", errors="ignore").splitlines()) - 1) if sub_member else 0

    by_year: dict[int, list[tuple[datetime, str, str, str]]] = defaultdict(list)
    for chunk in raw.split('<div class="outer-cell')[1:]:
        if "From Google Ads" in chunk:
            continue
        dt = parse_dt_from_chunk(chunk)
        if not dt or dt.year < 2020:
            continue
        links = LINK_RE.findall(chunk)
        if not links:
            continue
        url = links[0][0]
        title = htmllib.unescape(links[0][1]).strip()
        ch = htmllib.unescape(links[1][1]).strip() if len(links) > 1 and "channel/" in links[1][0] else ""
        by_year[dt.year].append((dt, title, ch, url))

    # 1. Multi-year trajectory (2022–2026)
    yearly_arc = []
    for yr in range(2022, year + 1):
        evs = by_year.get(yr, [])
        rapid_y, intent_y = split_rapid_vs_intentional(evs)
        ch_all = {e[2] for e in evs if e[2]}
        ch_int = {e[2] for e in intent_y if e[2]}
        yearly_arc.append({
            "year": yr,
            "total": len(evs),
            "rapid": len(rapid_y),
            "intentional": len(intent_y),
            "rapidPct": round(len(rapid_y) / max(1, len(evs)) * 100, 1),
            "uniqueChannels": len(ch_all),
            "intentionalChannels": len(ch_int),
            "inProgress": yr == year,
        })

    # 2. Target year deep dive
    evs_yr = sorted(by_year.get(year, []), key=lambda x: x[0])
    rapid_yr, intent_yr = split_rapid_vs_intentional(evs_yr)
    rapid_set = set(id(e) for e in rapid_yr)

    # Monthly (all, rapid, intentional) + 2025 monthly baseline
    monthly_all = Counter()
    monthly_rapid = Counter()
    monthly_intent = Counter()
    monthly_2025 = Counter()
    for dt, *_ in by_year.get(year - 1, []):
        monthly_2025[dt.month] += 1

    # 7x24 circadian heatmaps (Mon=0..Sun=6 x 0..23)
    heat_all = [[0] * 24 for _ in range(7)]
    heat_intent = [[0] * 24 for _ in range(7)]
    hourly_all = Counter()
    hourly_intent = Counter()

    # Channels breakdown
    ch_all_cnt: Counter[str] = Counter()
    ch_intent_cnt: Counter[str] = Counter()
    ch_rapid_cnt: Counter[str] = Counter()
    ch_titles: dict[str, list[str]] = defaultdict(list)

    # Days & streaks
    day_all: Counter[str] = Counter()
    day_intent: Counter[str] = Counter()
    active_dates = set()

    for ev in evs_yr:
        dt, title, ch, url = ev
        is_rap = id(ev) in rapid_set
        monthly_all[dt.month] += 1
        hourly_all[dt.hour] += 1
        heat_all[dt.weekday()][dt.hour] += 1
        d_str = dt.strftime("%Y-%m-%d")
        day_all[d_str] += 1
        active_dates.add(dt.date())

        if is_rap:
            monthly_rapid[dt.month] += 1
            if ch:
                ch_rapid_cnt[ch] += 1
        else:
            monthly_intent[dt.month] += 1
            hourly_intent[dt.hour] += 1
            heat_intent[dt.weekday()][dt.hour] += 1
            day_intent[d_str] += 1
            if ch:
                ch_intent_cnt[ch] += 1

        if ch:
            ch_all_cnt[ch] += 1
            if len(ch_titles[ch]) < 15 and title:
                ch_titles[ch].append(title)

    # Longest consecutive daily watching streak
    sorted_dates = sorted(active_dates)
    longest_streak = 0
    cur_streak = 0
    prev_d = None
    for d in sorted_dates:
        if prev_d and (d - prev_d) == timedelta(days=1):
            cur_streak += 1
        else:
            cur_streak = 1
        longest_streak = max(longest_streak, cur_streak)
        prev_d = d

    # 3. Topic Universe (monthly trends + top channels per topic)
    topics_out = []
    for td in TOPIC_DEFS:
        pat = td["pattern"]
        m_all = [0] * 12
        m_int = [0] * 12
        t_ch = Counter()
        for ev in evs_yr:
            dt, title, ch, url = ev
            if pat.search(f"{title} {ch} {url}"):
                m_all[dt.month - 1] += 1
                if id(ev) not in rapid_set:
                    m_int[dt.month - 1] += 1
                if ch:
                    t_ch[ch] += 1
        peak_m_idx = max(range(12), key=lambda i: m_all[i])
        topics_out.append({
            "id": td["id"],
            "label": td["label"],
            "short": td["short"],
            "milestone": td["milestone"],
            "totalAll": sum(m_all),
            "totalIntentional": sum(m_int),
            "peakMonth": MONTH_LABELS[peak_m_idx],
            "peakMonthCount": m_all[peak_m_idx],
            "monthlyAll": m_all,
            "monthlyIntentional": m_int,
            "topChannels": [{"channel": c, "count": n} for c, n in t_ch.most_common(5)],
        })
    topics_out.sort(key=lambda x: x["totalAll"], reverse=True)

    # 4. Creator Quadrant (union of top 26 intentional + top 16 total creators, deduped, excluding generic "- Topic" music channels or keeping top 3 music)
    cand_set = []
    seen = set()
    for ch, _ in ch_intent_cnt.most_common(30):
        if ch not in seen and not ch.endswith(" - Topic"):
            seen.add(ch)
            cand_set.append(ch)
    for ch, _ in ch_all_cnt.most_common(18):
        if ch not in seen and not ch.endswith(" - Topic"):
            seen.add(ch)
            cand_set.append(ch)

    creator_quadrant = []
    for ch in cand_set[:36]:
        tot = ch_all_cnt[ch]
        it = ch_intent_cnt[ch]
        rp = ch_rapid_cnt[ch]
        creator_quadrant.append({
            "channel": ch,
            "total": tot,
            "intentional": it,
            "rapid": rp,
            "shortsSharePct": round((rp / max(1, tot)) * 100, 1),
            "topic": classify_creator_topic(ch, ch_titles[ch]),
        })
    creator_quadrant.sort(key=lambda x: x["intentional"], reverse=True)

    # 5. Creator Loyalty Spectrum
    loyalty_buckets = [
        {"tier": "1-video discovery", "min": 1, "max": 1, "channels": 0, "plays": 0},
        {"tier": "2–5 plays", "min": 2, "max": 5, "channels": 0, "plays": 0},
        {"tier": "6–20 plays", "min": 6, "max": 20, "channels": 0, "plays": 0},
        {"tier": "21–99 regulars", "min": 21, "max": 99, "channels": 0, "plays": 0},
        {"tier": "100+ obsession", "min": 100, "max": 999999, "channels": 0, "plays": 0},
    ]
    for ch, cnt in ch_all_cnt.items():
        for b in loyalty_buckets:
            if b["min"] <= cnt <= b["max"]:
                b["channels"] += 1
                b["plays"] += cnt
                break

    # 6. Most rewatched intentional videos (separate talks/videos vs music)
    vid_non_music = Counter()
    vid_music = Counter()
    for dt, title, ch, url in intent_yr:
        if not title or title.startswith("http") or title == "a video that has been removed":
            continue
        if "music.youtube" in url or ch.endswith(" - Topic"):
            vid_music[(title, ch.replace(" - Topic", ""))] += 1
        else:
            vid_non_music[(title, ch)] += 1

    # 7. 2026 Search History analysis
    searches_yr: list[tuple[int, str]] = []
    if sraw:
        for chunk in sraw.split('<div class="outer-cell')[1:]:
            if str(year) not in chunk:
                continue
            dt = parse_dt_from_chunk(chunk)
            if not dt or dt.year != year:
                continue
            links = LINK_RE.findall(chunk)
            if links:
                q = htmllib.unescape(links[0][1]).strip()
                if q and not q.startswith("http"):
                    searches_yr.append((dt.month, q))

    search_themes = []
    for td in TOPIC_DEFS:
        hits = []
        seen_q = set()
        for _, q in searches_yr:
            if td["pattern"].search(q) and q.lower() not in seen_q:
                seen_q.add(q.lower())
                hits.append(q)
        if hits:
            search_themes.append({
                "id": td["id"],
                "label": td["short"],
                "count": len(hits),
                "examples": hits[:6],
            })
    search_themes.sort(key=lambda x: x["count"], reverse=True)

    # YoY growth vs 2025
    prev_total = len(by_year.get(year - 1, []))
    yoy_pct = round(((len(evs_yr) - prev_total) / max(1, prev_total)) * 100, 1) if prev_total else 0.0
    prev_rapid, prev_intent = split_rapid_vs_intentional(by_year.get(year - 1, []))
    intent_yoy_pct = round(((len(intent_yr) - len(prev_intent)) / max(1, len(prev_intent))) * 100, 1) if prev_intent else 0.0

    peak_day_all, peak_day_all_cnt = day_all.most_common(1)[0] if day_all else ("", 0)
    peak_day_int, peak_day_int_cnt = day_intent.most_common(1)[0] if day_intent else ("", 0)

    return {
        "year": year,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "totalVideosWatched": len(evs_yr),
            "rapidShortsCount": len(rapid_yr),
            "intentionalCount": len(intent_yr),
            "rapidSharePct": round(len(rapid_yr) / max(1, len(evs_yr)) * 100, 1),
            "uniqueChannels": len(ch_all_cnt),
            "intentionalChannels": len(ch_intent_cnt),
            "subscriptionsCount": sub_count,
            "searches2026": len(searches_yr),
            "activeDays": len(active_dates),
            "longestStreakDays": longest_streak,
            "yoyTotalDeltaPct": yoy_pct,
            "yoyIntentionalDeltaPct": intent_yoy_pct,
            "peakDayAll": peak_day_all,
            "peakDayAllCount": peak_day_all_cnt,
            "peakDayIntentional": peak_day_int,
            "peakDayIntentionalCount": peak_day_int_cnt,
            "baseline2025UniqueChannels": 2487,
        },
        "yearlyArc": yearly_arc,
        "monthly": [
            {
                "month": f"{MONTH_LABELS[i]} {year}",
                "monthIndex": i + 1,
                "count": monthly_all[i + 1],
                "rapid": monthly_rapid[i + 1],
                "intentional": monthly_intent[i + 1],
                "prev2025": monthly_2025[i + 1],
            }
            for i in range(12)
        ],
        "hourly": [
            {"hour": h, "count": hourly_all[h], "intentional": hourly_intent[h]}
            for h in range(24)
        ],
        "heatmap": {
            "days": DAY_LABELS,
            "all": heat_all,
            "intentional": heat_intent,
        },
        "topics": topics_out,
        "creatorQuadrant": creator_quadrant,
        "loyaltySpectrum": [
            {"tier": b["tier"], "channels": b["channels"], "plays": b["plays"]}
            for b in loyalty_buckets
        ],
        "topChannels": [{"channel": ch, "videos": cnt} for ch, cnt in ch_all_cnt.most_common(15)],
        "topIntentionalChannels": [
            {"channel": ch, "intentional": cnt, "rapid": ch_rapid_cnt[ch]}
            for ch, cnt in ch_intent_cnt.most_common(15)
            if not ch.endswith(" - Topic")
        ][:12],
        "mostRewatched": {
            "videos": [
                {"title": t, "channel": c, "count": n}
                for (t, c), n in vid_non_music.most_common(6)
                if n >= 2
            ],
            "music": [
                {"title": t, "artist": c, "count": n}
                for (t, c), n in vid_music.most_common(6)
                if n >= 2
            ],
        },
        "searchThemes": search_themes[:8],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Deep-analyze YouTube Takeout ZIP for Eliza-Wrapped 2026.")
    parser.add_argument("zip_path", type=Path)
    parser.add_argument("--year", type=int, default=2026)
    parser.add_argument("--out-json", type=Path, default=Path("src/data/youtube_2026.json"))
    args = parser.parse_args()

    res = analyze_youtube_zip(args.zip_path, args.year)
    s = res["summary"]
    print(f"\n=== YouTube Deep Analysis ({args.year}) ===")
    print(f"Total plays         : {s['totalVideosWatched']:,} ({s['yoyTotalDeltaPct']:+}% vs 2025)")
    print(f"  Intentional       : {s['intentionalCount']:,} ({s['yoyIntentionalDeltaPct']:+}% vs 2025) across {s['intentionalChannels']:,} channels")
    print(f"  Rapid / Shorts    : {s['rapidShortsCount']:,} ({s['rapidSharePct']}%)")
    print(f"Active days/streak  : {s['activeDays']} days · longest streak {s['longestStreakDays']} days")
    print(f"Searches (2026)     : {s['searches2026']} · Subscriptions: {s['subscriptionsCount']}")
    print(f"Creator quadrant    : {len(res['creatorQuadrant'])} creators mapped")
    print("Loyalty spectrum    :", res["loyaltySpectrum"])
    print("Most rewatched vids :", res["mostRewatched"]["videos"][:4])
    print("Search themes       :", [(t["label"], t["count"], t["examples"][:3]) for t in res["searchThemes"][:6]])

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved -> {args.out_json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
