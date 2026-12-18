import React, { useState, useEffect, useRef } from "react";
import Header from "./Header";
import BottomNav from "./BottomNav";
import Toast from "../common/Toast";
import AlarmBanner from "../common/AlarmBanner";
import DashboardPage from "../pages/DashboardPage";
import FitnessPage from "../pages/FitnessPage";
import HabitsPage from "../pages/HabitsPage";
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
  workshopProgress,
  onToggleWorkshopModule,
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
  const [coachInitialSubTab, setCoachInitialSubTab] = useState(null);
  const scrollRef = useRef(null);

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

      <Toast msg={toast} />

      <AlarmBanner
        alarm={activeAlarm}
        onDismiss={onDismissAlarm}
        onSnooze={onSnoozeAlarm}
        onOpenCoach={() => openCoachSubTab("reminders")}
      />

      {/* Super Animated Floating Pill Nav */}
      <Header
        page={page}
        setPage={setPage}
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
              doneToday={doneToday}
              totalDays={totalDays}
              bestStreak={bestStreak}
              logHabit={logHabit}
              setPage={setPage}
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
              setPage={setPage}
              reminders={reminders}
              onSaveReminder={onSaveReminder}
              onToggleReminder={onToggleReminder}
              onDeleteReminder={onDeleteReminder}
              onTestAlarm={onTestAlarm}
              quizResult={quizResult}
              onSaveQuizResult={onSaveQuizResult}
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

          {page === "agent" && (
            <AgentPage
              me={me}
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
              setPage={setPage}
              agentConfig={agentConfig}
              onUpdateAgentConfig={onUpdateAgentConfig}
              agentTraces={agentTraces}
              onAddAgentTrace={onAddAgentTrace}
              onClearAgentTraces={onClearAgentTraces}
              workshopProgress={workshopProgress}
              onToggleWorkshopModule={onToggleWorkshopModule}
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
              setPage={setPage}
              notify={notify}
              onInstall={onInstall}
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
        setPage={setPage}
        toggleMode={toggleMode}
        mode={mode}
        onInstall={onInstall}
        onQuickAgentPrompt={handleQuickAgentPrompt}
      />

      {/* Mobile Floating Glass Dock */}
      <BottomNav page={page} setPage={setPage} />
    </div>
  );
}
