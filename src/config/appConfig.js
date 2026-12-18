export const APP_CONFIG = {
  brand: {
    name: "Fitness and Habitrackzz",
    shortName: "Habitrackzz",
    monogram: "FH",
    tagline: "Discipline, Workouts & Action-Taking AI Agents",
    motto: "Ini excuses ku chance illa",
    urlLabel: "app.habitrackzz.io",
    creator: "Belintan Ben",
    handle: "@sjoshua08",
    org: "TARAMSYS PVT LTD",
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
    { id: "agent", label: "AI Agent", path: "ai-agent", icon: "bot", short: "Agent", badge: "NEW" },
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
        "Fitness and Habitrackzz brings micro-habit discipline, strength logging, and hands-on AI agent automation into one offline-ready app created by Belintan Ben at TARAMSYS PVT LTD.",
      items: [
        { label: "Mission", value: "Replace scattered notes with one fast, consistent daily cockpit." },
        { label: "Learning Lab", value: "Pairs with the NDMIT Certification Workshop led by Surabhi Srivastava." },
        { label: "Philosophy", value: "\"Ini excuses ku chance illa\" — measurable actions every single day." }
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
        "Share your fitness product, portfolio upgrade, or AI agent idea below. Messages are saved locally inside this offline demo so you can preview the complete flow.",
      items: [
        { label: "Creator", value: "Belintan B. · @sjoshua08" },
        { label: "Organization", value: "TARAMSYS PVT LTD" },
        { label: "Workshop", value: "Surabhi Srivastava · Data Science Trainer, NDMIT" }
      ]
    }
  },

  portfolio: {
    url: "https://portfolio-kappa-ivory-81.vercel.app/",
    title: "Belintan B. — Corporate Websites, Digital Marketing & Business Portals",
    displayName: "Belintan B.",
    employeeId: "HBT-BEL-00001",
    organization: "TARAMSYS PVT LTD",
    location: "Chennai, Tamil Nadu, India",
    delivery: "Global Delivery",
    email: "belintan07@gmail.com",
    phone: "+91 8610662871",
    roles: [
      "Frontend Developer",
      "Digital Marketing",
      "UI/UX Architect",
      "Full-Stack Java & React",
      "Supabase & SQL Engineer",
      "AI Solutions Builder"
    ],
    works: [
      {
        id: "w-crm",
        name: "Enterprise CRM (Flowzo)",
        tag: "Business Portal",
        summary: "WhatsApp API, call sync, mobile app & Meta CAP integrations.",
        accent: "#0070AD",
        url: "https://portfolio-kappa-ivory-81.vercel.app/"
      },
      {
        id: "w-hrms",
        name: "OfficePortal HRMS & Payroll",
        tag: "HRMS · 10–10k Staff",
        summary: "PF/ESI/PT payroll compliance, biometric & geo-fencing attendance.",
        accent: "#0D9488",
        url: "https://portfolio-kappa-ivory-81.vercel.app/"
      },
      {
        id: "w-hms",
        name: "Healthray HMS & Clinic",
        tag: "Healthcare Portal",
        summary: "Bed occupancy tracking, AI clinical workflows & ABDM integration.",
        accent: "#8b5cf6",
        url: "https://portfolio-kappa-ivory-81.vercel.app/"
      },
      {
        id: "w-habitrackzz",
        name: "Fitness and Habitrackzz",
        tag: "PWA · AI Agent",
        summary: "Workouts, micro-habit streaks & real-action AI Agent studio.",
        accent: "#ea580c",
        url: "https://portfolio-kappa-ivory-81.vercel.app/"
      }
    ],
    socials: [
      {
        id: "instagram",
        platform: "Instagram",
        handle: "@sjoshua08",
        url: "https://www.instagram.com/sjoshua08/",
        gradient: "linear-gradient(135deg, #f58529, #dd2a7b, #8134af)",
        accent: "#dd2a7b",
        bio: "Building discipline, fitness streaks, digital products & AI workflows.",
        editable: true,
        defaults: { stat1Label: "Posts", stat1Value: "—", stat2Label: "Followers", stat2Value: "—", stat3Label: "Following", stat3Value: "—" },
        note: "Click Edit to enter your live Instagram counts (stored locally)"
      },
      {
        id: "portfolio",
        platform: "Portfolio",
        handle: "portfolio-kappa-ivory-81.vercel.app",
        url: "https://portfolio-kappa-ivory-81.vercel.app/",
        gradient: "linear-gradient(135deg, #0070AD, #12ABDB, #10b981)",
        accent: "#12ABDB",
        bio: "Corporate Websites, Digital Growth Marketing & Tailored Business Portals (CRM, HRMS & Clinic Systems).",
        editable: false,
        defaults: { stat1Label: "Portals", stat1Value: "CRM/HRMS/HMS", stat2Label: "Base", stat2Value: "Chennai", stat3Label: "Mode", stat3Value: "Live" },
        note: "Verified live portfolio link"
      },
      {
        id: "linkedin",
        platform: "LinkedIn",
        handle: "in/belintanben",
        url: "https://www.linkedin.com/in/belintanben",
        gradient: "linear-gradient(135deg, #0a66c2, #2563eb, #38bdf8)",
        accent: "#38bdf8",
        bio: "Frontend Developer · Full-Stack Java & React · Digital Marketing & AI Solutions.",
        editable: true,
        defaults: { stat1Label: "Posts", stat1Value: "—", stat2Label: "Connections", stat2Value: "—", stat3Label: "Region", stat3Value: "India" },
        note: "Click Edit to add your live LinkedIn counts"
      },
      {
        id: "github",
        platform: "GitHub",
        handle: "github.com/belintan07",
        url: "https://github.com/belintan07",
        gradient: "linear-gradient(135deg, #334155, #0f172a, #10b981)",
        accent: "#10b981",
        bio: "React, Java Spring Boot, Supabase, PostgreSQL & Tailwind CSS repositories.",
        editable: true,
        defaults: { stat1Label: "Repos", stat1Value: "—", stat2Label: "Followers", stat2Value: "—", stat3Label: "Stack", stat3Value: "React/Java" },
        note: "Click Edit to add your live GitHub counts"
      },
      {
        id: "whatsapp",
        platform: "WhatsApp",
        handle: "+91 8610662871",
        url: "https://wa.me/918610662871",
        gradient: "linear-gradient(135deg, #16a34a, #10b981, #059669)",
        accent: "#22c55e",
        bio: "Direct project inquiries for corporate websites, marketing & business portals.",
        editable: false,
        defaults: { stat1Label: "Channel", stat1Value: "Direct", stat2Label: "Delivery", stat2Value: "Global", stat3Label: "Status", stat3Value: "Open" },
        note: "From live portfolio contact links"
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
        defaults: { stat1Label: "Inbox", stat1Value: "Gmail", stat2Label: "Org", stat2Value: "TARAMSYS", stat3Label: "Reply", stat3Value: "Direct" },
        note: "Verified from live portfolio"
      }
    ]
  }
};
