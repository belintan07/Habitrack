import React, { useState } from "react";

const GYM_REEL_ICONS = [
  {
    id: "reel-play",
    label: "IG Reel Guide",
    category: "Video Feed",
    duration: "45s Reel",
    creator: "@fitform.reels",
    tags: ["Instagram", "Daily Tip", "Form"],
    cues: [
      "Film from a 45° front-side angle to catch bar path and joint alignment.",
      "Keep camera at hip height so depth and spine neutrality are unmistakable.",
      "Save top 3 cue reels into your workout split folder before training."
    ],
    prescription: "Watch 1 cue reel before your first working set",
    igQuery: "gym form check tips",
    svg: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <path d="M4 9h16" />
        <path d="m9 4-1.5 5" />
        <path d="m15 4-1.5 5" />
        <polygon points="10.5 12 15 14.5 10.5 17 10.5 12" />
      </>
    )
  },
  {
    id: "barbell",
    label: "Barbell Setup",
    category: "Compound",
    duration: "52s Reel",
    creator: "@strength.lab",
    tags: ["Compound", "Bar Path", "Strength"],
    cues: [
      "Set grip width symmetrically using the knurling rings before unracking.",
      "Pull slack out of the bar and brace 360° into your belt/core.",
      "Keep the bar traveling in a vertical line over mid-foot."
    ],
    prescription: "4 sets × 5–8 reps · 2–3 min rest",
    igQuery: "barbell compound lift form",
    svg: (
      <>
        <path d="M3 10v4" />
        <path d="M6 7v10" />
        <path d="M18 7v10" />
        <path d="M21 10v4" />
        <path d="M6 12h12" />
      </>
    )
  },
  {
    id: "squat",
    label: "Squat Depth",
    category: "Legs",
    duration: "38s Reel",
    creator: "@quad.mechanics",
    tags: ["Squat", "Mobility", "Depth"],
    cues: [
      "Root big toe, pinky toe, and heel into the floor (tripod foot).",
      "Break at hips and knees together; track knees over 2nd–3rd toe.",
      "Pause 1 second at parallel or below to eliminate bounce."
    ],
    prescription: "4 sets × 6–10 reps · 3-1-1 tempo",
    igQuery: "squat depth form cues",
    svg: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="M7 9h10" />
        <path d="M9 9l-2 6 3 4" />
        <path d="M15 9l2 6-3 4" />
        <path d="M12 9v4" />
      </>
    )
  },
  {
    id: "deadlift",
    label: "Deadlift Hinge",
    category: "Posterior",
    duration: "49s Reel",
    creator: "@hinge.doctor",
    tags: ["Deadlift", "Back", "Hinge"],
    cues: [
      "Bar over mid-foot (about 1 inch from shins) before bending down.",
      "Wedge hips in, pack lats down ('oranges in armpits'), chest proud.",
      "Push the floor away with your legs until bar passes knees, then lock hips."
    ],
    prescription: "3 sets × 5 reps · Full reset each rep",
    igQuery: "deadlift hinge tutorial",
    svg: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v5" />
        <path d="M9 10l3 2 3-2" />
        <path d="M5 17h14" />
        <circle cx="5" cy="17" r="2" />
        <circle cx="19" cy="17" r="2" />
      </>
    )
  },
  {
    id: "dumbbell",
    label: "Dumbbell Control",
    category: "Hypertrophy",
    duration: "41s Reel",
    creator: "@hypertrophy.daily",
    tags: ["Arms", "Upper", "Tempo"],
    cues: [
      "Control the eccentric (lowering) phase for a full 2–3 seconds.",
      "Lock elbows softly by your sides so shoulders don't swing the load.",
      "Squeeze peak contraction for 1 beat at the top."
    ],
    prescription: "3 sets × 10–12 reps · 60s rest",
    igQuery: "dumbbell hypertrophy form",
    svg: (
      <>
        <rect x="4" y="8" width="3" height="8" rx="1" />
        <rect x="17" y="8" width="3" height="8" rx="1" />
        <path d="M7 12h10" />
      </>
    )
  },
  {
    id: "kettlebell",
    label: "Kettlebell Power",
    category: "Conditioning",
    duration: "35s Reel",
    creator: "@kb.flow",
    tags: ["Power", "Hips", "HIIT"],
    cues: [
      "Snap hips explosively—arms are just hooks holding the bell.",
      "Wait until the bell approaches your zipper before hinging back.",
      "Exhale sharply at the top plank position."
    ],
    prescription: "5 rounds × 15 swings · 45s rest",
    igQuery: "kettlebell swing form",
    svg: (
      <>
        <path d="M9 9a3 3 0 0 1 6 0" />
        <circle cx="12" cy="14" r="5" />
        <path d="M10 14h4" />
      </>
    )
  },
  {
    id: "pullup",
    label: "Pull-Up Lats",
    category: "Back",
    duration: "44s Reel",
    creator: "@calisthenics.cue",
    tags: ["Lats", "Pull", "Bodyweight"],
    cues: [
      "Start from a dead hang, then depress shoulder blades before bending elbows.",
      "Drive elbows down toward your back pockets, not straight behind you.",
      "Avoid kipping or craning your neck over the bar."
    ],
    prescription: "4 sets × 6–10 reps · Controlled negative",
    igQuery: "pull up lat engagement",
    svg: (
      <>
        <path d="M4 5h16" />
        <path d="M8 5v4" />
        <path d="M16 5v4" />
        <circle cx="12" cy="10" r="2" />
        <path d="M9 14h6l-1 5h-4z" />
      </>
    )
  },
  {
    id: "bench",
    label: "Bench Arch",
    category: "Chest",
    duration: "47s Reel",
    creator: "@press.science",
    tags: ["Chest", "Bench", "Scapula"],
    cues: [
      "Retract and depress shoulder blades into the bench before unracking.",
      "Tuck elbows ~45° from torso—never flared 90°.",
      "Touch lower sternum softly and drive feet into the floor."
    ],
    prescription: "4 sets × 6–8 reps · Pause 1s on chest",
    igQuery: "bench press form tips",
    svg: (
      <>
        <path d="M4 16h16" />
        <path d="M6 16v3" />
        <path d="M18 16v3" />
        <path d="M5 9h14" />
        <path d="M8 7v4" />
        <path d="M16 7v4" />
      </>
    )
  },
  {
    id: "cardio-flame",
    label: "HIIT Burn",
    category: "Metabolic",
    duration: "30s Reel",
    creator: "@metcon.reels",
    tags: ["Cardio", "HIIT", "Calories"],
    cues: [
      "Go 90% effort for 20s, then breathe nasally for 40s recovery.",
      "Keep posture tall during sprints or assault bike intervals.",
      "Cap true HIIT at 15–20 minutes to preserve strength recovery."
    ],
    prescription: "10 rounds · 20s work / 40s rest",
    igQuery: "hiit conditioning workout",
    svg: (
      <>
        <path d="M12 3c1.5 3 4 4.5 4 8a4 4 0 1 1-8 0c0-2 1-3.5 2-5 0 1.5 1 2.5 2 2.5 0-2 0-3.5 0-5.5Z" />
      </>
    )
  },
  {
    id: "heart-zone",
    label: "Zone 2 Cardio",
    category: "Endurance",
    duration: "55s Reel",
    creator: "@zone2.coach",
    tags: ["Heart", "Aerobic", "Base"],
    cues: [
      "Stay at 65–75% max HR—you should be able to speak in short sentences.",
      "Incline treadmill walk (10–12% @ 3.0 mph) is joint-friendly and reliable.",
      "Aim for 120–150 minutes weekly for mitochondrial efficiency."
    ],
    prescription: "30–40 min steady · 125–142 BPM",
    igQuery: "zone 2 cardio benefits",
    svg: (
      <>
        <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
        <path d="M8 11h2l1.5-2.5 2 5 1.5-2.5H17" />
      </>
    )
  },
  {
    id: "timer",
    label: "Rest Pacing",
    category: "Programming",
    duration: "33s Reel",
    creator: "@tempo.iq",
    tags: ["Rest", "Timer", "Volume"],
    cues: [
      "Rest 2–3 min on heavy compounds (squat, bench, deadlift) for full ATP.",
      "Rest 60–90s on isolation movements to keep metabolic stress high.",
      "Never rush a set if breathing hasn't settled."
    ],
    prescription: "Compounds: 150s · Isolations: 75s",
    igQuery: "how long to rest between sets",
    svg: (
      <>
        <circle cx="12" cy="13" r="7" />
        <path d="M12 13V9.5" />
        <path d="M12 13l2.5 1.5" />
        <path d="M9.5 3h5" />
        <path d="M12 3v3" />
      </>
    )
  },
  {
    id: "stretch",
    label: "Hip Mobility",
    category: "Warmup",
    duration: "46s Reel",
    creator: "@mobility.daily",
    tags: ["Warmup", "Hips", "Ankles"],
    cues: [
      "Spend 90 seconds on 90/90 hip switches before lower-body days.",
      "Use dynamic leg swings and ankle rocks—save long static holds for post-lift.",
      "Unlock thoracic rotation to improve overhead pressing."
    ],
    prescription: "5 min dynamic flow pre-workout",
    igQuery: "hip mobility warmup routine",
    svg: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="M5 12h14" />
        <path d="M12 7v7" />
        <path d="M12 14l-4 5" />
        <path d="M12 14l4 5" />
      </>
    )
  },
  {
    id: "core-plank",
    label: "Core Bracing",
    category: "Abs",
    duration: "39s Reel",
    creator: "@core.stability",
    tags: ["Abs", "Brace", "Plank"],
    cues: [
      "Posteriorly tilt pelvis (tuck tailbone slightly) so lower back never sags.",
      "Pull elbows toward toes isometrically to light up deep transverse abs.",
      "Breathe behind the brace rather than holding your breath."
    ],
    prescription: "3 sets × 35–45s high-tension plank",
    igQuery: "proper plank core bracing",
    svg: (
      <>
        <circle cx="6" cy="11" r="2" />
        <path d="M8 12l9 2" />
        <path d="M8 12v5" />
        <path d="M17 14l2 3" />
        <path d="M4 17h16" />
      </>
    )
  },
  {
    id: "protein",
    label: "Macro Fuel",
    category: "Nutrition",
    duration: "42s Reel",
    creator: "@macros.simple",
    tags: ["Protein", "Recovery", "Fuel"],
    cues: [
      "Target 1.6–2.2g protein per kg of bodyweight split across 3–4 meals.",
      "Pair 25–40g fast carbs 45–60 min pre-workout for sharper training output.",
      "Don't overcomplicate timing—daily total hits 90% of the result."
    ],
    prescription: "30–40g protein post-session",
    igQuery: "gym protein intake guide",
    svg: (
      <>
        <path d="M8 6h8l-1 13H9L8 6Z" />
        <path d="M7 6h10" />
        <path d="M10 3h4v3h-4z" />
        <path d="M9.5 11h5" />
      </>
    )
  },
  {
    id: "hydration",
    label: "Electrolytes",
    category: "Hydration",
    duration: "31s Reel",
    creator: "@hydrate.lab",
    tags: ["Water", "Sodium", "Pump"],
    cues: [
      "Even 2% dehydration drops strength output and focus noticeably.",
      "Add a pinch of sea salt or electrolytes during heavy sweat sessions.",
      "Sip 250 ml every 20–30 minutes rather than chugging at the end."
    ],
    prescription: "500 ml pre-lift + 250 ml per 25 min",
    igQuery: "gym hydration electrolytes",
    svg: (
      <>
        <path d="M12 3s5.5 6.2 5.5 10.5a5.5 5.5 0 1 1-11 0C6.5 9.2 12 3 12 3Z" />
        <path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" />
      </>
    )
  },
  {
    id: "posture",
    label: "Spine Alignment",
    category: "Form Cue",
    duration: "44s Reel",
    creator: "@biomech.reels",
    tags: ["Posture", "Safety", "Alignment"],
    cues: [
      "Keep ribs stacked over pelvis ('ribcage down') during overhead presses.",
      "Keep chin tucked slightly—avoid staring up at the mirror mid-deadlift.",
      "Neutral spine distributes load safely across hips and lats."
    ],
    prescription: "Check rib-pelvis stack every rep 1",
    igQuery: "neutral spine lifting cues",
    svg: (
      <>
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v11" />
        <path d="M8 10h8" />
        <path d="M9 14h6" />
        <path d="M10 18h4" />
      </>
    )
  },
  {
    id: "save-reel",
    label: "Saved Playbook",
    category: "Library",
    duration: "Quick Tip",
    creator: "@habitrack.curated",
    tags: ["Saved", "Routine", "Playbook"],
    cues: [
      "Organize saved Instagram reels into Push, Pull, Legs, and Mobility.",
      "Review only 1 saved clip before walking into the gym—avoid analysis paralysis.",
      "Apply one new cue per week and track it in your workout log."
    ],
    prescription: "Curate 1 cue per training day",
    igQuery: "workout split reel collection",
    svg: (
      <>
        <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
        <path d="M9.5 9.5h5" />
      </>
    )
  },
  {
    id: "share-reel",
    label: "Gym Partner Share",
    category: "Community",
    duration: "28s Reel",
    creator: "@spotter.club",
    tags: ["Share", "Partner", "Spotter"],
    cues: [
      "Send form-check reels to your training partner before heavy leg day.",
      "Agree on spotter cues upfront ('don't touch unless bar stops').",
      "Accountability doubles adherence over 12-week blocks."
    ],
    prescription: "Share 1 form cue with your partner",
    igQuery: "gym partner workout motivation",
    svg: (
      <>
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <path d="m8.2 10.9 7.6-4.4" />
        <path d="m8.2 13.1 7.6 4.4" />
      </>
    )
  },
  {
    id: "coach-mic",
    label: "Coach Audio",
    category: "Voice",
    duration: "40s Reel",
    creator: "@voice.coach",
    tags: ["Audio", "Cues", "Focus"],
    cues: [
      "Use short 2-word internal cues: 'chest tall', 'drive floor', 'soft elbows'.",
      "Exhale through sticking points to stabilize intra-abdominal pressure.",
      "Use Habitrackzz Voice Coach hands-free between sets."
    ],
    prescription: "2-word cue before every top set",
    igQuery: "lifting mindset audio cues",
    svg: (
      <>
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0" />
        <path d="M12 18v3" />
        <path d="M9 21h6" />
      </>
    )
  },
  {
    id: "camera-form",
    label: "Form Check Cam",
    category: "Analysis",
    duration: "50s Reel",
    creator: "@formcheck.pro",
    tags: ["Video", "Angle", "Review"],
    cues: [
      "Record your last warm-up set and first working set to spot fatigue drift.",
      "Watch at 0.5× speed: check bar speed, heel lift, and symmetry.",
      "Compare today's clip against 4 weeks ago."
    ],
    prescription: "Film 1 working set per session",
    igQuery: "how to film gym form check",
    svg: (
      <>
        <rect x="3" y="6" width="13" height="12" rx="2" />
        <path d="m16 10 5-3v10l-5-3Z" />
        <circle cx="9.5" cy="12" r="2.5" />
      </>
    )
  },
  {
    id: "pr-trophy",
    label: "PR Progression",
    category: "Overload",
    duration: "36s Reel",
    creator: "@overload.hq",
    tags: ["PR", "Overload", "Progress"],
    cues: [
      "Add 1 rep per week OR 1.25–2.5 kg once you hit the top of your rep range.",
      "Log every working set so progressive overload is objective, not guesswork.",
      "Deload every 6–8 weeks when joints feel beat up."
    ],
    prescription: "+1 rep or +2.5 kg when all sets clean",
    igQuery: "progressive overload explained",
    svg: (
      <>
        <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
        <path d="M7 6H4v2a3 3 0 0 0 3 3" />
        <path d="M17 6h3v2a3 3 0 0 1-3 3" />
        <path d="M12 14v4" />
        <path d="M8 20h8" />
      </>
    )
  },
  {
    id: "sleep-rec",
    label: "Sleep Recovery",
    category: "Recovery",
    duration: "43s Reel",
    creator: "@recovery.science",
    tags: ["Sleep", "Growth", "Rest"],
    cues: [
      "Muscle tissue repairs during deep sleep—aim for 7.5–8.5 hours.",
      "Cut caffeine 8–10 hours before bed so sleep architecture stays intact.",
      "Dim screens 30 min prior to wind down."
    ],
    prescription: "7.5+ hrs sleep · Consistent wake time",
    igQuery: "sleep muscle recovery science",
    svg: (
      <>
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />
        <path d="M15 5h3" />
        <path d="M16.5 3.5v3" />
      </>
    )
  },
  {
    id: "jump-rope",
    label: "Footwork & Pace",
    category: "Conditioning",
    duration: "34s Reel",
    creator: "@boxer.skip",
    tags: ["Cardio", "Agility", "Calves"],
    cues: [
      "Bounce 1–2 inches off the balls of your feet—turn the rope from wrists.",
      "Keep elbows tucked close to ribs and gaze forward.",
      "Great 5-minute finisher after upper-body days."
    ],
    prescription: "5 × 2 min rounds · 30s rest",
    igQuery: "jump rope footwork workout",
    svg: (
      <>
        <circle cx="12" cy="5.5" r="2" />
        <path d="M12 7.5v5.5" />
        <path d="M8 10.5h8" />
        <path d="M10 13l-1.5 5" />
        <path d="M14 13l1.5 5" />
        <path d="M5 11c0 6.5 3 9.5 7 9.5s7-3 7-9.5" />
      </>
    )
  },
  {
    id: "cable-fly",
    label: "Cable Tension",
    category: "Isolation",
    duration: "45s Reel",
    creator: "@cable.mechanics",
    tags: ["Chest", "Shoulders", "Constant"],
    cues: [
      "Align cable height with the target muscle fibers (upper, mid, or lower).",
      "Keep constant tension—stop just short of letting plates clank.",
      "Use a staggered stance for rock-solid torso stability."
    ],
    prescription: "3 sets × 12–15 reps · Slow stretch",
    igQuery: "cable fly chest form",
    svg: (
      <>
        <path d="M4 4v16" />
        <path d="M20 4v16" />
        <circle cx="4" cy="7" r="1.5" />
        <circle cx="20" cy="7" r="1.5" />
        <path d="M5.5 7.5 12 13l6.5-5.5" />
        <path d="M12 13v5" />
      </>
    )
  }
];

export default function GymReelsIconStudio({ onQuickAgentPrompt }) {
  const [selectedId, setSelectedId] = useState(GYM_REEL_ICONS[0].id);
  const [savedIds, setSavedIds] = useState(() => ["reel-play", "squat", "hydration"]);
  const [filterCat, setFilterCat] = useState("All");

  const categories = ["All", "Compound", "Hypertrophy", "Conditioning", "Recovery"];
  const visibleIcons = GYM_REEL_ICONS.filter((ic) => {
    if (filterCat === "All") return true;
    if (filterCat === "Compound") return ["Compound", "Legs", "Posterior", "Back", "Chest"].includes(ic.category);
    if (filterCat === "Hypertrophy") return ["Hypertrophy", "Isolation", "Abs", "Form Cue"].includes(ic.category);
    if (filterCat === "Conditioning") return ["Conditioning", "Metabolic", "Endurance", "Warmup"].includes(ic.category);
    if (filterCat === "Recovery") return ["Recovery", "Nutrition", "Hydration", "Video Feed", "Library", "Community", "Voice", "Analysis", "Overload", "Programming"].includes(ic.category);
    return true;
  });

  const active = GYM_REEL_ICONS.find((i) => i.id === selectedId) || GYM_REEL_ICONS[0];
  const isSaved = savedIds.includes(active.id);

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openInstagramSearch = (query) => {
    const url = `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(query)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      aria-label="Gym and Instagram Fitness Advice Icon Studio"
      style={{
        background: "#121316",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 22,
        padding: "20px",
        marginBottom: 20,
        boxShadow: "0 20px 50px rgba(0,0,0,0.45)"
      }}
    >
      {/* Top Category Filter Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 16
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "#78e032",
              boxShadow: "0 0 10px #78e032"
            }}
          />
          <span style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb", letterSpacing: 0.4 }}>
            GYM REELS &amp; FITNESS ADVICE STUDIO
          </span>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {categories.map((cat) => {
            const on = filterCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  border: on ? "1px solid #78e032" : "1px solid rgba(255,255,255,0.12)",
                  background: on ? "rgba(120, 224, 50, 0.14)" : "rgba(255,255,255,0.04)",
                  color: on ? "#9ef05f" : "#9ca3af",
                  transition: "all 0.2s ease"
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Envato-style 3-column showcase: Dark Prism Hero + Crisp White Icon Grid + Detail/CTA Panel */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(210px, 0.85fr) minmax(300px, 1.45fr) minmax(250px, 1fr)",
          gap: 16,
          alignItems: "stretch"
        }}
        className="fc-gym-studio-grid"
      >
        {/* LEFT: Dark Grainy Hero Card with Diagonal Rainbow/Prism Streak */}
        <div
          style={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 20,
            background: "linear-gradient(160deg, #0b1114 0%, #070a0d 100%)",
            border: "1px solid rgba(255,255,255,0.1)",
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minHeight: 330
          }}
        >
          {/* Diagonal Rainbow / Prism Light Streak */}
          <div
            aria-hidden="true"
            className="fc-ken-burns"
            style={{
              position: "absolute",
              inset: "-30%",
              background:
                "linear-gradient(122deg, transparent 36%, rgba(234,88,12,0.28) 44%, rgba(250,204,21,0.22) 48%, rgba(16,185,129,0.26) 53%, rgba(6,182,212,0.28) 59%, transparent 67%)",
              filter: "blur(18px)",
              pointerEvents: "none"
            }}
          />

          <div style={{ position: "relative", zIndex: 2 }}>
            <span
              style={{
                display: "inline-block",
                padding: "5px 12px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
                color: "#d1fae5",
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: 1.1
              }}
            >
              {visibleIcons.length} ICONS
            </span>
          </div>

          <div style={{ position: "relative", zIndex: 2, margin: "24px 0" }}>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: "#f9fafb",
                letterSpacing: "-0.4px",
                lineHeight: 1.2
              }}
            >
              Gym &amp; Reels
              <br />
              Advice Icons
            </div>
            <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 8, lineHeight: 1.45 }}>
              Tap any monoline icon to inspect Instagram form cues &amp; training advice.
            </p>
          </div>

          <div style={{ position: "relative", zIndex: 2 }}>
            <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 6 }}>Formats &amp; Feeds</div>
            <div style={{ display: "flex", gap: 10, fontSize: 11, fontWeight: 700, color: "#e5e7eb", letterSpacing: 0.6 }}>
              <span>.IG REEL</span>
              <span>.FORM</span>
              <span>.SVG</span>
              <span>.COACH</span>
            </div>
          </div>
        </div>

        {/* CENTER: Crisp White Rounded Showcase Card with Monoline Black Stroke Icons */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: 24,
            padding: "20px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(56px, 1fr))",
            gap: 10,
            alignContent: "center",
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)"
          }}
        >
          {visibleIcons.map((item) => {
            const isSelected = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => setSelectedId(item.id)}
                style={{
                  aspectRatio: "1 / 1",
                  borderRadius: 14,
                  border: isSelected ? "2px solid #111827" : "1px solid transparent",
                  background: isSelected ? "#f3f4f6" : "transparent",
                  color: "#111827",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  cursor: "pointer",
                  padding: 4,
                  transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease, border-color 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.1)";
                  if (!isSelected) e.currentTarget.style.background = "#f9fafb";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  if (!isSelected) e.currentTarget.style.background = "transparent";
                }}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#111827"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {item.svg}
                </svg>
              </button>
            );
          })}
        </div>

        {/* RIGHT: Detail Panel + Vibrant Green CTA (Envato-style) */}
        <div
          style={{
            background: "#181a1f",
            borderRadius: 20,
            border: "1px solid rgba(255,255,255,0.08)",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 14
          }}
        >
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 800, color: "#f9fafb", letterSpacing: "-0.3px" }}>
                  {active.label}
                </h3>
                <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>
                  From <span style={{ color: "#e5e7eb", fontWeight: 600 }}>{active.creator}</span> · {active.duration}
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleSave(active.id)}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: isSaved ? "rgba(120, 224, 50, 0.16)" : "rgba(255,255,255,0.05)",
                  color: isSaved ? "#9ef05f" : "#e5e7eb",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer"
                }}
              >
                {isSaved ? "★ Saved" : "☆ Save"}
              </button>
            </div>

            {/* Vibrant Green Primary Action Button (Envato-style) */}
            <button
              type="button"
              onClick={() => openInstagramSearch(active.igQuery)}
              style={{
                width: "100%",
                marginTop: 14,
                padding: "11px 16px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, #84e83a 0%, #65d01e 100%)",
                color: "#091304",
                fontSize: 13.5,
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: "0 8px 24px rgba(101, 208, 30, 0.25)",
                transition: "transform 0.2s ease, filter 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.filter = "brightness(1.06)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.filter = "brightness(1)";
              }}
            >
              <span>▶</span>
              <span>Watch Instagram Advice Reels</span>
            </button>

            {/* Category Pills */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 12 }}>
              {active.tags.map((tag) => (
                <span
                  key={tag}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#d1d5db",
                    fontSize: 11,
                    fontWeight: 600
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Form & Video Advice Cues */}
            <div
              style={{
                marginTop: 14,
                padding: "12px 14px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)"
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: "#9ef05f", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 8 }}>
                Key Reel Cues
              </div>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 7 }}>
                {active.cues.map((cue, idx) => (
                  <li key={idx} style={{ fontSize: 12, color: "#d1d5db", lineHeight: 1.45, display: "flex", gap: 7 }}>
                    <span style={{ color: "#78e032", fontWeight: 800 }}>•</span>
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              paddingTop: 10,
              borderTop: "1px solid rgba(255,255,255,0.08)"
            }}
          >
            <span style={{ fontSize: 11, color: "#9ca3af" }}>{active.prescription}</span>
            {onQuickAgentPrompt && (
              <button
                type="button"
                onClick={() =>
                  onQuickAgentPrompt(
                    `Give me a concise Instagram-style gym form breakdown and warm-up for "${active.label}" (${active.category}).`
                  )
                }
                style={{
                  padding: "6px 11px",
                  borderRadius: 8,
                  border: "1px solid rgba(139, 92, 246, 0.45)",
                  background: "rgba(139, 92, 246, 0.14)",
                  color: "#c4b5fd",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap"
                }}
              >
                Ask AI Coach →
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
