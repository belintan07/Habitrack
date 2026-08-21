import React from 'react';
import Header from './Header';
import BottomNav from './BottomNav';
import Toast from '../common/Toast';
import FeedPage from '../pages/FeedPage';
import HabitsPage from '../pages/HabitsPage';
import DiscoverPage from '../pages/DiscoverPage';
import BoardPage from '../pages/BoardPage';
import ProfilePage from '../pages/ProfilePage';
import { todayStr, calcStreak } from '../../utils/dateUtils';

export default function MainApp({
  me,
  users,
  feed,
  likes,
  habits,
  mode,
  toggleMode,
  logHabit,
  addHabit,
  deleteHabit,
  toggleLike,
  toast,
  page,
  setPage
}) {
  const t = todayStr();
  const doneToday = habits.filter((h) => h.logs?.[t]).length;
  const totalDays = habits.reduce((s, h) => s + Object.keys(h.logs || {}).length, 0);
  const bestStreak = habits.length ? Math.max(0, ...habits.map((h) => calcStreak(h.logs))) : 0;
  const liked = likes.likedBy?.includes(me.uid);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg)" }}>
      <Toast msg={toast} />

      {/* Top Bar Header */}
      <Header
        users={users}
        me={me}
        likes={likes}
        liked={liked}
        toggleLike={toggleLike}
        mode={mode}
        toggleMode={toggleMode}
      />

      {/* Page Content */}
      <div style={{ flex: 1, overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
        {page === "feed" && (
          <FeedPage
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
            setPage={setPage}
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
          />
        )}
        {page === "discover" && <DiscoverPage users={users} me={me} />}
        {page === "board" && (
          <BoardPage
            users={users}
            me={me}
            habits={habits}
            totalDays={totalDays}
            bestStreak={bestStreak}
          />
        )}
        {page === "profile" && (
          <ProfilePage
            me={me}
            habits={habits}
            feed={feed}
            totalDays={totalDays}
            bestStreak={bestStreak}
            users={users}
          />
        )}
      </div>

      {/* Bottom Nav */}
      <BottomNav page={page} setPage={setPage} />
    </div>
  );
}
