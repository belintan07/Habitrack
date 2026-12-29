import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import AnnouncementBar from "./AnnouncementBar";
import BottomNav from "./BottomNav";
import Toast from "../common/Toast";
import AlarmBanner from "../common/AlarmBanner";
import DashboardPage from "../pages/DashboardPage";
import FitnessPage from "../pages/FitnessPage";
import HealthCarePage from "../pages/HealthCarePage";
import HabitsPage from "../pages/HabitsPage";
import BadHabitsPage from "../pages/BadHabitsPage";
import CoachPage from "../pages/CoachPage";
import AgentPage from "../pages/AgentPage";
import ProgressPage from "../pages/ProgressPage";
import CalendarPage from "../pages/CalendarPage";
import CommunityPage from "../pages/CommunityPage";
import ExplorePage from "../pages/ExplorePage";
import SettingsPage from "../pages/SettingsPage";
import CalendarModal from "../modals/CalendarModal";
import CommandPalette from "../modals/CommandPalette";
import { todayStr, calcStreak } from "../../utils/dateUtils";

export default function MainApp({
  me,
  setMe,
  users,
  feed,
  likes,
  habits,
  fitness,
  mode,
  toggleMode,
  logHabit,
  addHabit,
  deleteHabit,
  toggleLike,
  onAddSteps,
  onSelectWorkout,
  onFinishSet,
  onCompleteAllToday,
  agentConfig,
  onUpdateAgentConfig,
  agentTraces,
  onAddAgentTrace,
  onClearAgentTraces,
  reminders,
  onSaveReminder,
  onToggleReminder,
  onDeleteReminder,
  activeAlarm,
  onDismissAlarm,
  onSnoozeAlarm,
  onTestAlarm,
  quizResult,
  onSaveQuizResult,
  hydration,
  nutrition,
  healthcare,
  onSetDietGoal,
  onAddMeal,
  onDeleteMeal,
  onUpdateBodyMetrics,
  onLogVitals,
  onToggleSupplement,
  onAddSupplement,
  onDeleteSupplement,
  badHabits,
  personalChat,
  publicChat,
  onUpdateBadHabit,
  onAddBadHabit,
  onDeleteBadHabit,
  onSendPersonalMsg,
  onSendPublicMsg,
  onClearPersonalChat,
  onExecuteChatAction,
  onUpdateHydration,
  onToggleHydration,
  onLogWater,
  onUndoWater,
  onDeleteWaterLog,
  onResetTodayWater,
  onTestWaterAlert,
  initialCoachSubTab,
  onClearInitialCoachSubTab,
  toast,
  notify,
  page,
  setPage,
  onResetSample,
  canInstall,
  onInstall
}) {
  const t = todayStr();
  const [calHabit, setCalHabit] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState("");
  const [coachInitialSubTab, setCoachInitialSubTab] = useState(initialCoachSubTab || null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (initialCoachSubTab) {
      setCoachInitialSubTab(initialCoachSubTab);
      if (onClearInitialCoachSubTab) onClearInitialCoachSubTab();
    }
  }, [initialCoachSubTab, onClearInitialCoachSubTab]);

  const doneToday = habits.filter((h) => h.logs?.[t]).length;
  const totalDays = habits.reduce((s, h) => s + Object.keys(h.logs || {}).length, 0);
  const bestStreak = habits.length ? Math.max(0, ...habits.map((h) => calcStreak(h.logs))) : 0;
  const liked = likes.likedBy?.includes(me.uid);

  // Scroll to top smoothly on tab switch
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [page]);

  // Global Ctrl+K / Cmd+K shortcut for command palette
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleQuickAgentPrompt = (prompt) => {
    setQueuedPrompt(prompt);
    setPage("agent");
  };

  const openCoachSubTab = (subTab) => {
    setCoachInitialSubTab(subTab);
    setPage("coach");
  };

  const handleNavigate = (targetPage) => {
    if (targetPage === "water") {
      openCoachSubTab("water");
      return;
    }
    setPage(targetPage);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        background: "var(--bg)",
        position: "relative",
        overflow: "hidden"
      }}
    >
      {/* Ambient floating aurora orbs */}
      <div className="fh-ambient" aria-hidden="true">
        <div className="fh-orb fh-orb-1" />
        <div className="fh-orb fh-orb-2" />
        <div className="fh-orb fh-orb-3" />
      </div>

      {/* Animated top transition sweep on page change */}
      <div key={`sweep-${page}`} className="fh-nav-sweep" aria-hidden="true" />

      {/* Fabcurate-inspired live wellness announcement marquee */}
      <AnnouncementBar
        doneToday={doneToday}
        totalHabits={habits.length}
        bestStreak={bestStreak}
        steps={fitness?.steps || 0}
        stepsGoal={fitness?.stepsGoal || 10000}
        hydration={hydration}
        onNavigate={handleNavigate}
      />

      <Toast msg={toast} />

      <AlarmBanner
        alarm={activeAlarm}
        onDismiss={onDismissAlarm}
        onSnooze={onSnoozeAlarm}
        onOpenCoach={() => openCoachSubTab(activeAlarm?.kind === "water" ? "water" : "reminders")}
        onLogWater={onLogWater}
      />

      {/* Super Animated Floating Pill Nav */}
      <Header
        page={page}
        setPage={handleNavigate}
        me={me}
        mode={mode}
        toggleMode={toggleMode}
        canInstall={canInstall}
        onInstall={onInstall}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      {/* Scrollable Page Viewport */}
      <main
        ref={scrollRef}
        className="fh-main-scroll"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
          position: "relative",
          zIndex: 10
        }}
      >
        <div key={page} className="fh-page-enter" style={{ minHeight: "100%" }}>
          {page === "dashboard" && (
            <DashboardPage
              me={me}
              habits={habits}
              fitness={fitness}
              hydration={hydration}
              nutrition={nutrition}
              healthcare={healthcare}
              onLogWater={onLogWater}
              onToggleHydration={onToggleHydration}
              doneToday={doneToday}
              totalDays={totalDays}
              bestStreak={bestStreak}
              logHabit={logHabit}
              setPage={handleNavigate}
              onOpenCalendar={(hab) => setCalHabit(hab)}
              onQuickAgentPrompt={handleQuickAgentPrompt}
              onOpenCoach={openCoachSubTab}
            />
          )}

          {page === "coach" && (
            <CoachPage
              me={me}
              habits={habits}
              fitness={fitness}
              doneToday={doneToday}
              mode={mode}
              toggleMode={toggleMode}
              agentConfig={agentConfig}
              addHabit={addHabit}
              logHabit={logHabit}
              onCompleteAllToday={onCompleteAllToday}
              onAddSteps={onAddSteps}
              onSelectWorkout={onSelectWorkout}
              onFinishSet={onFinishSet}
              setPage={handleNavigate}
              reminders={reminders}
              onSaveReminder={onSaveReminder}
              onToggleReminder={onToggleReminder}
              onDeleteReminder={onDeleteReminder}
              onTestAlarm={onTestAlarm}
              quizResult={quizResult}
              onSaveQuizResult={onSaveQuizResult}
              hydration={hydration}
              onUpdateHydration={onUpdateHydration}
              onToggleHydration={onToggleHydration}
              onLogWater={onLogWater}
              onUndoWater={onUndoWater}
              onDeleteWaterLog={onDeleteWaterLog}
              onResetTodayWater={onResetTodayWater}
              onTestWaterAlert={onTestWaterAlert}
              initialSubTab={coachInitialSubTab}
              onClearInitialSubTab={() => setCoachInitialSubTab(null)}
              notify={notify}
            />
          )}

          {page === "fitness" && (
            <FitnessPage
              fitness={fitness}
              onAddSteps={onAddSteps}
              onSelectWorkout={onSelectWorkout}
              onFinishSet={onFinishSet}
              onQuickAgentPrompt={handleQuickAgentPrompt}
            />
          )}

          {page === "health" && (
            <HealthCarePage
              nutrition={nutrition}
              healthcare={healthcare}
              hydration={hydration}
              onSetDietGoal={onSetDietGoal}
              onAddMeal={onAddMeal}
              onDeleteMeal={onDeleteMeal}
              onUpdateBodyMetrics={onUpdateBodyMetrics}
              onLogVitals={onLogVitals}
              onToggleSupplement={onToggleSupplement}
              onAddSupplement={onAddSupplement}
              onDeleteSupplement={onDeleteSupplement}
              onOpenCoach={openCoachSubTab}
              notify={notify}
            />
          )}

          {page === "habits" && (
            <HabitsPage
              habits={habits}
              me={me}
              t={t}
              logHabit={logHabit}
              addHabit={addHabit}
              deleteHabit={deleteHabit}
              doneToday={doneToday}
              setPage={setPage}
              onOpenCalendar={(hab) => setCalHabit(hab)}
            />
          )}

          {page === "badhabits" && (
            <BadHabitsPage
              me={me}
              badHabits={badHabits}
              habits={habits}
              nutrition={nutrition}
              healthcare={healthcare}
              fitness={fitness}
              personalMsgs={personalChat}
              publicMsgs={publicChat}
              onUpdateBadHabit={onUpdateBadHabit}
              onAddBadHabit={onAddBadHabit}
              onDeleteBadHabit={onDeleteBadHabit}
              onSendPersonalMsg={onSendPersonalMsg}
              onSendPublicMsg={onSendPublicMsg}
              onClearPersonalChat={onClearPersonalChat}
              onExecuteChatAction={onExecuteChatAction}
              notify={notify}
            />
          )}

          {page === "agent" && (
            <AgentPage
              habits={habits}
              fitness={fitness}
              bestStreak={bestStreak}
              totalDays={totalDays}
              doneToday={doneToday}
              mode={mode}
              toggleMode={toggleMode}
              addHabit={addHabit}
              logHabit={logHabit}
              onCompleteAllToday={onCompleteAllToday}
              onAddSteps={onAddSteps}
              onSelectWorkout={onSelectWorkout}
              onFinishSet={onFinishSet}
              setPage={handleNavigate}
              agentConfig={agentConfig}
              onUpdateAgentConfig={onUpdateAgentConfig}
              agentTraces={agentTraces}
              onAddAgentTrace={onAddAgentTrace}
              onClearAgentTraces={onClearAgentTraces}
              queuedPrompt={queuedPrompt}
              onConsumeQueuedPrompt={() => setQueuedPrompt("")}
              notify={notify}
            />
          )}

          {page === "progress" && <ProgressPage habits={habits} fitness={fitness} me={me} setPage={setPage} />}

          {page === "calendar" && <CalendarPage habits={habits} me={me} setPage={setPage} />}

          {(page === "community" || page === "feed" || page === "board" || page === "discover") && (
            <CommunityPage
              feed={feed}
              users={users}
              me={me}
              habits={habits}
              doneToday={doneToday}
              totalDays={totalDays}
              bestStreak={bestStreak}
              liked={liked}
              likes={likes}
              toggleLike={toggleLike}
            />
          )}

          {page === "explore" && (
            <ExplorePage
              scrollContainerRef={scrollRef}
              mode={mode}
              toggleMode={toggleMode}
              setPage={handleNavigate}
              notify={notify}
              onInstall={onInstall}
              onQuickAgentPrompt={handleQuickAgentPrompt}
            />
          )}

          {(page === "settings" || page === "profile") && (
            <SettingsPage
              me={me}
              setMe={setMe}
              mode={mode}
              toggleMode={toggleMode}
              onResetSample={onResetSample}
              habits={habits}
              totalDays={totalDays}
              bestStreak={bestStreak}
              canInstall={canInstall}
              onInstall={onInstall}
            />
          )}
        </div>
      </main>

      {/* 365-Day Calendar Matrix Modal */}
      {calHabit && <CalendarModal habit={calHabit} onClose={() => setCalHabit(null)} />}

      {/* Ctrl+K Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        setPage={handleNavigate}
        toggleMode={toggleMode}
        mode={mode}
        onInstall={onInstall}
        onQuickAgentPrompt={handleQuickAgentPrompt}
      />

      {/* Mobile Floating Glass Dock */}
      <BottomNav page={page} setPage={handleNavigate} />
    </div>
  );
}
