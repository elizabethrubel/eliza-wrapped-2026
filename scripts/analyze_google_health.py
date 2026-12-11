#!/usr/bin/env python3
"""
analyze_google_health.py — Eliza-Wrapped 2026 Google Health (Fitbit) Takeout Analyzer

Reads a Google Takeout ZIP containing `Takeout/Google Health/` (no unpacking needed!)
and computes 2026 (plus 2025 baseline) stats for:
  - Total & daily average steps, distance (km & miles), 10k-step days, peak step day
  - Before vs. After Odin (Sep 15, 2026 cutoff — configurable via --odin-date)
  - Sleep duration, sleep score, deep sleep & REM %, before/after Odin & flat move
  - Resting heart rate & workout activity types (`UserExercises`)

Usage:
  python3 scripts/analyze_google_health.py /path/to/takeout-google-health.zip \
      --out-json src/data/google_health_2026.json
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def read_csv_from_zip(zf: zipfile.ZipFile, member: str):
    raw = zf.read(member).decode("utf-8-sig", errors="ignore")
    return csv.DictReader(io.StringIO(raw))


def analyze_health_zip(zip_path: Path, year: int = 2026, odin_date: str = "2026-09-18") -> dict[str, Any]:
    daily_steps: dict[str, int] = defaultdict(int)
    daily_steps_prev: dict[str, int] = defaultdict(int)
    daily_dist_m: dict[str, float] = defaultdict(float)
    daily_dist_prev_m: dict[str, float] = defaultdict(float)

    sleep_nights: dict[str, dict[str, float]] = {}
    sleep_prev: dict[str, float] = {}
    sleep_scores: dict[str, float] = {}
    rhr_by_day: dict[str, float] = {}
    rhr_prev: dict[str, float] = {}
    exercises_2026: Counter[str] = Counter()
    exercises_mins: Counter[str] = Counter()

    prev_year = year - 1

    with zipfile.ZipFile(zip_path, "r") as zf:
        names = zf.namelist()

        # 1. Steps (2026 & 2025)
        for n in names:
            if "/Steps/steps_" not in n or not n.endswith(".csv"):
                continue
            if f"steps_{year}-" in n:
                target = daily_steps
            elif f"steps_{prev_year}-" in n:
                target = daily_steps_prev
            else:
                continue
            for row in read_csv_from_zip(zf, n):
                ts = (row.get("timestamp") or "")[:10]
                if len(ts) == 10 and (ts.startswith(f"{year}-") or ts.startswith(f"{prev_year}-")):
                    try:
                        val = int(float(row.get("steps") or 0))
                        if val > 0:
                            target[ts] += val
                    except ValueError:
                        pass

        # 2. Distance (meters)
        for n in names:
            if "/Distance/distance_" not in n or not n.endswith(".csv"):
                continue
            if f"distance_{year}-" in n:
                target_d = daily_dist_m
            elif f"distance_{prev_year}-" in n:
                target_d = daily_dist_prev_m
            else:
                continue
            for row in read_csv_from_zip(zf, n):
                ts = (row.get("timestamp") or "")[:10]
                if len(ts) == 10:
                    try:
                        val = float(row.get("distance") or 0)
                        if val > 0:
                            target_d[ts] += val
                    except ValueError:
                        pass

        # 3. Sleep Sessions & Scores
        for n in names:
            if "UserSleeps_" in n and n.endswith(".csv"):
                for row in read_csv_from_zip(zf, n):
                    end_ts = (row.get("sleep_end") or "")[:10]
                    try:
                        mins = float(row.get("minutes_asleep") or 0)
                    except ValueError:
                        continue
                    if mins < 120:  # ignore short naps when computing nightly average
                        continue
                    if end_ts.startswith(f"{year}-"):
                        prev_m = sleep_nights.get(end_ts, {}).get("mins", 0)
                        if mins > prev_m:
                            sleep_nights[end_ts] = {"mins": mins}
                    elif end_ts.startswith(f"{prev_year}-"):
                        if mins > sleep_prev.get(end_ts, 0):
                            sleep_prev[end_ts] = mins

            if "UserSleepScores_" in n and n.endswith(".csv"):
                for row in read_csv_from_zip(zf, n):
                    dt = (row.get("score_time") or "")[:10]
                    if not dt.startswith(f"{year}-"):
                        continue
                    try:
                        sc = float(row.get("overall_score") or 0)
                        if sc > 0:
                            sleep_scores[dt] = sc
                    except ValueError:
                        pass

        # 4. Daily Resting Heart Rate
        for n in names:
            if n.endswith("daily_resting_heart_rate.csv"):
                for row in read_csv_from_zip(zf, n):
                    dt = (row.get("timestamp") or row.get("date") or "")[:10]
                    val_s = row.get("beats per minute") or row.get("resting_heart_rate") or row.get("value") or ""
                    try:
                        bpm = float(val_s)
                    except ValueError:
                        continue
                    if bpm <= 0:
                        continue
                    if dt.startswith(f"{year}-"):
                        rhr_by_day[dt] = bpm
                    elif dt.startswith(f"{prev_year}-"):
                        rhr_prev[dt] = bpm

        # 5. Workouts (`UserExercises`)
        for n in names:
            if "UserExercises_" in n and n.endswith(".csv"):
                for row in read_csv_from_zip(zf, n):
                    del_reason = (row.get("deletion_reason") or "").strip().upper()
                    if del_reason not in ("", "UNSPECIFIED", "NONE"):
                        continue
                    st_raw = (row.get("exercise_start") or row.get("start_time") or "").strip()
                    en_raw = (row.get("exercise_end") or row.get("end_time") or "").strip()
                    if not st_raw.startswith(f"{year}-"):
                        continue
                    act = (row.get("activity_name") or row.get("exercise_type") or "Workout").strip()
                    dur_m = 0.0
                    try:
                        if st_raw and en_raw:
                            dt_s = datetime.fromisoformat(st_raw.replace("Z", "+00:00"))
                            dt_e = datetime.fromisoformat(en_raw.replace("Z", "+00:00"))
                            delta_s = (dt_e - dt_s).total_seconds()
                            if 0 < delta_s < 86400:
                                dur_m = delta_s / 60.0
                    except ValueError:
                        dur_m = 0.0
                    exercises_2026[act] += 1
                    exercises_mins[act] += int(round(dur_m))

    # Filter out partial/unworn days (< 500 steps) when computing daily averages
    active_days_2026 = {d: s for d, s in daily_steps.items() if s >= 500}
    active_days_2025 = {d: s for d, s in daily_steps_prev.items() if s >= 500}

    total_steps_2026 = sum(daily_steps.values())
    total_steps_2025 = sum(daily_steps_prev.values())
    avg_steps_2026 = round(sum(active_days_2026.values()) / max(1, len(active_days_2026)))
    avg_steps_2025 = round(sum(active_days_2025.values()) / max(1, len(active_days_2025)))

    total_km_2026 = round(sum(daily_dist_m.values()) / 1000.0, 1)
    total_km_2025 = round(sum(daily_dist_prev_m.values()) / 1000.0, 1)

    days_10k = sum(1 for s in daily_steps.values() if s >= 10000)
    peak_day, peak_steps = max(daily_steps.items(), key=lambda x: x[1]) if daily_steps else ("", 0)

    # Top 5 highest-step days
    top_days = [
        {
            "date": d,
            "steps": s,
            "distanceKm": round(daily_dist_m.get(d, 0.0) / 1000.0, 1),
        }
        for d, s in sorted(daily_steps.items(), key=lambda x: x[1], reverse=True)[:5]
    ]

    # Weekly average steps (ISO week starting Monday)
    week_buckets: dict[str, list[tuple[str, int]]] = defaultdict(list)
    for d, s in sorted(active_days_2026.items()):
        dt_obj = datetime.strptime(d, "%Y-%m-%d")
        wk_start = (dt_obj.toordinal() - dt_obj.weekday())
        wk_label = datetime.fromordinal(wk_start).strftime("%Y-%m-%d")
        week_buckets[wk_label].append((d, s))

    weekly = []
    for wk_start in sorted(week_buckets.keys()):
        pts = week_buckets[wk_start]
        avg_w = round(sum(s for _, s in pts) / len(pts))
        weekly.append({
            "weekStart": wk_start,
            "days": len(pts),
            "avgSteps": avg_w,
            "totalSteps": sum(s for _, s in pts),
            "isPostOdin": wk_start >= odin_date or any(d >= odin_date for d, _ in pts),
        })

    # Before vs. After Odin (Sep 18, 2026)
    pre_odin = [s for d, s in active_days_2026.items() if d < odin_date]
    post_odin = [s for d, s in active_days_2026.items() if d >= odin_date]
    pre_avg = round(sum(pre_odin) / max(1, len(pre_odin)))
    post_avg = round(sum(post_odin) / max(1, len(post_odin)))
    odin_delta_pct = round(((post_avg - pre_avg) / max(1, pre_avg)) * 100, 1)

    # Monthly breakdown
    monthly = []
    for m in range(1, 13):
        prefix = f"{year}-{m:02d}-"
        m_days = [s for d, s in active_days_2026.items() if d.startswith(prefix)]
        m_dist = sum(v for d, v in daily_dist_m.items() if d.startswith(prefix)) / 1000.0
        m_sleep = [v["mins"] for d, v in sleep_nights.items() if d.startswith(prefix)]
        m_score = [v for d, v in sleep_scores.items() if d.startswith(prefix)]
        m_rhr = [v for d, v in rhr_by_day.items() if d.startswith(prefix)]
        monthly.append({
            "month": f"{MONTH_LABELS[m - 1]} {year}",
            "monthIndex": m,
            "daysTracked": len(m_days),
            "totalSteps": sum(s for d, s in daily_steps.items() if d.startswith(prefix)),
            "avgSteps": round(sum(m_days) / len(m_days)) if m_days else 0,
            "distanceKm": round(m_dist, 1),
            "days10k": sum(1 for s in m_days if s >= 10000),
            "avgSleepHrs": round((sum(m_sleep) / len(m_sleep)) / 60.0, 2) if m_sleep else None,
            "avgSleepScore": round(sum(m_score) / len(m_score), 1) if m_score else None,
            "avgRhr": round(sum(m_rhr) / len(m_rhr), 1) if m_rhr else None,
        })

    avg_sleep_hrs_2026 = round((sum(v["mins"] for v in sleep_nights.values()) / max(1, len(sleep_nights))) / 60.0, 2) if sleep_nights else None
    avg_sleep_hrs_2025 = round((sum(sleep_prev.values()) / max(1, len(sleep_prev))) / 60.0, 2) if sleep_prev else None
    avg_score_2026 = round(sum(sleep_scores.values()) / len(sleep_scores), 1) if sleep_scores else None
    avg_rhr_2026 = round(sum(rhr_by_day.values()) / len(rhr_by_day), 1) if rhr_by_day else None
    avg_rhr_2025 = round(sum(rhr_prev.values()) / len(rhr_prev), 1) if rhr_prev else None

    return {
        "year": year,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "summary": {
            "totalSteps": total_steps_2026,
            "avgDailySteps": avg_steps_2026,
            "daysTracked": len(active_days_2026),
            "totalDistanceKm": total_km_2026,
            "totalDistanceMiles": round(total_km_2026 * 0.621371, 1),
            "days10kPlus": days_10k,
            "peakStepDay": peak_day,
            "peakSteps": peak_steps,
            "avgSleepHrs": avg_sleep_hrs_2026,
            "sleepNightsTracked": len(sleep_nights),
            "avgSleepScore": avg_score_2026,
            "avgRestingHr": avg_rhr_2026,
            "totalWorkouts": sum(exercises_2026.values()),
            "totalWorkoutHours": round(sum(exercises_mins.values()) / 60.0, 1),
        },
        "baseline2025": {
            "totalSteps": total_steps_2025,
            "avgDailySteps": avg_steps_2025,
            "totalDistanceKm": total_km_2025,
            "avgSleepHrs": avg_sleep_hrs_2025,
            "avgRestingHr": avg_rhr_2025,
        },
        "odinEffect": {
            "cutoffDate": odin_date,
            "beforeAvgSteps": pre_avg,
            "beforeDays": len(pre_odin),
            "afterAvgSteps": post_avg,
            "afterDays": len(post_odin),
            "deltaSteps": post_avg - pre_avg,
            "deltaPct": odin_delta_pct,
        },
        "topDays": top_days,
        "weekly": weekly,
        "monthly": monthly,
        "topWorkouts": [
            {"activity": act, "count": cnt, "totalMins": exercises_mins[act]}
            for act, cnt in exercises_2026.most_common(10)
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze Google Health (Fitbit) Takeout ZIP for Eliza-Wrapped 2026.")
    parser.add_argument("zip_path", type=Path)
    parser.add_argument("--year", type=int, default=2026)
    parser.add_argument("--odin-date", default="2026-09-18")
    parser.add_argument("--out-json", type=Path, default=Path("src/data/google_health_2026.json"))
    args = parser.parse_args()

    res = analyze_health_zip(args.zip_path, args.year, args.odin_date)
    s = res["summary"]
    b = res["baseline2025"]
    o = res["odinEffect"]
    print(f"\n=== Google Health / Fitbit ({args.year}) ===")
    print(f"Total Steps      : {s['totalSteps']:,} ({s['avgDailySteps']:,}/day across {s['daysTracked']} days; 2025 avg: {b['avgDailySteps']:,})")
    print(f"Total Distance   : {s['totalDistanceKm']:,} km ({s['totalDistanceMiles']:,} miles; 2025: {b['totalDistanceKm']:,} km)")
    print(f"10k+ Step Days   : {s['days10kPlus']} · Peak Day: {s['peakStepDay']} ({s['peakSteps']:,} steps)")
    print(f"ODIN EFFECT      : Pre-{o['cutoffDate']}: {o['beforeAvgSteps']:,}/day ({o['beforeDays']}d) -> Post: {o['afterAvgSteps']:,}/day ({o['afterDays']}d) = {o['deltaSteps']:+,} ({o['deltaPct']:+}%)")
    print(f"Sleep            : {s['avgSleepHrs']} hrs/night ({s['sleepNightsTracked']} nights, score {s['avgSleepScore']}; 2025: {b['avgSleepHrs']} hrs)")
    print(f"Resting HR       : {s['avgRestingHr']} bpm (2025: {b['avgRestingHr']} bpm)")
    print(f"Top Workouts     : {res['topWorkouts'][:6]}")
    print("\nMonthly Avg Steps:")
    for m in res["monthly"]:
        if m["daysTracked"]:
            print(f"  {m['month']}: {m['avgSteps']:,}/day ({m['distanceKm']} km, {m['days10k']}x 10k+, sleep {m['avgSleepHrs']}h)")

    args.out_json.parent.mkdir(parents=True, exist_ok=True)
    args.out_json.write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(f"\nSaved -> {args.out_json}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
