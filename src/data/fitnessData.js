export const CORE_HABITS = [
  {
    id: "workout",
    name: "Workout",
    category: "strength",
    target: "45 min session",
    icon: "dumbbell",
    xp: 40,
    color: "#C8102E"
  },
  {
    id: "protein",
    name: "Protein",
    category: "nutrition",
    target: "140g daily target",
    icon: "flame",
    xp: 25,
    color: "#D4AF37"
  },
  {
    id: "water",
    name: "Water",
    category: "nutrition",
    target: "3.0L hydration",
    icon: "droplets",
    xp: 20,
    color: "#38BDF8"
  },
  {
    id: "sleep",
    name: "Sleep",
    category: "mobility",
    target: "7.5+ hrs recovery",
    icon: "moon",
    xp: 25,
    color: "#A78BFA"
  },
  {
    id: "steps",
    name: "Steps",
    category: "cardio",
    target: "10,000 steps",
    icon: "footprints",
    xp: 25,
    color: "#10B981"
  },
  {
    id: "stretching",
    name: "Stretching",
    category: "mobility",
    target: "15 min mobility",
    icon: "activity",
    xp: 20,
    color: "#F5E6D3"
  }
];

export const WORKOUT_CATEGORIES = [
  {
    id: "strength",
    label: "Strength",
    subtitle: "Progressive overload compounds",
    image: "/images/cat-strength.svg",
    accent: "#C8102E"
  },
  {
    id: "cardio",
    label: "Cardio",
    subtitle: "Zone 2 engine & intervals",
    image: "/images/cat-cardio.svg",
    accent: "#E11D3B"
  },
  {
    id: "mobility",
    label: "Mobility",
    subtitle: "Joint health & recovery flow",
    image: "/images/cat-mobility.svg",
    accent: "#D4AF37"
  },
  {
    id: "nutrition",
    label: "Nutrition",
    subtitle: "Macros, hydration & fuel",
    image: "/images/cat-nutrition.svg",
    accent: "#F5E6D3"
  }
];

export const WORKOUT_PLANS = [
  {
    id: "iron-legs",
    name: "Iron Lower Body",
    category: "strength",
    duration: "55 min",
    intensity: "High",
    exercises: [
      { id: "sq", name: "Barbell Back Squat", sets: 4, reps: "8–10", weightKg: 90, restSec: 90 },
      { id: "rdl", name: "Romanian Deadlift", sets: 3, reps: "10", weightKg: 75, restSec: 75 },
      { id: "bss", name: "Bulgarian Split Squat", sets: 3, reps: "10 / leg", weightKg: 24, restSec: 60 },
      { id: "calf", name: "Standing Calf Raise", sets: 4, reps: "15", weightKg: 45, restSec: 45 }
    ]
  },
  {
    id: "upper-power",
    name: "Upper Push & Pull",
    category: "strength",
    duration: "50 min",
    intensity: "High",
    exercises: [
      { id: "bp", name: "Incline Dumbbell Press", sets: 4, reps: "8–10", weightKg: 30, restSec: 75 },
      { id: "row", name: "Weighted Pull-Ups", sets: 4, reps: "8", weightKg: 10, restSec: 90 },
      { id: "ohp", name: "Overhead Barbell Press", sets: 3, reps: "8", weightKg: 47.5, restSec: 75 },
      { id: "lat", name: "Cable Lateral Raise", sets: 4, reps: "15", weightKg: 12, restSec: 45 }
    ]
  },
  {
    id: "zone2-hiit",
    name: "Engine Conditioning",
    category: "cardio",
    duration: "32 min",
    intensity: "Moderate",
    exercises: [
      { id: "z2", name: "Zone 2 Incline Walk / Run", sets: 1, reps: "20 min", weightKg: 0, restSec: 60 },
      { id: "kb", name: "Kettlebell Swings", sets: 4, reps: "20", weightKg: 20, restSec: 45 },
      { id: "bur", name: "Air Bike / Sprint Finisher", sets: 4, reps: "30 sec", weightKg: 0, restSec: 60 }
    ]
  },
  {
    id: "mobility-reset",
    name: "Athlete Recovery Flow",
    category: "mobility",
    duration: "20 min",
    intensity: "Recovery",
    exercises: [
      { id: "hip", name: "90/90 Hip Switches", sets: 2, reps: "10", weightKg: 0, restSec: 30 },
      { id: "tspine", name: "Thoracic Open Books", sets: 2, reps: "8 / side", weightKg: 0, restSec: 30 },
      { id: "hang", name: "Dead Hang Decompression", sets: 3, reps: "45 sec", weightKg: 0, restSec: 45 }
    ]
  }
];

export const DEFAULT_BODY_METRICS = [
  { date: "2026-12-09", weightKg: 75.4, bodyFatPct: 16.8, chestCm: 100.5, waistCm: 83.0, armsCm: 36.2, thighsCm: 57.5 },
  { date: "2026-12-16", weightKg: 74.8, bodyFatPct: 16.2, chestCm: 101.0, waistCm: 82.2, armsCm: 36.5, thighsCm: 57.8 },
  { date: "2026-12-23", weightKg: 74.2, bodyFatPct: 15.7, chestCm: 101.4, waistCm: 81.4, armsCm: 36.8, thighsCm: 58.1 },
  { date: "2026-12-30", weightKg: 73.7, bodyFatPct: 15.1, chestCm: 101.8, waistCm: 80.6, armsCm: 37.0, thighsCm: 58.4 }
];
