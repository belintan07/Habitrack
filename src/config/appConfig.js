export const APP_CONFIG = {
  brand: {
    name: "Fitness and Habitrackzz",
    shortName: "Habitrackzz",
    monogram: "FH",
    tagline: "Gym Training, Diet Nutrition & Personal Health Care",
    motto: "Ini excuses ku chance illa",
    urlLabel: "app.habitrackzz.io",
    creator: "Belintan B.",
    handle: "@d_freakyy_boy",
    org: "TICFIBER · Studio",
    location: "Tuticorin, IN",
    year: 2026
  },

  agentDefaults: {
    name: "Habitrackzz Agent",
    persona: "Disciplined Performance Coach",
    goal: "Keep daily habits consistent, optimize strength sessions, and execute structured actions with clear tool traces.",
    autonomy: "auto", // "auto" | "confirm"
    enabledTools: {
      habits: true,
      fitness: true,
      analytics: true,
      planner: true,
      theme: true,
      navigate: true
    }
  },

  agentToolsMeta: [
    { id: "habits", label: "Habit Manager", desc: "Add, check off, or inspect daily micro-habits", color: "#10b981", icon: "check" },
    { id: "fitness", label: "Fitness Logger", desc: "Add steps, switch workouts, and finish exercise sets", color: "#ea580c", icon: "dumbbell" },
    { id: "analytics", label: "Streak Diagnostics", desc: "Read real logs to compute weak days and trends", color: "#3b82f6", icon: "chart" },
    { id: "planner", label: "Routine Planner", desc: "Generate a 7-day plan and apply it in one click", color: "#8b5cf6", icon: "sparkles" },
    { id: "theme", label: "Theme Controller", desc: "Switch between Obsidian Dark and Warm Light modes", color: "#f59e0b", icon: "sun" },
    { id: "navigate", label: "App Navigator", desc: "Jump directly to Fitness, Habits, Calendar, or Explore", color: "#06b6d4", icon: "compass" }
  ],

  navItems: [
    { id: "dashboard", label: "Overview", path: "overview", icon: "grid", short: "Home" },
    { id: "fitness", label: "Fitness", path: "fitness", icon: "dumbbell", short: "Fitness" },
    { id: "health", label: "Diet & Care", path: "health", icon: "utensils", short: "Diet" },
    { id: "habits", label: "Habits", path: "habits", icon: "target", short: "Habits" },
    { id: "coach", label: "Coach", path: "coach", icon: "mic", short: "Coach" },
    { id: "agent", label: "AI Agent", path: "ai-agent", icon: "bot", short: "Agent" },
    { id: "community", label: "Community", path: "community", icon: "users", short: "Social" }
  ],

  secondaryPages: [
    { id: "badhabits", label: "Bad Habit AI Lab", path: "bad-habits", icon: "shield" },
    { id: "progress", label: "Progress Analytics", path: "progress", icon: "chart" },
    { id: "calendar", label: "365-Day Calendar", path: "calendar", icon: "calendar" },
    { id: "explore", label: "Resources & Showcase", path: "explore", icon: "sparkles" },
    { id: "settings", label: "Profile & Settings", path: "settings", icon: "settings" }
  ],

  dietGoals: [
    { id: "cut", label: "Lean Cut", desc: "Preserve muscle in a clean deficit", calories: 1950, protein: 145, carbs: 185, fats: 62, fiber: 32, color: "#06b6d4" },
    { id: "maintain", label: "Maintain", desc: "Balanced energy & steady wellness", calories: 2300, protein: 135, carbs: 260, fats: 75, fiber: 34, color: "#10b981" },
    { id: "gain", label: "Muscle Gain", desc: "Controlled surplus for strength growth", calories: 2750, protein: 165, carbs: 340, fats: 80, fiber: 36, color: "#ea580c" },
    { id: "metabolic", label: "Metabolic Care", desc: "Lower glycemic load & heart health", calories: 2050, protein: 125, carbs: 175, fats: 78, fiber: 38, color: "#8b5cf6" }
  ],

  mealSlots: [
    { id: "breakfast", label: "Breakfast" },
    { id: "lunch", label: "Lunch" },
    { id: "snack", label: "Pre/Post Snack" },
    { id: "dinner", label: "Dinner" }
  ],

  foodPresets: [
    { id: "f1", slot: "breakfast", name: "Oats, Whey & Mixed Berries", serving: "1 bowl (320g)", calories: 410, protein: 34, carbs: 49, fats: 9, fiber: 8, veg: true },
    { id: "f2", slot: "breakfast", name: "Egg Whites & Avocado Toast", serving: "4 whites + 2 slices", calories: 360, protein: 26, carbs: 30, fats: 15, fiber: 7, veg: false },
    { id: "f3", slot: "breakfast", name: "Ragi Dosa & Sambar", serving: "2 dosas + 1 cup", calories: 340, protein: 14, carbs: 56, fats: 6, fiber: 9, veg: true },
    { id: "f4", slot: "lunch", name: "Grilled Chicken & Rice Bowl", serving: "180g chicken + rice", calories: 560, protein: 46, carbs: 58, fats: 14, fiber: 5, veg: false },
    { id: "f5", slot: "lunch", name: "Paneer Bhurji & 2 Phulkas", serving: "150g paneer + roti", calories: 490, protein: 30, carbs: 44, fats: 21, fiber: 7, veg: true },
    { id: "f6", slot: "lunch", name: "Dal Tadka, Brown Rice & Salad", serving: "1 plate (420g)", calories: 445, protein: 18, carbs: 66, fats: 11, fiber: 10, veg: true },
    { id: "f7", slot: "snack", name: "Greek Yogurt & Roasted Almonds", serving: "200g + 15g almonds", calories: 230, protein: 21, carbs: 11, fats: 11, fiber: 2, veg: true },
    { id: "f8", slot: "snack", name: "Sprouts Chaat & Lemon", serving: "1 bowl (180g)", calories: 195, protein: 14, carbs: 30, fats: 2, fiber: 8, veg: true },
    { id: "f9", slot: "snack", name: "Whey Isolate Shake & Banana", serving: "1 scoop + 1 medium", calories: 225, protein: 26, carbs: 27, fats: 2, fiber: 3, veg: true },
    { id: "f10", slot: "dinner", name: "Fish Curry & Foxtail Millet", serving: "160g fish + millet", calories: 470, protein: 38, carbs: 42, fats: 16, fiber: 6, veg: false },
    { id: "f11", slot: "dinner", name: "Tofu Stir-Fry & Quinoa", serving: "180g tofu + quinoa", calories: 420, protein: 28, carbs: 38, fats: 17, fiber: 8, veg: true },
    { id: "f12", slot: "dinner", name: "Grilled Chicken Salad Bowl", serving: "1 large bowl", calories: 380, protein: 40, carbs: 16, fats: 17, fiber: 7, veg: false }
  ],

  defaultSupplements: [
    { id: "sup-whey", name: "Whey Protein Isolate", dose: "1 scoop · post-workout", timing: "Post-Workout" },
    { id: "sup-creatine", name: "Creatine Monohydrate", dose: "5g · daily with water", timing: "Anytime" },
    { id: "sup-d3", name: "Vitamin D3", dose: "2000 IU · with meal", timing: "Lunch" },
    { id: "sup-omega", name: "Omega-3 Fish / Algae Oil", dose: "1000 mg · EPA/DHA", timing: "Dinner" },
    { id: "sup-electro", name: "Electrolyte Hydration", dose: "1 sachet · during gym", timing: "Training" },
    { id: "sup-multi", name: "Daily Multivitamin", dose: "1 tablet · after breakfast", timing: "Breakfast" }
  ],

  workouts: [
    {
      id: "leg-day",
      name: "Leg Day",
      focus: "Legs",
      duration: "55 min",
      intensity: "High",
      estCalories: 460,
      exercises: [
        { id: "barbell-squats", name: "Barbell Squats", targetSets: 4, targetReps: 12, weightKg: 80, muscles: "Quads · Glutes" },
        { id: "rdl", name: "Romanian Deadlifts", targetSets: 3, targetReps: 10, weightKg: 70, muscles: "Hamstrings · Back" },
        { id: "bulgarian-split", name: "Bulgarian Split Squats", targetSets: 3, targetReps: 10, weightKg: 24, muscles: "Glutes · Quads" },
        { id: "calf-raises", name: "Standing Calf Raises", targetSets: 4, targetReps: 15, weightKg: 40, muscles: "Calves" }
      ]
    },
    {
      id: "upper-push",
      name: "Upper Body Push",
      focus: "Chest",
      duration: "50 min",
      intensity: "High",
      estCalories: 390,
      exercises: [
        { id: "bench-press", name: "Incline Dumbbell Press", targetSets: 4, targetReps: 10, weightKg: 28, muscles: "Upper Chest · Delts" },
        { id: "ohp", name: "Overhead Barbell Press", targetSets: 3, targetReps: 8, weightKg: 45, muscles: "Shoulders · Triceps" },
        { id: "dips", name: "Weighted Dips", targetSets: 3, targetReps: 12, weightKg: 10, muscles: "Chest · Triceps" },
        { id: "lateral-raise", name: "Cable Lateral Raises", targetSets: 4, targetReps: 15, weightKg: 12, muscles: "Side Delts" }
      ]
    },
    {
      id: "back-core",
      name: "Back & Core Power",
      focus: "Back",
      duration: "45 min",
      intensity: "Moderate",
      estCalories: 360,
      exercises: [
        { id: "pull-ups", name: "Weighted Pull-Ups", targetSets: 4, targetReps: 8, weightKg: 10, muscles: "Lats · Biceps" },
        { id: "barbell-row", name: "Pendlay Barbell Rows", targetSets: 4, targetReps: 10, weightKg: 65, muscles: "Mid Back · Traps" },
        { id: "hanging-leg-raise", name: "Hanging Leg Raises", targetSets: 3, targetReps: 15, weightKg: 0, muscles: "Lower Core" },
        { id: "plank-hold", name: "RKC Plank Finisher", targetSets: 3, targetReps: 45, weightKg: 0, muscles: "Core · Stability" }
      ]
    },
    {
      id: "cardio-flow",
      name: "Cardio & Mobility",
      focus: "Cardio",
      duration: "30 min",
      intensity: "Moderate",
      estCalories: 290,
      exercises: [
        { id: "zone2-run", name: "Incline Zone 2 Intervals", targetSets: 4, targetReps: 5, weightKg: 0, muscles: "Heart · Stamina" },
        { id: "kettlebell-swings", name: "Kettlebell Swings", targetSets: 4, targetReps: 20, weightKg: 20, muscles: "Posterior Chain" },
        { id: "hip-mobility", name: "90/90 Hip Opener Flow", targetSets: 2, targetReps: 10, weightKg: 0, muscles: "Hips · Spine" }
      ]
    }
  ],

  bentoFeatures: [
    {
      id: "parallax",
      size: "wide",
      eyebrow: "Interactive Motion",
      title: "Parallax Hero & Animated Nav",
      description: "Pointer- and scroll-reactive depth layers paired with a spring-animated floating pill navbar and reduced-motion safeguards.",
      metric: "60 fps CSS + RAF",
      accent: "#ea580c"
    },
    {
      id: "bento",
      size: "tall",
      eyebrow: "Spatial Architecture",
      title: "Bento Grid Overview",
      description: "Modular asymmetric cards unite weekly habit velocity, fitness vitals, active streaks, and one-click AI agent actions in one glance.",
      metric: "6 live widgets",
      accent: "#10b981"
    },
    {
      id: "agent",
      size: "normal",
      eyebrow: "AI Automation",
      title: "Real-Action AI Agent",
      description: "Goes beyond text replies by executing transparent JSON tool calls directly against your habits, workouts, and theme.",
      metric: "6 live tools",
      accent: "#8b5cf6"
    },
    {
      id: "pwa",
      size: "normal",
      eyebrow: "App Ready",
      title: "Offline Installable PWA",
      description: "Standalone manifest, service worker caching, and instant localStorage persistence keep everything fast without a server.",
      metric: "Offline first",
      accent: "#06b6d4"
    },
    {
      id: "config",
      size: "wide",
      eyebrow: "Clean Codebase",
      title: "Centralized Configuration",
      description: "Brand copy, navigation items, workouts, and testimonials all flow from src/config/appConfig.js for effortless updates.",
      metric: "1 source of truth",
      accent: "#f59e0b"
    }
  ],

  testimonials: [
    {
      id: "t1",
      quote: "Combining strength sets and micro-habits inside one installable app finally eliminated switching between three different trackers every morning.",
      author: "Arjun Sharma",
      role: "Product Designer & Lifter",
      badge: "42-Day Streak",
      color: "#ea580c"
    },
    {
      id: "t2",
      quote: "Watching the AI Agent trace a tool call and actually log my workout sets made agent architecture click faster than any slide deck.",
      author: "Priya Nair",
      role: "Data Analytics Fellow",
      badge: "AI Agent Beta",
      color: "#10b981"
    },
    {
      id: "t3",
      quote: "The dark obsidian interface feels crisp on mobile and desktop, and centralized config makes customizing programs for clients straightforward.",
      author: "Karthik Raja",
      role: "Strength & Conditioning Coach",
      badge: "Coach Beta",
      color: "#8b5cf6"
    }
  ],

  sections: {
    about: {
      eyebrow: "About",
      title: "Built for daily execution, not just intention.",
      summary:
        "Fitness and Habitrackzz brings micro-habit discipline, strength logging, and hands-on AI agent automation into one offline-ready app created by Belintan B. (TICFIBER Java Backend Team · BBA & MBA).",
      items: [
        { label: "Profile", value: "Belintan B. · BLN-2026-001 · Tuticorin, IN" },
        { label: "Experience", value: "Technical Support — Java Backend Team, TICFIBER (May 2025 – Present)" },
        { label: "Education", value: "MBA, Alagappa University (2024–2026) · BBA, Kamaraj College (2023)" }
      ]
    },
    services: {
      eyebrow: "Services",
      title: "Systems tailored for athletes, creators, and teams.",
      summary:
        "From personal discipline trackers to custom action-taking AI workflows, every offering follows the same clear architecture and responsive dark/light design system.",
      items: [
        { label: "Habit & Fitness Apps", value: "Installable PWAs with streak analytics, set counters, and 365-day matrices." },
        { label: "AI Agent Prototyping", value: "Tool-calling agents that inspect live state, propose plans, and execute safely." },
        { label: "Interactive Dashboards", value: "Parallax heroes, bento grids, scroll choreography, and centralized configs." }
      ]
    },
    contact: {
      eyebrow: "Contact",
      title: "Ready to build your app or AI agent?",
      summary:
        "Share your fitness product, e-commerce storefront, or AI agent idea below. Messages are saved locally inside this offline demo so you can preview the complete flow.",
      items: [
        { label: "Creator", value: "Belintan B. · @d_freakyy_boy" },
        { label: "Organization", value: "TICFIBER · Studio · Tuticorin, IN" }
      ]
    }
  },

  portfolio: {
    url: "https://portfolio-kappa-ivory-81.vercel.app/",
    title: "Belintan B. — Corporate Websites, Digital Marketing & Business Portals",
    displayName: "Belintan B.",
    subtitle: "Corporate Websites, Digital Marketing & Business Portals",
    employeeId: "BLN-2026-001",
    status: "Active · Open",
    organization: "TICFIBER · Studio",
    organizationUrl: "https://ticfiber.com",
    education: "BBA · MBA",
    location: "Tuticorin, IN",
    fullLocation: "Tuticorin, Tamil Nadu, India",
    delivery: "Global Delivery",
    instagramHandle: "@d_freakyy_boy",
    avatarImage: "./images/belintan-profile.webp",
    email: "belintan07@gmail.com",
    phone: "+91 8610662871",
    worksFocus: ["Corporate Sites", "E-Commerce", "CRM & HRMS", "Clinic Portals", "Digital Growth"],
    roles: [
      "Technical Support — Java Backend Team (TICFIBER)",
      "E-Commerce Storefront Builder",
      "Freelance Digital Marketing Consultant",
      "Frontend & React PWA Developer",
      "UI/UX & Conversion Architect",
      "AI Solutions Builder"
    ],
    experience: [
      {
        role: "Technical Support — Java Backend Team",
        meta: "TICFIBER · May 2025 – Present",
        desc: "Production troubleshooting, SQL reporting, and SLA-focused client issue resolution."
      },
      {
        role: "Freelance Web, E-Commerce & Growth Builder",
        meta: "Independent · Ongoing",
        desc: "Client websites, digital storefronts, SEO audits, and AI-accelerated delivery workflows."
      },
      {
        role: "ISP Network Support Engineer",
        meta: "Telecommunications · Prior Experience",
        desc: "Enterprise & retail diagnostics, routing support, and reliability operations."
      }
    ],
    educationList: [
      {
        degree: "Master of Business Administration (MBA)",
        meta: "Alagappa University · 2024 – 2026"
      },
      {
        degree: "Bachelor of Business Administration (BBA)",
        meta: "Kamaraj College, Tuticorin · Graduated 2023"
      }
    ],
    works: [
      {
        id: "w-habitrackzz",
        name: "Fitness and Habitrackzz PWA",
        tag: "Web Apps · Live Build",
        summary: "Retention-focused habit tracking PWA with offline caching, workouts & AI Agent.",
        accent: "#ea580c",
        url: "https://github.com/belintan07/HabiTrack"
      },
      {
        id: "w-fitness",
        name: "HabitsTrack Fitness Onboarding UX",
        tag: "Digital Marketing · Live",
        summary: "13-screen guided onboarding flow, workout logger & rest/meditation timers.",
        accent: "#10b981",
        url: "https://github.com/belintan07/Fitness-App"
      },
      {
        id: "w-commerce",
        name: "Belintan Commerce & Freelance Hub",
        tag: "E-Commerce · Live Build",
        summary: "Unified portfolio, INR/USD store packages, cart engine & WhatsApp checkout.",
        accent: "#0070AD",
        url: "https://github.com/belintan07/Portfolio"
      },
      {
        id: "w-javabank",
        name: "Transactional Bank Management Engine",
        tag: "Java + SQL · Live Build",
        summary: "Core Java OOP & ACID SQL ledger architecture for reliable transactions.",
        accent: "#8b5cf6",
        url: "https://github.com/belintan07/Java-Bank"
      },
      {
        id: "w-portals",
        name: "Corporate Portals (CRM / HRMS / HMS)",
        tag: "Vercel · Live Portfolio",
        summary: "Enterprise CRM (Flowzo), OfficePortal HRMS & Healthray Clinic Systems.",
        accent: "#0D9488",
        url: "https://portfolio-kappa-ivory-81.vercel.app/"
      }
    ],
    socials: [
      {
        id: "instagram",
        platform: "Instagram",
        handle: "@d_freakyy_boy",
        url: "https://www.instagram.com/d_freakyy_boy/",
        gradient: "linear-gradient(135deg, #f58529, #dd2a7b, #8134af)",
        accent: "#dd2a7b",
        bio: "Personal portraits, lifestyle moments, studio snapshots & digital commerce highlights from Tuticorin.",
        editable: true,
        defaults: { stat1Label: "Posts", stat1Value: "Live", stat2Label: "Followers", stat2Value: "Open", stat3Label: "Highlights", stat3Value: "6" },
        bars: [
          { label: "Highlights & Visual Album", value: "6 Curated", pct: 92 },
          { label: "Business & Lifestyle Reels", value: "Active", pct: 78 },
          { label: "DM Inquiries & Networking", value: "Open", pct: 86 }
        ],
        ctaText: "Open @d_freakyy_boy",
        note: "Click Edit to enter your exact live Posts / Followers counts (saved locally)."
      },
      {
        id: "snapchat",
        platform: "Snapchat",
        handle: "Add your @handle",
        url: "https://www.snapchat.com/",
        gradient: "linear-gradient(135deg, #eab308, #facc15, #f59e0b)",
        accent: "#eab308",
        bio: "Daily snaps, candid moments, quick behind-the-scenes clips from client builds and travel days.",
        editable: true,
        defaults: { stat1Label: "Stories", stat1Value: "Daily", stat2Label: "Format", stat2Value: "Snaps", stat3Label: "Chat", stat3Value: "Direct" },
        bars: [
          { label: "Behind-the-Scenes Snaps", value: "Casual", pct: 88 },
          { label: "Lifestyle & Travel Updates", value: "Highlights", pct: 74 },
          { label: "Quick Voice / Snap Replies", value: "Direct", pct: 90 }
        ],
        ctaText: "Open Snapchat",
        note: "Click Edit to add your exact Snapchat @handle & counts locally."
      },
      {
        id: "portfolio",
        platform: "Corporate Portfolio",
        handle: "portfolio-kappa-ivory-81.vercel.app",
        url: "https://portfolio-kappa-ivory-81.vercel.app/",
        gradient: "linear-gradient(135deg, #0F5C4D, #0070AD, #12ABDB)",
        accent: "#12ABDB",
        bio: "Belintan B. — Corporate Websites, Digital Growth Marketing & Tailored Business Portals (CRM, HRMS & Clinic Systems).",
        editable: false,
        defaults: { stat1Label: "Vercel App", stat1Value: "Live", stat2Label: "Portals", stat2Value: "CRM/HR", stat3Label: "Focus", stat3Value: "B2B" },
        bars: [
          { label: "Corporate Websites", value: "Featured", pct: 96 },
          { label: "Business Portals (CRM / HRMS)", value: "Featured", pct: 91 },
          { label: "Digital Growth Marketing", value: "Featured", pct: 89 }
        ],
        ctaText: "Visit Live Portfolio",
        note: "Hosted live on Vercel — full corporate web & business portal showcase."
      },
      {
        id: "linkedin",
        platform: "LinkedIn",
        handle: "in/belintanben",
        url: "https://www.linkedin.com/in/belintanben",
        gradient: "linear-gradient(135deg, #0a66c2, #2563eb, #38bdf8)",
        accent: "#38bdf8",
        bio: "Professional network covering BBA/MBA studies, TICFIBER Java backend support, B2B SaaS growth & client collaborations.",
        editable: true,
        defaults: { stat1Label: "Education", stat1Value: "BBA+MBA", stat2Label: "Team", stat2Value: "TICFIBER", stat3Label: "Network", stat3Value: "Open" },
        bars: [
          { label: "Business & Marketing Strategy", value: "Core", pct: 94 },
          { label: "Technical Support & Backend", value: "Active", pct: 88 },
          { label: "Freelance Consulting", value: "Available", pct: 92 }
        ],
        ctaText: "Connect on LinkedIn",
        note: "Best channel for B2B consulting, agency partnerships & hiring inquiries."
      },
      {
        id: "github",
        platform: "GitHub",
        handle: "@belintan07",
        url: "https://github.com/belintan07",
        gradient: "linear-gradient(135deg, #334155, #1e293b, #10b981)",
        accent: "#10b981",
        bio: "Source code for React PWAs, Java/OOP banking architecture, storefront builds, and frontend experiments.",
        editable: true,
        defaults: { stat1Label: "Frontend", stat1Value: "React", stat2Label: "Backend", stat2Value: "Java", stat3Label: "Repos", stat3Value: "Public" },
        bars: [
          { label: "HTML5 / CSS3 / JS Storefronts", value: "Primary", pct: 95 },
          { label: "React.js & Progressive Web Apps", value: "Active", pct: 85 },
          { label: "Java, OOP & SQL Systems", value: "Solid", pct: 82 }
        ],
        ctaText: "Explore GitHub",
        note: "Inspect live commits, project structures, and open-source builds."
      },
      {
        id: "whatsapp",
        platform: "WhatsApp Business",
        handle: "+91 8610662871",
        url: "https://wa.me/918610662871?text=Hi%20Belintan!%20Saw%20your%20profile%20and%20wanted%20to%20connect.",
        gradient: "linear-gradient(135deg, #16a34a, #10b981, #059669)",
        accent: "#22c55e",
        bio: "Direct order reservations, 20-minute growth audit requests, storefront quotes, and client support.",
        editable: false,
        defaults: { stat1Label: "Reply", stat1Value: "<24h", stat2Label: "Hours", stat2Value: "IST", stat3Label: "Orders", stat3Value: "Direct" },
        bars: [
          { label: "Store Package Reservations", value: "Instant", pct: 98 },
          { label: "Custom Scope Quotes", value: "Same Day", pct: 90 },
          { label: "Post-Launch Client Support", value: "Active", pct: 94 }
        ],
        ctaText: "Chat on WhatsApp",
        note: "Mon–Sat · 9:30 AM – 7:30 PM IST for project calls and quick chats."
      },
      {
        id: "email",
        platform: "Email",
        handle: "belintan07@gmail.com",
        url: "mailto:belintan07@gmail.com",
        gradient: "linear-gradient(135deg, #7c3aed, #8b5cf6, #ea580c)",
        accent: "#a78bfa",
        bio: "Reach out for collaborations, corporate builds, or AI agent prototyping.",
        editable: false,
        defaults: { stat1Label: "Inbox", stat1Value: "Gmail", stat2Label: "Team", stat2Value: "TICFIBER", stat3Label: "Reply", stat3Value: "Direct" },
        bars: [
          { label: "Project & Proposal Inquiries", value: "Open", pct: 94 },
          { label: "Corporate / B2B Partnerships", value: "Direct", pct: 90 },
          { label: "Support & Follow-Ups", value: "<24h", pct: 92 }
        ],
        ctaText: "Send Email",
        note: "Verified from live portfolio contact details."
      }
    ]
  },

  wellness: {
    quizSteps: [
      {
        id: "goal",
        prompt: "What would you like to improve first?",
        options: [
          { value: "stress", label: "Reduce Stress & Anxiety" },
          { value: "focus", label: "Improve Focus" },
          { value: "meditate", label: "Learn to Meditate" },
          { value: "sleep", label: "Better Sleep" },
          { value: "emotions", label: "Regulate Emotions" },
          { value: "compassion", label: "Increase Compassion" }
        ]
      },
      {
        id: "stress",
        prompt: "How are your stress levels these days?",
        options: [
          { value: "calm", label: "Calm Waters" },
          { value: "bumpy", label: "Bumpy Roads" },
          { value: "stormy", label: "Stormy Seas" },
          { value: "unsure", label: "Not Sure" }
        ]
      },
      {
        id: "sleep",
        prompt: "How much restful sleep are you getting?",
        options: [
          { value: "lt5", label: "Less than 5 hrs" },
          { value: "5to6", label: "5–6 hrs" },
          { value: "7to8", label: "7–8 hrs" },
          { value: "8plus", label: "8+ hrs" }
        ]
      },
      {
        id: "activity",
        prompt: "What is your weekly gym & movement rhythm?",
        options: [
          { value: "starter", label: "Just Starting" },
          { value: "mod", label: "2–3 Days / Week" },
          { value: "strong", label: "4–5 Days / Week" },
          { value: "athlete", label: "Daily Athlete" }
        ]
      }
    ],
    lifeTipsQuiz: [
      {
        id: "lt1",
        question: "Which breathing cadence rapidly calms your nervous system before sleep or after a heavy set?",
        options: [
          { id: "a", text: "Rapid mouth breathing for 20 seconds" },
          { id: "b", text: "4-7-8 slow exhale breathing" },
          { id: "c", text: "Holding your breath as long as possible" }
        ],
        correct: "b",
        tip: "A longer exhale activates your parasympathetic system and lowers heart rate fast."
      },
      {
        id: "lt2",
        question: "What is the strongest habit-stacking strategy for staying consistent?",
        options: [
          { id: "a", text: "Start with 6 intense 90-minute habits on Day 1" },
          { id: "b", text: "Wait until motivation feels high" },
          { id: "c", text: "Attach a tiny 2–10 min habit to a fixed daily trigger & alarm" }
        ],
        correct: "c",
        tip: "Small trigger-linked habits survive busy days and compound into lasting streaks."
      },
      {
        id: "lt3",
        question: "Between heavy strength sets, what should you pair with hydration for faster recovery?",
        options: [
          { id: "a", text: "Slow nasal breathing to drop BPM between sets" },
          { id: "b", text: "Scrolling intense feeds with hunched posture" },
          { id: "c", text: "Skipping warm-ups and cool-downs completely" }
        ],
        correct: "a",
        tip: "Controlled nasal recovery breaths restore work capacity and stabilize your heart rate."
      }
    ],
    breathProtocols: [
      {
        id: "box",
        name: "Box Breathing",
        subtitle: "Focus & Reset (4-4-4-4)",
        phases: [
          { key: "inhale", label: "Inhale", secs: 4, scale: 1.38, color: "#06b6d4" },
          { key: "hold", label: "Hold", secs: 4, scale: 1.38, color: "#8b5cf6" },
          { key: "exhale", label: "Exhale", secs: 4, scale: 0.92, color: "#10b981" },
          { key: "hold2", label: "Hold", secs: 4, scale: 0.92, color: "#3b82f6" }
        ]
      },
      {
        id: "calm478",
        name: "4-7-8 Calm",
        subtitle: "Stress & Sleep (4-7-8)",
        phases: [
          { key: "inhale", label: "Inhale", secs: 4, scale: 1.38, color: "#38bdf8" },
          { key: "hold", label: "Hold", secs: 7, scale: 1.38, color: "#a855f7" },
          { key: "exhale", label: "Slow Exhale", secs: 8, scale: 0.9, color: "#10b981" }
        ]
      },
      {
        id: "coherence",
        name: "Gym Recovery",
        subtitle: "Heart Coherence (5-5)",
        phases: [
          { key: "inhale", label: "Deep Inhale", secs: 5, scale: 1.34, color: "#f97316" },
          { key: "exhale", label: "Smooth Exhale", secs: 5, scale: 0.94, color: "#10b981" }
        ]
      }
    ],
    reminderActivities: [
      { id: "meditate", label: "Meditate", icon: "🧘", defaultTime: "12:30" },
      { id: "workout", label: "Workout / Gym", icon: "💪", defaultTime: "07:00" },
      { id: "breathe", label: "Breath Check", icon: "🌬️", defaultTime: "15:00" },
      { id: "hydrate", label: "Drink Water", icon: "💧", defaultTime: "10:30" },
      { id: "read", label: "Read Book", icon: "📚", defaultTime: "21:00" },
      { id: "sleep", label: "Sleep Wind-Down", icon: "🌙", defaultTime: "22:30" }
    ]
  },

  aiLibraries: [
    {
      id: "lib-openai",
      name: "OpenAI SDK",
      category: "LLM SDKs",
      lang: "JS / Python",
      install: "npm install openai",
      docsUrl: "https://platform.openai.com/docs",
      accent: "#10b981",
      summary: "Responses, tool calling, structured outputs, audio, and vision models.",
      tags: ["Tool Calling", "Vision", "Agents"]
    },
    {
      id: "lib-genai",
      name: "Google GenAI SDK",
      category: "LLM SDKs",
      lang: "JS / Python",
      install: "npm install @google/genai",
      docsUrl: "https://ai.google.dev/gemini-api/docs",
      accent: "#38bdf8",
      summary: "Gemini models, multimodal reasoning, embeddings, and function calling.",
      tags: ["Multimodal", "Embeddings", "Streaming"]
    },
    {
      id: "lib-anthropic",
      name: "Anthropic SDK",
      category: "LLM SDKs",
      lang: "JS / Python",
      install: "npm install @anthropic-ai/sdk",
      docsUrl: "https://docs.anthropic.com/",
      accent: "#f59e0b",
      summary: "Claude API client with tool use, prompt caching, and extended thinking.",
      tags: ["Claude", "Caching", "Tools"]
    },
    {
      id: "lib-langchain",
      name: "LangChain",
      category: "AI & Agents",
      lang: "JS / Python",
      install: "npm install langchain",
      docsUrl: "https://js.langchain.com/docs/introduction/",
      accent: "#22d3ee",
      summary: "Composable chains, retrievers, memory, and agent tool integrations.",
      tags: ["RAG", "Chains", "Integrations"]
    },
    {
      id: "lib-langgraph",
      name: "LangGraph",
      category: "AI & Agents",
      lang: "JS / Python",
      install: "npm install @langchain/langgraph",
      docsUrl: "https://langchain-ai.github.io/langgraphjs/",
      accent: "#8b5cf6",
      summary: "Stateful multi-agent orchestration graphs with checkpoints and HITL.",
      tags: ["Multi-Agent", "State Graph", "HITL"]
    },
    {
      id: "lib-llamaindex",
      name: "LlamaIndex",
      category: "AI & Agents",
      lang: "JS / Python",
      install: "npm install llamaindex",
      docsUrl: "https://docs.llamaindex.ai/",
      accent: "#a855f7",
      summary: "Document ingestion, indexing, hybrid retrieval, and RAG workflows.",
      tags: ["RAG", "Indexing", "PDF"]
    },
    {
      id: "lib-vercel-ai",
      name: "Vercel AI SDK",
      category: "AI & Agents",
      lang: "TypeScript / React",
      install: "npm install ai",
      docsUrl: "https://sdk.vercel.ai/docs",
      accent: "#ea580c",
      summary: "Unified streaming hooks (useChat), structured objects, and multi-provider routing.",
      tags: ["Streaming", "React Hooks", "UI"]
    },
    {
      id: "lib-crewai",
      name: "CrewAI",
      category: "AI & Agents",
      lang: "Python",
      install: "pip install crewai",
      docsUrl: "https://docs.crewai.com/",
      accent: "#f97316",
      summary: "Role-based collaborative agent teams for research and automation tasks.",
      tags: ["Agents", "Workflows", "Python"]
    },
    {
      id: "lib-pytorch",
      name: "PyTorch",
      category: "ML & Data",
      lang: "Python",
      install: "pip install torch",
      docsUrl: "https://pytorch.org/docs/",
      accent: "#ef4444",
      summary: "GPU tensor computing, neural networks, fine-tuning, and research standard.",
      tags: ["Deep Learning", "GPU", "Tensors"]
    },
    {
      id: "lib-transformers",
      name: "Hugging Face Transformers",
      category: "ML & Data",
      lang: "Python / JS",
      install: "pip install transformers",
      docsUrl: "https://huggingface.co/docs/transformers/",
      accent: "#eab308",
      summary: "Pretrained LLMs, embeddings, speech, and vision models with pipelines.",
      tags: ["Open Models", "NLP", "Fine-Tuning"]
    },
    {
      id: "lib-tensorflow",
      name: "TensorFlow & Keras",
      category: "ML & Data",
      lang: "Python / JS",
      install: "pip install tensorflow",
      docsUrl: "https://www.tensorflow.org/api_docs",
      accent: "#f59e0b",
      summary: "Production ML pipelines, Keras high-level API, and edge inference.",
      tags: ["Keras", "Edge AI", "ML"]
    },
    {
      id: "lib-sklearn",
      name: "scikit-learn",
      category: "ML & Data",
      lang: "Python",
      install: "pip install scikit-learn",
      docsUrl: "https://scikit-learn.org/stable/",
      accent: "#06b6d4",
      summary: "Classic ML algorithms: regression, clustering, trees, and evaluation.",
      tags: ["ML Basics", "Metrics", "Pipelines"]
    },
    {
      id: "lib-pandas",
      name: "Pandas & NumPy",
      category: "ML & Data",
      lang: "Python",
      install: "pip install pandas numpy",
      docsUrl: "https://pandas.pydata.org/docs/",
      accent: "#3b82f6",
      summary: "Data frames, numerical arrays, cleaning, and feature engineering.",
      tags: ["Data", "Analytics", "Arrays"]
    },
    {
      id: "lib-chromadb",
      name: "ChromaDB / pgvector",
      category: "Vector & RAG",
      lang: "JS / Python / SQL",
      install: "npm install chromadb",
      docsUrl: "https://docs.trychroma.com/",
      accent: "#14b8a6",
      summary: "Vector similarity storage for semantic search and RAG memory.",
      tags: ["Vectors", "Search", "Memory"]
    },
    {
      id: "lib-pinecone",
      name: "Pinecone",
      category: "Vector & RAG",
      lang: "JS / Python",
      install: "npm install @pinecone-database/pinecone",
      docsUrl: "https://docs.pinecone.io/",
      accent: "#0ea5e9",
      summary: "Managed serverless vector database for low-latency AI retrieval.",
      tags: ["Serverless", "RAG", "Scale"]
    },
    {
      id: "lib-fastapi",
      name: "FastAPI",
      category: "Backend & APIs",
      lang: "Python",
      install: "pip install \"fastapi[standard]\"",
      docsUrl: "https://fastapi.tiangolo.com/",
      accent: "#10b981",
      summary: "High-speed async Python APIs ideal for serving ML and AI agent backends.",
      tags: ["REST", "Async", "OpenAPI"]
    },
    {
      id: "lib-react",
      name: "React 19 + Vite 8",
      category: "Frontend & UI",
      lang: "JavaScript / TS",
      install: "npm install react react-dom vite",
      docsUrl: "https://react.dev/",
      accent: "#38bdf8",
      summary: "Fast component UI architecture with instant HMR and optimized bundling.",
      tags: ["UI", "PWA", "Hooks"]
    },
    {
      id: "lib-framer",
      name: "Framer Motion",
      category: "Frontend & UI",
      lang: "JavaScript / TS",
      install: "npm install framer-motion",
      docsUrl: "https://motion.dev/docs",
      accent: "#ec4899",
      summary: "Spring physics, layout transitions, gestures, and AnimatePresence routing.",
      tags: ["Motion", "Gestures", "UX"]
    },
    {
      id: "lib-tailwind",
      name: "Tailwind CSS",
      category: "Frontend & UI",
      lang: "CSS",
      install: "npm install tailwindcss",
      docsUrl: "https://tailwindcss.com/docs",
      accent: "#06b6d4",
      summary: "Utility-first styling for rapid responsive dark/light interfaces.",
      tags: ["CSS", "Responsive", "Design"]
    },
    {
      id: "lib-zod",
      name: "Zod",
      category: "Frontend & UI",
      lang: "TypeScript / JS",
      install: "npm install zod",
      docsUrl: "https://zod.dev/",
      accent: "#6366f1",
      summary: "Schema validation for AI structured outputs, forms, and API payloads.",
      tags: ["Schemas", "Safety", "JSON"]
    },
    {
      id: "lib-ollama",
      name: "Ollama (Local LLMs)",
      category: "Backend & APIs",
      lang: "CLI / JS / Python",
      install: "npm install ollama",
      docsUrl: "https://docs.ollama.com/",
      accent: "#94a3b8",
      summary: "Run open-weight LLMs locally for offline prototyping and privacy.",
      tags: ["Local AI", "Offline", "Privacy"]
    },
    {
      id: "lib-spring",
      name: "Spring AI & Boot",
      category: "Backend & APIs",
      lang: "Java",
      install: "mvn spring-boot:run",
      docsUrl: "https://docs.spring.io/spring-ai/reference/",
      accent: "#22c55e",
      summary: "Enterprise Java backend integration for LLM chat, RAG, and tools.",
      tags: ["Java", "Enterprise", "APIs"]
    },
    {
      id: "lib-mcp",
      name: "Model Context Protocol",
      category: "AI & Agents",
      lang: "TS / Python",
      install: "npm install @modelcontextprotocol/sdk",
      docsUrl: "https://modelcontextprotocol.io/",
      accent: "#ea580c",
      summary: "Standardized protocol connecting AI agents to tools, files, and APIs.",
      tags: ["MCP", "Tools", "Standard"]
    },
    {
      id: "lib-lucide",
      name: "Lucide Icons",
      category: "Frontend & UI",
      lang: "React / SVG",
      install: "npm install lucide-react",
      docsUrl: "https://lucide.dev/",
      accent: "#f97316",
      summary: "Consistent, tree-shakable vector icon library for crisp UI chrome.",
      tags: ["Icons", "SVG", "React"]
    }
  ],

  aiCourses: [
    {
      id: "course-agentic",
      title: "Agentic AI & Tool Calling Systems",
      track: "AI Agents",
      level: "Intermediate",
      duration: "6 Weeks",
      format: "Live + Projects",
      feeLabel: "Enquire for Batch",
      accent: "#8b5cf6",
      summary: "Design real tool-calling agents with planning loops, JSON validation, safety gates, and traces.",
      libraries: ["OpenAI SDK", "LangGraph", "Model Context Protocol", "Zod"],
      syllabus: [
        "Tool schemas, function calling & structured JSON outputs",
        "Stateful graph orchestration & human-in-the-loop approvals",
        "MCP server tools, memory persistence & evaluation traces",
        "Capstone: Deploy a full-stack AI Action Agent PWA"
      ]
    },
    {
      id: "course-genai",
      title: "Generative AI & Prompt Engineering",
      track: "Generative AI",
      level: "Beginner",
      duration: "4 Weeks",
      format: "Live Online",
      feeLabel: "Enquire for Batch",
      accent: "#ea580c",
      summary: "Master structured prompting, multimodal workflows, evaluation rubrics, and business automation.",
      libraries: ["Google GenAI SDK", "OpenAI SDK", "Anthropic SDK"],
      syllabus: [
        "System prompts, few-shot templates & reasoning patterns",
        "Image, document, voice & structured extraction workflows",
        "Hallucination checks, cost budgeting & prompt versioning",
        "Capstone: Automated AI assistant for business operations"
      ]
    },
    {
      id: "course-rag",
      title: "RAG & Vector Database Engineering",
      track: "Generative AI",
      level: "Intermediate",
      duration: "5 Weeks",
      format: "Hands-On Lab",
      feeLabel: "Enquire for Batch",
      accent: "#14b8a6",
      summary: "Build grounded knowledge assistants over PDFs, docs, and SQL data using hybrid retrieval.",
      libraries: ["LlamaIndex", "LangChain", "ChromaDB / pgvector", "Pinecone"],
      syllabus: [
        "Document chunking, metadata tagging & embedding models",
        "Vector indexing, hybrid keyword + semantic reranking",
        "Citations, answer faithfulness & retrieval eval metrics",
        "Capstone: Company docs Q&A portal with source links"
      ]
    },
    {
      id: "course-ml",
      title: "Python, PyTorch & Machine Learning",
      track: "ML & Data",
      level: "Beginner",
      duration: "8 Weeks",
      format: "Structured Track",
      feeLabel: "Enquire for Batch",
      accent: "#f59e0b",
      summary: "Progress from Python data wrangling to classic ML, neural networks, and model serving.",
      libraries: ["Pandas & NumPy", "scikit-learn", "PyTorch", "FastAPI"],
      syllabus: [
        "Data analysis, cleaning & exploratory notebooks",
        "Regression, classification, trees & cross-validation",
        "PyTorch training loops, transfer learning & fine-tuning",
        "Capstone: Serve a trained ML model behind FastAPI"
      ]
    },
    {
      id: "course-react-ai",
      title: "React 19, Motion & AI Frontend Apps",
      track: "Full-Stack AI",
      level: "Intermediate",
      duration: "6 Weeks",
      format: "Project Studio",
      feeLabel: "Enquire for Batch",
      accent: "#38bdf8",
      summary: "Create polished dark/light PWAs with streaming AI UX, local notifications, and smooth motion.",
      libraries: ["React 19 + Vite 8", "Vercel AI SDK", "Framer Motion", "Tailwind CSS"],
      syllabus: [
        "Modern React hooks, state architecture & Vite 8 builds",
        "Streaming AI responses, tool UI states & error recovery",
        "Motion choreography, accessibility & responsive layouts",
        "Capstone: Installable offline-ready AI companion app"
      ]
    },
    {
      id: "course-java-ai",
      title: "Java Backend & Spring AI Microservices",
      track: "Full-Stack AI",
      level: "Advanced",
      duration: "6 Weeks",
      format: "Weekend Batch",
      feeLabel: "Enquire for Batch",
      accent: "#10b981",
      summary: "Integrate LLMs, SQL data layers, and production API governance into enterprise Java services.",
      libraries: ["Spring AI & Boot", "ChromaDB / pgvector", "Ollama (Local LLMs)"],
      syllabus: [
        "RESTful Spring Boot APIs with structured AI clients",
        "SQL + pgvector persistence, rate limits & audit logs",
        "Local/private LLM routing with Ollama fallbacks",
        "Capstone: Enterprise support triage microservice"
      ]
    },
    {
      id: "course-local-ai",
      title: "Local & Private AI Deployment",
      track: "ML & Data",
      level: "Advanced",
      duration: "4 Weeks",
      format: "Workshop Track",
      feeLabel: "Enquire for Batch",
      accent: "#06b6d4",
      summary: "Run quantized open-weight models offline with Hugging Face, Ollama, and safe eval pipelines.",
      libraries: ["Ollama (Local LLMs)", "Hugging Face Transformers", "FastAPI"],
      syllabus: [
        "Quantization basics, VRAM sizing & local inference tuning",
        "Open-weight model evaluation & offline API wrappers",
        "Privacy controls, local caching & latency benchmarking",
        "Capstone: Offline private assistant stack"
      ]
    },
    {
      id: "course-marketing-ai",
      title: "AI Automation for Growth & Marketing",
      track: "AI Business",
      level: "Beginner",
      duration: "4 Weeks",
      format: "Live Online",
      feeLabel: "Enquire for Batch",
      accent: "#ec4899",
      summary: "Use AI workflows for SEO briefs, landing page copy, analytics dashboards, and lead enquiry funnels.",
      libraries: ["OpenAI SDK", "Google GenAI SDK", "Pandas & NumPy"],
      syllabus: [
        "AI-assisted content pipelines, SEO audits & brand voice",
        "Lead capture forms, WhatsApp handoffs & conversion funnels",
        "Campaign analytics summaries & automated weekly reports",
        "Capstone: End-to-end client growth & enquiry hub"
      ]
    }
  ]
};
