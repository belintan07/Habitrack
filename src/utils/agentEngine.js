import { APP_CONFIG } from "../config/appConfig";
import { todayStr, calcStreak } from "./dateUtils";

/**
 * In-browser deterministic tool-calling engine for Fitness and Habitrackzz.
 * Demonstrates the real Agent loop (Intent -> Tool Call JSON -> Guardrail Check -> App Mutation -> Observation)
 * with zero external API keys or fake server calls.
 */
export function planAgentAction(rawInput, context) {
  const input = rawInput.trim();
  const lower = input.toLowerCase();
  const { habits, fitness, agentConfig, mode } = context;
  const tools = agentConfig.enabledTools || {};
  const today = todayStr();

  // 1. Add a new habit
  const addHabitMatch = input.match(/^(?:add|create|new)\s+(?:a\s+)?habit\s+(.+)/i);
  if (addHabitMatch) {
    if (!tools.habits) {
      return blocked("habits", "Habit Manager tool is disabled in your Builder settings.");
    }
    const rest = addHabitMatch[1].trim();
    const durMatch = rest.match(/\b(\d+\s*(?:minutes|mins|min|hours|hrs|hr|glasses|steps|km))\b/i);
    const freqMatch = rest.match(/\b(daily|weekly|\d+\s*days?\/wk|\d+\s*days?\s*a\s*week)\b/i);
    const cleanedName = rest
      .replace(durMatch?.[0] || "", "")
      .replace(freqMatch?.[0] || "", "")
      .replace(/\s{2,}/g, " ")
      .replace(/^[,\-\s]+|[,\-\s]+$/g, "")
      .trim() || rest;

    const icon = lower.includes("water") || lower.includes("hydrat")
      ? "💧"
      : lower.includes("cold") || lower.includes("shower") || lower.includes("plunge")
      ? "🧊"
      : lower.includes("read") || lower.includes("book")
      ? "📚"
      : lower.includes("run") || lower.includes("walk") || lower.includes("step")
      ? "🏃"
      : lower.includes("meditat") || lower.includes("prayer") || lower.includes("breath")
      ? "🧘"
      : lower.includes("protein") || lower.includes("meal")
      ? "🥗"
      : "🎯";

    return {
      tool: "habits.create",
      toolGroup: "habits",
      title: `Create habit "${cleanedName}"`,
      args: {
        name: cleanedName,
        icon,
        duration: durMatch ? durMatch[1] : "15 mins",
        freq: freqMatch ? freqMatch[1] : "Daily",
        color: "#10b981"
      },
      summary: `I will add "${cleanedName}" (${durMatch ? durMatch[1] : "15 mins"}, ${freqMatch ? freqMatch[1] : "Daily"}) to your live habit tracker.`
    };
  }

  // 2. Complete all habits today
  if (/(complete|finish|check off|log)\s+all(\s+my)?\s+habits/i.test(lower)) {
    if (!tools.habits) {
      return blocked("habits", "Habit Manager tool is disabled in your Builder settings.");
    }
    const remaining = habits.filter((h) => !h.logs?.[today]);
    return {
      tool: "habits.complete_all",
      toolGroup: "habits",
      title: `Complete ${remaining.length} remaining habit${remaining.length === 1 ? "" : "s"} today`,
      args: { date: today, count: remaining.length, habitIds: remaining.map((h) => h.id) },
      summary: remaining.length
        ? `Marking ${remaining.map((h) => h.name).join(", ")} complete for today.`
        : "Every single habit is already checked off today!"
    };
  }

  // 3. Log a specific habit
  const matchedHabit = habits.find((h) => {
    const firstWord = h.name.toLowerCase().split(" ")[0];
    return lower.includes(h.name.toLowerCase()) || (firstWord.length > 3 && lower.includes(firstWord));
  });
  if (matchedHabit && /(log|complete|check|done|finish|mark|toggle)/i.test(lower)) {
    if (!tools.habits) {
      return blocked("habits", "Habit Manager tool is disabled in your Builder settings.");
    }
    const alreadyDone = !!matchedHabit.logs?.[today];
    return {
      tool: "habits.toggle_today",
      toolGroup: "habits",
      title: `${alreadyDone ? "Uncheck" : "Log"} "${matchedHabit.name}"`,
      args: { habitId: matchedHabit.id, name: matchedHabit.name, date: today, nextState: !alreadyDone },
      summary: `${alreadyDone ? "Unchecking" : "Checking off"} ${matchedHabit.icon} ${matchedHabit.name} for today and updating your streak.`
    };
  }

  // 4. Add steps
  const stepsMatch = lower.match(/(?:log|add|walk|walked)\s+(\d+)\s*k?\s*steps?/i);
  if (stepsMatch) {
    if (!tools.fitness) {
      return blocked("fitness", "Fitness Logger tool is disabled in your Builder settings.");
    }
    const rawNum = parseInt(stepsMatch[1], 10);
    const delta = lower.includes(`${stepsMatch[1]}k`) ? rawNum * 1000 : rawNum;
    return {
      tool: "fitness.add_steps",
      toolGroup: "fitness",
      title: `Add ${delta.toLocaleString()} steps`,
      args: { delta, estCalories: Math.round(delta * 0.04) },
      summary: `Adding ${delta.toLocaleString()} steps (≈${Math.round(delta * 0.04)} kcal) to today's Fitness Summary.`
    };
  }

  // 5. Switch workout
  const matchedWorkout = APP_CONFIG.workouts.find(
    (w) => lower.includes(w.name.toLowerCase()) || lower.includes(w.focus.toLowerCase())
  );
  if (matchedWorkout && /(start|switch|open|load|begin|workout|train|do)/i.test(lower)) {
    if (!tools.fitness) {
      return blocked("fitness", "Fitness Logger tool is disabled in your Builder settings.");
    }
    return {
      tool: "fitness.select_workout",
      toolGroup: "fitness",
      title: `Start ${matchedWorkout.name} workout`,
      args: { workoutId: matchedWorkout.id, name: matchedWorkout.name, navigateTo: "fitness" },
      summary: `Loading ${matchedWorkout.name} (${matchedWorkout.exercises.length} exercises · ${matchedWorkout.duration}) and navigating to Fitness.`
    };
  }

  // 6. Finish a set
  if (/(finish|log|complete)\s+(a\s+|1\s+)?set/i.test(lower)) {
    if (!tools.fitness) {
      return blocked("fitness", "Fitness Logger tool is disabled in your Builder settings.");
    }
    const activeW =
      APP_CONFIG.workouts.find((w) => w.id === fitness.activeWorkoutId) || APP_CONFIG.workouts[0];
    const activeEx =
      activeW.exercises.find((e) => e.id === fitness.activeExerciseId) || activeW.exercises[0];
    const repsMatch = lower.match(/(\d+)\s*reps?/);
    const wtMatch = lower.match(/(\d+)\s*kg/);
    return {
      tool: "fitness.finish_set",
      toolGroup: "fitness",
      title: `Log 1 set of ${activeEx.name}`,
      args: {
        workoutId: activeW.id,
        exerciseId: activeEx.id,
        reps: repsMatch ? parseInt(repsMatch[1], 10) : activeEx.targetReps,
        weightKg: wtMatch ? parseInt(wtMatch[1], 10) : activeEx.weightKg
      },
      summary: `Logging 1 set of ${activeEx.name} (${repsMatch ? repsMatch[1] : activeEx.targetReps} reps @ ${wtMatch ? wtMatch[1] : activeEx.weightKg}kg).`
    };
  }

  // 7. Theme switching
  if (/(light|dark)\s*(mode|theme)/i.test(lower)) {
    if (!tools.theme) {
      return blocked("theme", "Theme Controller tool is disabled in your Builder settings.");
    }
    const target = lower.includes("light") ? "light" : "dark";
    return {
      tool: "ui.set_theme",
      toolGroup: "theme",
      title: `Switch to ${target === "light" ? "Warm Light" : "Obsidian Dark"} theme`,
      args: { current: mode, target },
      summary:
        mode === target
          ? `Already using the ${target} theme.`
          : `Updating CSS theme variables to ${target === "light" ? "Warm Light" : "Obsidian Dark"} mode.`
    };
  }

  // 8. Navigation
  const navTargets = [
    { match: /(overview|dashboard|home)/, id: "dashboard", label: "Overview" },
    { match: /(fitness|workout|gym)/, id: "fitness", label: "Fitness" },
    { match: /(habit|streak)/, id: "habits", label: "Habits" },
    { match: /(calendar|365|matrix)/, id: "calendar", label: "365-Day Calendar" },
    { match: /(progress|analytics)/, id: "progress", label: "Progress" },
    { match: /(community|leaderboard|feed)/, id: "community", label: "Community" },
    { match: /(explore|about|services|contact|portfolio)/, id: "explore", label: "Explore" },
    { match: /(water|hydrat)/, id: "water", label: "Water Reminder" },
    { match: /(coach|voice|quiz|breath|reminder|alarm)/, id: "coach", label: "Coach Studio" },
    { match: /(setting|profile)/, id: "settings", label: "Settings" }
  ];
  if (/^(go to|open|show|navigate|jump)/i.test(lower)) {
    const found = navTargets.find((n) => n.match.test(lower));
    if (found) {
      if (!tools.navigate) {
        return blocked("navigate", "App Navigator tool is disabled in your Builder settings.");
      }
      return {
        tool: "ui.navigate",
        toolGroup: "navigate",
        title: `Navigate to ${found.label}`,
        args: { page: found.id },
        summary: `Opening the ${found.label} screen.`
      };
    }
  }

  // 9. Build a 7-day AI course study plan or fitness & habit plan
  if (/(plan|routine|schedule|program)/i.test(lower)) {
    if (!tools.planner) {
      return blocked("planner", "Routine Planner tool is disabled in your Builder settings.");
    }
    const matchedCourse = (APP_CONFIG.aiCourses || []).find(
      (c) => lower.includes(c.title.toLowerCase()) || lower.includes(c.track.toLowerCase())
    );
    if (matchedCourse || /(learning|study|course|library|libraries|syllabus)/i.test(lower)) {
      const course = matchedCourse || (APP_CONFIG.aiCourses || [])[0];
      const studyHabits = [
        { name: `Study: ${course.track} 45m`, icon: "📚", duration: "45 mins", freq: "Daily", color: course.accent },
        { name: "Hands-On AI Lab 30m", icon: "💻", duration: "30 mins", freq: "5 days/wk", color: "#06b6d4" },
        { name: "Document Notes & Review", icon: "✍️", duration: "15 mins", freq: "Daily", color: "#10b981" }
      ];
      return {
        tool: "planner.generate_ai_course_plan",
        toolGroup: "planner",
        title: `Generate 7-day study plan for ${course.title}`,
        args: { focus: course.title, libraries: course.libraries, suggestedHabits: studyHabits },
        planItems: [
          `Day 1: ${course.syllabus[0] || "Core concepts & environment setup"}`,
          `Day 2: Set up libraries (${course.libraries.slice(0, 2).join(", ")})`,
          `Day 3: ${course.syllabus[1] || "Core implementation workshop"}`,
          `Day 4: Build mini-demo with ${course.libraries.slice(-2).join(" & ")}`,
          `Day 5: ${course.syllabus[2] || "Evaluation, testing & safety checks"}`,
          `Day 6: ${course.syllabus[3] || "Capstone project build & polish"}`,
          `Day 7: Ship summary, review notes & plan next enquiry/module`
        ],
        summary: `Generated a tailored 7-day study plan for "${course.title}" (${course.level} · ${course.duration}) covering ${course.libraries.join(", ")}.`
      };
    }
    const planHabits = [
      { name: "Zone 2 Walk 30m", icon: "🚶", duration: "30 mins", freq: "Daily", color: "#10b981" },
      { name: "Protein Target 120g", icon: "🥗", duration: "Daily", freq: "Daily", color: "#f59e0b" },
      { name: "Mobility Reset", icon: "🧘", duration: "10 mins", freq: "Daily", color: "#06b6d4" }
    ];
    return {
      tool: "planner.generate_7day",
      toolGroup: "planner",
      title: "Generate 7-day Fitness & Habitrackzz plan",
      args: { focus: "Strength + Micro-Habits", suggestedHabits: planHabits },
      planItems: [
        "Mon: Leg Day + 10 min Mobility Reset",
        "Tue: Upper Body Push + 10,000 steps",
        "Wed: Cardio & Mobility + Read 30 mins",
        "Thu: Back & Core Power + Protein Target 120g",
        "Fri: Leg Day Volume + Cold Shower",
        "Sat: Active Recovery Walk + Weekly Review",
        "Sun: Full Rest + Meal Prep & Next Week Goal"
      ],
      summary: "Built a balanced 7-day strength + micro-habit blueprint. You can apply its core habits straight to your tracker!"
    };
  }

  // 10. Analyze streaks & progress (default for questions/analytics)
  if (!tools.analytics) {
    return blocked("analytics", "Streak Diagnostics tool is disabled in your Builder settings.");
  }

  const doneCount = habits.filter((h) => h.logs?.[today]).length;
  const pct = habits.length ? Math.round((doneCount / habits.length) * 100) : 0;
  const ranked = [...habits]
    .map((h) => ({ name: h.name, icon: h.icon, streak: calcStreak(h.logs), total: Object.keys(h.logs || {}).length }))
    .sort((a, b) => b.streak - a.streak);
  const top = ranked[0];
  const weakest = ranked[ranked.length - 1];
  const stepPct = Math.round((fitness.steps / fitness.stepsGoal) * 100);

  return {
    tool: "analytics.diagnose_progress",
    toolGroup: "analytics",
    title: "Run live streak & fitness diagnostic",
    args: {
      habitsCount: habits.length,
      doneToday: doneCount,
      completionPct: pct,
      steps: fitness.steps,
      calories: fitness.calories
    },
    summary: habits.length
      ? `Today: ${doneCount}/${habits.length} habits (${pct}%), ${fitness.steps.toLocaleString()} steps (${stepPct}% of goal), ${fitness.calories} kcal burned. Top streak: ${top.icon} ${top.name} (${top.streak}d). Focus next on ${weakest.icon} ${weakest.name} (${weakest.streak}d streak).`
      : `No habits tracked yet. Try "Add habit Morning Walk 20 mins daily" or "Build me a 7-day plan".`
  };
}

function blocked(toolGroup, reason) {
  return {
    tool: "guardrail.blocked",
    toolGroup,
    blocked: true,
    title: "Tool blocked by Agent Builder policy",
    args: { toolGroup, allowed: false },
    summary: `${reason} Enable it in the Builder tab to allow this real action.`
  };
}
