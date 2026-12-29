# FitPop — Colorful Offline-First Workout Logger PWA

A fast, zero-friction, mobile-first Workout Logger Progressive Web App (PWA) built with **React, Vite, Tailwind CSS, Lucide Icons, localStorage, and IndexedDB**. No backend or login required.

## Highlights
- **Zero-Friction Instant Launch**: Opens directly to your workout screen.
- **28 Animated Cartoon Exercises**: Distinct flat-cartoon animated SVG character illustrations across Chest, Back, Legs, Shoulders, Arms, and Core — plus optional `gifUrl` override with automatic SVG fallback.
- **Smart Hindi / Hinglish / English Voice Logger**: Uses the browser Web Speech API (`hi-IN` / `en-IN`) + offline word-to-number parser (Devanagari & Roman Hindi numbers, halves like `साढ़े सात`, `डेढ़ सौ`, bodyweight sets, and text command input for noisy gyms).
- **Interactive Monthly Calendar**: Muscle-colored dots on workout days, grouped sets with edit/duplicate/delete, and tactile quick logger bottom sheet with weight slider, steppers, rep pills, `Save & Add Another Set`, and automatic PR badge.
- **Instant Copy/Paste Backup (`WLK1:`) & `.json` / `.csv` Transfer**: Move all data between phones in under 1 minute with preview + UUID-deduplicated **Merge** or **Replace All**.
- **Installable Offline-First PWA**: Relative `./` paths so it works cleanly on root domains (Netlify / Vercel) AND GitHub Pages subpaths (`/<repo-name>/`).

## Development
```bash
npm install
npm run dev
npm run build
```

## Deploy to GitHub Pages
A ready-to-run workflow is included at `.github/workflows/deploy.yml`. Push to `main` and enable **Settings → Pages → Source: GitHub Actions**.
