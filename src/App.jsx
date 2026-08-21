import React, { useState, useEffect, useCallback } from 'react';
import JoinScreen from './components/auth/JoinScreen';
import MainApp from './components/layout/MainApp';
import { OWNER, applyTheme } from './constants/appConstants';
import { todayStr, tsNow, mkUID, calcStreak } from './utils/dateUtils';
import {
  getUsers,
  saveUsers,
  getFeed,
  addFeed,
  getLikes,
  saveLikes,
  getMyHabits,
  saveMyHabits,
  getSession,
  saveSession
} from './utils/storageUtils';

export default function App() {
  const [screen, setScreen] = useState("loading");
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [feed, setFeed] = useState([]);
  const [likes, setLikes] = useState({ count: 12, likedBy: [] });
  const [habits, setHabits] = useState([]);
  const [page, setPage] = useState("feed");
  const [toast, setToast] = useState("");
  const [mode, setMode] = useState(() => localStorage.getItem("ht_mode") || "light");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const toggleMode = () =>
    setMode((m) => {
      const n = m === "light" ? "dark" : "light";
      localStorage.setItem("ht_mode", n);
      applyTheme(n);
      return n;
    });

  const refresh = useCallback(() => {
    setUsers(getUsers());
    setFeed(getFeed());
    setLikes(getLikes());
  }, []);

  useEffect(() => {
    applyTheme(mode);
    // Seed Belintan Ben
    let u = getUsers();
    if (!u.find((x) => x.uid === OWNER.uid)) {
      u = [OWNER, ...u];
      saveUsers(u);
      addFeed({
        id: Date.now(),
        uid: OWNER.uid,
        name: OWNER.name,
        avatar: OWNER.avatar,
        color: OWNER.color,
        action: "joined",
        ts: OWNER.createdAt
      });
      const h = [
        { id: 1, name: "Morning Prayer", icon: "🙏", color: "#ea580c", logs: { [todayStr()]: 1 } },
        { id: 2, name: "Workout / Gym", icon: "💪", color: "#f59e0b", logs: { [todayStr()]: 1 } },
        { id: 3, name: "Read 30 Minutes", icon: "📚", color: "#16a34a", logs: {} },
        { id: 4, name: "No Phone After 10pm", icon: "📵", color: "#8b5cf6", logs: {} }
      ];
      saveMyHabits(OWNER.uid, h);
    }
    const sess = getSession();
    if (sess && u.find((x) => x.uid === sess.uid)) {
      const h = getMyHabits(sess.uid);
      setMe(sess);
      setHabits(h);
      refresh();
      setScreen("app");
    } else {
      setUsers(u);
      setScreen("join");
    }
  }, [mode, refresh]);

  useEffect(() => {
    if (screen !== "app") return;
    const iv = setInterval(refresh, 6000);
    return () => clearInterval(iv);
  }, [screen, refresh]);

  const join = (name, avatar, color) => {
    let u = getUsers();
    if (u.find((x) => x.name.toLowerCase() === name.toLowerCase())) {
      notify("Name taken — try another!");
      return;
    }
    const user = {
      uid: mkUID(name),
      name,
      avatar,
      color,
      bio: "",
      createdAt: todayStr(),
      isOwner: false
    };
    u = [...u, user];
    saveUsers(u);
    saveSession(user);
    addFeed({
      id: Date.now(),
      uid: user.uid,
      name,
      avatar,
      color,
      action: "joined",
      ts: tsNow()
    });
    setMe(user);
    setHabits([]);
    refresh();
    setScreen("app");
    notify(`Welcome, ${name}! 🎉 You're in the community!`);
  };

  const logHabit = (hab) => {
    const t = todayStr();
    const done = hab.logs?.[t];
    const newH = habits.map((h) =>
      h.id !== hab.id
        ? h
        : {
            ...h,
            logs: done
              ? Object.fromEntries(Object.entries(h.logs).filter(([k]) => k !== t))
              : { ...h.logs, [t]: 1 }
          }
    );
    setHabits(newH);
    saveMyHabits(me.uid, newH);
    if (!done) {
      const streak = calcStreak({ ...hab.logs, [t]: 1 });
      addFeed({
        id: Date.now(),
        uid: me.uid,
        name: me.name,
        avatar: me.avatar,
        color: me.color,
        action: "completed",
        habit: hab.name,
        icon: hab.icon,
        streak,
        ts: tsNow()
      });
      refresh();
      notify(`${hab.icon || "◎"} ${hab.name} logged!${streak > 1 ? ` 🔥 ${streak} day streak` : " Great work!"}`);
    } else {
      notify("Unchecked.");
    }
  };

  const addHabit = (name, icon, color) => {
    const h = [...habits, { id: Date.now(), name, icon, color, logs: {} }];
    setHabits(h);
    saveMyHabits(me.uid, h);
    addFeed({
      id: Date.now(),
      uid: me.uid,
      name: me.name,
      avatar: me.avatar,
      color: me.color,
      action: "added habit",
      habit: name,
      icon,
      ts: tsNow()
    });
    refresh();
    notify(`"${name}" added!`);
  };

  const deleteHabit = (id) => {
    if (!window.confirm("Delete this habit?")) return;
    const h = habits.filter((x) => x.id !== id);
    setHabits(h);
    saveMyHabits(me.uid, h);
  };

  const toggleLike = () => {
    if (!me) return;
    const was = likes.likedBy?.includes(me.uid);
    const nl = {
      count: was ? likes.count - 1 : likes.count + 1,
      likedBy: was ? likes.likedBy.filter((x) => x !== me.uid) : [...(likes.likedBy || []), me.uid]
    };
    setLikes(nl);
    saveLikes(nl);
    if (!was) notify("Thanks for liking HabiTrack! ❤️");
  };

  if (screen === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 12,
          background: "var(--bg)"
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            border: "2px solid rgba(234, 88, 12, .25)",
            borderTopColor: "#ea580c",
            borderRadius: "50%",
            animation: "htSpin .7s linear infinite"
          }}
        />
        <div style={{ fontSize: 13, color: "var(--txm)" }}>Loading HabiTrack…</div>
      </div>
    );
  }

  if (screen === "join") {
    return <JoinScreen onJoin={join} users={users} mode={mode} toggleMode={toggleMode} />;
  }

  return (
    <MainApp
      me={me}
      users={users}
      feed={feed}
      likes={likes}
      habits={habits}
      mode={mode}
      toggleMode={toggleMode}
      logHabit={logHabit}
      addHabit={addHabit}
      deleteHabit={deleteHabit}
      toggleLike={toggleLike}
      toast={toast}
      page={page}
      setPage={setPage}
    />
  );
}
