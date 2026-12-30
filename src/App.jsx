import React, { Suspense, lazy, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType
} from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { AppProvider, useApp } from "./context/AppContext.jsx";
import AppShell from "./components/AppShell.jsx";
import PageTransition from "./components/PageTransition.jsx";
import { DAY_META, playTone } from "./utils/wellnessUtils.js";

// Lazy-loaded route chunks for code splitting and fast initial LCP
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const HabitsPage = lazy(() => import("./pages/HabitsPage.jsx"));
const WorkoutsPage = lazy(() => import("./pages/WorkoutsPage.jsx"));
const MetricsPage = lazy(() => import("./pages/MetricsPage.jsx"));
const HealthPage = lazy(() => import("./pages/HealthPage.jsx"));
const BadHabitsLabPage = lazy(() => import("./pages/BadHabitsLabPage.jsx"));
const CoachStudioPage = lazy(() => import("./pages/CoachStudioPage.jsx"));
const AchievementsPage = lazy(() => import("./pages/AchievementsPage.jsx"));
const SettingsPage = lazy(() => import("./pages/SettingsPage.jsx"));
const BrandGuidePage = lazy(() => import("./pages/BrandGuidePage.jsx"));

const ROUTE_ORDER = [
  "/",
  "/habits",
  "/workouts",
  "/metrics",
  "/health",
  "/bad-habits",
  "/coach",
  "/achievements",
  "/settings",
  "/brand"
];

function RouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]"
    >
      <div className="w-10 h-10 rounded-full border-2 border-eliteRed/30 border-t-eliteRed animate-spin" />
      <span className="text-xs font-semibold uppercase tracking-[0.16em]">Loading view</span>
    </div>
  );
}

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-[50vh] flex flex-col items-center justify-center text-center gap-4 px-6 py-10 rounded-3xl border border-eliteRed/40 bg-[var(--surface)]"
        >
          <div className="font-display-num text-4xl text-[var(--text)] tracking-wide">
            VIEW FAILED TO LOAD
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">
            This route could not be loaded right now. Check your connection or reload to recover cached assets.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false })}
              className="px-5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-semibold text-[var(--text)] hover:border-gold transition-colors touch-target"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-sm font-bold shadow-elite transition-colors touch-target"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ReminderTicker() {
  const { reminders, notify } = useApp();
  const firedRef = useRef(new Set());

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const dayKey = DAY_META.find((d) => d.jsDay === now.getDay())?.key;
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const hhmm = `${hh}:${mm}`;
      const stamp = `${now.toDateString()}-${hhmm}`;

      reminders.forEach((rem) => {
        if (!rem.enabled || rem.time !== hhmm) return;
        if (rem.days?.length && !rem.days.includes(dayKey)) return;
        const fireId = `${rem.id}:${stamp}`;
        if (firedRef.current.has(fireId)) return;
        firedRef.current.add(fireId);

        playTone("alarm");
        notify(`Reminder: ${rem.label}`);
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          try {
            new Notification(`HABITRACK · ${rem.label}`, {
              body: `Scheduled for ${hhmm}. Lock in your streak!`,
              icon: "/brand/icon-192.png"
            });
          } catch {
            // Ignore restricted Notification construction errors
          }
        }
      });
    };

    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, [reminders, notify]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const navType = useNavigationType();
  const { prefs } = useApp();
  const prevPathRef = useRef(location.pathname);

  let direction = 1;
  if (navType === "POP") {
    direction = -1;
  } else {
    const prevIdx = ROUTE_ORDER.indexOf(prevPathRef.current);
    const nextIdx = ROUTE_ORDER.indexOf(location.pathname);
    if (prevIdx !== -1 && nextIdx !== -1 && nextIdx < prevIdx) {
      direction = -1;
    }
  }

  useEffect(() => {
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  const wrap = (element) => (
    <PageTransition preset={prefs.transition} direction={direction}>
      <RouteErrorBoundary key={location.pathname}>
        <Suspense fallback={<RouteFallback />}>{element}</Suspense>
      </RouteErrorBoundary>
    </PageTransition>
  );

  return (
    <AppShell>
      <ReminderTicker />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={wrap(<DashboardPage />)} />
          <Route path="/habits" element={wrap(<HabitsPage />)} />
          <Route path="/workouts" element={wrap(<WorkoutsPage />)} />
          <Route path="/metrics" element={wrap(<MetricsPage />)} />
          <Route path="/health" element={wrap(<HealthPage />)} />
          <Route path="/bad-habits" element={wrap(<BadHabitsLabPage />)} />
          <Route path="/coach" element={wrap(<CoachStudioPage />)} />
          <Route path="/achievements" element={wrap(<AchievementsPage />)} />
          <Route path="/settings" element={wrap(<SettingsPage />)} />
          <Route path="/brand" element={wrap(<BrandGuidePage />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </AppShell>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <AnimatedRoutes />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
