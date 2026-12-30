import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring
} from "framer-motion";
import {
  LayoutGrid,
  CheckSquare,
  Dumbbell,
  LineChart,
  Trophy,
  Bell,
  Sun,
  Moon,
  Download,
  Palette,
  HeartPulse,
  ShieldAlert,
  Mic
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import ConfettiBurst from "./ConfettiBurst.jsx";

export const SERVICE_ROUTES = [
  { to: "/", label: "Overview", shortLabel: "Home", icon: LayoutGrid, end: true, mobile: true },
  { to: "/habits", label: "Habits", shortLabel: "Habits", icon: CheckSquare, mobile: true },
  { to: "/workouts", label: "Workouts", shortLabel: "Gym", icon: Dumbbell, mobile: true },
  { to: "/metrics", label: "Metrics", shortLabel: "Metrics", icon: LineChart },
  { to: "/health", label: "Diet & Care", shortLabel: "Diet", icon: HeartPulse, mobile: true },
  { to: "/bad-habits", label: "Bad Habits AI", shortLabel: "AI Lab", icon: ShieldAlert },
  { to: "/coach", label: "Coach", shortLabel: "Coach", icon: Mic, mobile: true },
  { to: "/achievements", label: "Badges", shortLabel: "Badges", icon: Trophy },
  { to: "/settings", label: "Reminders", shortLabel: "Alerts", icon: Bell, mobile: true }
];

const SPRING_PILL = { type: "spring", stiffness: 420, damping: 32, mass: 0.7 };

export default function AppShell({ children }) {
  const { pathname } = useLocation();
  const { prefs, setTheme, xp, bestStreak, confettiKey, toast, canInstall, installApp } = useApp();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 260, damping: 34, restDelta: 0.001 });

  const isRouteActive = (route) => (route.end ? pathname === route.to : pathname.startsWith(route.to));

  return (
    <div className="ht-grain min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col lg:flex-row relative">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-eliteRed focus:text-cream focus:font-semibold"
      >
        Skip to content
      </a>

      <ConfettiBurst triggerKey={confettiKey} />

      {/* Animated Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-24 lg:bottom-6 right-4 sm:right-6 z-50 px-4 py-3 rounded-full bg-eliteRed text-cream text-sm font-semibold shadow-elite border border-cream/20"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR (lg >= 1024px) */}
      <aside
        aria-label="Sidebar navigation"
        className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md p-5 sticky top-0 h-screen"
      >
        <NavLink to="/" className="flex items-center gap-3 mb-7 group">
          <motion.div
            whileHover={{ scale: 1.06, rotate: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="relative shrink-0"
          >
            <img
              src="/brand/logo-mark.svg"
              alt="HABITRACK logo"
              className="w-11 h-11 rounded-xl shrink-0"
            />
            <img
              src="/brand/profile-sub-logo.gif"
              alt="Animated HABITRACK 7 sub-logo"
              className="w-6 h-6 rounded-full border-2 border-charcoal bg-charcoal object-cover absolute -bottom-1.5 -right-1.5 shadow-gold"
            />
          </motion.div>
          <div className="leading-none">
            <div className="font-display-num text-3xl tracking-[0.08em] text-[var(--text)]">
              HABITRACK
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold mt-0.5 tabular-nums">
              Lv.{xp.level} · {xp.rank}
            </div>
          </div>
        </NavLink>

        <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)] px-3 mb-2">
          Services
        </div>

        <nav className="flex-1 flex flex-col gap-1.5" aria-label="Services navigation">
          {SERVICE_ROUTES.map((route) => {
            const Icon = route.icon;
            const active = isRouteActive(route);
            return (
              <NavLink
                key={route.to}
                to={route.to}
                end={route.end}
                className={`relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors touch-target group ${
                  active
                    ? "text-cream"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-service-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-eliteRed to-deepRed shadow-elite"
                  />
                )}
                {!active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-[var(--surface-elevated)] opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                )}
                <Icon
                  className={`relative z-10 w-5 h-5 shrink-0 transition-transform duration-200 ${
                    active ? "scale-105" : "group-hover:scale-110"
                  }`}
                  aria-hidden="true"
                />
                <span className="relative z-10">{route.label}</span>
              </NavLink>
            );
          })}

          <NavLink
            to="/brand"
            className={`relative flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors touch-target mt-2 group ${
              pathname.startsWith("/brand")
                ? "text-gold"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            {pathname.startsWith("/brand") && (
              <motion.span
                layoutId="sidebar-service-pill"
                transition={SPRING_PILL}
                className="absolute inset-0 rounded-xl bg-gold/15 border border-gold/40"
              />
            )}
            <Palette className="relative z-10 w-5 h-5 shrink-0 group-hover:scale-110 transition-transform" aria-hidden="true" />
            <span className="relative z-10">Brand Guide</span>
          </NavLink>
        </nav>

        {/* Sidebar XP Footer */}
        <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col gap-3">
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
            className="rounded-xl bg-[var(--surface-elevated)] p-3 border border-[var(--border)]"
          >
            <div className="flex justify-between text-xs font-semibold mb-1.5">
              <span className="text-[var(--text)] tabular-nums">Level {xp.level}</span>
              <span className="text-gold tabular-nums">{xp.totalXP} XP</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.max(0.02, xp.progressPct / 100) }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left center" }}
                className="h-full w-full rounded-full bg-gradient-to-r from-deepRed via-eliteRed to-gold"
              />
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1.5 tabular-nums">
              Best Streak: {bestStreak} day{bestStreak === 1 ? "" : "s"}
            </div>
          </motion.div>

          <div className="flex gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setTheme(prefs.theme === "dark" ? "light" : "dark")}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-semibold hover:border-eliteRed transition-colors touch-target"
              aria-label={`Switch to ${prefs.theme === "dark" ? "light" : "dark"} theme`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={prefs.theme}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  {prefs.theme === "dark" ? (
                    <Sun className="w-4 h-4 text-gold" />
                  ) : (
                    <Moon className="w-4 h-4 text-eliteRed" />
                  )}
                </motion.span>
              </AnimatePresence>
              <span>{prefs.theme === "dark" ? "Light" : "Dark"}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={installApp}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center touch-target ${
                canInstall
                  ? "bg-eliteRed text-cream shadow-elite"
                  : "border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-muted)]"
              }`}
              aria-label="Install HABITRACK PWA"
              title="Install App"
            >
              <Download className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* TOP ANIMATED SERVICES-ONLY NAV BAR */}
        <header className="sticky top-0 z-30 pt-safe border-b border-[var(--border)] ht-glass-header">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
            {/* Mobile Brand */}
            <NavLink to="/" className="flex items-center gap-2 lg:hidden shrink-0">
              <div className="relative">
                <img src="/brand/logo-mark.svg" alt="HABITRACK logo" className="w-9 h-9 rounded-lg" />
                <img
                  src="/brand/profile-sub-logo.gif"
                  alt="HABITRACK animated 7 sub-logo"
                  className="w-5 h-5 rounded-full border border-charcoal bg-charcoal object-cover absolute -bottom-1 -right-1"
                />
              </div>
              <span className="font-display-num text-xl sm:text-2xl tracking-[0.08em] text-[var(--text)]">
                HABITRACK
              </span>
            </NavLink>

            {/* Animated Types of Services Pill Strip */}
            <nav
              aria-label="Top services bar"
              className="hidden sm:flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 max-w-full"
            >
              {SERVICE_ROUTES.map((route) => {
                const Icon = route.icon;
                const active = isRouteActive(route);
                return (
                  <NavLink
                    key={route.to}
                    to={route.to}
                    end={route.end}
                    className={`relative px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors min-h-[38px] ${
                      active ? "text-cream" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="header-service-pill"
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-eliteRed to-deepRed shadow-elite"
                      />
                    )}
                    <motion.span
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                      className="relative z-10 inline-flex items-center gap-1.5"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{route.label}</span>
                    </motion.span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Mobile Theme Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setTheme(prefs.theme === "dark" ? "light" : "dark")}
              className="lg:hidden inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] touch-target shrink-0 ml-auto"
              aria-label={`Switch to ${prefs.theme === "dark" ? "light" : "dark"} theme`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={prefs.theme}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  {prefs.theme === "dark" ? (
                    <Sun className="w-4 h-4 text-gold" />
                  ) : (
                    <Moon className="w-4 h-4 text-eliteRed" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Scroll Progress Line (GPU scaleX only) */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress, transformOrigin: "left center" }}
            className="h-[2.5px] w-full bg-gradient-to-r from-deepRed via-eliteRed to-gold"
          />
        </header>

        {/* Scrollable Route Content */}
        <main
          id="main-content"
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-28 lg:pb-10 overflow-x-hidden"
        >
          {children}
        </main>
      </div>

      {/* MOBILE / TABLET ANIMATED BOTTOM SERVICE BAR (< 1024px) */}
      <nav
        aria-label="Mobile services navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl pb-safe"
      >
        <div className="grid grid-cols-6 max-w-2xl mx-auto px-1 pt-1">
          {SERVICE_ROUTES.filter((r) => r.mobile).map((route) => {
            const Icon = route.icon;
            const active = isRouteActive(route);
            return (
              <NavLink
                key={route.to}
                to={route.to}
                end={route.end}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl text-[10px] font-semibold transition-colors touch-target ${
                  active ? "text-eliteRed" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-service-bar"
                    transition={SPRING_PILL}
                    className="absolute top-0 w-7 h-[3px] rounded-full bg-gradient-to-r from-eliteRed to-gold"
                  />
                )}
                <motion.span
                  animate={{ scale: active ? 1.1 : 1, y: active ? -1 : 0 }}
                  transition={{ type: "spring", stiffness: 450, damping: 24 }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </motion.span>
                <span className="truncate max-w-full">{route.shortLabel}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
