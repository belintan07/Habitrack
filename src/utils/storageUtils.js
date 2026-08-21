export const lsGet = (k) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};

export const lsSet = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const getUsers = () => lsGet("ht_users") || [];
export const saveUsers = (u) => lsSet("ht_users", u);

export const getFeed = () => lsGet("ht_feed") || [];
export const addFeed = (item) => {
  const f = getFeed();
  lsSet("ht_feed", [item, ...f].slice(0, 80));
};

export const getLikes = () => lsGet("ht_likes") || { count: 12, likedBy: [] };
export const saveLikes = (l) => lsSet("ht_likes", l);

export const getMyHabits = (uid) => lsGet(`ht_h_${uid}`) || [];
export const saveMyHabits = (uid, h) => lsSet(`ht_h_${uid}`, h);

export const getSession = () => lsGet("ht_session");
export const saveSession = (u) => lsSet("ht_session", u);
