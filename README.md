# Fitness and Habitrackzz

> *"Ini excuses ku chance illa"* — Workouts, micro-habit streaks, and your own action-taking **AI Agent** inside one installable offline-ready web app.

Built by **Belintan B.** ([github.com/belintan07](https://github.com/belintan07)) · [Portfolio](https://portfolio-kappa-ivory-81.vercel.app/) · TICFIBER · Studio · Tuticorin, IN

**Live App:** [habit-tracker-chi-snowy.vercel.app](https://habit-tracker-chi-snowy.vercel.app/)

---

## Features

- **Installable PWA App**: Standalone manifest (`public/manifest.webmanifest`), PNG/SVG icons, service worker offline caching (`public/sw.js`), app shortcuts, and in-app install prompt.
- **Floating Animated Glass Navigation**: Spring-animated sliding pill indicator on desktop (`Header.jsx`), mobile floating bottom glass dock (`BottomNav.jsx`), page-transition sweep bar, and `Ctrl+K` / `⌘K` Command Palette.
- **Overview Bento Dashboard**: Weekly dual SVG chart (completion bars + glowing trend spline with hover breakdown), active streak sparklines, weekly completion ring, fitness snapshot, and quick AI Agent launcher.
- **Fitness & Strength Studio**: Active workouts (*Leg Day*, *Upper Body Push*, *Back & Core Power*, *Cardio & Mobility*), live reps/weight counter with 45s rest timer, live Heart Rate spline graph, Performance Trends bar chart, 12-week Activity Heatmap, and workout log history.
- **Micro-Habits & 365-Day Matrix**: Add/delete custom or suggested habits, interactive 7-day check-in strips, full 365-day matrix calendar, and personal progress milestones.
- **Build Your Own AI Agent — Go beyond ChatGPT!**: Dedicated animated tab with:
  - Live in-browser deterministic tool-calling runner that executes real actions against your habits, workouts, theme, and navigation with inspectable JSON traces.
  - Visual Agent Builder to toggle tool permissions, switch `Auto-Execute` vs `Confirm First` guardrails, and customize persona/goal.
  - Hands-on Certification Workshop showcase featuring **Surabhi Srivastava, Data Science Trainer at NDMIT**, with 4 interactive curriculum modules and a downloadable SVG certificate preview.
- **Explore Showcase**: Parallax hero, bento grid layout, auto-rotating testimonials (pause on hover), scroll-driven reveals, and uniform **About**, **Services**, and **Contact** sections powered by `src/config/appConfig.js`.
- **Obsidian Dark & Warm Light Themes**: Instant CSS variable theme switching with `prefers-reduced-motion` support.

---

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## License

Apache License 2.0 — see [LICENSE](LICENSE) · © 2026 Belintan B. · BLN-2026-001 · Tuticorin, IN
