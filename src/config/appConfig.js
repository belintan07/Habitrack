export const APP_CONFIG = {
  brand: {
    name: "Fitness and Habitrackzz",
    shortName: "Habitrackzz",
    monogram: "FH",
    tagline: "Discipline, Workouts & Action-Taking AI Agents",
    motto: "Ini excuses ku chance illa",
    urlLabel: "app.habitrackzz.io",
    creator: "Belintan B.",
    handle: "@d_freakyy_boy",
    org: "TICFIBER · Studio",
    location: "Tuticorin, IN",
    year: 2026
  },

  workshop: {
    badge: "Hands-On Certification Workshop",
    title: "Build Your Own AI Agent",
    tagline: "Go beyond ChatGPT! 🚀",
    summary:
      "Build an AI Agent that takes real actions in this hands-on Certification Workshop with Surabhi Srivastava, Data Science Trainer at NDMIT. Discover how AI agents work and build your own.",
    instructor: {
      name: "Surabhi Srivastava",
      role: "Data Science Trainer",
      org: "NDMIT",
      initials: "SS"
    },
    modules: [
      {
        id: "m1",
        step: "01",
        title: "Beyond ChatGPT: Agent Anatomy",
        duration: "35 min",
        summary: "Understand the perception → planning → tool-use → memory loop that separates autonomous AI agents from plain chatbots."
      },
      {
        id: "m2",
        step: "02",
        title: "Tool Calling & Real Actions",
        duration: "50 min",
        summary: "Wire structured JSON tool schemas so your agent mutates real habits, logs workout sets, and updates live app state safely."
      },
      {
        id: "m3",
        step: "03",
        title: "Memory, Guardrails & Confirmations",
        duration: "40 min",
        summary: "Add working memory, streak diagnostics, and human-in-the-loop approval modes so actions stay predictable and verifiable."
      },
      {
        id: "m4",
        step: "04",
        title: "Ship Your Certified AI Agent",
        duration: "45 min",
        summary: "Package your custom Fitness and Habitrackzz agent persona, test end-to-end tool traces, and unlock your workshop certificate."
      }
    ]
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
    { id: "habits", label: "Habits", path: "habits", icon: "target", short: "Habits" },
    { id: "coach", label: "Coach", path: "coach", icon: "mic", short: "Coach", badge: "VOICE" },
    { id: "agent", label: "AI Agent", path: "ai-agent", icon: "bot", short: "Agent" },
    { id: "community", label: "Community", path: "community", icon: "users", short: "Social" },
    { id: "explore", label: "Explore", path: "explore", icon: "sparkles", short: "Explore" }
  ],

  secondaryPages: [
    { id: "progress", label: "Progress Analytics", path: "progress", icon: "chart" },
    { id: "calendar", label: "365-Day Calendar", path: "calendar", icon: "calendar" },
    { id: "settings", label: "Settings & App", path: "settings", icon: "settings" }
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
      eyebrow: "Workshop Feature",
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
      description: "Brand copy, navigation items, workouts, testimonials, and workshop modules all flow from src/config/appConfig.js for effortless updates.",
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
      badge: "Workshop Graduate",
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
        { label: "Organization", value: "TICFIBER · Studio · Tuticorin, IN" },
        { label: "Workshop", value: "Surabhi Srivastava · Data Science Trainer, NDMIT" }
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
  }
};
