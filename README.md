# Elizawrapped 2026

Personal 2026 Year-in-Review interactive web app, built on a **data-first architecture** so you can design and preview everything in November and refresh the entire site in one command on December 31.

## Architecture

- **Frontend:** React + TypeScript + Vite + Vanilla CSS (featuring `ElizabethsHandwriting-Regular.otf` from [ElizaFont](https://github.com/elizabethrubel/ElizaFont))
- **Single Data Contract:** `src/data/wrapped2026.json` powers every view, chart, YoY delta, and all 8 interactive "Guess Before Reveal" quiz rounds.
- **Google Sheet Sync:** `scripts/sync_from_sheet.py` pulls directly from your **2026 in numbers** Google Sheet and merges Goodreads CSV + Google Photos analyzer JSON + ADPList reviews.
- **Google Photos Analyzer:** `scripts/analyze_google_photos.py` (zero external dependencies) parses Google Takeout JSON sidecars + native JPEG EXIF Make/Model tags to split Phone vs. **2007 Orange Point & Shoot**, cluster GPS locations, and count Odin photos.

## Quick Start

```bash
npm install
npm run dev
```

## 5-Minute Year-End Refresh (Dec 31)

1. Paste December numbers into **2026 in numbers** (`Spotify`, `Youtube`, `Video Games`, final `Mentorship` totals/countries, any December trips or crafts).
2. Run the Google Takeout Photos analyzer:
   ```bash
   python3 scripts/analyze_google_photos.py ~/Downloads/Takeout/"Google Photos" \
     --dog-count <COUNT_FROM_GOOGLE_PHOTOS_SEARCH> \
     --out-json src/data/google_photos_2026.json \
     --out-tsv photos_2026_for_sheet.tsv
   ```
   *(Check the printed "Detected Camera Models" table and pass `--digicam-match "YOUR_MODEL"` if your 2007 camera uses a different EXIF string.)*
3. Export your final Goodreads library CSV and sync everything into the app:
   ```bash
   python3 scripts/sync_from_sheet.py --goodreads ~/Downloads/goodreads_library_export.csv
   npm run build
   ```
