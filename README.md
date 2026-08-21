# HabiTrack Global — 365 Days of Discipline

> *"Ini excuses ku chance illa"* — Track every day, build real habits, and join a global community.

Built by **Belintan Ben** ([@sjoshua08](https://github.com/belintan07)) · TARAMSYS PVT LTD

---

## 🚀 Features

- **Daily Habit Tracking**: Check in on daily goals with instant streak calculations.
- **365-Day Matrix Visualizer**: Year-at-a-glance habit consistency matrix.
- **Activity Feed**: Real-time community activity stream.
- **Leaderboard**: Global consistency rankings and milestones.
- **Profile & Stats**: Personal achievement stats and recent activity.
- **Theme Switcher**: Smooth Light and Dark modes.
- **Modular React Architecture**: Component-driven folder structure powered by Vite.

---

## 🛠️ Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS (Tailored Design System & CSS Variables)
- **Fonts**: Fraunces & Geist (Google Fonts)

---

## 📦 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/belintan07/habitrack.git
cd habitrack
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start development server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

---

## 📁 Project Structure

```
habitrack/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── constants/
    │   └── appConstants.js
    ├── utils/
    │   ├── dateUtils.js
    │   └── storageUtils.js
    └── components/
        ├── common/
        │   ├── Avatar.jsx
        │   ├── Spinner.jsx
        │   └── Toast.jsx
        ├── auth/
        │   └── JoinScreen.jsx
        ├── layout/
        │   ├── Header.jsx
        │   ├── BottomNav.jsx
        │   └── MainApp.jsx
        ├── modals/
        │   └── CalendarModal.jsx
        └── pages/
            ├── FeedPage.jsx
            ├── HabitsPage.jsx
            ├── DiscoverPage.jsx
            ├── BoardPage.jsx
            └── ProfilePage.jsx
```

---

## 📄 License

MIT © 2026 Belintan Ben · TARAMSYS PVT LTD
