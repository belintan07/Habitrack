import React from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Download,
  Lock,
  CheckCircle2,
  FileSpreadsheet,
  Dumbbell,
  Activity,
  Flame
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import {
  exportHabitsCSV,
  exportMetricsCSV,
  exportWorkoutsCSV
} from "../utils/xpSystem.js";
import StreakRing from "../components/StreakRing.jsx";

const gridVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } }
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] } }
};

export default function AchievementsPage() {
  const { habits, workouts, metrics, xp, bestStreak, badges, notify } = useApp();
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleExport = (kind) => {
    if (kind === "habits") {
      exportHabitsCSV(habits);
      notify("Exported habits CSV");
    } else if (kind === "metrics") {
      exportMetricsCSV(metrics);
      notify("Exported body metrics CSV");
    } else {
      exportWorkoutsCSV(workouts.history || []);
      notify("Exported workouts CSV");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Level/XP Banner */}
      <section
        aria-label="Level and XP summary"
        className="relative overflow-hidden rounded-3xl border border-gold/35 bg-gradient-to-br from-charcoal via-[#1C0C08] to-deepRed/60 p-6 sm:p-8 shadow-cardDark"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-display-num absolute -bottom-10 right-6 text-[200px] sm:text-[260px] leading-none text-transparent"
          style={{ WebkitTextStroke: "2px rgba(212, 175, 55, 0.25)" }}
        >
          7
        </span>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold text-[11px] font-bold uppercase tracking-[0.16em] mb-3">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Achievements &amp; Exports</span>
            </div>

            <h1 className="font-display-num text-5xl sm:text-6xl leading-[0.95] text-cream tracking-[0.03em]">
              LEVEL <span className="text-gold tabular-nums">{xp.level}</span> ·{" "}
              <span className="text-eliteRed">{xp.rank.toUpperCase()}</span>
            </h1>

            <p className="text-sm sm:text-base text-cream/80 mt-3 max-w-md leading-relaxed">
              Earn XP from every checked habit, logged workout set, and body composition entry. Export clean CSV backups anytime.
            </p>

            {/* XP Progress Bar */}
            <div className="mt-5 max-w-md">
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5 tabular-nums">
                <span className="text-cream">
                  {xp.currentLevelXP} / {xp.xpPerLevel} XP to Level {xp.level + 1}
                </span>
                <span className="text-gold">{xp.progressPct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={xp.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progress to level ${xp.level + 1}`}
                className="h-3 rounded-full bg-charcoal/80 border border-cream/15 overflow-hidden"
              >
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.max(0.02, xp.progressPct / 100) }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-deepRed via-eliteRed to-gold"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-cream/70 tabular-nums">
                <span>Total XP: <strong className="text-gold">{xp.totalXP.toLocaleString()}</strong></span>
                <span>Badges: <strong className="text-cream">{unlockedCount}/{badges.length}</strong></span>
                <span>Workouts: <strong className="text-cream">{workouts.history?.length || 0} sets</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="rounded-3xl bg-charcoal/70 backdrop-blur-md border border-gold/25 p-4">
              <StreakRing value={bestStreak} max={7} label="Peak Streak" size={140} />
            </div>
          </div>
        </div>
      </section>

      {/* Gold Badge Grid */}
      <section aria-label="Achievement badges" className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold">
              Discipline Honors
            </div>
            <div className="text-lg font-bold text-[var(--text)]">
              Badge Vault ({unlockedCount} of {badges.length} Unlocked)
            </div>
          </div>
        </div>

        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {badges.map((badge) => {
            const isSevenPulsing = badge.isSeven && badge.unlocked;
            return (
              <motion.article
                key={badge.id}
                variants={cardVariants}
                whileHover={{ y: -3 }}
                className={`relative overflow-hidden rounded-2xl border p-5 transition-colors ${
                  badge.unlocked
                    ? "border-gold/55 bg-gradient-to-br from-[var(--surface)] to-gold/10"
                    : "border-[var(--border)] bg-[var(--surface)] opacity-85"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl shrink-0 border border-[var(--border)] bg-[var(--surface-elevated)]">
                    {badge.isSeven ? (
                      <>
                        {isSevenPulsing && (
                          <motion.span
                            aria-hidden="true"
                            animate={{ scale: [1, 1.38, 1], opacity: [0.55, 0, 0.55] }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute inset-0 rounded-2xl border-2 border-gold"
                          />
                        )}
                        <span
                          className={`font-display-num text-4xl leading-none ${
                            badge.unlocked ? "text-gold" : "text-[var(--text-muted)]"
                          }`}
                        >
                          7
                        </span>
                      </>
                    ) : badge.unlocked ? (
                      <Trophy className="w-6 h-6 text-gold" aria-hidden="true" />
                    ) : (
                      <Lock className="w-5 h-5 text-[var(--text-muted)]" aria-hidden="true" />
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums ${
                      badge.unlocked
                        ? "bg-gold/20 text-gold border border-gold/40"
                        : "bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]"
                    }`}
                  >
                    {badge.unlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Unlocked</span>
                      </>
                    ) : (
                      <span>{badge.progress}</span>
                    )}
                  </span>
                </div>

                <h3 className="font-display-num text-2xl tracking-wide text-[var(--text)] mt-4">
                  {badge.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                  {badge.desc}
                </p>

                <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[var(--text-muted)] uppercase tracking-wider">Progress</span>
                  <span className={`tabular-nums ${badge.unlocked ? "text-gold" : "text-[var(--text)]"}`}>
                    {badge.progress}
                  </span>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>

      {/* CSV Export Hub */}
      <section
        aria-label="Data exports"
        className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6"
      >
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-eliteRed mb-1">
          <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Data Portability</span>
        </div>
        <div className="text-lg font-bold text-[var(--text)]">CSV Export Hub</div>
        <p className="text-xs text-[var(--text-muted)] mt-1 max-w-2xl">
          Download spreadsheets of your local data at any time. All files are generated client-side with zero cloud lock-in.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5">
          {[
            {
              key: "habits",
              label: "Export Habits CSV",
              meta: `${habits.length} habits · streaks & dates`,
              icon: Flame
            },
            {
              key: "metrics",
              label: "Export Body Metrics CSV",
              meta: `${metrics.length} check-ins · weight & BF%`,
              icon: Activity
            },
            {
              key: "workouts",
              label: "Export Workouts CSV",
              meta: `${workouts.history?.length || 0} logged sets`,
              icon: Dumbbell
            }
          ].map(({ key, label, meta, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => handleExport(key)}
              className="flex items-center gap-3.5 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-eliteRed text-left transition-colors touch-target group"
            >
              <span className="w-11 h-11 rounded-xl bg-eliteRed/15 text-eliteRed flex items-center justify-center shrink-0 group-hover:bg-eliteRed group-hover:text-cream transition-colors">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[var(--text)] truncate">{label}</span>
                <span className="block text-xs text-[var(--text-muted)] truncate tabular-nums">{meta}</span>
              </span>
              <Download className="w-4 h-4 text-[var(--text-muted)] group-hover:text-gold shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
