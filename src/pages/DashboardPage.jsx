import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Dumbbell,
  Flame,
  Droplets,
  Moon,
  Footprints,
  Activity,
  Check,
  ArrowRight,
  Target,
  Zap,
  HeartPulse,
  ShieldAlert,
  Mic
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { calcStreak } from "../utils/xpSystem.js";
import { WORKOUT_CATEGORIES } from "../data/fitnessData.js";
import StreakRing from "../components/StreakRing.jsx";
import WeeklyHeatmap from "../components/WeeklyHeatmap.jsx";
import MindsetQuotes from "../components/MindsetQuotes.jsx";

const ICON_MAP = {
  dumbbell: Dumbbell,
  flame: Flame,
  droplets: Droplets,
  moon: Moon,
  footprints: Footprints,
  activity: Activity,
  target: Target
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }
};

export default function DashboardPage() {
  const { habits, doneToday, bestStreak, xp, today, toggleHabit, metrics, badges } = useApp();
  const completionPct = habits.length ? Math.round((doneToday / habits.length) * 100) : 0;
  const latestMetric = metrics[metrics.length - 1];
  const unlockedBadges = badges.filter((b) => b.unlocked).length;

  return (
    <div className="flex flex-col gap-6">
      {/* POSTER-STYLE HERO: Giant Outlined "7" + Original Geometric Athlete Silhouette */}
      <section
        aria-label="Hero overview"
        className="relative overflow-hidden rounded-3xl border border-eliteRed/30 bg-gradient-to-br from-charcoal via-[#1C080C] to-deepRed/70 p-6 sm:p-8 lg:p-10 shadow-cardDark"
      >
        {/* Background Outlined Poster Numeral "7" (subtle GPU drift) */}
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none select-none font-display-num absolute -top-10 right-2 sm:right-10 text-[220px] sm:text-[310px] leading-none text-transparent"
          style={{ WebkitTextStroke: "2px rgba(200, 16, 46, 0.36)" }}
        >
          7
        </motion.span>

        {/* Original Vector Athlete Poster Art */}
        <img
          src="/images/hero-poster.svg"
          alt="Original geometric athlete silhouette over outlined numeral seven"
          className="hidden md:block pointer-events-none select-none absolute right-0 bottom-0 h-[108%] w-auto opacity-85 object-contain"
          loading="eager"
          decoding="async"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold text-[11px] font-bold uppercase tracking-[0.16em] mb-4">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Level {xp.level} · {xp.rank}</span>
            </div>

            <h1 className="font-display-num text-5xl sm:text-6xl lg:text-7xl leading-[0.94] text-cream tracking-[0.03em]">
              FORGE THE <span className="text-eliteRed">7-DAY</span> STREAK
            </h1>

            <p className="text-sm sm:text-base text-cream/80 mt-4 leading-relaxed max-w-md">
              Track daily training, protein, water, sleep, steps, and mobility with zero clutter — engineered for elite consistency across every device.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link
                to="/workouts"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-eliteRed hover:bg-deepRed text-cream text-sm font-bold shadow-elite transition-colors touch-target"
              >
                <Dumbbell className="w-4 h-4" />
                <span>Start Workout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/habits"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-cream/30 bg-charcoal/40 hover:bg-cream/10 text-cream text-sm font-semibold transition-colors touch-target"
              >
                <span>Log Daily Habits</span>
              </Link>
            </div>
          </div>

          {/* Streak Ring Hero Anchor */}
          <div className="flex items-center justify-center lg:pr-6">
            <div className="rounded-3xl bg-charcoal/70 backdrop-blur-md border border-cream/15 p-5 shadow-cardDark">
              <StreakRing value={bestStreak} max={7} label="Best Streak" size={156} />
            </div>
          </div>
        </div>
      </section>

      {/* KPI STRIP (staggerChildren + tabular-nums) */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="show"
        aria-label="Daily performance stats"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {[
          { label: "Today's Completion", value: `${doneToday}/${habits.length}`, sub: `${completionPct}% locked`, accent: "text-eliteRed" },
          { label: "Total XP", value: xp.totalXP.toLocaleString(), sub: `Lv.${xp.level} · ${xp.progressPct}% to next`, accent: "text-gold" },
          { label: "Body Weight", value: latestMetric ? `${latestMetric.weightKg} kg` : "—", sub: latestMetric?.bodyFatPct > 0 ? `${latestMetric.bodyFatPct}% body fat` : "Log body fat", accent: "text-[var(--text)]" },
          { label: "Badges Earned", value: `${unlockedBadges}/${badges.length}`, sub: "Gold achievements", accent: "text-gold" }
        ].map((kpi) => (
          <motion.div
            key={kpi.label}
            variants={itemVariants}
            whileHover={{ y: -3 }}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 transition-colors hover:border-eliteRed/50"
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {kpi.label}
            </div>
            <div className={`font-display-num text-3xl sm:text-4xl mt-1 tabular-nums leading-none ${kpi.accent}`}>
              {kpi.value}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1.5 tabular-nums">{kpi.sub}</div>
          </motion.div>
        ))}
      </motion.section>

      {/* MAIN GRID: Tablet 2-col, Desktop 12-col */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5">
        {/* Daily Habits Quick-Tap Checklist */}
        <section aria-label="Today's habits" className="xl:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
                Daily Protocol
              </div>
              <div className="text-lg font-bold text-[var(--text)]">One-Tap Athlete Checklist</div>
            </div>
            <Link to="/habits" className="text-xs font-bold text-gold hover:underline inline-flex items-center gap-1 min-h-[44px] px-2">
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {habits.slice(0, 6).map((h) => {
              const Icon = ICON_MAP[h.icon] || Target;
              const done = !!h.logs?.[today];
              const streak = calcStreak(h.logs);
              return (
                <motion.button
                  key={h.id}
                  type="button"
                  variants={itemVariants}
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ y: -2 }}
                  onClick={() => toggleHabit(h.id, today)}
                  aria-pressed={done}
                  className={`flex items-center gap-3.5 p-4 rounded-2xl border text-left transition-colors touch-target ${
                    done
                      ? "border-gold/55 bg-gradient-to-br from-eliteRed/20 to-gold/10"
                      : "border-[var(--border)] bg-[var(--surface)] hover:border-eliteRed/45"
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      done ? "bg-gold text-charcoal" : "bg-[var(--surface-elevated)] text-[var(--text)]"
                    }`}
                  >
                    {done ? <Check className="w-5 h-5 stroke-[3]" /> : <Icon className="w-5 h-5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text)] truncate">{h.name}</span>
                      {streak >= 7 && (
                        <span className="px-1.5 py-0.5 rounded bg-gold text-charcoal text-[10px] font-extrabold tabular-nums">
                          7+
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                      {h.target} · <span className="tabular-nums font-semibold">{streak}d streak</span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </section>

        {/* Consistency Heatmap */}
        <section className="xl:col-span-5 flex flex-col gap-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
            28-Day Output
          </div>
          <WeeklyHeatmap habits={habits} days={28} />
        </section>
      </div>

      {/* WORKOUT CATEGORIES (Original Lazy-Loaded Vector Art) */}
      <section aria-label="Training categories" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed">
              Training Pillars
            </div>
            <div className="text-lg font-bold text-[var(--text)]">Focus Programs</div>
          </div>
          <Link to="/workouts" className="text-xs font-bold text-gold hover:underline inline-flex items-center gap-1 min-h-[44px] px-2">
            All Plans <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {WORKOUT_CATEGORIES.map((cat) => (
            <motion.div
              key={cat.id}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
            >
              <Link
                to={cat.id === "nutrition" ? "/metrics" : "/workouts"}
                className="group block rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-eliteRed/55 hover:shadow-elite transition-colors"
              >
                <div className="aspect-[16/9] overflow-hidden bg-obsidian">
                  <img
                    src={cat.image}
                    alt={`${cat.label} training illustration`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <div className="font-display-num text-2xl text-[var(--text)] tracking-wider">
                    {cat.label}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">{cat.subtitle}</div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* WELLNESS & AI STUDIOS QUICK LAUNCH (Unified All Features) */}
      <section aria-label="Wellness and AI studios" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            to: "/health",
            tag: "Diet & Care",
            title: "Nutrition, BMI & Vitals",
            desc: "Log daily meals, macros, supplements, blood pressure, and sleep metrics.",
            icon: HeartPulse
          },
          {
            to: "/bad-habits",
            tag: "Bad Habits AI",
            title: "Risk Calculator & AI Chat",
            desc: "Danger/Medium/Good album bars plus personal and public AI coaching.",
            icon: ShieldAlert
          },
          {
            to: "/coach",
            tag: "Coach Studio",
            title: "Voice Trainer & Breath Checker",
            desc: "Guided voice sessions, stress speedometer gauge, quiz, and water alarms.",
            icon: Mic
          }
        ].map(({ to, tag, title, desc, icon: Icon }) => (
          <motion.div
            key={to}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
          >
            <Link
              to={to}
              className="flex flex-col gap-3 p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-eliteRed/55 hover:shadow-elite transition-colors h-full"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="w-11 h-11 rounded-xl bg-eliteRed/15 text-eliteRed flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold">
                  {tag}
                </span>
              </div>
              <div className="font-display-num text-2xl tracking-wide text-[var(--text)]">{title}</div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{desc}</p>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-bold text-gold">
                Open Studio <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        ))}
      </section>

      {/* MINDSET WALL — Original Light-Background Editorial Posters & Quotes */}
      <MindsetQuotes />
    </div>
  );
}
