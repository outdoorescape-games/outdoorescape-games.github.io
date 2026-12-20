// The gallery's choices: which games to show and in what order. Kept apart
// from the page so it can be tested on its own (node gallery.test.mjs).

export const SORTS = ["updated", "created", "oldest", "title", "most", "fewest", "easy", "hard"];
export const WHERE = ["outdoor", "indoor"];
export const LEVELS = { easy: 1, medium: 2, hard: 3 };
export const SIZES = { small: [1, 3], medium: [4, 6], large: [7, Infinity] };

export const DEFAULTS = { q: "", lang: "", type: "", size: "", where: "", level: "", lock: false, phone: false, sort: "updated" };

const fold = (s) =>
  String(s ?? "")
    .normalize("NFKD")
    .replace(/[\u0591-\u05C7\u0300-\u036f]/g, "") // niqqud and accents
    .toLowerCase();

const when = (g, key) => Date.parse(g[key] || g.updated || 0) || 0;

/** The games that match, in order. */
export function choose(games, state = DEFAULTS) {
  const s = { ...DEFAULTS, ...state };
  const words = fold(s.q).split(/\s+/).filter(Boolean);
  const size = SIZES[s.size];
  const list = games.filter((g) => {
    if (!g || !g.slug) return false;
    if (s.lang && g.lang !== s.lang) return false;
    if (s.type && !(g.kinds || []).some((k) => k.id === s.type)) return false;
    if (size && !(g.stations >= size[0] && g.stations <= size[1])) return false;
    // "any" (indoors or outdoors) matches both.
    if (s.where && g.where !== s.where && g.where !== "any") return false;
    if (s.level && g.level !== LEVELS[s.level]) return false;
    if (s.lock && !(g.locks || []).length) return false;
    if (s.phone && !(g.phone || []).length) return false;
    if (words.length) {
      const text = fold([g.title, g.badge, g.lead, ...(g.kinds || []).flatMap((k) => [k.he, k.en])].join(" "));
      if (!words.every((w) => text.includes(w))) return false;
    }
    return true;
  });
  const by = {
    updated: (a, b) => when(b, "updated") - when(a, "updated"),
    created: (a, b) => when(b, "created") - when(a, "created"),
    oldest: (a, b) => when(a, "created") - when(b, "created"),
    title: (a, b) => String(a.title).localeCompare(String(b.title), ["he", "en"]),
    most: (a, b) => (b.stations || 0) - (a.stations || 0) || when(b, "updated") - when(a, "updated"),
    fewest: (a, b) => (a.stations || 0) - (b.stations || 0) || when(b, "updated") - when(a, "updated"),
    // Games without a level (listed before levels were kept) go last.
    easy: (a, b) => (a.level || 9) - (b.level || 9) || when(b, "updated") - when(a, "updated"),
    hard: (a, b) => (b.level || 0) - (a.level || 0) || when(b, "updated") - when(a, "updated"),
  }[s.sort] || ((a, b) => when(b, "updated") - when(a, "updated"));
  return list.sort(by);
}

/** How many games one filter's choice would show, with the other filters as they are. */
export function countWith(games, state, key, value) {
  return choose(games, { ...DEFAULTS, ...state, [key]: value }).length;
}

/** Every challenge type the games use, for the filter. */
export function typesOf(games) {
  const seen = new Map();
  for (const g of games) for (const k of g.kinds || []) if (!seen.has(k.id)) seen.set(k.id, k);
  return [...seen.values()];
}

/** The state in the address, and back, so a filtered view can be shared. */
export function readState(search) {
  const q = new URLSearchParams(search);
  return {
    q: q.get("q") || "",
    lang: ["he", "en"].includes(q.get("lang")) ? q.get("lang") : "",
    type: q.get("type") || "",
    size: SIZES[q.get("size")] ? q.get("size") : "",
    where: WHERE.includes(q.get("where")) ? q.get("where") : "",
    level: LEVELS[q.get("level")] ? q.get("level") : "",
    lock: q.get("lock") === "1",
    phone: q.get("phone") === "1",
    sort: SORTS.includes(q.get("sort")) ? q.get("sort") : "updated",
  };
}
export function writeState(state) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(state)) if (v && v !== DEFAULTS[k]) q.set(k, v === true ? "1" : v);
  const s = q.toString();
  return s ? `?${s}` : "";
}
