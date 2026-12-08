/* To-Do Tome — working prototype of the App Flow wireframes.
   Each screen's markup is copied from its wireframe board; values come from the game state below. */
"use strict";

/* ---------- Rules and sample data ---------- */

const DIFF = {
  easy:   { label: "Easy",   lv: 1, hp: 10, xp: 50,  gold: 25,  color: "#3B7A0A", btn: ["#3FA017", "#210203"], size: "Small" },
  medium: { label: "Medium", lv: 3, hp: 30, xp: 150, gold: 75,  color: "#A85A0B", btn: ["#D98C1E", "#210203"], size: "Medium" },
  hard:   { label: "Hard",   lv: 5, hp: 75, xp: 375, gold: 188, color: "#B3141A", btn: ["#E31B1B", "#5A0A0A"], size: "Large" },
};
const CREATURE = { solo: { easy: "Slime", medium: "Goblin", hard: "Dragon" }, guild: { easy: "Ghoul", medium: "Golem", hard: "Manticore" } };
const STEP_DAMAGE = 5;
const SAMPLE_CODE = "SLAY-4821";

const SKINS = [
  { id: "hooded",    name: "Hooded Frog",     price: 0 },
  { id: "chipmunk",  name: "Chipmunk Sage",   price: 1200 },
  { id: "bunny",     name: "Bunny Berserker", price: 2000 },
  { id: "mouse",     name: "Mouse Ranger",    price: 1500 },
  { id: "hedgehog",  name: "Hedgehog Knight", price: 1500 },
  { id: "frog",      name: "Frog Mage",       price: 24000 },
  { id: "chickadee", name: "Chickadee Bard",  price: 2000 },
];
const SHOP_SKINS = ["chipmunk", "bunny", "mouse", "hedgehog", "frog", "chickadee"];
const skin = (id) => SKINS.find((s) => s.id === id);

const ROLES = [
  ["Guild Leader", "Manages roles, guild settings and invites"],
  ["Officer", "Creates guild quests and sends invites"],
  ["Member", "Joins guild quests"],
];

const xpToNext = (lv) => 100 * lv + 100;          // 1,500 at level 14
const guildXpToNext = (lv) => 500 * lv + 500;     // 2,000 at level 3

let uid = 100;
const newId = () => "q" + Date.now().toString(36) + (uid++);

function sampleGuild() {
  return {
    name: "Procrastination Slayers",
    desc: "A fellowship of adventurers, task-takers, and questionable decision makers.",
    banner: 1, level: 3, xp: 1250, gold: 7500, completed: 12, code: SAMPLE_CODE,
    members: [
      { id: "you",    name: "Flubs",            cls: "Adventurer", lv: 14, role: "Guild Leader", online: true, you: true },
      { id: "thorok", name: "Thorok Ironsnout", cls: "Barbarian",  lv: 20, role: "Officer",      online: true },
      { id: "cedar",  name: "Cedar Mossgrove",  cls: "Druid",      lv: 34, role: "Member",       online: true },
      { id: "eldrin", name: "Eldrin Quillheart", cls: "Wizard",    lv: 57, role: "Member",       online: false },
      { id: "seren",  name: "Seren Dawnshield", cls: "Paladin",    lv: 46, role: "Member",       online: true },
      { id: "pip",    name: "Pip Bramblewhisk", cls: "Bard",       lv: 11, role: "Member",       online: false },
    ],
    invites: [
      { who: "mom@email.com", sent: "Sent 2 days ago" },
      { who: "@PipB", sent: "Sent today" },
    ],
  };
}
const party = (doneIds) => ["thorok", "cedar", "eldrin", "seren", "pip", "you"].map((id) => ({ id, done: doneIds.includes(id) }));

function sampleState() {
  return {
    v: 1,
    player: { name: "Flubs", level: 14, xp: 700, gold: 8000, gems: 800, lifetime: 56, skin: "hooded", owned: ["hooded", "hedgehog", "chipmunk"] },
    stats: { discipline: 14, focus: 12, consistency: 16, motivation: 13 },
    statMax: 18,
    settings: { daily: true, due: true, motion: false, sound: true },
    quests: [
      { id: "laundry", title: "Folding Laundry", desc: "", due: "", diff: "easy", pinned: false, status: "active",
        steps: [{ label: "Sort the clothes", done: true }, { label: "Fold shirts", done: false }] },
      { id: "pres", title: "Finish Presentation", desc: "Slides for Thursday's team review. Keep it under 15 minutes.", due: "2026-11-18", diff: "medium", pinned: true, status: "active",
        steps: [{ label: "Draft outline", done: true }, { label: "Build slides", done: false }, { label: "Rehearse once", done: false }] },
      { id: "trip", title: "Plan Family Trip", desc: "", due: "", diff: "hard", pinned: false, status: "active",
        steps: [{ label: "Pick dates", done: false }, { label: "Book lodging", done: false }, { label: "Plan activities", done: false }] },
      { id: "plants", title: "Water the Plants", desc: "", due: "", diff: "easy", pinned: false, status: "done", claimed: false, doneAt: Date.now(), steps: [] },
      { id: "emails", title: "Reply to Emails", desc: "", due: "", diff: "medium", pinned: false, status: "done", claimed: true, doneAt: Date.now() - 86400000, steps: [] },
      { id: "clean", guild: true, title: "Weekly House Cleaning", desc: "", due: "", diff: "medium", status: "active", party: party(["thorok", "cedar", "eldrin"]) },
      { id: "game",  guild: true, title: "Family Game Night", desc: "", due: "", diff: "easy", status: "active", party: party(["thorok", "cedar", "eldrin", "seren", "pip"]) },
      { id: "outing", guild: true, title: "Plan Weekend Outing", desc: "", due: "", diff: "hard", status: "active", party: party(["thorok"]) },
    ],
    guild: sampleGuild(),
  };
}

function freshState() {
  return {
    v: 1,
    player: { name: S.player.name, level: 1, xp: 0, gold: 0, gems: 0, lifetime: 0, skin: "hooded", owned: ["hooded"] },
    stats: { discipline: 0, focus: 0, consistency: 0, motivation: 0 },
    statMax: 18,
    settings: S.settings,
    quests: [],
    guild: null,
  };
}

/* ---------- State, saving and routing ---------- */

const KEY = "todo-tome-wireframe-prototype";
let S = load() || sampleState();
let route = { name: "home", p: {} };
let modal = null;          // popup over the current screen
let draft = null;          // Create Quest / Create Guild form in progress
let ui = {};               // small per-screen view state (filters, copied, etc.)
let toastTimer = null;

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable: progress lasts this visit */ }
}

function go(name, p = {}) {
  route = { name, p };
  modal = null;
  ui = {};
  render(true);
}
function openModal(m) { modal = m; render(); }
function closeModal() { modal = null; render(); }

function toast(msg) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.getElementById("phone").appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 2400);
}

/* ---------- Game logic ---------- */

const q = (id) => S.quests.find((x) => x.id === id);
const soloActive = () => S.quests.filter((x) => !x.guild && x.status === "active");
const soloDone = () => S.quests.filter((x) => !x.guild && x.status === "done").sort((a, b) => b.doneAt - a.doneAt);

function hpOf(x) {
  const max = DIFF[x.diff].hp;
  if (x.status === "done") return 0;
  if (x.guild) {
    const done = x.party.filter((m) => m.done).length;
    return Math.round(max * (1 - done / x.party.length));
  }
  const n = x.steps.filter((s) => s.done).length;
  return Math.max(1, max - n * STEP_DAMAGE);   // Complete Task is always the final blow
}
const pct = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const creatureOf = (x) => CREATURE[x.guild ? "guild" : "solo"][x.diff];
const fmt = (n) => n.toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function dueLabel(d, long) {
  if (!d) return "";
  const dt = new Date(d + "T12:00:00");
  const m = dt.toLocaleString("en-US", { month: "short" });
  const day = dt.getDate();
  if (!long) return m + " " + day;
  const sfx = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return m + " " + day + sfx;
}

function addXp(amount) {
  const p = S.player;
  const from = p.level;
  p.xp += amount;
  while (p.xp >= xpToNext(p.level)) { p.xp -= xpToNext(p.level); p.level++; }
  return { from, to: p.level };
}

function finishQuest(x) {
  x.status = "done";
  x.doneAt = Date.now();
  x.claimed = false;
  x.pinned = false;
}

function claim(x) {
  if (x.claimed) return;
  const d = DIFF[x.diff];
  x.claimed = true;
  S.player.gold += d.gold;
  S.player.lifetime++;
  const lv = addXp(d.xp);
  // Stats grow slowly: one point every few claimed quests
  const st = S.stats;
  st._n = (st._n || 0) + 1;
  if (x.due && new Date(x.due + "T23:59:59") >= new Date(x.doneAt)) st._ontime = (st._ontime || 0) + 1;
  if (st._n % 5 === 0) st.motivation++;
  if (x.diff !== "easy" && st._n % 3 === 0) st.focus++;
  if (st._ontime && st._ontime % 3 === 0 && x.due) st.discipline++;
  if (x.guild && S.guild) {
    const g = S.guild;
    g.xp += d.xp; g.gold += d.gold; g.completed++;
    while (g.xp >= guildXpToNext(g.level)) { g.xp -= guildXpToNext(g.level); g.level++; }
  }
  save();
  return lv;
}

/* ---------- Shared pieces from the boards ---------- */

const HEADER_WAVE = "clip-path:path('M0 0H393V104C350 92 318 120 262 116C206 112 176 92 128 104C80 112 40 122 0 112Z')";
const header = (label) => `<div class="ph" style="height:130px;border:0;padding-bottom:22px;${HEADER_WAVE}">${label}</div>`;

const I = {
  swords: (s, f = "#210203") => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${f}" aria-hidden="true"><g transform="rotate(45 12 12)"><path d="M10.2 0.5h3.6v15.5h-3.6z"/><path d="M6.5 16h11v2.8h-11z"/><path d="M10.6 18.8h2.8v4.4h-2.8z"/></g><g transform="rotate(-45 12 12)"><path d="M10.2 0.5h3.6v15.5h-3.6z"/><path d="M6.5 16h11v2.8h-11z"/><path d="M10.6 18.8h2.8v4.4h-2.8z"/></g></svg>`,
  people: (w, h, f = "#210203") => `<svg width="${w}" height="${h}" viewBox="0 0 30 24" fill="${f}" aria-hidden="true"><circle cx="15" cy="6.5" r="4"/><circle cx="6" cy="8" r="3"/><circle cx="24" cy="8" r="3"/><path d="M8 21a7 6.5 0 0114 0zM0 20a5.5 5 0 018-4.6A9 9 0 006.4 20zM30 20a5.5 5 0 00-8-4.6 9 9 0 011.6 4.6z"/></svg>`,
  coins: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><g fill="#E3B23C" stroke="#9A6E12" stroke-width="1"><ellipse cx="9" cy="19" rx="7" ry="3"/><ellipse cx="9" cy="15.5" rx="7" ry="3"/><ellipse cx="9" cy="12" rx="7" ry="3"/><circle cx="17" cy="7" r="5.5"/></g></svg>`,
  xp: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2.4" aria-hidden="true"><path d="M8 3a9 9 0 000 18M16 3a9 9 0 010 18"/><path d="M12 7v10"/></svg>`,
  check: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2.6" aria-hidden="true"><path d="M3 12.5l6 6L21 5"/></svg>`,
  chev: `<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><path d="M2 2l6 6-6 6" stroke="#210203" stroke-width="2" fill="none"/></svg>`,
  chevSm: `<svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" stroke="#210203" stroke-width="1.6" fill="none"/></svg>`,
  back: `<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M15 9H3M8 4L3 9l5 5" stroke="#210203" stroke-width="2" fill="none"/></svg>`,
  x: (s, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="#210203" stroke-width="${w}"/></svg>`,
  heart: `<svg width="20" height="18" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17L2 9a4.5 4.5 0 016.5-6.3L10 4l1.5-1.3A4.5 4.5 0 0118 9z" fill="#C4161C"/></svg>`,
  plus: `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3v20M3 13h20" stroke="#F3EBDD" stroke-width="2.5"/></svg>`,
  caret: `<svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="#210203" fill="none" stroke-width="1.5"/></svg>`,
  tick: (w = 12, h = 10, c = "#F3EBDD") => `<svg width="${w}" height="${h}" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1" stroke="${c}" stroke-width="2" fill="none"/></svg>`,
  dots: `<svg width="14" height="4" viewBox="0 0 14 4" aria-hidden="true"><circle cx="2" cy="2" r="1.6"/><circle cx="7" cy="2" r="1.6"/><circle cx="12" cy="2" r="1.6"/></svg>`,
  divider: (w) => `<span aria-hidden="true" style="display:inline-flex;align-items:center;width:${w}px"><span style="flex:1;height:1px;background:#210203"></span><span style="width:5px;height:5px;background:#210203;transform:rotate(45deg)"></span></span>`,
};
const divPair = (w) => `${I.divider(w)}<span style="display:inline-flex;transform:scaleX(-1)">${I.divider(w)}</span>`;
const backBtn = (go, label, top = 18, left = 18, extra = "") =>
  `<a href="#" ${go} aria-label="${label}" style="position:absolute;left:${left}px;top:${top}px;width:40px;height:40px;border-radius:50%;background:#F0F0F0;border:1.5px solid #210203;display:flex;align-items:center;justify-content:center;z-index:2${extra}">${I.back}</a>`;
const bar = (p, extra = "") => `<div class="bar" style="flex:1${extra}"><i style="width:${p}%"></i></div>`;
const G = (name, p) => `data-go="${name}"` + (p ? ` data-p='${esc(JSON.stringify(p))}'` : "");
const A = (act, arg) => `data-act="${act}"` + (arg !== undefined ? ` data-arg="${esc(arg)}"` : "");

/* Tab bar (Tabbar board) */
function nav(tab, dim) {
  const shield = "clip-path:polygon(0 0,100% 0,100% 74%,50% 100%,0 74%);";
  const offOuter = "display:flex;align-items:center;justify-content:center;width:52px;height:60px;text-decoration:none;color:#F0F0F0;";
  const offInner = "display:flex;flex-direction:column;align-items:center;";
  const onOuter = "display:flex;align-items:flex-start;justify-content:center;width:76px;height:96px;margin-top:-6px;align-self:flex-start;background:#C9A23F;padding:1.5px;box-sizing:border-box;text-decoration:none;color:#F0F0F0;" + shield;
  const onInner = "width:100%;height:100%;background:#523C36;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:16px;box-sizing:border-box;gap:2px;font-size:13px;" + shield;
  const icons = {
    home: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="#F0F0F0" aria-hidden="true"><path d="M12 2.5L1.5 11.5h3V21h5.5v-6h4v6h5.5v-9.5h3z"/></svg>`,
    quests: (s) => I.swords(s, "#F0F0F0"),
    guild: (s, a) => I.people(a ? 52 : 42, s, "#F0F0F0"),
    shop: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="#F0F0F0" aria-hidden="true"><path d="M2 9a5 5 0 015-5h10a5 5 0 015 5v1H2zM2 11.5h7.5v2.5h5v-2.5H22V20H2zM10.5 10h3v3h-3z"/></svg>`,
    profile: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="#F0F0F0" aria-hidden="true"><circle cx="12" cy="7" r="5"/><path d="M2.5 22a9.5 8 0 0119 0z"/></svg>`,
  };
  const dest = { home: "home", quests: "quests", guild: "guild", shop: "shop", profile: "profile" };
  const labels = { home: "Home", quests: "Quests", guild: "Guild", shop: "Shop", profile: "Profile" };
  const items = Object.keys(icons).map((k) => {
    const a = k === tab;
    return `<a href="#" ${G(dest[k])} aria-label="${labels[k]}"${a ? ' aria-current="page"' : ""} style="${a ? onOuter : offOuter}"><span style="${a ? onInner : offInner}">${icons[k](a ? 44 : 36, a)}${a ? `<span>${labels[k]}</span>` : ""}</span></a>`;
  }).join("");
  return `<div style="position:absolute;left:0;bottom:0;z-index:5${dim ? ";opacity:.5" : ""}"><nav aria-label="Main" style="width:393px;height:100px;background:#1E352F;display:flex;justify-content:space-between;align-items:center;padding:0 18px 4px;box-sizing:border-box;font-family:Montserrat,sans-serif;color:#F0F0F0;position:relative">${items}</nav></div>`;
}

/* Quest card used on Home, Quests and Completed */
function questCard(x, opts = {}) {
  const d = DIFF[x.diff];
  const hp = hpOf(x);
  const size = opts.pinned ? "width:96px;height:106px;border-radius:8px;margin:-34px 0 0 -18px;flex:none" : "width:84px;height:84px;border-radius:8px";
  const label = opts.pinned ? esc(creatureOf(x)) : esc(d.size) + " creature<br>" + esc(creatureOf(x));
  return `<a href="#" ${G("battle", { id: x.id })} class="card${opts.pinned ? "" : " qc"}"${opts.pinned ? ' style="margin:0 30px;height:100px;display:flex;align-items:center;gap:12px;padding:0 14px 0 8px"' : ""} aria-label="${esc(x.title)}, ${d.label}, HP ${hp} of ${d.hp}">
    <div class="ph" style="${size}">${label}</div>
    <div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0">
      <div style="font-size:15px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.title)}</div>
      <div style="font-size:11px">Lv. ${d.lv} · <b style="color:${d.color}">${d.label}</b></div>
      <div style="display:flex;align-items:center;gap:8px">${bar(pct(hp, d.hp))}<span style="font-size:10px">HP ${hp}/${d.hp}</span></div>
    </div>
    ${I.chev}
  </a>`;
}

/* ---------- Screens ---------- */

const SCREENS = {};

/* 1.1 Home */
SCREENS.home = () => {
  const p = S.player;
  const need = xpToNext(p.level);
  const pinned = soloActive().filter((x) => x.pinned);
  return `<div class="screen s-home">
  <div class="ph" style="height:160px;border:0;padding-bottom:22px;clip-path:path('M0 0H393V134C350 122 318 150 262 146C206 142 176 122 128 134C80 142 40 152 0 142Z')">Header art · woodland cottage</div>
  <div style="padding:18px 30px 0;display:flex;flex-direction:column;align-items:center;gap:6px">
    <div style="display:flex;align-items:center;gap:8px"><div class="ph" style="width:22px;height:40px;border-radius:50%;padding:0;flex:none" aria-hidden="true"></div><h1 class="ttl" style="font-size:${p.name.length > 9 ? 21 : 25}px">Welcome Back, ${esc(p.name)}!</h1><div class="ph" style="width:22px;height:40px;border-radius:50%;padding:0;flex:none" aria-hidden="true"></div></div>
    <div style="font-size:14px;display:flex;align-items:center;gap:6px">${I.divider(40)}LV. ${p.level} Adventurer<span style="transform:scaleX(-1);display:inline-flex">${I.divider(40)}</span></div>
    <div style="align-self:stretch;margin-top:6px">
      <div style="font-size:11px;margin-bottom:4px">${p.xp} / ${need} XP</div>
      <div class="bar"><i style="width:${pct(p.xp, need)}%"></i></div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:18px 30px 0">
    <a href="#" ${G("quests")} class="card" style="height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:11px;text-align:center">${I.swords(30)}<b>${soloActive().length}</b>Active</a>
    <a href="#" ${G("completed")} class="card" style="height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:11px;text-align:center">${I.check(30)}<b>${soloDone().length}</b>Completed</a>
    <a href="#" ${G("guild")} class="card" style="height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:11px;text-align:center">${I.people(32, 25)}<b>${S.guild ? 1 : 0}</b>Guild</a>
    <a href="#" ${G("shop")} class="card" style="height:92px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:11px;text-align:center">${I.coins(30)}<b>${fmt(p.gold)}</b>Gold</a>
  </div>
  <div style="display:flex;align-items:center;gap:10px;padding:22px 30px 12px"><div style="flex:1;height:1px;background:#523C36"></div><span class="tag">Pinned Quests</span><div style="flex:1;height:1px;background:#523C36"></div></div>
  <div class="scroll" data-scroll="home" style="position:absolute;left:0;right:0;top:${pinned.length ? 436 : 440}px;bottom:100px;padding-top:${pinned.length ? 34 : 0}px;box-sizing:border-box;display:flex;flex-direction:column;gap:46px">
    ${pinned.length ? pinned.map((x) => questCard(x, { pinned: true })).join("") + '<div style="height:1px;flex:none"></div>'
      : `<div style="margin:0 30px;padding:18px;border:1.5px dashed #A8967A;border-radius:10px;text-align:center;font-size:12px;line-height:1.5;color:#523C36">No pinned quests.<br>Open a quest's log and tap <b>Pin to Home</b>.</div>`}
  </div>
  ${nav("home")}
</div>`;
};

/* 1.2 / 1.9 Quest list — Active and Completed */
function questListScreen(which) {
  const filter = ui.filter || "all";
  const fl = (arr) => (filter === "all" ? arr : arr.filter((x) => x.diff === filter));
  let cards;
  if (which === "active") {
    const list = fl(soloActive());
    cards = list.map((x) => questCard(x)).join("") ||
      `<div style="padding:22px;border:1.5px dashed #A8967A;border-radius:10px;text-align:center;font-size:12px;line-height:1.5;color:#523C36">No active quests${filter === "all" ? "" : " at this difficulty"}.<br>Tap <b>+</b> to create one.</div>`;
  } else {
    const list = fl(soloDone());
    cards = list.map((x) => {
      const d = DIFF[x.diff];
      const when = x.claimed ? "Rewards claimed" : (new Date(x.doneAt).toDateString() === new Date().toDateString() ? "Done today" : "Done " + new Date(x.doneAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
      if (!x.claimed) {
        return `<a href="#" ${G("victory", { id: x.id })} class="card qc"><div class="ph" style="width:84px;height:84px;border-radius:8px;opacity:.6">Defeated<br>${esc(creatureOf(x))}</div><div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0"><div style="font-size:15px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.title)}</div><div style="font-size:11px">Lv. ${d.lv} · <b style="color:${d.color}">${d.label}</b> · ${when}</div><div><span class="claim">Claim rewards</span></div></div>${I.chev}</a>`;
      }
      return `<div class="card qc" style="opacity:.6"><div class="ph" style="width:84px;height:84px;border-radius:8px">Defeated<br>${esc(creatureOf(x))}</div><div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0"><div style="font-size:15px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.title)}</div><div style="font-size:11px">Lv. ${d.lv} · <b style="color:${d.color}">${d.label}</b> · ${when}</div><div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1"></div><span style="font-size:10px">HP 0/${d.hp}</span></div></div></div>`;
    }).join("") || `<div style="padding:22px;border:1.5px dashed #A8967A;border-radius:10px;text-align:center;font-size:12px;line-height:1.5;color:#523C36">No completed quests yet.<br>Defeat a creature to see it here.</div>`;
  }
  const chip = (label, on, to) => on ? `<span class="chip on">${label}</span>` : `<a href="#" ${G(to)} class="chip">${label}</a>`;
  return `<div class="screen s-quests">
  ${header("Header art · mountain vista")}
  <div style="padding:22px 28px 0;display:flex;flex-direction:column;gap:16px">
    <div class="seg"><span class="on">My Quests</span><a href="#" ${G("gquests")}>Guild Quests</a></div>
    <div style="display:flex;justify-content:space-between">${filterChip(filter)}<div style="display:flex;gap:10px">${chip("Active", which === "active", "quests")}${chip("Completed", which === "done", "completed")}</div></div>
  </div>
  <div class="scroll" data-scroll="list-${which}" style="position:absolute;left:0;right:0;top:${130 + 22 + 40 + 16 + 30}px;bottom:100px;padding:16px 28px 90px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px">${cards}</div>
  <a href="#" ${A("newQuest", "solo")} aria-label="Create quest" style="position:absolute;right:22px;bottom:122px;width:56px;height:56px;border-radius:50%;background:#1E352F;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 8px rgba(33,2,3,.3);z-index:3">${I.plus}</a>
  ${nav("quests")}
</div>`;
}
function filterChip(filter) {
  const label = filter === "all" ? "All" : DIFF[filter].label;
  return `<label class="chip" style="width:80px;position:relative">${label} ${I.caret}<select ${A("filter")} aria-label="Filter by difficulty" style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px"><option value="all"${filter === "all" ? " selected" : ""}>All</option><option value="easy"${filter === "easy" ? " selected" : ""}>Easy</option><option value="medium"${filter === "medium" ? " selected" : ""}>Medium</option><option value="hard"${filter === "hard" ? " selected" : ""}>Hard</option></select></label>`;
}
SCREENS.quests = () => questListScreen("active");
SCREENS.completed = () => questListScreen("done");

/* 1.3 Create Quest (also Edit Quest and new guild quests) */
SCREENS.create = () => {
  const dr = draft;
  const st = (k) => { const [bg, fg] = DIFF[k].btn; return `background:${bg};color:${fg};` + (dr.diff === k ? "outline:3px solid #210203;outline-offset:2px;" : ""); };
  const heading = dr.mode === "edit" ? "Edit Quest" : dr.mode === "guild" ? "New Guild Quest" : "";
  const backTo = dr.mode === "edit" ? G("log", { id: dr.id }) : dr.mode === "guild" ? G("gquests") : G("quests");
  return `<div class="screen s-create">
  ${header("Header art · quest desk &amp; map")}
  <div style="padding:${heading ? 14 : 26}px 32px 0;display:flex;flex-direction:column;gap:${heading ? 14 : 22}px">
    ${heading ? `<h1 style="margin:0;font:400 20px 'Libre Baskerville',serif;text-align:center">${heading}</h1>` : ""}
    <div style="background:#1E352F;border-radius:10px;overflow:hidden">
      <div style="padding:16px 16px 14px;display:flex;flex-direction:column;gap:12px">
        <label style="display:flex;align-items:center;justify-content:space-between"><span class="lb">Quest Title</span><input class="in" style="height:32px" placeholder="e.g. Finish Presentation" maxlength="40" value="${esc(dr.title)}" data-field="title" aria-describedby="title-err"></label>
        ${dr.err === "title" ? `<div id="title-err" class="err" style="color:#FFB3B3;margin:-6px 0 0 96px">Give your quest a title</div>` : ""}
        <label style="display:flex;align-items:flex-start;justify-content:space-between"><span class="lb">Description (Optional)</span><textarea class="in" style="height:64px;resize:none" maxlength="200" data-field="desc">${esc(dr.desc)}</textarea></label>
      </div>
      <label style="width:100%;height:38px;border:0;background:#F0F0F0;display:flex;align-items:center;gap:10px;padding:0 14px;box-sizing:border-box;font:400 14px Montserrat,sans-serif;color:#210203;position:relative;cursor:pointer"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#210203" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="14" height="13" rx="2"/><path d="M2 7h14M6 1v4M12 1v4"/></svg><span style="flex:1;text-align:left">${dr.due ? "Due " + dueLabel(dr.due, true) : "Due Date (Optional)"}</span>${dr.due ? `<button type="button" ${A("clearDue")} aria-label="Clear due date" style="position:relative;z-index:2;border:0;background:none;padding:6px;display:flex">${I.x(10)}</button>` : I.chevSm}<input type="date" data-field="due" value="${esc(dr.due)}" aria-label="Due date" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%"></label>
    </div>
    <div class="card" style="padding:8px;display:flex;flex-direction:column;gap:10px;${dr.err === "diff" ? "border-color:#B3141A;box-shadow:0 0 0 2px #B3141A;" : ""}" role="radiogroup" aria-label="Difficulty">
      <div style="display:flex;gap:8px">
        ${["easy", "medium", "hard"].map((k) => `<button class="dif" style="${st(k)}" role="radio" aria-checked="${dr.diff === k}" ${A("pickDiff", k)}>${DIFF[k].label}</button>`).join("")}
      </div>
      ${dr.err === "diff" ? `<div class="err" style="padding:0 4px 2px">Choose a difficulty to create your quest</div>` : ""}
    </div>
  </div>
  ${dr.mode === "edit"
    ? `<div style="position:absolute;left:32px;right:32px;bottom:136px;display:flex;gap:10px"><a href="#" ${backTo} class="btn" style="flex:1;box-shadow:0 4px 6px rgba(33,2,3,.22)">Cancel</a><a href="#" ${A("saveQuest")} class="btn" style="flex:1;background:#1E352F;color:#F3EBDD;box-shadow:0 4px 6px rgba(33,2,3,.22)">Save</a></div>`
    : `<a href="#" ${A("createQuest")} class="btn" style="position:absolute;left:32px;right:32px;bottom:136px;box-shadow:0 4px 6px rgba(33,2,3,.22)">Create</a>`}
  ${nav(dr.mode === "guild" ? "guild" : "quests", modal && modal.type === "created")}
</div>`;
};

/* 1.4 Quest Created popup */
const MODALS = {};
MODALS.created = () => {
  const dr = draft;
  const d = DIFF[dr.diff];
  return `<div class="modal s-m-created">
  <button class="dim" ${A("closeModal")} aria-label="Tap outside to keep editing" style="background:rgba(33,2,3,.5)"></button>
  <div role="dialog" aria-modal="true" aria-label="Quest Created" style="position:absolute;left:34px;right:34px;top:165px;padding-bottom:22px !important;background:#1E352F;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.4);padding:14px 10px 0;box-sizing:border-box;display:flex;flex-direction:column;align-items:center">
    <div style="align-self:stretch;display:flex;align-items:flex-end;height:30px">
      <span style="font-size:13px;color:#8FA39B;padding:0 8px 6px">Quest</span>
      <span style="background:#F0F0F0;border-radius:8px 8px 0 0;padding:6px 16px;font:400 16px 'Libre Baskerville',serif;color:#210203">Quest Created!</span>
      <span style="flex:1;height:22px;background:#B8B8B8;border-radius:0 8px 0 0;margin-left:-2px"></span>
    </div>
    <div style="align-self:stretch;background:#F0F0F0;height:118px;display:flex;justify-content:center;align-items:flex-end;padding-top:6px;box-sizing:border-box"><div class="ph" style="width:${{ easy: 76, medium: 110, hard: 130 }[dr.diff]}px;height:${{ easy: 72, medium: 104, hard: 112 }[dr.diff]}px;border-radius:6px;align-self:${dr.diff === "easy" ? "center" : "flex-start"}">${CREATURE[dr.mode === "guild" ? "guild" : "solo"][dr.diff]}</div></div>
    <div style="width:calc(100% - 14px);margin-top:-12px;background:#F0F0F0;border-radius:6px;box-shadow:0 4px 8px rgba(0,0,0,.25);padding:12px 14px 12px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;justify-content:space-between;gap:12px;font-size:13px;line-height:1.5"><div style="min-width:0;overflow-wrap:anywhere">Task:<br>${esc(dr.title)}</div><div style="flex:none">Difficulty:<br><b style="color:${d.btn[0]}">${d.label}</b></div></div>
      <div style="display:flex;align-items:center;gap:10px;font-size:10px;padding-left:8px">HP ${d.hp}/${d.hp}<div class="bar" style="flex:1;height:8px"><i style="width:100%"></i></div></div>
    </div>
    <div style="margin-top:22px;background:#F0F0F0;border-radius:8px;box-shadow:0 4px 8px rgba(0,0,0,.25);display:flex;align-items:center;gap:10px;padding:10px 14px;font-size:14px"><span style="display:flex;align-items:center;gap:6px">${I.xp(20)}+${d.xp} XP</span><span style="width:1px;height:24px;background:#523C36"></span><span style="display:flex;align-items:center;gap:6px">${I.coins(20)}+${d.gold} Gold</span></div>
    <a href="#" ${A("addToList")} style="margin-top:14px;width:120px;height:26px;background:#F0F0F0;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#210203">Add to list</a>
  </div>
</div>`;
};

/* 1.5 Quest Log */
SCREENS.log = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.quests();
  const d = DIFF[x.diff];
  const hp = hpOf(x);
  const steps = x.steps.map((s, i) => `<button class="step" ${A("toggleStep", i)} role="checkbox" aria-checked="${s.done}"><span style="width:20px;height:20px;border-radius:5px;border:1.5px solid #1E352F;display:flex;align-items:center;justify-content:center;box-sizing:border-box;flex:none;${s.done ? "background:#1E352F;" : ""}">${s.done ? I.tick() : ""}</span><span style="flex:1;${s.done ? "text-decoration:line-through;color:#523C36;" : ""}">${esc(s.label)}</span><span style="font-size:11px;color:#523C36">−${STEP_DAMAGE} HP</span></button>`).join("");
  return `<div class="screen s-log">
  ${header("Header art · quest scroll")}
  ${backBtn(G("battle", { id: x.id }), "Back to battle")}
  <div class="scroll" data-scroll="log" style="position:absolute;left:0;right:0;top:130px;bottom:100px">
  <div style="padding:16px 28px 18px;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;gap:14px;align-items:center">
      <div class="ph" style="width:76px;height:76px;border-radius:8px;flex:none">${esc(creatureOf(x))}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0">
        <h1 class="ttl" style="font-size:19px;overflow-wrap:anywhere">${esc(x.title)}</h1>
        <div style="font-size:12px">Lv. ${d.lv} · <b style="color:${d.color}">${d.label}</b>${x.due ? " · Due " + dueLabel(x.due) : ""}</div>
        <div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1"><i style="width:${pct(hp, d.hp)}%"></i></div><span style="font-size:11px">HP ${hp}/${d.hp}</span></div>
      </div>
    </div>
    <div class="card" style="padding:12px 14px;font-size:13px;line-height:1.5"><b style="font-size:12px;color:#523C36">Description</b><br>${x.desc ? esc(x.desc) : '<span style="color:#523C36">No description.</span>'}</div>
    <div style="display:flex;align-items:center;gap:10px"><div style="flex:1;height:1px;background:#523C36"></div><span class="tag">Steps · each one deals damage</span><div style="flex:1;height:1px;background:#523C36"></div></div>
    <div class="card" style="padding:6px 14px;display:flex;flex-direction:column">
      ${steps}
      <form ${A("addStep")} style="display:flex;gap:8px;padding:6px 0 4px"><input name="step" maxlength="40" placeholder="Add a step" aria-label="New step" style="flex:1;min-width:0;height:32px;border:1.5px solid #CDBFA6;border-radius:6px;padding:0 8px;font:400 13px Montserrat,sans-serif;background:#fff"><button style="height:32px;padding:0 12px;border-radius:6px;border:1.5px solid #1E352F;background:#F0F0F0;font:500 12px Montserrat,sans-serif;color:#1E352F">Add</button></form>
      <div style="font-size:11px;color:#523C36;padding:4px 0 6px">“Complete Task” in battle is always the final blow.</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">
      <button class="btn" ${A("togglePin")} aria-pressed="${!!x.pinned}">${x.pinned ? "Unpin" : "Pin to Home"}</button>
      <a href="#" ${A("editQuest")} class="btn">Edit</a>
      <button class="btn" style="border-color:#B3141A;color:#B3141A" ${A("askDelete")}>Delete</button>
    </div>
    <a href="#" ${G("battle", { id: x.id })} class="btn" style="background:#1E352F;color:#F3EBDD">To Battle</a>
  </div>
  </div>
  ${nav("quests")}
</div>`;
};

/* Small confirm popup, in the style of the Confirm Guild board */
MODALS.confirm = () => {
  const m = modal;
  return `<div class="modal s-m-gconfirm">
  <button class="dim" ${A("closeModal")} aria-label="Cancel"></button>
  <div role="alertdialog" aria-modal="true" aria-label="${esc(m.title)}" style="position:absolute;left:40px;right:40px;top:250px;background:#1E352F;border-radius:10px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:40px;display:flex;align-items:center;justify-content:center;position:relative;color:#F3EBDD;font-size:15px">${esc(m.title)}<a href="#" ${A("closeModal")} aria-label="Close" style="position:absolute;right:6px;top:8px;width:24px;height:24px;background:#F0F0F0;border-radius:4px;display:flex;align-items:center;justify-content:center">${I.x(12)}</a></div>
    <div style="background:#F0F0F0;border-radius:8px;padding:18px 16px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <div style="font-size:13px;line-height:1.5">${m.body}</div>
      <div style="display:flex;gap:10px;align-self:stretch;margin-top:4px">
        <a href="#" ${A("closeModal")} class="btn" style="flex:1">${esc(m.cancel || "Cancel")}</a>
        <a href="#" ${A(m.act, m.arg)} class="btn" style="flex:1;background:${m.danger ? "#B3141A" : "#1E352F"};border-color:${m.danger ? "#B3141A" : "#210203"};color:#F3EBDD">${esc(m.ok)}</a>
      </div>
    </div>
  </div>
</div>`;
};

/* 1.6 Quest Battle */
SCREENS.battle = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.quests();
  if (x.guild) return SCREENS.gbattle();
  const d = DIFF[x.diff];
  const hp = hpOf(x);
  const cs = { easy: [120, 110], medium: [170, 190], hard: [240, 250] }[x.diff];
  return `<div class="screen s-battle">
  <div class="ph" style="height:585px;font-size:12px;position:relative;align-items:flex-start;padding-top:150px">Battle scene<div class="ph${ui.hit ? " hit" : ""}" style="position:absolute;left:50%;top:${500 - cs[1]}px;margin-left:-${cs[0] / 2}px;width:${cs[0]}px;height:${cs[1]}px;border-radius:10px;background:#D6C8AD">${d.size} creature<br>${esc(creatureOf(x))}</div></div>
  ${backBtn(G("quests"), "Back to quests", 76, 24)}
  <div style="position:absolute;top:80px;left:0;right:0;display:flex;justify-content:center"><h1 class="ttl tag" style="font-family:'Libre Baskerville',serif;font-size:22px;padding:6px 26px">Quest Battle</h1></div>
  <div style="position:absolute;top:530px;left:44px;right:44px;height:38px;background:#F0F0F0;border-radius:19px;display:flex;align-items:center;gap:10px;padding:0 14px;box-shadow:0 3px 6px rgba(0,0,0,.2)" role="meter" aria-label="Creature health" aria-valuemin="0" aria-valuemax="${d.hp}" aria-valuenow="${hp}">
    ${I.heart}<span style="font-size:15px">HP ${hp}/${d.hp}</span>${bar(pct(hp, d.hp))}
  </div>
  <div style="display:flex;padding:20px 24px 0">
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;min-width:0">
      <span class="tag">Quest Details</span>
      <div style="align-self:stretch;padding-left:8px"><a href="#" ${G("log", { id: x.id })} class="k" style="display:block;color:#210203;text-decoration:underline;text-decoration-color:#A8967A;text-underline-offset:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b>Task:</b> ${esc(x.title)}</a><div class="k"><b>Difficulty:</b> <span style="color:${d.color}">${d.label}</span></div><div class="k"><b>Due:</b> ${x.due ? dueLabel(x.due, true) : "No due date"}</div></div>
    </div>
    <div style="width:1px;background:#523C36;margin:0 10px"></div>
    <div style="flex:.8;display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="tag">Rewards</span>
      <div style="display:flex;flex-direction:column;gap:10px;font-size:12px;padding-top:4px"><span style="display:flex;align-items:center;gap:8px">${I.xp(22)}+${d.xp} XP</span><span style="display:flex;align-items:center;gap:8px">${I.coins(22)}+${d.gold} Gold</span></div>
    </div>
  </div>
  <a href="#" ${A("completeTask")} class="btn" style="position:absolute;left:96px;right:96px;bottom:34px">Complete Task</a>
</div>`;
};

/* 1.7 Victory (solo and guild) */
SCREENS.victory = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.home();
  const d = DIFF[x.diff];
  const back = x.guild ? G("gquests") : G("quests");
  return `<div class="screen s-victory">
  <div class="ph" style="height:585px;font-size:12px;position:relative;align-items:flex-start;padding-top:150px">Battle scene · defeated creature<div class="ph" style="position:absolute;left:50%;top:400px;margin-left:-90px;width:180px;height:90px;border-radius:10px;opacity:.6;background:#D6C8AD">Defeated ${esc(creatureOf(x))}</div></div>
  <div style="position:absolute;top:80px;left:0;right:0;display:flex;justify-content:center"><h1 class="tag" style="margin:0;font-family:'Libre Baskerville',serif;font-size:22px;font-weight:700;padding:6px 26px">VICTORY!</h1></div>
  <div style="position:absolute;top:530px;left:44px;right:44px;height:38px;background:#F0F0F0;border-radius:19px;display:flex;align-items:center;gap:10px;padding:0 14px;box-shadow:0 3px 6px rgba(0,0,0,.2)">
    ${I.heart}<span style="font-size:15px">HP 0/${d.hp}</span><div class="bar" style="flex:1"></div>
  </div>
  <div class="card" style="margin:22px 34px 0;padding:0 0 ${x.guild ? 12 : 20}px;display:flex;flex-direction:column;align-items:center;gap:${x.guild ? 10 : 16}px">
    <span class="tag" style="margin-top:-10px">Rewards Earned</span>
    <div style="display:flex;align-items:center;gap:20px;font-size:15px"><span style="display:flex;align-items:center;gap:8px">${I.xp(28)}+${d.xp} XP</span><span style="width:1px;height:30px;background:#523C36"></span><span style="display:flex;align-items:center;gap:8px">${I.coins(28)}+${d.gold} Gold</span></div>
    ${x.guild ? `<div style="font-size:11px;color:#523C36">Your guild also earns +${d.xp} Guild XP and +${d.gold} Guild Gold</div>` : ""}
  </div>
  <div style="position:absolute;left:84px;right:84px;bottom:28px;display:flex;flex-direction:column;gap:10px">
    ${x.claimed
      ? `<div class="btn" aria-disabled="true" style="background:#9AA59F;border-color:#9AA59F;color:#1E352F;cursor:default">Rewards Claimed</div>`
      : `<a href="#" ${A("claim")} class="btn" style="background:#1E352F;color:#F3EBDD"><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M1 7l5 5L17 1" stroke="#F3EBDD" stroke-width="2" fill="none"/></svg>Claim Rewards</a>`}
    <a href="#" ${back} class="btn"><svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="#1E352F" stroke-width="1.6" aria-hidden="true"><path d="M10 3C8 1.5 4 1 1 2v12c3-1 7-.5 9 1 2-1.5 6-2 9-1V2c-3-1-7-.5-9 1zM10 3v12"/></svg>View Quests</a>
  </div>
</div>`;
};

/* 1.8 Level Up popup */
MODALS.levelup = () => {
  const p = S.player;
  const need = xpToNext(p.level);
  return `<div class="modal s-m-levelup">
  <div style="position:absolute;inset:0;background:rgba(33,2,3,.55)"></div>
  <div role="dialog" aria-modal="true" aria-label="Level Up" style="position:absolute;left:36px;right:36px;top:150px;background:#1E352F;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="background:#F3EBDD;padding:18px 18px 16px;display:flex;flex-direction:column;align-items:center;gap:10px">
      <h2 style="margin:0;font:700 24px 'Libre Baskerville',serif">Level Up!</h2>
      <div class="ph" style="width:120px;height:130px;clip-path:polygon(50% 0,100% 12%,100% 70%,50% 100%,0 70%,0 12%)">Character<br>crest</div>
      <div style="display:flex;align-items:center;gap:12px;font-size:16px"><span>LV. ${modal.from}</span><svg width="22" height="12" viewBox="0 0 22 12" aria-hidden="true"><path d="M1 6h19M15 1l5 5-5 5" stroke="#210203" stroke-width="1.8" fill="none"/></svg><b>LV. ${modal.to}</b></div>
      <div style="align-self:stretch"><div style="font-size:11px;margin-bottom:4px">${p.xp} / ${need} XP</div><div class="bar"><i style="width:${pct(p.xp, need)}%"></i></div></div>
    </div>
    <div style="padding:16px 18px 18px;display:flex;flex-direction:column;gap:12px">
      <div class="card" style="padding:12px 14px;display:flex;gap:12px;align-items:center"><div class="ph" style="width:40px;height:40px;border-radius:8px;flex:none"></div><div style="font-size:12px;line-height:1.45"><b>Ability unlocked</b><br>[ABILITY NAME] · [what it does]</div></div>
      <a href="#" ${G("home")} class="btn">Continue</a>
      <a href="#" ${G("profile")} style="color:#F3EBDD;font-size:13px;text-align:center;text-decoration:underline">View Profile</a>
    </div>
  </div>
</div>`;
};

/* ---------- Guild ---------- */

SCREENS.guild = () => (S.guild ? SCREENS.ghub() : SCREENS.gempty());

/* 2.1 Guild — no guild yet */
SCREENS.gempty = () => `<div class="screen s-gempty">
  ${header("Header art · guild hall")}
  <div style="padding:30px 32px 0;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center">
    <div class="ph" style="width:150px;height:190px;clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%)">Empty guild banner</div>
    <h1 class="ttl" style="font-size:22px">No guild yet</h1>
    <p style="margin:0;font-size:13px;line-height:1.55;color:#523C36">Team up with family and friends. Guild quests need everyone's part to defeat the creature.</p>
    <a href="#" ${A("newGuild")} class="btn" style="align-self:stretch;background:#1E352F;color:#F3EBDD;margin-top:6px">Create a Guild</a>
    <form class="card" ${A("joinGuild")} style="align-self:stretch;padding:12px;display:flex;flex-direction:column;gap:8px;text-align:left">
      <label for="code" style="font-size:12px;font-weight:600;color:#523C36">Have an invite code?</label>
      <div style="display:flex;gap:8px"><input id="code" name="code" placeholder="e.g. SLAY-4821" autocomplete="off" style="flex:1;height:40px;border:1.5px solid ${ui.joinErr ? "#B3141A" : "#CDBFA6"};border-radius:8px;padding:0 10px;font:400 14px Montserrat,sans-serif;background:#fff;min-width:0"><button class="btn" style="height:40px;padding:0 16px">Join</button></div>
      ${ui.joinErr ? `<div class="err">No guild has that code. The sample guild's code is ${SAMPLE_CODE}.</div>` : ""}
    </form>
  </div>
  ${nav("guild")}
</div>`;

/* 2.2 Create Guild (also Edit guild details) */
SCREENS.gcreate = () => {
  const dr = draft;
  const edit = dr.mode === "edit";
  return `<div class="screen s-gcreate">
  ${header("Header art · guild hall")}
  ${backBtn(edit ? G("guild") : G("gempty"), "Back")}
  <div style="padding:22px 32px 0;display:flex;flex-direction:column;gap:16px">
    <h1 style="margin:0;font:400 21px 'Libre Baskerville',serif;text-align:center">${edit ? "Edit Guild" : "Found a Guild"}</h1>
    <div style="background:#1E352F;border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:12px">
      <label style="display:flex;align-items:center;justify-content:space-between"><span class="lb">Guild Name</span><input class="in" style="height:32px" placeholder="e.g. Procrastination Slayers" maxlength="32" value="${esc(dr.name)}" data-field="name"></label>
      ${dr.err ? `<div class="err" style="color:#FFB3B3;margin:-6px 0 0 96px">Give your guild a name</div>` : ""}
      <label style="display:flex;align-items:flex-start;justify-content:space-between"><span class="lb">Description (Optional)</span><textarea class="in" style="height:64px;resize:none" maxlength="120" data-field="desc">${esc(dr.desc)}</textarea></label>
    </div>
    <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:10px">
      <div style="font-size:12px;font-weight:600;color:#523C36">Choose a banner</div>
      <div style="display:flex;gap:10px" role="radiogroup" aria-label="Banner">
        ${[1, 2, 3, 4].map((n) => `<button class="bn" ${A("pickBanner", n)} role="radio" aria-label="Banner ${n}" aria-checked="${n === dr.banner}"><div class="ph" style="height:84px;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);${n === dr.banner ? "background:#4FB286;border-color:#1E352F;color:#10261F;" : ""}">${n}</div></button>`).join("")}
      </div>
    </div>
  </div>
  <a href="#" ${A(edit ? "saveGuild" : "createGuild")} class="btn" style="position:absolute;left:32px;right:32px;bottom:136px">${edit ? "Save" : "Create Guild"}</a>
  ${nav("guild", modal && modal.type === "gconfirm")}
</div>`;
};

/* 2.3 Confirm guild */
MODALS.gconfirm = () => `<div class="modal s-m-gconfirm">
  <div style="position:absolute;inset:0;background:rgba(33,2,3,.5)"></div>
  <div role="dialog" aria-modal="true" aria-label="Confirm guild creation" style="position:absolute;left:40px;right:40px;top:210px;background:#1E352F;border-radius:10px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:40px;display:flex;align-items:center;justify-content:center;position:relative;color:#F3EBDD;font-size:15px">Create Guild?<a href="#" ${A("closeModal")} aria-label="Close" style="position:absolute;right:6px;top:8px;width:24px;height:24px;background:#F0F0F0;border-radius:4px;display:flex;align-items:center;justify-content:center">${I.x(12)}</a></div>
    <div style="background:#F0F0F0;border-radius:8px;padding:18px 16px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center">
      <div class="ph" style="width:70px;height:96px;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);background:#4FB286;color:#10261F">Banner ${draft.banner}</div>
      <div style="font:400 17px 'Libre Baskerville',serif;overflow-wrap:anywhere">${esc(draft.name)}</div>
      ${draft.desc ? `<div style="font-size:12px;color:#523C36;line-height:1.5;overflow-wrap:anywhere">${esc(draft.desc)}</div>` : ""}
      <div style="font-size:12px">You'll be the <b>Guild Leader</b>.</div>
      <div style="display:flex;gap:10px;align-self:stretch;margin-top:4px">
        <a href="#" ${A("closeModal")} class="btn" style="flex:1">No, edit</a>
        <a href="#" ${A("confirmGuild")} class="btn" style="flex:1;background:#1E352F;color:#F3EBDD">Yes, create</a>
      </div>
    </div>
  </div>
</div>`;

/* 2.4 Invite family & friends */
SCREENS.gcode = () => {
  const g = S.guild;
  if (!g) return SCREENS.gempty();
  return `<div class="screen s-gcode">
  ${header("Header art · guild hall")}
  <div style="padding:20px 30px 0;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;gap:14px;align-items:center">
      <div class="ph" style="width:56px;height:78px;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);flex:none">Banner ${g.banner}</div>
      <div style="min-width:0"><h1 style="margin:0;font:400 20px 'Libre Baskerville',serif">Guild founded!</h1><div style="font-size:12px;color:#523C36;margin-top:4px;overflow-wrap:anywhere">${esc(g.name)} · Lv. ${g.level}</div></div>
    </div>
    <div class="card" style="padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="tag" style="margin-top:-24px">Invitation Code</span>
      <div style="font:700 26px Montserrat,sans-serif;letter-spacing:.12em">${g.code}</div>
      <div style="display:flex;gap:10px;align-self:stretch">
        <button class="btn" style="flex:1" ${A("copyCode")}>${ui.copied ? "Copied ✓" : "Copy code"}</button>
        <button class="btn" style="flex:1" ${A("shareCode")}>Share link</button>
      </div>
    </div>
    ${inviteCard(g, "Invite family &amp; friends")}
    <a href="#" ${G("guild")} class="btn" style="background:#1E352F;color:#F3EBDD">Go to Guild Dashboard</a>
  </div>
  ${nav("guild")}
</div>`;
};
function inviteCard(g, title) {
  return `<form class="card" ${A("sendInvite")} style="padding:12px 14px;display:flex;flex-direction:column;gap:10px">
      <label for="who" style="font-size:12px;font-weight:600;color:#523C36">${title}</label>
      <div style="display:flex;gap:8px"><input id="who" name="who" placeholder="Email or username" autocomplete="off" style="flex:1;min-width:0;height:40px;border:1.5px solid #CDBFA6;border-radius:8px;padding:0 10px;font:400 14px Montserrat,sans-serif;background:#fff"><button class="btn" style="height:40px;padding:0 14px;background:#1E352F;color:#F3EBDD">Send</button></div>
      ${g.invites.length ? `<div style="font-size:12px;display:flex;flex-direction:column;gap:6px">${g.invites.slice(0, 3).map((v) => `<div style="display:flex;justify-content:space-between;gap:8px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(v.who)}</span><span style="color:#523C36">Pending</span></div>`).join("")}</div>` : ""}
    </form>`;
}

/* 2.5 Guild Dashboard */
SCREENS.ghub = () => {
  const g = S.guild;
  if (!g) return SCREENS.gempty();
  const need = guildXpToNext(g.level);
  return `<div class="screen s-ghub">
  ${header("Header art · guild hall banners")}
  <div style="padding:8px 26px 0;display:flex;flex-direction:column;gap:16px">
    <div style="display:flex;gap:16px">
      <div class="ph" style="width:104px;height:160px;clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,0 82%);flex:none">Guild banner ${g.banner}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:8px;padding-top:12px;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><h1 style="margin:0;font:400 17px/1.1 'Libre Baskerville',serif;overflow-wrap:anywhere">${esc(g.name)}</h1><button ${A("guildSettings")} aria-label="Guild settings" style="width:32px;height:32px;border-radius:50%;border:1.5px solid #210203;background:#F0F0F0;flex:none;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 4px rgba(33,2,3,.2)"><svg width="16" height="16" viewBox="0 0 24 24" fill="#210203" aria-hidden="true"><path d="M10 1h4l.6 3 2.4 1 2.6-1.7 2.8 2.8L20.7 8.7l1 2.4 3 .6v4l-3 .6-1 2.4 1.7 2.6-2.8 2.8-2.6-1.7-2.4 1-.6 3h-4l-.6-3-2.4-1-2.6 1.7-2.8-2.8 1.7-2.6-1-2.4-3-.6v-4l3-.6 1-2.4L1.6 6.1l2.8-2.8L7 5l2.4-1z"/><circle cx="12" cy="13" r="3.5" fill="#F0F0F0"/></svg></button></div>
        <div style="font-size:12px;display:flex;align-items:center;gap:6px">${I.people(16, 12)}${g.members.length} Member${g.members.length === 1 ? "" : "s"}</div>
        <div style="font-size:12px;line-height:1.25;overflow-wrap:anywhere">${esc(g.desc)}</div>
        <div style="align-self:center;margin-top:4px">${divPair(60)}</div>
      </div>
    </div>
    <div style="position:relative;margin-left:8px;background:#F7F1E6;border-radius:10px;box-shadow:0 4px 8px rgba(33,2,3,.18);height:62px;display:flex;align-items:center;padding:0 16px 0 82px">
      <div class="ph" style="position:absolute;left:4px;top:-12px;width:70px;height:84px;clip-path:polygon(0 8%,50% 0,100% 8%,100% 62%,50% 100%,0 62%)">Lv. ${g.level}</div>
      <div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline;font-size:15px;margin-bottom:8px">Guild Level<span style="font-size:11px">${g.xp} / ${need} XP</span></div><div class="bar"><i style="width:${pct(g.xp, need)}%"></i></div></div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:6px">
      <a href="#" ${G("gquests")} class="card tile">${I.swords(26)}Guild Quests</a>
      <a href="#" ${G("members")} class="card tile">${I.people(30, 24)}Members</a>
      <a href="#" ${G("invites")} class="card tile"><svg width="28" height="28" viewBox="0 0 24 24" fill="#210203" aria-hidden="true"><path d="M1.5 5h21v14h-21z"/><path d="M2 6l10 7 10-7" fill="none" stroke="#F0F0F0" stroke-width="1.8"/></svg>Invites</a>
    </div>
    <div style="background:#F7F1E6;border-radius:10px;box-shadow:0 4px 8px rgba(33,2,3,.18);padding:14px 16px;margin-top:6px">
      <div style="font-size:14px;margin-bottom:10px;display:flex;align-items:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>Guild Progress</div>
      <div style="display:flex;align-items:center"><div style="flex:1;text-align:center;font-size:11px;display:flex;flex-direction:column;align-items:center;gap:4px">${I.swords(24)}<b>${fmt(g.completed)}</b>Quests Completed</div><div style="width:1px;height:62px;background:#523C36"></div><div style="flex:1;text-align:center;font-size:11px;display:flex;flex-direction:column;align-items:center;gap:4px">${I.coins(24)}<b>${fmt(g.gold)}</b>Guild Gold</div></div>
    </div>
  </div>
  ${nav("guild")}
</div>`;
};

/* Guild settings sheet (opened by the gear) */
MODALS.gsettings = () => `<div class="modal s-m-memopt">
  <button class="dim" ${A("closeModal")} aria-label="Close"></button>
  <div role="dialog" aria-modal="true" aria-label="Guild settings" style="position:absolute;left:0;right:0;bottom:0;background:#F3EBDD;border-radius:20px 20px 0 0;padding:12px 26px 30px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
    <div style="width:44px;height:5px;border-radius:3px;background:#A8967A;align-self:center"></div>
    <div style="font:400 19px 'Libre Baskerville',serif;text-align:center">Guild Settings</div>
    <a href="#" ${A("editGuild")} class="btn">Edit name, description &amp; banner</a>
    <a href="#" ${G("invites")} class="btn">Invitation code</a>
    <a href="#" ${A("askLeave")} class="btn" style="border-color:#B3141A;color:#B3141A">Leave guild</a>
  </div>
</div>`;

/* 2.6 Guild Quests */
SCREENS.gquests = () => {
  if (!S.guild) return SCREENS.gempty();
  const tab = ui.gtab || "active";
  const filter = ui.filter || "all";
  let list = S.quests.filter((x) => x.guild && (tab === "active" ? x.status === "active" : x.status === "done"));
  if (filter !== "all") list = list.filter((x) => x.diff === filter);
  const cards = list.map((x) => {
    const d = DIFF[x.diff];
    const done = x.party.filter((m) => m.done).length;
    const to = x.status === "done" ? (x.claimed ? "" : G("victory", { id: x.id })) : G("battle", { id: x.id });
    const tagName = to ? "a" : "div";
    return `<${tagName} ${to ? `href="#" ${to}` : ""} class="card qc"${x.claimed ? ' style="opacity:.6"' : ""}><div class="ph" style="width:84px;height:84px;border-radius:8px${x.status === "done" ? ";opacity:.6" : ""}">${x.status === "done" ? "Defeated" : d.size + " guild creature"}<br>${esc(creatureOf(x))}</div><div style="flex:1;display:flex;flex-direction:column;gap:5px;min-width:0"><div style="font-size:15px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.title)}</div><div style="font-size:11px">${d.label}${x.status === "done" ? (x.claimed ? " · Rewards claimed" : "") : ""}</div>${x.status === "done" && !x.claimed ? `<div><span class="claim" style="display:inline-block;background:#4FB286;color:#10261F;font-size:11px;font-weight:600;padding:3px 8px;border-radius:4px">Claim rewards</span></div>` : `<div style="display:flex;align-items:center;gap:8px"><span style="font-size:11px;display:flex;align-items:center;gap:4px">${I.people(14, 11)}${done}/${x.party.length}</span>${bar(pct(done, x.party.length))}</div>`}</div>${to ? I.chev : ""}</${tagName}>`;
  }).join("") || `<div style="padding:22px;border:1.5px dashed #A8967A;border-radius:10px;text-align:center;font-size:12px;line-height:1.5;color:#523C36">${tab === "active" ? "No guild quests right now.<br>Tap <b>+</b> to start one for the party." : "No defeated guild creatures yet."}</div>`;
  return `<div class="screen s-gquests">
  ${header("Header art · guild hall")}
  <div style="padding:22px 28px 0;display:flex;flex-direction:column;gap:16px">
    <div class="seg"><a href="#" ${G("quests")}>My Quests</a><span class="on">Guild Quests</span></div>
    <div style="display:flex;justify-content:space-between">${filterChip(filter)}<div style="display:flex;gap:10px">${tab === "active" ? '<span class="chip on">Active</span>' : `<a href="#" ${A("gtab", "active")} class="chip">Active</a>`}${tab === "done" ? '<span class="chip on">Completed</span>' : `<a href="#" ${A("gtab", "done")} class="chip">Completed</a>`}</div></div>
  </div>
  <div class="scroll" data-scroll="gq" style="position:absolute;left:0;right:0;top:238px;bottom:100px;padding:16px 28px 90px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px">${cards}</div>
  <a href="#" ${A("newQuest", "guild")} aria-label="Create guild quest" style="position:absolute;right:22px;bottom:122px;width:56px;height:56px;border-radius:50%;background:#1E352F;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 8px rgba(33,2,3,.3);z-index:3">${I.plus}</a>
  ${nav("guild")}
</div>`;
};

/* 2.7 Guild Quest Battle */
const memberName = (id) => { if (id === "you") return `You (${esc(S.player.name)})`; const m = S.guild && S.guild.members.find((x) => x.id === id); return m ? esc(m.name.split(" ")[0]) : "Former member"; };
SCREENS.gbattle = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.gquests();
  const d = DIFF[x.diff];
  const hp = hpOf(x);
  const me = x.party.find((m) => m.id === "you");
  const left = x.party.filter((m) => !m.done).length;
  const cs = { easy: [110, 120], medium: [150, 160], hard: [210, 220] }[x.diff];
  return `<div class="screen s-gbattle">
  <div class="ph" style="height:440px;font-size:12px;position:relative;align-items:flex-start;padding-top:120px">Battle scene · guild creature<div class="ph${ui.hit ? " hit" : ""}" style="position:absolute;left:50%;top:${370 - cs[1]}px;margin-left:-${cs[0] / 2}px;width:${cs[0]}px;height:${cs[1]}px;border-radius:10px;background:#D6C8AD">${d.size} guild creature<br>${esc(creatureOf(x))}</div></div>
  ${backBtn(G("gquests"), "Back to guild quests", 60, 24)}
  <div style="position:absolute;top:64px;left:0;right:0;display:flex;justify-content:center;pointer-events:none"><h1 class="tag" style="margin:0;font-family:'Libre Baskerville',serif;font-size:20px;font-weight:700;padding:6px 26px">Guild Battle</h1></div>
  <div style="position:absolute;top:386px;left:44px;right:44px;height:38px;background:#F0F0F0;border-radius:19px;display:flex;align-items:center;gap:10px;padding:0 14px;box-shadow:0 3px 6px rgba(0,0,0,.2)" role="meter" aria-label="Creature health" aria-valuemin="0" aria-valuemax="${d.hp}" aria-valuenow="${hp}">
    ${I.heart}<span style="font-size:15px">HP ${hp}/${d.hp}</span>${bar(pct(hp, d.hp))}
  </div>
  <div style="padding:18px 26px 0;display:flex;flex-direction:column;gap:10px">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><div style="font:400 16px 'Libre Baskerville',serif;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.title)}</div><span style="font-size:11px;color:${d.color};font-weight:600;flex:none">${d.label} · +${d.xp} XP · +${d.gold} Gold</span></div>
    <div class="card" style="padding:8px 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:12px">
      ${x.party.map((m) => `<div class="m"${m.id === "you" ? ' style="font-weight:700"' : ""}><span class="ck"${m.done ? "" : ' style="background:#F0F0F0;border:1.5px solid #1E352F;box-sizing:border-box"'}>${m.done ? I.tick(10, 8) : ""}</span>${memberName(m.id)}</div>`).join("")}
    </div>
    <div style="font-size:11px;color:#523C36;text-align:center">${me.done ? `Your part is done. Waiting on ${left} member${left === 1 ? "" : "s"}.` : left === 1 ? "Your part is the final blow. The creature falls when every member is done." : `Each part deals damage. The creature falls when every member is done.`}</div>
    ${me.done && left ? `<button ${A("nudge")} style="align-self:center;border:0;background:none;font:500 12px Montserrat,sans-serif;color:#1E352F;text-decoration:underline;padding:4px">Prototype: teammates finish their parts</button>` : ""}
  </div>
  ${me.done
    ? `<div class="btn" aria-disabled="true" style="position:absolute;left:80px;right:80px;bottom:34px;background:#9AA59F;border-color:#9AA59F;color:#1E352F;cursor:default">Your part is done</div>`
    : `<a href="#" ${A("completePart")} class="btn" style="position:absolute;left:80px;right:80px;bottom:34px;background:#1E352F;color:#F3EBDD">Complete My Part</a>`}
</div>`;
};

/* 2.8 Members */
SCREENS.members = () => {
  const g = S.guild;
  if (!g) return SCREENS.gempty();
  const online = g.members.filter((m) => m.online).length;
  const cards = g.members.filter((m) => !m.you).concat(g.members.filter((m) => m.you)).map((m) => `<div class="card mem"><div class="ph" style="width:92px;height:84px;margin:-6px 0 0 -8px;flex:none">Portrait</div><div style="flex:1;min-width:0"><div class="nm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.you ? S.player.name : m.name)}${m.you ? ' <span style="font:500 11px Montserrat,sans-serif">(You)</span>' : ""}</div><div class="sub">${esc(m.cls)}<br>Lv.${m.you ? S.player.level : m.lv}</div></div><a href="#" ${A("memberOptions", m.id)} class="dots" aria-label="Options for ${esc(m.you ? "yourself" : m.name.split(" ")[0])}">${I.dots}</a></div>`).join("");
  return `<div class="screen s-members">
  ${header("Header art · guild hall")}
  ${backBtn(G("guild"), "Back to guild")}
  <div style="padding:18px 24px 0">
    <div class="card" style="height:86px;display:flex;align-items:center;gap:12px;padding:0 14px">
      <div class="ph" style="width:56px;height:88px;margin-top:-8px;clip-path:polygon(0 0,100% 0,100% 80%,50% 100%,0 80%);flex:none">Banner</div>
      <div style="flex:1;min-width:0"><div class="nm" style="font-size:17px;overflow-wrap:anywhere">${esc(g.name)}</div><div class="sub">Lv. ${g.level}</div></div>
      <div class="sub" style="align-self:flex-end;padding-bottom:12px;display:flex;align-items:center;gap:4px">${I.people(14, 11)}Online ${online}/${g.members.length}</div>
    </div>
  </div>
  <div class="scroll" data-scroll="members" style="position:absolute;left:0;right:0;top:236px;bottom:186px;padding:10px 24px 12px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">${cards}</div>
  <div style="position:absolute;left:24px;right:24px;bottom:122px;display:flex;gap:16px">
    <a href="#" ${G("invites")} class="btn" style="flex:1">Invite Members</a>
    <a href="#" ${A("memberOptions", (g.members.find((m) => !m.you) || g.members[0]).id)} class="btn" style="flex:1">Manage Roles</a>
  </div>
  ${nav("guild")}
</div>`;
};

/* 2.9 Member options / roles */
MODALS.memopt = () => {
  const g = S.guild;
  const m = g.members.find((x) => x.id === modal.id);
  if (!m) return "";
  const cur = modal.role;
  const roles = ROLES.map(([name, desc]) => `<button class="role" style="${name === cur ? "border-color:#1E352F;" : ""}" role="radio" aria-checked="${name === cur}" ${A("pickRole", name)}><span style="width:18px;height:18px;border-radius:50%;flex:none;box-sizing:border-box;border:2px solid #1E352F;${name === cur ? "background:#1E352F;box-shadow:inset 0 0 0 3px #F0F0F0;" : ""}"></span><span style="flex:1">${name}<br><span style="font-size:11px;font-weight:400;color:#523C36">${desc}</span></span></button>`).join("");
  return `<div class="modal s-m-memopt">
  <button class="dim" ${A("closeModal")} aria-label="Close"></button>
  <div role="dialog" aria-modal="true" aria-label="Member options" style="position:absolute;left:0;right:0;bottom:0;height:610px;background:#F3EBDD;border-radius:20px 20px 0 0;padding:12px 26px 0;box-sizing:border-box;display:flex;flex-direction:column;gap:14px">
    <div style="width:44px;height:5px;border-radius:3px;background:#A8967A;align-self:center"></div>
    <div style="display:flex;gap:14px;align-items:center">
      <div class="ph" style="width:76px;height:76px;border-radius:50%;flex:none">Portrait</div>
      <div style="min-width:0"><div style="font:400 19px 'Libre Baskerville',serif">${esc(m.you ? S.player.name + " (You)" : m.name)}</div><div style="font-size:12px;margin-top:4px">${esc(m.cls)} · Lv. ${m.you ? S.player.level : m.lv} · ${m.online ? "Online" : "Offline"}</div></div>
    </div>
    <div style="font-size:12px;font-weight:600;color:#523C36">Guild role</div>
    <div style="display:flex;flex-direction:column;gap:8px" role="radiogroup" aria-label="Guild role">${roles}</div>
    <div style="font-size:11px;color:${modal.err ? "#B3141A" : "#523C36"};${modal.err ? "font-weight:600;" : ""}">A guild always keeps at least one Guild Leader.</div>
    <div style="display:flex;gap:10px">
      ${m.you ? `<a href="#" ${A("askLeave")} class="btn" style="flex:1;border-color:#B3141A;color:#B3141A">Leave guild</a>` : `<button class="btn" style="flex:1;border-color:#B3141A;color:#B3141A" ${A("askRemove", m.id)}>Remove from guild</button>`}
      <a href="#" ${A("saveRole")} class="btn" style="flex:1;background:#1E352F;color:#F3EBDD">Save</a>
    </div>
  </div>
</div>`;
};

/* 2.10 Invites */
SCREENS.invites = () => {
  const g = S.guild;
  if (!g) return SCREENS.gempty();
  const rows = g.invites.map((v, i) => `<div class="row"${i === g.invites.length - 1 ? ' style="border-bottom:0"' : ""}><div class="ph" style="width:32px;height:32px;border-radius:50%;padding:0;flex:none"></div><div style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(v.who)}<br><span style="font-size:11px;color:#523C36">${esc(v.sent)}</span></div><button class="sm" ${A("resend", i)}>Resend</button><button class="sm" ${A("cancelInvite", i)} aria-label="Cancel invite to ${esc(v.who)}">✕</button></div>`).join("");
  return `<div class="screen s-invites">
  ${header("Header art · guild hall")}
  ${backBtn(G("guild"), "Back to guild")}
  <div class="scroll" data-scroll="invites" style="position:absolute;left:0;right:0;top:130px;bottom:100px">
  <div style="padding:20px 26px 20px;display:flex;flex-direction:column;gap:22px">
    <h1 style="margin:0;font:400 21px 'Libre Baskerville',serif;text-align:center">Invites</h1>
    <div class="card" style="padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px">
      <span class="tag" style="margin-top:-24px">Invitation Code</span>
      <div style="font:700 24px Montserrat,sans-serif;letter-spacing:.12em">${g.code}</div>
      <div style="display:flex;gap:10px;align-self:stretch"><button class="btn" style="flex:1" ${A("copyCode")}>${ui.copied ? "Copied ✓" : "Copy code"}</button><button class="btn" style="flex:1;background:#1E352F;color:#F3EBDD" ${A("showEmail")}>Invite by email</button></div>
      ${ui.email ? `<form ${A("sendInvite")} style="display:flex;gap:8px;align-self:stretch"><input name="who" autofocus placeholder="Email or username" aria-label="Email or username" autocomplete="off" style="flex:1;min-width:0;height:40px;border:1.5px solid #CDBFA6;border-radius:8px;padding:0 10px;font:400 14px Montserrat,sans-serif;background:#fff"><button class="btn" style="height:40px;padding:0 14px">Send</button></form>` : ""}
    </div>
    <div class="card" style="padding:4px 14px 8px">
      <div style="font-size:12px;font-weight:600;color:#523C36;padding:10px 0 4px">Pending invitations · ${g.invites.length}</div>
      ${rows || '<div style="font-size:12px;color:#523C36;padding:8px 0 6px">No pending invitations.</div>'}
    </div>
  </div>
  </div>
  ${nav("guild")}
</div>`;
};

/* ---------- Shop ---------- */

/* 3.1 Shop */
SCREENS.shop = () => {
  const p = S.player;
  const cards = SHOP_SKINS.map((id) => {
    const s = skin(id);
    const owned = p.owned.includes(id);
    const act = owned ? G("customize", { sel: id }) : A("buy", id);
    return `<div class="sk"${owned ? ' style="opacity:.6"' : ""}><a href="#" ${act} aria-label="${s.name}, ${owned ? "owned" : fmt(s.price) + " gold"}" style="position:absolute;inset:0;z-index:1"></a><div class="ph" style="height:110px">Skin art<br>${s.name}</div><a href="#" ${G("preview", { id })} class="eye" aria-label="Preview ${s.name}"><svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 4s2-3 5-3 5 3 5 3-2 3-5 3-5-3-5-3z" fill="none" stroke="#210203"/><circle cx="6" cy="4" r="1.3"/></svg></a><span class="pr">${owned ? (p.skin === id ? "Equipped" : "Owned") : fmt(s.price) + ' <span class="coin"></span>'}</span></div>`;
  }).join("");
  return `<div class="screen s-shop">
  ${header("Header art · apothecary shelves")}
  <div style="display:flex;justify-content:center;gap:12px;padding:12px 0 14px"><span class="pill"><span class="sr">Gold:</span>${fmt(p.gold)} <span class="coin"></span></span><span class="pill"><span class="sr">Gems:</span>${fmt(p.gems)} <span class="coin" style="background:#8E5BD6;border-radius:2px;transform:rotate(45deg);width:10px;height:10px"></span></span></div>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 30px;padding:0 42px">${cards}</div>
  ${nav("shop")}
</div>`;
};

/* 3.2 Skin preview */
SCREENS.preview = () => {
  const s = skin(route.p.id);
  const owned = S.player.owned.includes(s.id);
  return `<div class="screen s-preview">
  ${header("Header art · apothecary shelves")}
  <a href="#" ${G("shop")} aria-label="Close preview" style="position:absolute;right:18px;top:150px;width:34px;height:34px;border-radius:50%;border:1.5px solid #210203;background:#F0F0F0;display:flex;align-items:center;justify-content:center;z-index:2">${I.x(12)}</a>
  <div style="padding:30px 40px 0;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
    <div class="ph" style="width:260px;height:270px;border-radius:12px;font-size:12px">Full skin art<br>(on your character)</div>
    <h1 style="margin:0;font:400 22px 'Libre Baskerville',serif">${s.name}</h1>
    <div style="font-size:13px;color:#523C36">Cosmetic skin · changes how your adventurer looks</div>
    <div style="display:flex;align-items:center;gap:6px;font-size:16px;font-weight:600">${owned ? "Owned" : fmt(s.price) + ' <span class="coin"></span>'}</div>
  </div>
  <div style="position:absolute;left:40px;right:40px;bottom:130px;display:flex;flex-direction:column;gap:10px">
    ${owned ? `<a href="#" ${G("customize", { sel: s.id })} class="btn" style="background:#1E352F;color:#F3EBDD">Equip in Customize</a>` : `<a href="#" ${A("buy", s.id)} class="btn" style="background:#1E352F;color:#F3EBDD">Buy Skin</a>`}
    <a href="#" ${G("shop")} class="btn">Back to Shop</a>
  </div>
  ${nav("shop", !!modal)}
</div>`;
};

/* 3.3 Buy Skin — enough gold */
MODALS.buy = () => {
  const s = skin(modal.id);
  return `<div class="modal s-m-buy">
  <button class="dim" ${A("closeModal")} aria-label="Close"></button>
  <div role="dialog" aria-modal="true" aria-label="Buy Skin" style="position:absolute;left:66px;right:66px;top:300px;background:#1E352F;border-radius:8px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:36px;display:flex;align-items:center;justify-content:center;position:relative;color:#F3EBDD;font-size:15px">Buy Skin!<a href="#" ${A("closeModal")} aria-label="Close" style="position:absolute;right:6px;top:7px;width:22px;height:22px;background:#F0F0F0;border-radius:4px;display:flex;align-items:center;justify-content:center">${I.x(10)}</a></div>
    <div style="background:#F0F0F0;border-radius:6px;padding:20px 14px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <div style="font-size:12px">Do you want to get ${s.name}?</div>
      <a href="#" ${A("confirmBuy", s.id)} style="display:flex;align-items:center;gap:8px;height:40px;padding:0 16px;border:1.5px solid #210203;border-radius:8px;font-size:16px;color:#210203">${fmt(s.price)} <span class="coin"></span></a>
    </div>
  </div>
</div>`;
};

/* 3.4 Buy Skin — not enough gold */
MODALS.nogold = () => {
  const s = skin(modal.id);
  const have = S.player.gold;
  const hard = DIFF.hard.gold;
  return `<div class="modal s-m-nogold">
  <button class="dim" ${A("closeModal")} aria-label="Close"></button>
  <div role="dialog" aria-modal="true" aria-label="Not enough gold" style="position:absolute;left:50px;right:50px;top:270px;background:#1E352F;border-radius:8px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:36px;display:flex;align-items:center;justify-content:center;position:relative;color:#F3EBDD;font-size:15px">Not enough gold<a href="#" ${A("closeModal")} aria-label="Close" style="position:absolute;right:6px;top:7px;width:22px;height:22px;background:#F0F0F0;border-radius:4px;display:flex;align-items:center;justify-content:center">${I.x(10)}</a></div>
    <div style="background:#F0F0F0;border-radius:6px;padding:16px;display:flex;flex-direction:column;gap:12px;text-align:center">
      <div style="font-size:13px">${s.name} costs <b>${fmt(s.price)}</b> gold.</div>
      <div><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px"><span>You have ${fmt(have)}</span><span>${fmt(s.price - have)} to go</span></div><div class="bar"><i style="width:${pct(have, s.price)}%"></i></div></div>
      <div style="font-size:12px;color:#523C36;line-height:1.5">Defeat creatures to earn gold. A Hard quest pays about ${hard}.</div>
      <a href="#" ${G("quests")} style="display:flex;align-items:center;justify-content:center;height:44px;border-radius:8px;background:#1E352F;color:#F3EBDD;font-size:14px">Go to Quests</a>
      <a href="#" ${A("closeModal")} style="font-size:13px;text-decoration:underline">Keep browsing</a>
    </div>
  </div>
</div>`;
};

/* 3.5 Skin unlocked */
MODALS.unlocked = () => {
  const s = skin(modal.id);
  return `<div class="modal s-m-unlocked">
  <div style="position:absolute;inset:0;background:rgba(33,2,3,.5)"></div>
  <div role="dialog" aria-modal="true" aria-label="Skin unlocked" style="position:absolute;left:46px;right:46px;top:190px;background:#1E352F;border-radius:10px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:40px;display:flex;align-items:center;justify-content:center;color:#F3EBDD;font:700 17px 'Libre Baskerville',serif">Skin Unlocked!</div>
    <div style="background:#F0F0F0;border-radius:8px;padding:18px 16px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
      <div class="ph" style="width:180px;height:190px;border-radius:10px">Skin art</div>
      <div style="font:400 18px 'Libre Baskerville',serif">${s.name}</div>
      <a href="#" ${A("equipNow", s.id)} class="btn" style="align-self:stretch;background:#1E352F;color:#F3EBDD">Equip Now</a>
      <a href="#" ${G("shop")} class="btn" style="align-self:stretch">Back to Shop</a>
    </div>
  </div>
</div>`;
};

/* ---------- Profile ---------- */

/* 4.1 Profile */
SCREENS.profile = () => {
  const p = S.player;
  const need = xpToNext(p.level);
  const st = S.stats;
  const max = Math.max(S.statMax, st.discipline, st.focus, st.consistency, st.motivation);
  const row = (icon, label, v) => `<div class="st">${icon}<span style="width:78px">${label}</span><div class="bar" style="flex:1"><i style="width:${pct(v, max)}%"></i></div><b style="width:18px">${v}</b></div>`;
  return `<div class="screen s-profile">
  ${header("Header art · study &amp; lantern")}
  <div style="padding:8px 26px 0;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;gap:16px;align-items:center">
      <div class="ph" style="width:120px;height:134px;clip-path:polygon(50% 0,100% 12%,100% 70%,50% 100%,0 70%,0 12%);flex:none">Character crest<br>${skin(p.skin).name}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:6px;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h1 style="margin:0;font:400 ${p.name.length > 8 ? 20 : 26}px 'Libre Baskerville',serif;overflow-wrap:anywhere">${esc(p.name)}</h1><a href="#" ${G("settings")} aria-label="Settings" style="width:32px;height:32px;border-radius:50%;border:1.5px solid #210203;background:#F0F0F0;display:flex;align-items:center;justify-content:center;flex:none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg></a></div>
        <div style="width:120px">${divPair(56)}</div><div style="font-size:12px">LV. ${p.level} Adventurer</div>
        <div style="font-size:11px">${p.xp} / ${need} XP</div><div class="bar"><i style="width:${pct(p.xp, need)}%"></i></div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px">
      <a href="#" ${G("completed")} class="card tile">${I.swords(22)}<b>${fmt(p.lifetime)}</b>Quests</a>
      <a href="#" ${G("guild")} class="card tile">${I.people(24, 19)}<b>${S.guild ? 1 : 0}</b>Guilds</a>
      <a href="#" ${G("shop")} class="card tile">${I.coins(22)}<b>${fmt(p.gold)}</b>Gold</a>
    </div>
    <div class="card" style="padding:12px 16px 8px">
      <div style="font:400 15px 'Libre Baskerville',serif;text-align:center;margin-bottom:6px">Adventurer Stats</div>
      ${row('<svg width="18" height="18" viewBox="0 0 20 18" fill="#210203" aria-hidden="true"><path d="M10 17L2 9a4.5 4.5 0 016.5-6.3L10 4l1.5-1.3A4.5 4.5 0 0118 9z"/></svg>', "Discipline", st.discipline)}
      ${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>', "Focus", st.focus)}
      ${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="#210203" aria-hidden="true"><path d="M6 2h7v11l7 4v5H4v-6l2-1z"/></svg>', "Consistency", st.consistency)}
      ${row('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="2" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.4 4.6L18.2 22 12 18l-6.2 4 1.6-7.8L2 9.6 9 9z"/></svg>', "Motivation", st.motivation)}
    </div>
    <a href="#" ${G("customize")} class="card" style="height:50px;display:flex;align-items:center;gap:14px;padding:0 16px;font-size:15px"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#210203" stroke-width="1.6" aria-hidden="true"><path d="M8 3l-6 3 2 5 3-1v11h10V10l3 1 2-5-6-3a4 3 0 01-8 0z"/></svg><span style="flex:1;text-align:center">Customize Character</span>${I.chevSm}</a>
  </div>
  ${nav("profile")}
</div>`;
};

/* 4.2 Customize Character */
function skinOrder() {
  const p = S.player;
  const own = SKINS.filter((s) => p.owned.includes(s.id));
  const locked = SKINS.filter((s) => !p.owned.includes(s.id));
  return own.concat(locked);
}
SCREENS.customize = () => {
  const p = S.player;
  const list = skinOrder();
  const sel = ui.sel || route.p.sel || p.skin;
  const s = skin(sel);
  const owned = p.owned.includes(sel);
  const thumbs = list.map((k) => {
    const o = p.owned.includes(k.id);
    return `<button class="th" style="border:${k.id === sel ? "3px solid #1E352F" : "1.5px solid #523C36"};${o ? "" : "opacity:.55;"}" ${A("pickSkin", k.id)} aria-label="${k.name}${o ? "" : " (locked)"}" aria-pressed="${k.id === sel}"><div class="ph" style="height:100%;font-size:8px">${k.id === p.skin ? "Equipped" : o ? "Owned" : "Locked"}</div></button>`;
  }).join("");
  return `<div class="screen s-customize">
  ${header("Header art · castle view")}
  <a href="#" ${G("profile")} aria-label="Close" style="position:absolute;right:18px;top:150px;width:34px;height:34px;border-radius:50%;border:1.5px solid #210203;background:#F0F0F0;display:flex;align-items:center;justify-content:center;z-index:2">${I.x(12)}</a>
  <div style="padding:46px 46px 0;display:flex;flex-direction:column;align-items:center;gap:8px">
    <div class="ph" style="width:280px;height:300px;border-radius:12px;font-size:12px">${owned ? "Skin art · " + s.name : "Locked skin · " + s.name}</div>
    <div style="font:400 19px 'Libre Baskerville',serif">${s.name}</div>
  </div>
  <div style="position:absolute;right:18px;top:556px">
    ${owned
      ? (sel === p.skin ? `<div class="btn" aria-disabled="true" style="cursor:default">Equipped ✓</div>` : `<button class="btn" ${A("equip", sel)}>Select</button>`)
      : `<a href="#" ${A("getInShop", sel)} class="btn">Get in Shop</a>`}
  </div>
  <div class="skinrow" data-scroll="skins" style="position:absolute;left:0;right:0;top:618px;border-top:1.5px solid #1E352F;padding:14px 16px 0 16px;display:flex;gap:12px;overflow-x:auto;scrollbar-width:none">${thumbs}</div>
  <div aria-hidden="true" style="position:absolute;left:96px;right:96px;top:732px;height:6px;border-radius:3px;background:#1E352F"><div class="thumbbar" style="width:30%;height:100%;border-radius:3px;background:#4FB286;margin-left:0"></div></div>
  ${nav("profile")}
</div>`;
};

/* 4.3 Settings */
SCREENS.settings = () => {
  const st = S.settings;
  const sw = (k, label) => `<button class="row" role="switch" aria-checked="${!!st[k]}" ${A("flip", k)}>${label}<span style="width:44px;height:26px;border-radius:13px;display:flex;align-items:center;padding:3px;box-sizing:border-box;${st[k] ? "background:#1E352F;justify-content:flex-end;" : "background:#CDBFA6;justify-content:flex-start;"}"><span style="width:20px;height:20px;border-radius:50%;background:#F0F0F0;display:block"></span></span></button>`;
  return `<div class="screen s-settings">
  ${header("Header art · study &amp; lantern")}
  ${backBtn(G("profile"), "Back to profile")}
  <div style="padding:16px 26px 0;display:flex;flex-direction:column;gap:14px">
    <h1 style="margin:0;font:400 21px 'Libre Baskerville',serif;text-align:center">Settings</h1>
    <div><div class="hd">Adventurer</div><div class="card"><button class="row" ${A("askName")}>Change name<span style="color:#523C36;font-size:13px">${esc(S.player.name)} ›</span></button></div></div>
    <div><div class="hd">Reminders</div><div class="card">${sw("daily", "Daily quest reminder")}${sw("due", "Due date alerts")}</div></div>
    <div><div class="hd">Preferences</div><div class="card">${sw("motion", "Reduce motion")}${sw("sound", "Battle sounds")}</div></div>
    <div><div class="hd">Progress</div><div class="card"><button class="row" ${A("askRestore")}>Restore sample data<span>›</span></button><button class="row" style="color:#B3141A" ${A("askFresh")}>Start fresh (erase progress)<span>›</span></button></div></div>
  </div>
  ${nav("profile")}
</div>`;
};

/* Change name popup */
MODALS.name = () => `<div class="modal s-m-gconfirm">
  <button class="dim" ${A("closeModal")} aria-label="Cancel"></button>
  <form role="dialog" aria-modal="true" aria-label="Change name" ${A("saveName")} style="position:absolute;left:40px;right:40px;top:250px;background:#1E352F;border-radius:10px;padding:0 4px 4px;box-shadow:0 10px 30px rgba(0,0,0,.4)">
    <div style="height:40px;display:flex;align-items:center;justify-content:center;position:relative;color:#F3EBDD;font-size:15px">Change name<a href="#" ${A("closeModal")} aria-label="Close" style="position:absolute;right:6px;top:8px;width:24px;height:24px;background:#F0F0F0;border-radius:4px;display:flex;align-items:center;justify-content:center">${I.x(12)}</a></div>
    <div style="background:#F0F0F0;border-radius:8px;padding:18px 16px;display:flex;flex-direction:column;gap:12px">
      <label style="font-size:12px;font-weight:600;color:#523C36">Adventurer name<input name="name" maxlength="16" autofocus value="${esc(S.player.name)}" style="display:block;width:100%;box-sizing:border-box;margin-top:6px;height:40px;border:1.5px solid ${modal.err ? "#B3141A" : "#CDBFA6"};border-radius:8px;padding:0 10px;font:400 14px Montserrat,sans-serif;background:#fff"></label>
      ${modal.err ? '<div class="err">Enter a name</div>' : ""}
      <div style="display:flex;gap:10px"><a href="#" ${A("closeModal")} class="btn" style="flex:1">Cancel</a><button class="btn" style="flex:1;background:#1E352F;color:#F3EBDD">Save</button></div>
    </div>
  </form>
</div>`;

/* ---------- Actions ---------- */

const ACT = {
  closeModal: () => closeModal(),

  filter: (v) => { ui.filter = v; render(); },
  gtab: (v) => { ui.gtab = v; ui.filter = "all"; render(); },

  newQuest: (mode) => {
    draft = { mode, title: "", desc: "", due: "", diff: "medium", err: null };
    route = { name: "create", p: {} }; modal = null; ui = {}; render(true);
  },
  editQuest: () => {
    const x = q(route.p.id);
    draft = { mode: "edit", id: x.id, title: x.title, desc: x.desc, due: x.due, diff: x.diff, err: null };
    route = { name: "create", p: {} }; modal = null; ui = {}; render(true);
  },
  pickDiff: (k) => { draft.diff = k; if (draft.err === "diff") draft.err = null; render(); },
  clearDue: () => { draft.due = ""; render(); },
  createQuest: () => {
    if (!draft.title.trim()) { draft.err = "title"; render(); focusField("title"); return; }
    if (!draft.diff) { draft.err = "diff"; render(); return; }
    draft.err = null;
    openModal({ type: "created" });
  },
  addToList: () => {
    const base = { id: newId(), title: draft.title.trim(), desc: draft.desc.trim(), due: draft.due, diff: draft.diff, status: "active" };
    if (draft.mode === "guild") {
      S.quests.unshift({ ...base, guild: true, party: S.guild.members.slice(0, 6).map((m) => ({ id: m.id, done: false })) });
      save(); draft = null; go("gquests"); toast("Guild quest added");
    } else {
      S.quests.unshift({ ...base, pinned: false, steps: [] });
      save(); draft = null; go("quests"); toast("Quest added to your list");
    }
  },
  saveQuest: () => {
    if (!draft.title.trim()) { draft.err = "title"; render(); focusField("title"); return; }
    const x = q(draft.id);
    Object.assign(x, { title: draft.title.trim(), desc: draft.desc.trim(), due: draft.due, diff: draft.diff });
    save(); const id = draft.id; draft = null; go("log", { id }); toast("Changes saved");
  },

  toggleStep: (i) => {
    const x = q(route.p.id);
    x.steps[+i].done = !x.steps[+i].done;
    save(); render();
  },
  addStep: (_, form) => {
    const v = form.step.value.trim();
    if (!v) return;
    q(route.p.id).steps.push({ label: v, done: false });
    save(); render(); focusSel('input[name="step"]');
  },
  togglePin: () => { const x = q(route.p.id); x.pinned = !x.pinned; save(); render(); toast(x.pinned ? "Pinned to Home" : "Unpinned"); },
  askDelete: () => {
    const x = q(route.p.id);
    openModal({ type: "confirm", title: "Delete quest?", body: `<b>${esc(x.title)}</b> and its creature will be removed. This can't be undone.`, cancel: "Keep Quest", ok: "Delete", act: "deleteQuest", danger: true });
  },
  deleteQuest: () => { S.quests = S.quests.filter((x) => x.id !== route.p.id); save(); go("quests"); toast("Quest deleted"); },

  completeTask: () => {
    const x = q(route.p.id);
    finishQuest(x); save();
    ui.hit = true; render();
    setTimeout(() => go("victory", { id: x.id }), S.settings.motion ? 0 : 380);
  },
  claim: () => {
    const x = q(route.p.id);
    const lv = claim(x);
    if (lv.to > lv.from) openModal({ type: "levelup", from: lv.from, to: lv.to });
    else { render(); toast(`+${DIFF[x.diff].xp} XP and +${DIFF[x.diff].gold} gold claimed`); }
  },

  /* Guild */
  newGuild: () => { draft = { mode: "new", name: "", desc: "", banner: 1, err: false }; route = { name: "gcreate", p: {} }; modal = null; ui = {}; render(true); },
  editGuild: () => { const g = S.guild; draft = { mode: "edit", name: g.name, desc: g.desc, banner: g.banner, err: false }; route = { name: "gcreate", p: {} }; modal = null; ui = {}; render(true); },
  pickBanner: (n) => { draft.banner = +n; render(); },
  createGuild: () => {
    if (!draft.name.trim()) { draft.err = true; render(); focusField("name"); return; }
    draft.err = false; openModal({ type: "gconfirm" });
  },
  confirmGuild: () => {
    const code = (draft.name.replace(/[^A-Za-z]/g, "").toUpperCase() + "GUILD").slice(0, 4) + "-" + String(1000 + Math.floor(Math.random() * 9000));
    S.guild = { name: draft.name.trim(), desc: draft.desc.trim(), banner: draft.banner, level: 1, xp: 0, gold: 0, completed: 0, code, invites: [],
      members: [{ id: "you", name: S.player.name, cls: "Adventurer", lv: S.player.level, role: "Guild Leader", online: true, you: true }] };
    S.quests = S.quests.filter((x) => !x.guild);
    save(); draft = null; go("gcode");
  },
  saveGuild: () => {
    if (!draft.name.trim()) { draft.err = true; render(); focusField("name"); return; }
    Object.assign(S.guild, { name: draft.name.trim(), desc: draft.desc.trim(), banner: draft.banner });
    save(); draft = null; go("guild"); toast("Guild details saved");
  },
  joinGuild: (_, form) => {
    const v = form.code.value.trim().toUpperCase();
    if (v === SAMPLE_CODE) {
      const fresh = sampleState();
      S.guild = fresh.guild;
      S.quests = S.quests.filter((x) => !x.guild).concat(fresh.quests.filter((x) => x.guild));
      save(); go("guild"); toast("You joined " + S.guild.name);
    } else { ui.joinErr = true; render(); focusSel("#code"); }
  },
  guildSettings: () => openModal({ type: "gsettings" }),
  askLeave: () => openModal({ type: "confirm", title: "Leave guild?", body: `You'll leave <b>${esc(S.guild.name)}</b> and its guild quests. You can rejoin with an invite code.`, cancel: "Stay", ok: "Leave", act: "leaveGuild", danger: true }),
  leaveGuild: () => { S.guild = null; S.quests = S.quests.filter((x) => !x.guild); save(); go("guild"); toast("You left the guild"); },

  completePart: () => {
    const x = q(route.p.id);
    x.party.find((m) => m.id === "you").done = true;
    ui.hit = true;
    if (x.party.every((m) => m.done)) {
      finishQuest(x); save(); render();
      setTimeout(() => go("victory", { id: x.id }), S.settings.motion ? 0 : 380);
    } else { save(); render(); toast("Your part is done"); }
  },
  nudge: () => {
    const x = q(route.p.id);
    x.party.forEach((m) => (m.done = true));
    finishQuest(x); save(); go("victory", { id: x.id });
  },

  memberOptions: (id) => { const m = S.guild.members.find((x) => x.id === id); openModal({ type: "memopt", id, role: m.role, err: false }); },
  pickRole: (r) => { modal.role = r; modal.err = false; render(); },
  saveRole: () => {
    const g = S.guild;
    const m = g.members.find((x) => x.id === modal.id);
    const leaders = g.members.filter((x) => x.role === "Guild Leader" && x.id !== m.id).length + (modal.role === "Guild Leader" ? 1 : 0);
    if (!leaders) { modal.err = true; render(); return; }
    m.role = modal.role; save(); closeModal(); toast("Role saved");
  },
  askRemove: (id) => {
    const m = S.guild.members.find((x) => x.id === id);
    openModal({ type: "confirm", title: "Remove member?", body: `<b>${esc(m.name)}</b> will leave the guild and its quests.`, cancel: "Keep", ok: "Remove", act: "removeMember", arg: id, danger: true });
  },
  removeMember: (id) => {
    const g = S.guild;
    const m = g.members.find((x) => x.id === id);
    if (m.role === "Guild Leader" && g.members.filter((x) => x.role === "Guild Leader").length === 1) { closeModal(); toast("A guild always keeps at least one Guild Leader"); return; }
    g.members = g.members.filter((x) => x.id !== id);
    S.quests.forEach((x) => { if (x.guild) x.party = x.party.filter((p) => p.id !== id); });
    save(); closeModal(); toast(m.name.split(" ")[0] + " was removed");
  },

  copyCode: () => {
    const code = S.guild.code;
    try { navigator.clipboard.writeText(code).catch(() => {}); } catch (e) { /* clipboard blocked */ }
    ui.copied = true; render();
  },
  shareCode: () => {
    const text = `Join my To-Do Tome guild "${S.guild.name}" with code ${S.guild.code}`;
    const copy = () => { try { navigator.clipboard.writeText(text).catch(() => {}); } catch (e) { /* clipboard blocked */ } toast("Invite message copied"); };
    if (navigator.share) navigator.share({ text }).catch((e) => { if (!e || e.name !== "AbortError") copy(); });
    else copy();
  },
  showEmail: () => { ui.email = true; render(); focusSel('input[name="who"]'); },
  sendInvite: (_, form) => {
    const v = form.who.value.trim();
    if (!v) { form.who.focus(); return; }
    S.guild.invites.unshift({ who: v, sent: "Sent just now" });
    save(); render(); toast("Invitation sent to " + v);
  },
  resend: (i) => { S.guild.invites[+i].sent = "Sent just now"; save(); render(); toast("Invitation resent"); },
  cancelInvite: (i) => { const v = S.guild.invites.splice(+i, 1)[0]; save(); render(); toast("Invitation to " + v.who + " cancelled"); },

  /* Shop */
  buy: (id) => {
    const s = skin(id);
    if (S.player.owned.includes(id)) { go("customize", { sel: id }); return; }
    openModal({ type: S.player.gold >= s.price ? "buy" : "nogold", id });
  },
  confirmBuy: (id) => {
    const s = skin(id);
    if (S.player.gold < s.price) { openModal({ type: "nogold", id }); return; }
    S.player.gold -= s.price;
    S.player.owned.push(id);
    save(); openModal({ type: "unlocked", id });
  },
  equipNow: (id) => { S.player.skin = id; save(); go("customize", { sel: id }); toast(skin(id).name + " equipped"); },

  /* Profile */
  pickSkin: (id) => { ui.sel = id; render(); },
  equip: (id) => { S.player.skin = id; save(); render(); toast(skin(id).name + " equipped"); },
  getInShop: (id) => { go("shop"); ACT.buy(id); },
  flip: (k) => { S.settings[k] = !S.settings[k]; save(); render(); },
  askName: () => openModal({ type: "name", err: false }),
  saveName: (_, form) => {
    const v = form.name.value.trim();
    if (!v) { modal.err = true; render(); return; }
    S.player.name = v;
    if (S.guild) { const me = S.guild.members.find((m) => m.you); if (me) me.name = v; }
    save(); closeModal(); toast("Name changed to " + v);
  },
  askRestore: () => openModal({ type: "confirm", title: "Restore sample data?", body: "Your quests, gold, skins and guild go back to the sample adventurer, Flubs.", ok: "Restore", act: "restore" }),
  restore: () => { const keep = S.settings; S = sampleState(); S.settings = keep; save(); go("home"); toast("Sample data restored"); },
  askFresh: () => openModal({ type: "confirm", title: "Start fresh?", body: "This erases every quest, your gold, skins, stats and guild. This can't be undone.", ok: "Erase", act: "fresh", danger: true }),
  fresh: () => { S = freshState(); save(); go("home"); toast("Fresh start. Create your first quest!"); },
};

/* ---------- Rendering and events ---------- */

const app = () => document.getElementById("phone");

function render(newScreen) {
  const keep = {};
  if (!newScreen) document.querySelectorAll("[data-scroll]").forEach((el) => { keep[el.dataset.scroll] = [el.scrollTop, el.scrollLeft]; });
  const screen = (SCREENS[route.name] || SCREENS.home)();
  const pop = modal && MODALS[modal.type] ? MODALS[modal.type]() : "";
  const phone = app();
  const t = phone.querySelector(".toast");
  phone.innerHTML = screen + pop;
  if (t) phone.appendChild(t);
  phone.classList.toggle("reduce-motion", !!S.settings.motion);
  document.querySelectorAll("[data-scroll]").forEach((el) => {
    const k = keep[el.dataset.scroll];
    if (k) { el.scrollTop = k[0]; el.scrollLeft = k[1]; }
  });
  ui.hit = false;
  syncSkinBar();
  if (pop) {
    const dlg = phone.querySelector('.modal [autofocus]') || phone.querySelector(".modal [role=dialog] a, .modal [role=dialog] button, .modal [role=alertdialog] a");
    if (dlg) dlg.focus({ preventScroll: true });
  } else if (newScreen) {
    const h = phone.querySelector("h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
}

function syncSkinBar() {
  const row = document.querySelector(".skinrow");
  const thumb = document.querySelector(".thumbbar");
  if (!row || !thumb) return;
  const update = () => {
    const vis = row.clientWidth / row.scrollWidth;
    const w = Math.max(20, Math.min(100, vis * 100));
    const max = row.scrollWidth - row.clientWidth;
    const pos = max > 0 ? row.scrollLeft / max : 0;
    thumb.style.width = w + "%";
    thumb.style.marginLeft = (100 - w) * pos + "%";
  };
  row.addEventListener("scroll", update, { passive: true });
  update();
}

const focusField = (f) => setTimeout(() => { const el = document.querySelector(`[data-field="${f}"]`); if (el) el.focus(); }, 0);
const focusSel = (s) => setTimeout(() => { const el = document.querySelector(s); if (el) el.focus(); }, 0);

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go],[data-act]");
  if (!el || el.tagName === "FORM" || el.tagName === "SELECT") return;
  e.preventDefault();
  if (el.dataset.go) {
    let p = {};
    try { p = el.dataset.p ? JSON.parse(el.dataset.p) : {}; } catch (err) { p = {}; }
    go(el.dataset.go, p);
  } else if (ACT[el.dataset.act]) {
    ACT[el.dataset.act](el.dataset.arg);
  }
});
document.addEventListener("submit", (e) => {
  const f = e.target.closest("form[data-act]");
  if (!f) return;
  e.preventDefault();
  ACT[f.dataset.act](f.dataset.arg, f);
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.tagName === "SELECT" && el.dataset.act) ACT[el.dataset.act](el.value);
  if (el.dataset.field === "due" && draft) { draft.due = el.value; render(); }
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!draft || !el.dataset.field || el.dataset.field === "due") return;
  draft[el.dataset.field] = el.value;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !["levelup", "unlocked"].includes(modal.type)) { closeModal(); return; }
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("a[data-go],a[data-act]")) { e.preventDefault(); e.target.click(); }
});

/* Scale the 393 × 852 phone to fit the window */
function fit() {
  const phone = app();
  const w = window.innerWidth, h = window.innerHeight;
  const small = w <= 500;
  phone.classList.toggle("full", small);
  const pad = small ? 0 : 48;
  const s = Math.min((w - pad) / 393, (h - pad) / 852);
  phone.style.transform = `scale(${s})`;
}
window.addEventListener("resize", fit);

fit();
render(true);
