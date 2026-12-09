/* To-Do Tome — working prototype of the Figma "Claude Wireframes / HiFi" page.
   Screens are laid out at the HiFi frame coordinates (393 × 852). Game state lives below and is saved in this browser. */
"use strict";

/* ---------------- Rules ---------------- */

const DIFF = {
  easy:   { label: "Easy",   lv: 1, hp: 10, xp: 50,  gold: 25 },
  medium: { label: "Medium", lv: 3, hp: 30, xp: 150, gold: 75 },
  hard:   { label: "Hard",   lv: 5, hp: 75, xp: 250, gold: 125 },
};
const CREATURE = { solo: { easy: "slime", medium: "goblin", hard: "wyvern" }, guild: { easy: "ghoul", medium: "golem", hard: "manticore" } };
const xpToNext = (lv) => 100 * lv + 100;         // 1,500 XP to reach Lv. 15
const guildXpToNext = (lv) => 500 * lv + 500;    // 2,000 XP to reach guild Lv. 4

const SKINS = [
  { id: "frog",      name: "Frog Mage",       price: 24000, img: "skin_frog" },
  { id: "chipmunk",  name: "Chipmunk Sage",   price: 1200,  img: "skin_chipmunk" },
  { id: "bunny",     name: "Bunny Berserker", price: 2000,  img: "skin_bunny" },
  { id: "mouse",     name: "Mouse Ranger",    price: 1500,  img: "skin_mouse" },
  { id: "hedgehog",  name: "Hedgehog Knight", price: 1500,  img: "skin_hedgehog" },
  { id: "chickadee", name: "Chickadee Bard",  price: 2000,  img: "skin_chickadee" },
];
const skin = (id) => SKINS.find((s) => s.id === id);
/* Shop grid order and each card's art box, from the Store frame */
const SHOP = [
  { id: "chipmunk",  x: 36,  y: 192, art: [13, 6, 118, 100] },
  { id: "bunny",     x: 213, y: 192, art: [33, 6, 78, 100] },
  { id: "mouse",     x: 36,  y: 378, art: [34, 6, 78, 100] },
  { id: "hedgehog",  x: 213, y: 378, art: [18, 6, 109, 100] },
  { id: "frog",      x: 36,  y: 564, art: [23, 6, 99, 100] },
  { id: "chickadee", x: 213, y: 564, art: [28, 6, 88, 100] },
];
/* Art aspect for popups and previews (width / height) */
const ASPECT = { frog: 319 / 322, chipmunk: 319 / 271, bunny: 253 / 322, mouse: 251 / 322, hedgehog: 319 / 293, chickadee: 284 / 322 };

const MEMBERS0 = [
  { id: "tharok",   name: "Tharok Ironsnout",   cls: "Barbarian",   lv: 20, role: "Member", online: true },
  { id: "cedar",    name: "Cedar Mossgrove",    cls: "Druid",       lv: 34, role: "Member", online: true },
  { id: "eldrin",   name: "Eldrin Quillheart",  cls: "Wizard",      lv: 57, role: "Member", online: false },
  { id: "seren",    name: "Seren Dawnshield",   cls: "Paladin",     lv: 46, role: "Member", online: true },
  { id: "brindle",  name: "Brindle Quickfoot",  cls: "Ranger",      lv: 12, role: "Member", online: false },
  { id: "vexa",     name: "Vexa Nightwhisper",  cls: "Rogue",       lv: 29, role: "Member", online: false },
  { id: "luteplip", name: "Luteplip Marshsong", cls: "Bard",        lv: 17, role: "Member", online: false },
  { id: "pipwick",  name: "Pipwick Emberbrew",  cls: "Alchemist",   lv: 23, role: "Member", online: false },
  { id: "morvane",  name: "Morvane Hollowbind", cls: "Necromancer", lv: 41, role: "Member", online: false },
  { id: "tamsin",   name: "Tamsin Gearwhistle", cls: "Artificer",   lv: 15, role: "Member", online: false },
];
const PORTRAIT = { tharok: [22, 9, 117, 83], cedar: [26, 0, 108, 92], eldrin: [27, 1, 107, 92], seren: [22, 12, 116, 81] };

function sample() {
  return {
    v: 2,
    player: { name: "Flubs", level: 14, xp: 700, gold: 8000, gems: 800, lifetime: 56, skin: "hooded", owned: [], myRole: "Leader" },
    stats: { discipline: 14, focus: 12, consistency: 16, motivation: 13, n: 0 },
    quests: [
      { id: "laundry", title: "Folding Laundry", desc: "", due: "", diff: "easy", hp: 5, pinned: false, status: "active" },
      { id: "pres", title: "Finish Presentation", desc: "", due: "2026-11-18", diff: "medium", hp: 25, pinned: true, status: "active" },
      { id: "trip", title: "Plan Family Trip", desc: "", due: "", diff: "hard", hp: 75, pinned: false, status: "active" },
      { id: "plants", title: "Water the Plants", desc: "", due: "", diff: "easy", hp: 0, pinned: false, status: "done", claimed: true, doneAt: Date.now() - 86400000 },
      { id: "clean", guild: true, title: "Weekly House Cleaning", diff: "medium", status: "active", party: ["you", "tharok", "cedar", "eldrin", "seren", "morvane"], done: ["tharok", "cedar", "eldrin"] },
      { id: "game", guild: true, title: "Family Game Night", diff: "easy", status: "active", party: ["you", "brindle", "vexa", "pipwick", "seren", "tamsin"], done: ["brindle", "vexa", "pipwick", "seren", "tamsin"] },
      { id: "outing", guild: true, title: "Plan Weekend Outing", diff: "hard", status: "active", party: ["you", "tharok", "luteplip", "vexa", "morvane", "tamsin"], done: ["tharok"] },
    ],
    guild: {
      name: "Procrastination Slayers",
      desc: "A fellowship of adventurers, task-takers, and questionable decision makers.",
      level: 3, xp: 1250, gold: 7500, completed: 12, code: "SLAY-4821",
      members: MEMBERS0.map((m) => ({ ...m })),
    },
    settings: { motion: false },
  };
}

/* ---------------- State ---------------- */

const KEY = "todo-tome-hifi-prototype";
let S = load() || sample();
let route = { name: "home", p: {} };
let modal = null;
let draft = null;
let ui = {};
let timer = null;
let toastTimer = null;
let history = [];

function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 2 ? s : null; } catch (e) { return null; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: this visit only */ } }

function go(name, p = {}, opts = {}) {
  clearTimeout(timer);
  if (!opts.replace && route.name !== name) history.push(route);
  if (history.length > 30) history.shift();
  route = { name, p };
  modal = null; ui = {};
  startClaimTimer();
  render(true);
}
function back(fallback) {
  const prev = history.pop();
  if (prev) { clearTimeout(timer); route = prev; modal = null; ui = {}; startClaimTimer(); render(true); }
  else go(fallback, {}, { replace: true });
}
function open(m) { modal = m; render(); }

/* Task completion tracking: the task is claiming rewards on the Victory screen.
   The timer starts each time a Victory screen with unclaimed rewards opens, and stops at the Claim tap. */
let claimTimer = null;
function startClaimTimer() {
  claimTimer = null;
  if (route.name !== "victory") return;
  const x = S.quests.find((y) => y.id === route.p.id);
  if (!x || x.claimed) return;
  claimTimer = { id: x.id, t: Date.now() };
  track("claim_screen_viewed");
}
const timeBucket = (sec) => (sec < 10 ? "0-10s" : sec < 30 ? "10-30s" : sec < 60 ? "30-60s" : "60s+");
function trackCompleted(id) {
  if (!claimTimer || claimTimer.id !== id) return;
  const sec = (Date.now() - claimTimer.t) / 1000;
  claimTimer = null;
  try {
    if (typeof window.clarity === "function") {
      window.clarity("event", "completed");
      window.clarity("set", "time_to_complete", timeBucket(sec));
    }
  } catch (e) { /* analytics unavailable */ }
}
function close() { modal = null; render(); }
function toast(msg) {
  const ph = document.getElementById("phone");
  ph.querySelectorAll(".toast").forEach((t) => t.remove());
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  ph.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2400);
}

/* ---------------- Helpers ---------------- */

const q = (id) => S.quests.find((x) => x.id === id);
const solo = (st) => S.quests.filter((x) => !x.guild && x.status === st);
const member = (id) => (S.guild ? S.guild.members.find((m) => m.id === id) : null);
const creature = (x) => CREATURE[x.guild ? "guild" : "solo"][x.diff];
const fmt = (n) => Number(n).toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pct = (a, b) => (b ? Math.max(0, Math.min(1, a / b)) : 0);
function hpOf(x) {
  const max = DIFF[x.diff].hp;
  if (x.status === "done") return 0;
  if (x.guild) return Math.round(max * (1 - x.done.length / x.party.length));
  return x.hp;
}
function due(d) {
  if (!d) return "";
  const dt = new Date(d + "T12:00:00"), day = dt.getDate();
  const sfx = [11, 12, 13].includes(day % 100) ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[day % 10] || "th");
  return dt.toLocaleString("en-US", { month: "short" }) + " " + day + sfx;
}

/* Positioned pieces */
const box = (x, y, w, h) => `left:${x}px;top:${y}px;` + (w != null ? `width:${w}px;` : "") + (h != null ? `height:${h}px;` : "");
const div = (x, y, w, h, cls = "", st = "", inner = "") => `<div class="ab ${cls}" style="${box(x, y, w, h)}${st}">${inner}</div>`;
const T = (x, y, text, cls = "m12", st = "") => `<div class="ab t ${cls}" style="left:${x}px;top:${y}px;${st}">${text}</div>`;
const TC = (x, y, w, text, cls = "m12", st = "") => `<div class="ab t c ${cls}" style="${box(x, y, w)}${st}">${text}</div>`;
const IMG = (src, x, y, w, h, st = "") => `<img class="ab" src="img/${src}.webp" alt="" style="${box(x, y, w, h)}${st}">`;
const ICOL = { "#210203": "d", "#523C36": "b", "#F1F1F1": "l", "#F3EBDD": "c" };
const ICO = (n, x, y, s, c = "#210203", st = "") => IMG(`${n}_${ICOL[c] || "d"}`, x, y, s, s, st);
const BTN = (x, y, w, h, act, inner = "", cls = "hot", label = "", st = "") => `<button class="ab ${cls}" style="${box(x, y, w, h)}${st}" ${act}${label ? ` aria-label="${esc(label)}"` : ""}>${inner}</button>`;
const G = (name, p) => `data-go="${name}"` + (p ? ` data-p='${esc(JSON.stringify(p))}'` : "");
const A = (act, arg) => `data-act="${act}"` + (arg !== undefined ? ` data-arg="${esc(arg)}"` : "");
const bar = (x, y, w, h, frac, st = "") => div(x, y, w, h, "track", st, `<div class="fill" style="width:${Math.round((w - 2) * frac)}px;height:${h - 2}px;margin:1px"></div>`);

/* Ribbons and dividers drawn from the HiFi vectors */
function ribbon(cx, text, rw) {
  const W = rw + 45, H = 43.75, x = Math.round(cx - W / 2);
  const dia = (ox) => `<path d="M${ox + 22.5} .6L${ox + 44.4} 21.875L${ox + 22.5} 43.15L${ox + .6} 21.875Z" fill="#523C36" stroke="#EFBF04" stroke-width=".9"/>`;
  return `<div class="ab" style="${box(x, 76, W, 44)}filter:drop-shadow(0 4px 4px rgba(0,0,0,.25))">
    <svg width="${W}" height="44" viewBox="0 0 ${W} 43.75" aria-hidden="true">${dia(0)}${dia(W - 45)}
      <rect x="22.5" y="0" width="${rw}" height="43.75" fill="#523C36"/><rect x="22.5" y="0" width="${rw}" height=".625" fill="#EFBF04"/><rect x="22.5" y="43.125" width="${rw}" height=".625" fill="#EFBF04"/>
      <path d="M22.5 17.5L27.5 22.5L22.5 27.5L17.5 22.5Z" fill="#EFBF04"/><path d="M${W - 22.5} 17.5L${W - 17.5} 22.5L${W - 22.5} 27.5L${W - 27.5} 22.5Z" fill="#EFBF04"/></svg>
    <h1 class="ab t lb bd cream c" style="left:0;top:7.5px;width:${W}px;font-size:27.5px;line-height:30px">${text}</h1></div>`;
}
function tag(x, y, text) {
  const dia = (ox) => `<path d="M${ox + 16} .5L${ox + 31.4} 15L${ox + 16} 29.5L${ox + .6} 15Z" fill="#523C36" stroke="#EFBF04" stroke-width=".7"/>`;
  return `<div class="ab" style="${box(x, y, 146, 30)}filter:drop-shadow(0 4px 4px rgba(0,0,0,.25))">
    <svg width="146" height="30" viewBox="0 0 146 30" aria-hidden="true">${dia(0)}${dia(114)}<rect x="16" y="0" width="114" height="30" fill="#523C36"/><rect x="16" width="114" height=".5" fill="#EFBF04"/><rect x="16" y="29.5" width="114" height=".5" fill="#EFBF04"/>
    <path d="M20 11L24 15L20 19L16 15Z" fill="#EFBF04"/><path d="M125 11L129 15L125 19L121 15Z" fill="#EFBF04"/></svg>
    <div class="ab t m12 cream c" style="left:0;top:9px;width:146px;letter-spacing:-.2px">${text}</div></div>`;
}
function line(x, y, w, flip) {
  return `<svg class="ab" style="${box(x, y, w, 8)}${flip ? "transform:scaleX(-1)" : ""}" viewBox="0 0 ${w} 8" aria-hidden="true"><path d="M${w - 4} 5V3L0 4Z" fill="#523C36"/><path d="M${w - 4} .7L${w - .7} 4L${w - 4} 7.3L${w - 7.3} 4Z" fill="#EFBF04" stroke="#523C36" stroke-width="1.4"/></svg>`;
}
const smallDiamond = (x, y) => `<svg class="ab" style="${box(x, y, 10, 10)}" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1L9 5L5 9L1 5Z" fill="#EFBF04" stroke="#210203" stroke-width="1"/></svg>`;
const WAVE = "M46.5208 11.4317C19.5096 21.5951 6.80575 28.5639 -12 43H398V6C389.363 4.47812 387.155 5.70597 372.818 11.4317C362.169 18.4612 355.64 21.9955 341.962 26.8245C324.633 31.5496 314.488 33.2159 295.5 34.1296C276.453 32.8842 266.759 31.3424 251.521 26.8245C228.549 22.9457 218.498 18.0941 195.128 11.4317C179.009 6.56424 169.597 4.0094 150.085 .734954C130.694 -.213658 119.822 -.275819 100.431 .734954C78.6117 2.93467 66.7977 5.25915 46.5208 11.4317Z";
const wave = (y) => `<svg class="ab" style="${box(-9, y, 411, 44)}" viewBox="-12 0 410 43" preserveAspectRatio="none" aria-hidden="true"><path d="${WAVE}" fill="#F3EBDD"/></svg>`;

function status() {
  const d = new Date();
  const time = (d.getHours() % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0");
  return `<div class="ab" style="${box(0, 0, 393, 55)}background:linear-gradient(180deg,rgba(0,0,0,.2) 0%,rgba(0,0,0,.13) 62%,rgba(0,0,0,0) 100%);pointer-events:none"></div>
  <div class="ab t bd white" style="left:55px;top:20px;font-size:16px;line-height:16px;color:#fff" aria-hidden="true">${time}</div>
  <div class="ab" style="${box(290, 22, 66, 11)}" aria-hidden="true">
    ${div(0, 4.7, 3.1, 6.3, "", "background:#fff;border-radius:1px")}${div(4.7, 3.1, 3.1, 7.9, "", "background:#fff;border-radius:1px")}${div(9.4, 1.6, 3.1, 9.4, "", "background:#b3b3b3;border-radius:1px")}${div(14.1, 0, 3.1, 11, "", "background:#b3b3b3;border-radius:1px")}
    ${IMG("i_wifi", 23, 0, 14, 11)}
    ${div(42, 0, 21, 11, "", "background:#b3b3b3;border-radius:3px;overflow:hidden", `<div style="width:13px;height:11px;background:#fff"></div>`)}${div(63.5, 3, 2.5, 5, "", "background:#b3b3b3;border-radius:0 3px 3px 0")}
  </div>`;
}
const header = (img) => IMG(img, 0, 0, 393, 135) + wave(99) + status();
const backBtn = (act, label = "Back") => BTN(24, 76, 43, 43, act, ICO("i_back", 1, 1, 42), "card", label, "background:#F1F1F1");

function nav(active) {
  const tabs = [
    { k: "home", label: "Home", icon: "i_home", c: 55, go: "home" },
    { k: "quests", label: "Quests", icon: "i_swords", c: 126, go: "quests" },
    { k: "guild", label: "Guild", icon: "i_users", c: 197, go: "guild" },
    { k: "shop", label: "Shop", icon: "i_chest", c: 269, go: "store" },
    { k: "profile", label: "Profile", icon: "i_user", c: 341, go: "profile" },
  ];
  let h = `<nav class="ab" aria-label="Main" style="${box(0, 748, 393, 104)}z-index:5"><div class="ab dark" style="${box(0, 4, 393, 100)}"></div>`;
  for (const t of tabs) {
    if (t.k === active) {
      h += `<svg class="ab" style="${box(t.c - 38, 0, 76, 97)}filter:drop-shadow(0 4px 4px rgba(0,0,0,.25))" viewBox="0 0 76 96.3" aria-hidden="true"><path d="M38 .4L75.6 10.9V85.4L38 95.9L.4 85.4V10.9Z" fill="#523C36" stroke="#EFBF04" stroke-width=".8"/></svg>`;
      h += `<a href="#" class="ab" ${G(t.go)} aria-current="page" aria-label="${t.label}" style="${box(t.c - 38, 0, 76, 96)}">${ICO(t.icon, 10, 11, 56, "#F1F1F1")}<span class="ab t m12 white c" style="left:0;top:${t.k === "profile" ? 63 : t.k === "guild" ? 64 : 67}px;width:76px">${t.label}</span></a>`;
    } else {
      h += `<a href="#" class="ab" ${G(t.go)} aria-label="${t.label}" style="${box(t.c - 30, 20, 60, 60)}">${ICO(t.icon, 11, 9, 38, "#F1F1F1")}</a>`;
    }
  }
  return h + "</nav>";
}

/* Popup chrome: the 280-wide dark frame with a cream body, centred like the HiFi popups */
function popup(title, bodyH, inner, opts = {}) {
  const H = bodyH + 37, y = opts.y != null ? opts.y : Math.round(426 - H / 2);
  return { y, html: `${scrim(opts.noDismiss)}
  <div class="ab pop pop-frame modal-in" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${box(56, y, 280, H)}">
    <div class="ab t m20 white c" style="left:0;top:8px;width:280px">${title}</div>
    <div class="ab pop-body" style="${box(4, 33, 272, bodyH)}"></div>
    ${opts.noClose ? "" : BTN(250, 0, 32, 32, A("close"), `<span class="ab close" style="${box(5, 6, 21, 21)}">${ICO("i_cross", 2, 2, 17)}</span>`, "hot", "Close")}
    <div class="ab" style="${box(-56, -y, 393, 852)}pointer-events:none"><div style="pointer-events:auto">${inner}</div></div>
  </div>` };
}
/* Narrow store popups (248 wide) */
function popNarrow(title, y, H, inner) {
  return `${scrim()}<div class="ab pop pop-frame modal-in" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${box(73, y, 248, H)}">
    <div class="ab t m16 white c" style="left:0;top:8px;width:248px">${title}</div>
    <div class="ab pop-body" style="${box(4, 33, 240, H - 37)}"></div>
    ${BTN(217, 0, 32, 32, A("close"), `<span class="ab close" style="${box(6, 6, 21, 21)}">${ICO("i_cross", 2, 2, 17)}</span>`, "hot", "Close")}
    <div class="ab" style="${box(-73, -y, 393, 852)}pointer-events:none"><div style="pointer-events:auto">${inner}</div></div></div>`;
}
const scrim = (noDismiss) => `<button class="scrim" ${noDismiss ? "tabindex=\"-1\" aria-hidden=\"true\"" : A("close") + ' aria-label="Close"'}></button>`;
const pbtn = (y, text, act, kind = "light") => BTN(76, y, 240, 44, act, text, `btn ${kind === "red" ? "light red" : kind}`);

/* Skin art fitted in a box, centred */
function art(id, cx, top, h, st = "") {
  const w = Math.round(h * ASPECT[id]);
  return IMG(skin(id).img, Math.round(cx - w / 2), top, w, h, st);
}

/* ---------------- Screens ---------------- */
const SCREENS = {};

/* Home */
SCREENS.home = () => {
  const p = S.player, need = xpToNext(p.level);
  const pinned = solo("active").filter((x) => x.pinned);
  const cards = pinned.map((x, i) => pinnedCard(x, 22 + i * 124)).join("") ||
    `<div class="ab cream-card c" style="${box(32, 22, 330, 100)}display:flex;align-items:center;justify-content:center;font:400 13px/18px Montserrat;padding:0 30px">No pinned quests yet. Open a quest and choose ⋯ › Pin to Home.</div>`;
  return `<div class="scr">
  ${IMG("hdr_home", -1, 0, 394, 215)}${IMG("skin_bunny", 250, 99, 43, 55, "opacity:.9")}${IMG("home_mouse", 81, 75, 24, 31, "opacity:.9")}
  <svg class="ab" style="${box(0, 180, 393, 43)}overflow:visible" viewBox="0 0 393 43" aria-hidden="true"><path d="${WAVE}" fill="#F3EBDD"/></svg>
  ${status()}
  ${IMG("botanical", 336, 220, 38, 67)}${IMG("botanical", 19, 220, 38, 67, "transform:scaleX(-1)")}
  <h1 class="ab t lb" style="left:0;top:239px;width:393px;text-align:center;font-size:24px;line-height:24px;font-weight:400" tabindex="-1">Welcome Back, ${esc(p.name)}!</h1>
  ${line(58, 283, 66)}${TC(124, 279, 146, `LV. ${p.level} Adventurer`, "m16")}${line(270, 283, 66, true)}
  ${T(70, 311, `${p.xp} / ${need} XP`)}${T(332, 311, `${need - p.xp} XP to Lv. ${p.level + 1}`, "m12", "transform:translateX(-100%)")}
  ${bar(60, 326, 272, 12, pct(p.xp, need))}
  ${tile(33, A("tab", "quests"), "i_swords", solo("active").length, "Active", "Active quests")}
  ${tile(119, A("tab", "completed"), "i_checkmark", solo("done").length, "Completed", "Completed quests")}
  ${tile(205, G("guild"), "i_users", S.guild ? 1 : 0, "Guild", "Guild")}
  ${tile(290, G("store"), "coins", fmt(p.gold), "Gold", "Gold, open the Shop")}
  ${line(36, 480, 79)}${tag(124, 469, "Pinned Quests")}${line(279, 480, 79, true)}
  <div class="ab scroll" data-scroll="pins" style="${box(0, 495, 393, 253)}">${cards}<div style="height:${pinned.length * 124 + 30}px"></div></div>
  ${nav("home")}</div>`;
};
function tile(x, act, icon, num, label, aria) {
  const ic = icon === "coins" ? IMG("i_coins", 21, 15, 32, 32) : ICO(icon, 21, 15, 32, "#523C36");
  return BTN(x, 357, 74, 94, act, `${ic}<span class="ab t c m12" style="left:0;top:59px;width:74px;line-height:12px"><b>${num}</b><br>${label}</span>`, "card brown", aria);
}
function pinnedCard(x, top) {
  const d = DIFF[x.diff], hp = hpOf(x);
  return `<a href="#" class="ab" ${G("battle", { id: x.id })} aria-label="${esc(x.title)}, Lv. ${d.lv} ${d.label}, HP ${hp} of ${d.hp}" style="${box(32, top, 330, 100)}">
    <span class="ab card" style="${box(0, 0, 330, 100)}"></span>
    ${creatureThumb(x, -12, -22)}
    ${T(109, 19, esc(x.title), "m16")}${T(113, 47, `Lv. ${d.lv} - <b class="${x.diff}">${d.label}</b>`)}
    ${bar(109, 71, 118, 12, pct(hp, d.hp))}${T(234, 71, `HP ${hp}/${d.hp}`, "m12", "color:#000")}
    ${IMG("i_caret_right_d", 300, 38, 24, 24)}</a>`;
}
/* Creature art on quest cards (offsets from the card's top-left) */
function creatureThumb(x, gx, gy, faded) {
  const c = creature(x), st = faded ? "opacity:.45;filter:grayscale(.6)" : "";
  if (c === "goblin") return IMG("goblin", gx, gy, 108, 119, st);
  if (c === "slime") return IMG("slime", gx + 21, gy + 26, 95, 85, st);
  if (c === "wyvern") return IMG("wyvern", gx - 18, gy - 3, 143, 154, st);
  if (c === "golem") return IMG("golem", gx + 15, gy + 16, 102, 112, st);
  if (c === "ghoul") return IMG("ghoul", gx + 34, gy + 29, 65, 88, st);
  return IMG("manticore", gx - 5, gy + 4, 134, 134, st);
}

/* Quests (My Quests: Active / Completed) */
function questsScreen(which) {
  const f = ui.filter || "all";
  let list = solo(which === "completed" ? "done" : "active");
  if (which === "completed") list.sort((a, b) => b.doneAt - a.doneAt);
  if (f !== "all") list = list.filter((x) => x.diff === f);
  const pos = (i) => [31, 159, 281][i] ?? 281 + (i - 2) * 125;
  const cards = list.map((x, i) => (which === "completed" ? doneCard(x, pos(i)) : questCard(x, pos(i)))).join("");
  const empty = !list.length ? `<div class="ab cream-card m14 c" style="${box(30, 31, 330, 100)}display:flex;align-items:center;justify-content:center;padding:0 24px;line-height:19px">${which === "completed" ? "No defeated creatures yet. Complete a quest to see it here." : "No active quests. Tap + to create one."}</div>` : "";
  return `<div class="scr">${header("hdr_quests")}${ribbon(196.5, "Quests", 149)}
  <div class="ab scroll" data-scroll="q-${which}" style="${box(0, 250, 393, 498)}">${cards}${empty}<div style="height:${list.length ? pos(list.length - 1) + 200 : 140}px"></div></div>
  ${seg(155, "mine")}${chips(224, which, "quests")}
  ${fab(A("newQuest", "solo"), "Create quest")}${nav("quests")}</div>`;
}
SCREENS.quests = () => questsScreen(route.p.tab || "active");
function seg(y, on) {
  return `<div class="ab card" style="${box(42, y, 310, 44)}" role="tablist" aria-label="Quest type"></div>
  ${BTN(42, y, 155, 44, on === "mine" ? 'role="tab" aria-selected="true"' : G("quests") + ' role="tab" aria-selected="false"', `<span class="ab t m16" style="left:35px;top:14px">My Quests</span>`, on === "mine" ? "btn dk" : "hot", "", "box-shadow:none" + (on === "mine" ? "" : ";color:#210203"))}
  ${BTN(197, y, 155, 44, on === "guild" ? 'role="tab" aria-selected="true"' : G("gquests") + ' role="tab" aria-selected="false"', `<span class="ab t m16" style="left:25px;top:14px">Guild Quests</span>`, on === "guild" ? "btn dk" : "hot", "", "box-shadow:none" + (on === "guild" ? "" : ";color:#210203"))}`;
}
function chips(y, which, screen) {
  const f = ui.filter || "all";
  const lab = f === "all" ? "All" : DIFF[f].label;
  const chip = (x, w, text, on, act) => BTN(x, y, w, 30, on ? 'aria-pressed="true"' : act + ' aria-pressed="false"', `<span class="ab t m16 c" style="left:0;top:7px;width:${w - 2}px">${text}</span>`, on ? "btn dk" : "btn light", "", "border-radius:4px");
  return `<label class="ab btn light" style="${box(37, y, 80, 30)}border-radius:4px;justify-content:flex-start;padding-left:21px;gap:12px;cursor:pointer">
      <span class="t m16">${lab}</span><img src="img/i_caret_down_d.webp" alt="" style="width:12px;height:12px">
      <select ${A("filter")} aria-label="Filter by difficulty" style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px">${["all", "easy", "medium", "hard"].map((k) => `<option value="${k}"${k === f ? " selected" : ""}>${k === "all" ? "All" : DIFF[k].label}</option>`).join("")}</select></label>
    ${chip(147, 100, "Active", which === "active", A("tab", screen === "quests" ? "quests" : "gq-active"))}
    ${chip(257, 100, "Completed", which === "completed", A("tab", screen === "quests" ? "completed" : "gq-completed"))}`;
}
const fab = (act, label) => BTN(321, 680, 56, 56, act, ICO("i_plus", 7, 7, 42, "#F3EBDD"), "hot", label, "background:#1E352F;border-radius:50%;box-shadow:0 4px 4px rgba(0,0,0,.25);z-index:4");
function questCard(x, top) {
  const d = DIFF[x.diff], hp = hpOf(x);
  return `<a href="#" class="ab" ${G("battle", { id: x.id })} aria-label="${esc(x.title)}, Lv. ${d.lv} ${d.label}, HP ${hp} of ${d.hp}" style="${box(30, top, 330, 100)}">
    <span class="ab card" style="${box(0, 0, 330, 100)}"></span>${creatureThumb(x, -12, -22)}
    ${T(109, 19, esc(x.title), "m16", "max-width:190px;overflow:hidden;text-overflow:ellipsis")}${T(113, 47, `Lv. ${d.lv} - <b class="${x.diff}">${d.label}</b>`)}
    ${bar(109, 71, 118, 12, pct(hp, d.hp))}${T(234, 71, `HP ${hp}/${d.hp}`, "m12", "color:#000")}${IMG("i_caret_right_d", 300, 38, 24, 24)}</a>`;
}
function doneCard(x, top) {
  const d = DIFF[x.diff];
  const inner = `<span class="ab card" style="${box(0, 0, 330, 100)}"></span>${creatureThumb(x, -12, -22, true)}
    ${T(109, 19, esc(x.title), "m16", "max-width:190px;overflow:hidden;text-overflow:ellipsis")}${T(113, 47, `Lv. ${d.lv} - <b class="${x.diff}">${d.label}</b>`)}
    ${T(109, 71, x.claimed ? "Defeated · Rewards claimed" : "Defeated · Tap to claim rewards", "m12 bd", "color:#1E352F;line-height:15px")}`;
  return x.claimed ? `<div class="ab" style="${box(30, top, 330, 100)}" aria-label="${esc(x.title)}, defeated, rewards claimed">${inner}</div>`
    : `<a href="#" class="ab" ${G("victory", { id: x.id })} style="${box(30, top, 330, 100)}">${inner}${IMG("i_caret_right_d", 300, 38, 24, 24)}</a>`;
}

/* Quest Battle (solo and guild) */
const BG = { goblin: "bg_goblin", slime: "bg_slime", wyvern: "bg_wyvern", ghoul: "bg_ghoul", golem: "bg_golem", manticore: "bg_manticore" };
SCREENS.battle = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.quests();
  const d = DIFF[x.diff], hp = hpOf(x), c = creature(x);
  const me = x.guild ? x.done.includes("you") : false;
  const waiting = x.guild ? x.party.length - x.done.length : 0;
  let h = `<div class="scr"><div class="ab${ui.hit ? " hit" : ""}" style="${box(0, 0, 393, 586)}">${IMG(BG[c], 0, 0, 393, 586)}</div>${status()}
  ${backBtn(A("battleBack"), "Back")}${ribbon(196.5, x.guild ? "Guild Battle" : "Quest Battle", 195)}
  ${x.guild ? "" : BTN(326, 76, 43, 43, A("options"), IMG("i_dots_d", 6.5, 6.5, 30, 30), "card", "Quest options", "background:#F1F1F1")}`;
  if (x.guild) h += partyBar(x);
  h += `<div class="ab cream-card" style="${box(42, 532, 310, 35)}border:1px solid #210203" role="meter" aria-label="Creature health" aria-valuemin="0" aria-valuemax="${d.hp}" aria-valuenow="${hp}"></div>
  ${IMG("i_heart", 56, 538, 24, 24)}${T(89, 542, `HP ${hp}/${d.hp}`, "m16")}${bar(171, 542, 166, 16, pct(hp, d.hp))}
  ${tag(35, 606, "Quest Details")}${tag(213, 606, "Rewards")}
  <div class="ab" style="${box(196, 606, 1, 147)}background:#210203"></div>${smallDiamond(192, 672)}
  ${T(24, 653, `<b>Task</b>: ${esc(x.title)}`, "m12", "max-width:182px;overflow:hidden;text-overflow:ellipsis;line-height:13px")}
  ${T(24, 680, `<b>Difficulty</b>: <b class="${x.diff}">${d.label}</b>`)}${T(24, 707, `<b>Due</b>:  ${x.due ? due(x.due) : "No due date"}`)}
  ${IMG("i_laurels_d", 247, 651, 22, 22)}${T(275, 656, `+${d.xp} XP`)}${IMG("i_coins", 247, 687, 22, 22)}${T(275, 692, `+${d.gold} Gold`)}
  ${x.guild ? ICO("i_users", 249, 723, 18) + T(275, 728, `+${d.xp} Guild XP`) : ""}`;
  if (x.guild && me) {
    h += TC(0, 752, 393, "Your part is done! Your guild will finish the fight.", "m12 bd", "color:#1E352F;line-height:15px");
    h += BTN(42, 772, 310, 48, "disabled", `Waiting on ${waiting} member${waiting === 1 ? "" : "s"}`, "btn off");
  } else {
    h += BTN(42, 772, 310, 48, A("complete"), x.guild ? "Complete My Part" : "Complete Task", "btn dk");
  }
  return h + "</div>";
};
function partyBar(x) {
  const avatar = (id) => (id === "you" ? "a_you" : "a_" + id);
  let h = `<div class="ab card" style="${box(42, 478, 310, 46)}" role="group" aria-label="Party ${x.done.length} of ${x.party.length} done"></div>
  ${T(54, 494, `Party ${x.done.length}/${x.party.length}`, "m12 bd", "line-height:15px")}`;
  x.party.forEach((id, i) => {
    const done = x.done.includes(id), ax = 128 + i * 36;
    h += IMG(avatar(id), ax, 485, 32, 32, done ? "" : "opacity:.55");
    if (done) h += IMG("i_done", ax + 21, 504, 14, 14);
    h += `<span class="sr">${id === "you" ? "You" : esc(member(id)?.name || id)}: ${done ? "done" : "not done"}</span>`;
  });
  return h;
}

/* Victory */
const DEF = { goblin: "bg_goblin_def", slime: "bg_slime_def", wyvern: "bg_wyvern_def", ghoul: "bg_ghoul_def", golem: "bg_golem_def", manticore: "bg_manticore_def" };
SCREENS.victory = () => {
  const x = q(route.p.id);
  if (!x) return SCREENS.home();
  const d = DIFF[x.diff];
  return `<div class="scr">${IMG(DEF[creature(x)], 0, 0, 393, 586)}${status()}${ribbon(196.5, "VICTORY!", 195)}
  ${x.guild ? partyBar(x) : ""}
  <div class="ab cream-card" style="${box(42, 532, 310, 35)}border:1px solid #210203"></div>${IMG("i_heart", 56, 538, 24, 24)}${T(89, 542, `HP 0/${d.hp}`, "m16")}${bar(171, 542, 166, 16, 0)}
  <div class="ab cream-card" style="${box(32, 607, 330, 108)}"></div>${tag(124, 613, "Rewards Earned")}
  ${ICO("i_laurels", 74, 653, 32)}${T(113, 661, `+${d.xp} XP`, "m16")}<div class="ab" style="${box(196, 654, 1, 34)}background:#210203"></div>${ICO("i_coins", 224, 653, 32)}${T(263, 661, `+${d.gold} Gold`, "m16")}
  ${x.guild ? TC(32, 692, 330, `Guild: +${d.xp} Guild XP  ·  +${d.gold} Guild Gold`, "m12", "line-height:16px") : ""}
  ${victoryButtons(x, d)}
  </div>`;
};
/* A/B test. Version A: the original pair of equal buttons.
   Version B (unclaimed rewards only): a larger gold Claim button showing the rewards, and "View Quests" shrunk to a text link. */
const victoryButtons = (x, d) => {
  const back = x.guild ? G("gquests") : A("tab", "quests");
  const backLabel = x.guild ? "View Guild Quests" : "View Quests";
  if (window.TDT_VARIANT === "B" && !x.claimed) {
    return `${BTN(32, 724, 330, 66, A("claim"), `${ICO("i_check", 0, 0, 32, "#F3EBDD", "position:relative;filter:brightness(0)")}<span class="cb-stack"><span>Claim Rewards</span><small>+${d.xp} XP · +${d.gold} Gold</small></span>`, "btn claim-b")}
  ${BTN(42, 802, 310, 32, back, backLabel, "linkbtn")}`;
  }
  return `${x.claimed ? BTN(42, 726, 310, 48, "disabled", `${ICO("i_check", 0, 0, 32, "#F3EBDD", "position:relative")}<span>Rewards Claimed</span>`, "btn off")
    : BTN(42, 726, 310, 48, A("claim"), `${ICO("i_check", 0, 0, 32, "#F3EBDD", "position:relative")}<span>Claim Rewards</span>`, "btn dk")}
  ${BTN(42, 786, 310, 48, back, `${ICO("i_book", 0, 0, 32, "#210203", "position:relative")}<span>${backLabel}</span>`, "btn light")}`;
};

/* New / Edit Quest */
SCREENS.create = () => {
  const dr = draft;
  const edit = dr.mode === "edit";
  const st = (k) => {
    const on = dr.diff === k;
    const col = { easy: "#509F00", medium: "#CF821D", hard: "#DD030A" }[k];
    return `background:${col};color:${k === "hard" ? "#fff" : "#210203"};border-radius:10px;border:${on ? "3px solid #1E352F" : "1px solid #210203"};box-shadow:0 4px 4px rgba(0,0,0,.25);` + (dr.diff && !on ? "opacity:.4;" : "");
  };
  let h = `<div class="scr">${header("hdr_newquest")}${ribbon(196.5, edit ? "Edit Quest" : dr.mode === "guild" ? "New Quest" : "New Quest", 195)}${backBtn(A("formBack"), "Back without saving")}
  <div class="ab dark" style="${box(32, 165, 330, 200)}border-radius:10px;box-shadow:0 4px 4px rgba(0,0,0,.25)"></div>
  <label for="qtitle" class="ab t m16 cream" style="left:49px;top:198px">Quest Title</label>
  <input id="qtitle" class="ab field${dr.err === "title" ? " err" : ""}" style="${box(150, 191, 200, 30)}" maxlength="40" placeholder="e.g. Finish Presentation" value="${esc(dr.title)}" data-field="title" autocomplete="off" ${dr.err === "title" ? 'aria-invalid="true" aria-describedby="terr"' : ""}>
  ${dr.err === "title" ? `<span class="ab" style="${box(150, 228, 6, 6)}background:#DD030A;border-radius:50%"></span><span id="terr" class="ab t m10 cream" style="left:160px;top:224px">Title is required to create a quest</span>` : ""}
  <label for="qdesc" class="ab m16 cream" style="${box(49, 250, 95)}line-height:16px">Description (Optional)</label>
  <textarea id="qdesc" class="ab field" style="${box(150, 243, 200, 70)}" maxlength="160" data-field="desc">${esc(dr.desc)}</textarea>
  <label class="ab" style="${box(32, 335, 330, 30)}background:#F3EBDD;border-radius:0 0 10px 10px;cursor:pointer">
    ${ICO("i_calendar", 17, 3, 24)}<span class="ab t m16" style="left:48px;top:7px">${dr.due ? "Due Date: " + due(dr.due) : "Due Date (Optional)"}</span>
    ${dr.due ? `<button class="ab hot" ${A("clearDue")} aria-label="Clear due date" style="${box(290, 3, 36, 24)}z-index:2">${ICO("i_cross", 10, 2, 20)}</button>` : IMG("i_caret_right_d", 294, 3, 24, 24)}
    <input type="date" data-field="due" value="${esc(dr.due)}" aria-label="Due date" style="position:absolute;inset:0;opacity:0;cursor:pointer;width:100%">
  </label>
  <div class="ab card" role="radiogroup" aria-label="Difficulty" style="${box(32, 395, 330, 100)}${dr.err === "diff" ? "border:2px solid #DD030A;" : ""}"></div>
  ${["easy", "medium", "hard"].map((k, i) => BTN([43, 149, 255][i], 405, 95, 80, A("pickDiff", k) + ` role="radio" aria-checked="${dr.diff === k}"`, `<span class="t m16">${DIFF[k].label}</span>`, "", "", st(k) + "display:flex;align-items:center;justify-content:center")).join("")}
  ${dr.err === "diff" ? `<span class="ab" style="${box(36, 508, 6, 6)}background:#DD030A;border-radius:50%"></span>${T(48, 503, "Choose a difficulty to create your quest", "m12", "line-height:15px")}` : ""}`;
  if (dr.diff && !(modal && modal.type === "created")) {
    const d = DIFF[dr.diff], c = CREATURE[dr.mode === "guild" ? "guild" : "solo"][dr.diff];
    const prev = { slime: ["slime", 65, 580, 80, 72], goblin: ["goblin", 56, 544, 98, 108], wyvern: ["wyvern", 35, 502, 139, 150], ghoul: ["ghoul", 72, 548, 76, 103], golem: ["golem", 50, 540, 102, 112], manticore: ["manticore", 40, 516, 136, 136] }[c];
    h += IMG(...prev) + T(186, 540, "Your quest becomes a", "m12", "line-height:15px") + T(186, 560, `Lv. ${d.lv} - ${d.label}`, `m14 bd ${dr.diff}`, "line-height:17px") + T(186, 584, `HP ${d.hp}  ·  +${d.xp} XP  ·  +${d.gold} Gold`, "m12", "line-height:15px");
  }
  h += BTN(32, 662, 330, 50, A(edit ? "saveQuest" : "createQuest"), edit ? "Save Changes" : "Create", "btn light");
  return h + nav(dr.mode === "guild" ? "guild" : "quests") + "</div>";
};

/* Guild */
SCREENS.guild = () => {
  const g = S.guild;
  if (!g) return noGuild();
  const need = guildXpToNext(g.level);
  return `<div class="scr">${header("hdr_guild")}${ribbon(196.5, "Guild", 138)}
  ${IMG("guild_banner", 24, 141, 117, 175)}
  <div class="ab lb" style="${box(165, 161, 150)}font-size:16px;line-height:16px">${esc(g.name)}</div>
  ${ICO("i_users", 165, 204, 16)}${T(186, 207, `${g.members.length + 1} Members`)}
  <div class="ab m12" style="${box(165, 229, 181)}line-height:12px;max-height:38px;overflow:hidden">${esc(g.desc)}</div>
  ${IMG("div_h", 191, 268, 126, 10)}
  ${BTN(327, 157, 32, 32, A("guildSettings"), ICO("i_settings", 7, 7, 18), "hot", "Guild settings", "background:#F1F1F1;border-radius:50%;border:1px solid #210203;box-shadow:0 4px 4px rgba(0,0,0,.25)")}
  <div class="ab cream-card" style="${box(34, 324, 326, 64)}"></div>${IMG("guild_shield", 26, 310, 98, 90)}
  ${T(118, 332, "Guild Level", "m16")}${T(340, 334, `${g.xp} / ${need} XP`, "m12", "transform:translateX(-100%)")}${bar(118, 359, 222, 12, pct(g.xp, need))}
  ${gtile(34, G("gquests"), "i_swords", "Guild Quests")}${gtile(147, G("members"), "i_users", "Members")}${gtile(260, A("invite"), "i_envelope", "Invites")}
  <div class="ab cream-card" style="${box(29, 512, 329, 140)}"></div>${ICO("i_bullseye", 47, 526, 24)}${T(79, 530, "Guild Progress", "m16")}
  ${ICO("i_swords", 96, 567, 32)}${TC(54, 611, 116, `<b>${fmt(g.completed)}</b><br>Quests  Completed`, "m12", "line-height:12px")}
  ${IMG("div_v", 199, 546, 7, 93)}${IMG("i_coins", 262, 567, 32, 32)}${TC(246, 609, 64, `<b>${fmt(g.gold)}</b><br>Guild Gold`, "m12", "line-height:12px")}
  ${nav("guild")}</div>`;
};
const gtile = (x, act, icon, label) => BTN(x, 414, 100, 70, act, `${ICO(icon, 34, 12, 32)}<span class="ab t m12 c" style="left:0;top:46px;width:100px">${label}</span>`, "card", label);
function noGuild() {
  return `<div class="scr">${header("hdr_guild")}${ribbon(196.5, "Guild", 138)}
  ${IMG("guild_banner", 138, 160, 117, 175, "filter:grayscale(1);opacity:.45")}
  <div class="ab cream-card" style="${box(32, 360, 330, 150)}"></div>
  ${TC(32, 382, 330, "You're not in a guild", "lb m16", "font-size:18px;line-height:20px")}
  <div class="ab m12 c" style="${box(56, 414, 282)}line-height:16px">Join your family and friends with an invitation code to fight creatures together.</div>
  <input id="joincode" class="ab field c" style="${box(76, 456, 140, 36)}font-size:14px;letter-spacing:.06em" placeholder="SLAY-4821" aria-label="Invitation code" maxlength="12" autocomplete="off">
  ${BTN(226, 456, 90, 36, A("join"), "Join", "btn dk")}
  ${ui.joinErr ? TC(32, 520, 330, "No guild has that code. Try SLAY-4821.", "m12 bd", "color:#DD030A;line-height:15px") : ""}
  ${nav("guild")}</div>`;
}

/* Guild Quests */
SCREENS.gquests = () => {
  if (!S.guild) return noGuild();
  const which = route.p.tab || "active", f = ui.filter || "all";
  let list = S.quests.filter((x) => x.guild && x.status === (which === "completed" ? "done" : "active"));
  if (f !== "all") list = list.filter((x) => x.diff === f);
  const pos = (i) => [28, 149, 279][i] ?? 279 + (i - 2) * 125;
  const cards = list.map((x, i) => gcard(x, pos(i))).join("");
  const empty = !list.length ? `<div class="ab cream-card m14 c" style="${box(30, 28, 330, 100)}display:flex;align-items:center;justify-content:center;padding:0 24px;line-height:19px">${which === "completed" ? "No guild creatures defeated yet." : "No guild quests. Tap + to start one for the party."}</div>` : "";
  return `<div class="scr">${header("hdr_gquests")}${ribbon(196.5, "Guild Quests", 239)}
  <div class="ab scroll" data-scroll="gq-${which}" style="${box(0, 250, 393, 498)}">${cards}${empty}<div style="height:${list.length ? pos(list.length - 1) + 200 : 140}px"></div></div>
  ${seg(152, "guild")}${chips(221, which, "gquests")}
  ${fab(A("newQuest", "guild"), "Create guild quest")}${nav("guild")}</div>`;
};
function gcard(x, top) {
  const d = DIFF[x.diff], n = x.done.length, N = x.party.length;
  const doneQ = x.status === "done";
  const act = doneQ ? (x.claimed ? "" : G("victory", { id: x.id })) : G("battle", { id: x.id });
  const inner = `<span class="ab card" style="${box(0, 0, 330, 100)}"></span>${creatureThumb(x, -12, -22, doneQ)}
    ${T(109, 19, esc(x.title), "m16", "max-width:190px;overflow:hidden;text-overflow:ellipsis")}${T(113, 47, d.label)}
    ${doneQ ? T(109, 71, x.claimed ? "Defeated · Rewards claimed" : "Defeated · Tap to claim rewards", "m12 bd", "color:#1E352F;line-height:15px")
      : ICO("i_users", 115, 71, 12) + T(134, 71, `${n}/${N}`) + bar(159, 71, 118, 12, pct(n, N))}
    ${act ? IMG("i_caret_right_d", 300, 38, 24, 24) : ""}`;
  return act ? `<a href="#" class="ab" ${act} aria-label="${esc(x.title)}, ${d.label}, party ${n} of ${N}" style="${box(30, top, 330, 100)}">${inner}</a>` : `<div class="ab" style="${box(30, top, 330, 100)}">${inner}</div>`;
}

/* Members */
SCREENS.members = () => {
  const g = S.guild;
  if (!g) return noGuild();
  const online = g.members.filter((m) => m.online).length + 1;
  const rows = g.members.map((m, i) => {
    const y = i * 97;
    const pic = PORTRAIT[m.id] ? IMG("p_" + m.id, ...PORTRAIT[m.id]) : IMG("a_" + m.id, 44, 22, 70, 70);
    return `<div class="ab" style="${box(0, y, 393, 94)}">
      <div class="ab cream-card" style="${box(24, 22, 345, 70)}"></div>${pic}
      ${T(143, 31, esc(m.name), "lb m16", "font-size:16px")}${IMG("div_member", 143 + 43, 50, 40, 4)}
      ${T(143, 54, esc(m.cls) + (m.role !== "Member" ? " · " + m.role : ""), "m12", "line-height:16px")}${T(143, 67, "Lv." + m.lv, "m12", "line-height:16px")}
      ${BTN(319, 35, 44, 44, A("memberOptions", m.id), `<span class="ab" style="${box(7, 7, 30, 30)}background:#F1F1F1;border:1px solid #210203;border-radius:50%;box-shadow:0 4px 4px rgba(0,0,0,.25)"></span>${IMG("i_dots_d", 10, 10, 24, 24)}`, "hot", "Options for " + m.name)}
    </div>`;
  }).join("");
  return `<div class="scr">${header("hdr_members")}${ribbon(196.5, "Members", 189)}${backBtn(A("toGuild"), "Back to Guild")}
  <div class="ab cream-card" style="${box(24, 160, 345, 100)}"></div>${IMG("guild_banner", 34, 161, 67, 101)}
  ${T(111, 190, esc(g.name), "lb m16", "max-width:240px;overflow:hidden;text-overflow:ellipsis")}${T(111, 210, "Lv. " + g.level, "m12", "line-height:16px")}
  ${ICO("i_users", 265, 233, 16)}${T(286, 233, `Online ${online}/${g.members.length + 1}`, "m12", "line-height:16px")}
  <div class="ab scroll" data-scroll="members" style="${box(0, 266, 393, 406)}">${rows}<div style="height:${g.members.length * 97 + 6}px"></div></div>
  ${BTN(43, 682, 140, 40, A("invite"), "Invite Members", "btn light")}${BTN(216, 682, 140, 40, A("roles"), "Manage Roles", "btn light")}
  ${nav("guild")}</div>`;
};

/* Shop */
SCREENS.store = () => {
  const p = S.player;
  const cards = SHOP.map((c) => {
    const s = skin(c.id), owned = p.owned.includes(c.id);
    const cur = p.skin === c.id;
    const a = owned ? G("customize", { sel: c.id }) : A("buy", c.id);
    return `<button class="ab card" ${a} aria-label="${s.name}, ${owned ? (cur ? "equipped" : "owned") : fmt(s.price) + " gold"}" style="${box(c.x, c.y, 145, 160)}border-radius:4px;${owned ? "background:#E4E4E4" : ""}">
      ${IMG(s.img, ...c.art, owned ? "filter:grayscale(1);opacity:.5" : "")}
      ${TC(0, 110, 143, s.name, "m12 sb", owned ? "color:#7A7272;line-height:15px" : "line-height:15px")}
      ${owned ? `<span class="ab t m12 c" style="${box(20, 130, 104, 22)}background:#F3EBDD;border:1px solid #210203;border-radius:4px;line-height:20px">${cur ? "Equipped" : "Owned"}</span>`
        : `<span class="ab" style="${box(20, 130, 104, 22)}background:#1E352F;border-radius:4px;box-shadow:0 4px 4px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;gap:5px"><span class="t m12 cream" style="line-height:15px">${fmt(s.price)}</span>${IMG("i_coins", 0, 0, 14, 14, "position:relative")}</span>`}
    </button>`;
  }).join("");
  return `<div class="scr">${header("hdr_store")}${ribbon(196.5, "Shop", 138)}
  <div class="ab cream-card" role="group" aria-label="Wallet" style="${box(36, 146, 322, 36)}border-radius:8px"></div>
  ${IMG("i_coins", 64, 153, 22, 22)}${T(92, 155, fmt(p.gold), "m14 bd", "line-height:17px;font-size:14px")}${T(140, 157, "Gold", "m12", "line-height:15px")}
  <div class="ab" style="${box(196, 154, 1, 20)}background:#523C36"></div>
  ${IMG("i_diamond", 229, 153, 21, 21)}${T(256, 155, fmt(p.gems), "m14 bd", "line-height:17px;font-size:14px")}${T(291, 157, "Gems", "m12", "line-height:15px")}
  ${cards}${nav("shop")}</div>`;
};

/* Profile */
SCREENS.profile = () => {
  const p = S.player, need = xpToNext(p.level), st = S.stats;
  const max = Math.max(18.5, st.discipline, st.focus, st.consistency, st.motivation);
  const row = (icon, y, label, v, iy) => `${ICO(icon, icon === "i_heart" || icon === "i_brain" ? 55 : 57, iy, 24)}${T(94, y, label)}${bar(175, y, 138, 12, v / max)}${T(331, y, v, "m12 bd")}`;
  return `<div class="scr">${header("hdr_profile")}${ribbon(196.5, "Profile", 148)}
  ${crest(4, 141, 165)}
  <h2 class="ab t lb" style="left:178px;top:186px;font-weight:400;font-size:24px;line-height:24px;max-width:145px;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</h2>
  ${IMG("div_h", 178, 213, 133, 10)}${T(178, 228, `LV. ${p.level} Adventurer`)}${T(178, 251, `${p.xp} / ${need} XP`)}${bar(178, 265, 166, 12, pct(p.xp, need))}
  ${BTN(328, 170, 32, 32, A("profileSettings"), ICO("i_settings", 7, 7, 18), "hot", "Settings", "background:#F1F1F1;border-radius:50%;border:1px solid #210203;box-shadow:0 4px 4px rgba(0,0,0,.25)")}
  ${ptile(34, A("tab", "completed"), ICO("i_swords", 38, 10, 24), fmt(p.lifetime), "Quests")}${ptile(147, G("guild"), ICO("i_users", 38, 11, 24), S.guild ? 1 : 0, "Guilds")}${ptile(260, G("store"), IMG("i_coins", 38, 11, 24, 24), fmt(p.gold), "Gold")}
  <div class="ab cream-card" style="${box(34, 421, 326, 220)}"></div>${TC(34, 437, 326, "Adventurer Stats", "lb m16")}
  ${row("i_heart", 482, "Discipline", st.discipline, 476)}${row("i_brain", 520, "Focus", st.focus, 516)}${row("i_muscle", 562, "Consistency", st.consistency, 556)}${row("i_star", 602, "Motivation", st.motivation, 596)}
  ${BTN(34, 664, 326, 52, G("customize"), `${IMG("i_shirt", 16, 7, 38, 38)}<span class="ab t m16" style="left:79px;top:18px">Customize Character</span>${IMG("i_caret_right_d", 279, 14, 24, 24)}`, "btn light")}
  ${nav("profile")}</div>`;
};
const ptile = (x, act, icon, num, label) => BTN(x, 328, 100, 70, act, `${icon}<span class="ab t m12 c" style="left:0;top:36px;width:100px;line-height:14px"><b>${num}</b><br>${label}</span>`, "cream-card", label);
function crest(x, y, s) {
  const id = S.player.skin;
  if (id === "hooded") return IMG("profile_crest", x, y, s, s);
  const sk = skin(id), ih = s * 0.62, iw = ih * ASPECT[id];
  const shield = "M82.5 14C104 14 124 20 142 27C145 28 147 31 147 35V78C147 112 122 138 82.5 152C43 138 18 112 18 78V35C18 31 20 28 23 27C41 20 61 14 82.5 14Z";
  return `<svg class="ab" style="${box(x, y, s, s)}filter:drop-shadow(0 4px 4px rgba(0,0,0,.25))" viewBox="0 0 165 165" aria-hidden="true"><defs><clipPath id="crestclip"><path d="${shield}"/></clipPath></defs>
    <path d="${shield}" fill="#1E352F"/><image href="img/${sk.img}.webp" x="${(165 - iw) / 2}" y="${165 * 0.2}" width="${iw}" height="${ih}" clip-path="url(#crestclip)"/></svg>`;
}

/* Customize Character */
SCREENS.customize = () => {
  const p = S.player;
  const sel = ui.sel || route.p.sel || (p.skin !== "hooded" ? p.skin : "frog");
  const s = skin(sel), owned = p.owned.includes(sel), cur = p.skin === sel;
  const big = { frog: [37, 207, 319, 322], chipmunk: [37, 258, 319, 271], bunny: [70, 207, 253, 322], mouse: [71, 207, 251, 322], hedgehog: [37, 236, 319, 293], chickadee: [54, 207, 284, 322] }[sel];
  const thumbs = { frog: [10, 14, 106, 107], chipmunk: [10, 31, 106, 90], bunny: [19, 9, 88, 112], mouse: [19, 9, 88, 112], hedgehog: [10, 24, 106, 97], chickadee: [14, 9, 99, 112] };
  const row = SKINS.map((k, i) => `<button class="ab card" ${A("pickSkin", k.id)} aria-pressed="${k.id === sel}" aria-label="${k.name}${p.owned.includes(k.id) ? "" : " (not owned)"}" style="${box(16 + i * 138, 6, 126, 126)}${k.id === sel ? "border:3px solid #1E352F;" : ""}">
      ${IMG(k.img, ...thumbs[k.id].map((v, j) => (k.id === sel && j < 2 ? v - 2 : v)))}</button>`).join("");
  return `<div class="scr">${header("hdr_customize")}${ribbon(196.5, "Customize", 206)}
  ${BTN(351, 146, 32, 32, A("toProfile"), ICO("i_cross", 4, 4, 24), "hot", "Close", "background:#F1F1F1;border-radius:50%;border:1px solid #210203;box-shadow:0 4px 4px rgba(0,0,0,.25)")}
  ${IMG(s.img, ...big)}
  <h2 class="ab t lb bd" style="left:24px;top:556px;font-size:20px;line-height:25px">${s.name}</h2>
  ${owned ? BTN(283, 544, 100, 45, cur ? "disabled" : A("equip", sel), cur ? "Equipped" : "Select", "btn light", "", "font-size:" + (cur ? "18px" : "22px"))
    : BTN(283, 544, 100, 45, A("buy", sel), `<span style="font-size:20px">Buy</span>`, "btn light", "Buy " + s.name)}
  <div class="ab" style="${box(0, 600, 393, 2)}background:#210203"></div>
  <div class="ab hscroll" data-scroll="skins" style="${box(0, 604, 393, 144)}"><div style="position:relative;width:848px;height:138px">${row}</div></div>
  ${nav("profile")}</div>`;
};

/* ---------------- Popups ---------------- */
const MODALS = {};

MODALS.options = () => {
  const x = q(route.p.id);
  return popup("Quest Options", 180, `${pbtn(365, "Edit Quest", A("editQuest"))}${pbtn(419, x.pinned ? "Unpin from Home" : "Pin to Home", A("togglePin"))}${pbtn(473, "Delete Quest", A("askDelete"), "red")}`).html;
};
MODALS.del = () => {
  const x = q(route.p.id);
  return popup("Delete Quest?", 172, `<div class="ab m12 c" style="${box(80, 369, 232)}line-height:15px">${esc(x.title)} and its creature will be removed. This can't be undone.</div>
    ${pbtn(415, "Keep Quest", A("close"))}${pbtn(469, "Delete", A("deleteQuest"), "red")}`).html;
};
MODALS.claimed = () => {
  const x = q(route.p.id), d = DIFF[x.diff], p = S.player, need = xpToNext(p.level);
  if (!x.guild) {
    return popup(modal.levelUp ? "Level Up!" : "Rewards Claimed!", 228, `
      ${ICO("i_laurels", 92, 345, 26)}${T(124, 350, `+${d.xp} XP`, "m14", "line-height:17px")}${ICO("i_coins", 210, 345, 26)}${T(242, 350, `+${d.gold} Gold`, "m14", "line-height:17px")}
      ${T(76, 385, `<span class="xp-n">${fmt(fxStart() ? modal.fx.xp0 : p.xp)}</span> / ${need} XP`, "m12", "line-height:15px")}${T(316, 385, modal.levelUp ? `Now Lv. ${p.level}!` : `${need - p.xp} XP to Lv. ${p.level + 1}`, "m12" + (modal.levelUp ? " bd" : ""), "line-height:15px;transform:translateX(-100%)")}
      ${bar(76, 405, 240, 12, fxStart() ? pct(modal.fx.xp0, modal.fx.need0) : pct(p.xp, need))}
      ${pbtn(443, "View Quests", A("tab", "quests"), "dk")}${pbtn(497, "Back to Home", G("home"))}`).html + claimShop();
  }
  const g = S.guild, gneed = g ? guildXpToNext(g.level) : 1;
  return popup(modal.levelUp ? "Level Up!" : "Rewards Claimed!", 291, `
    ${TC(60, 309, 272, "You earned", "m12 bd", "line-height:15px")}
    ${ICO("i_laurels", 92, 332, 26)}${T(124, 337, `+${d.xp} XP`, "m14", "line-height:17px")}${ICO("i_coins", 210, 332, 26)}${T(242, 337, `+${d.gold} Gold`, "m14", "line-height:17px")}
    <div class="ab" style="${box(76, 370, 240, 1)}background:#A89C8C"></div>
    ${g ? `${TC(60, 383, 272, esc(g.name) + " earned", "m12 bd", "line-height:15px")}${T(76, 405, "Guild Level " + g.level, "m12", "line-height:15px")}${T(316, 405, `<span class="xp-n">${fmt(fxStart() ? modal.fx.gxp0 : g.xp)}</span> / ${gneed} XP`, "m12", "line-height:15px;transform:translateX(-100%)")}
      ${bar(76, 424, 240, 12, fxStart() ? pct(modal.fx.gxp0, modal.fx.gneed0) : pct(g.xp, gneed))}${TC(60, 448, 272, `+${d.gold} Guild Gold  ·  ${fmt(g.gold)} total`, "m12", "line-height:15px")}` : ""}
    ${pbtn(477, "View Guild Quests", G("gquests"), "dk")}${pbtn(531, "Back to Guild", G("guild"))}`).html + claimShop();
};
/* Claim animation: the XP bar fills from its old value, and coins fly from "+Gold" into the Shop chest on the tab bar. */
const fxStart = () => !!(modal && modal.fx && !modal.fx.done);
const claimShop = () => {
  const gold = fxStart() ? modal.fx.gold0 : S.player.gold;
  return `<div class="ab claim-nav" style="${box(0, 0, 393, 852)}">${nav("")}
  <div class="ab gold-badge" style="${box(209, 712, 120, 28)}">${IMG("i_coins", 8, 3, 20, 20, "position:absolute")}<span class="gold-n">${fmt(gold)}</span></div></div>`;
};
function claimFx() {
  const fx = modal && modal.fx, ph = phone();
  if (!fx || fx.done) return;
  fx.done = true;   // any later re-render shows the final values
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { render(); return; }
  const x = q(route.p.id), d = DIFF[x.diff];
  // XP bar: grow to the new value; on a level-up, fill to the end, then start the new level from empty
  const fill = ph.querySelector(".pop .fill");
  if (fill) {
    const full = fill.parentElement.clientWidth - 2;
    const lvUp = x.guild ? fx.gLevelUp : modal.levelUp;
    const end = x.guild ? (S.guild ? pct(S.guild.xp, guildXpToNext(S.guild.level)) : 0) : pct(S.player.xp, xpToNext(S.player.level));
    fill.style.transition = "width .9s cubic-bezier(.3,.7,.3,1)";
    const trk = fill.parentElement;
    trk.animate([{ boxShadow: "0 0 0 0 rgba(79,178,134,0)" }, { boxShadow: "0 0 10px 3px rgba(79,178,134,.8)" }, { boxShadow: "0 0 0 0 rgba(79,178,134,0)" }], { duration: 1200, delay: 250 });
    const n = ph.querySelector(".pop .xp-n");
    const endXp = x.guild ? (S.guild ? S.guild.xp : 0) : S.player.xp;
    const count = (a, b, ms) => { if (!n) return; const t0 = performance.now(); const step = (t) => { const k = Math.min(1, (t - t0) / ms); n.textContent = fmt(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    setTimeout(() => {
      if (!lvUp) { fill.style.width = Math.round(full * end) + "px"; count(x.guild ? fx.gxp0 : fx.xp0, endXp, 900); return; }
      fill.style.width = full + "px";
      setTimeout(() => { fill.style.transition = "none"; fill.style.width = "0px"; void fill.offsetWidth; fill.style.transition = "width .7s ease-out"; fill.style.width = Math.round(full * end) + "px"; count(0, endXp, 700); }, 950);
    }, 250);
  }
  // Coins: from the "+Gold" reward to the Shop chest (centre 269, 798)
  const sx = 223, sy = x.guild ? 345 : 358, tx = 269, ty = 798, N = 8;
  const num = ph.querySelector(".gold-badge .gold-n"), badge = ph.querySelector(".gold-badge");
  const chest = ph.querySelector('.claim-nav a[aria-label="Shop"] img');
  let landed = 0;
  for (let i = 0; i < N; i++) {
    const c = document.createElement("img");
    c.src = "img/i_coins.webp"; c.alt = ""; c.className = "ab fly-coin";
    c.style.cssText = `left:${sx - 13}px;top:${sy - 13}px;width:26px;height:26px`;
    ph.appendChild(c);
    const dx = tx - sx, dy = ty - sy, side = (i % 2 ? 1 : -1) * (30 + i * 9);
    const a = c.animate([
      { transform: "translate(0,0) scale(.6)", opacity: 0 },
      { transform: `translate(${side}px,${dy * 0.25}px) scale(1.15)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${dx * 0.7 + side * 0.3}px,${dy * 0.75}px) scale(1)`, opacity: 1, offset: 0.75 },
      { transform: `translate(${dx}px,${dy}px) scale(.5)`, opacity: 0.2 },
    ], { duration: 900, delay: 350 + i * 85, easing: "cubic-bezier(.45,0,.55,1)", fill: "both" });
    a.onfinish = () => {
      c.remove(); landed++;
      if (num) num.textContent = fmt(Math.round(fx.gold0 + (d.gold * landed) / N));
      if (chest) chest.animate([{ transform: "scale(1)" }, { transform: "scale(1.22) rotate(-6deg)" }, { transform: "scale(1)" }], { duration: 220 });
      if (badge && landed === N) badge.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 300 });
    };
  }
}
MODALS.created = () => {
  const dr = draft, d = DIFF[dr.diff], hard = dr.diff === "hard";
  const c = CREATURE[dr.mode === "guild" ? "guild" : "solo"][dr.diff];
  const top = hard ? 175 : 125, H = hard ? 426 : 376, o = hard ? 50 : 0;
  const pic = { goblin: ["goblin", 115, 194, 135, 148], slime: ["slime", 141, 225, 111, 99], wyvern: ["wyvern", 121, 223, 151, 163], golem: ["golem", 140, 222, 113, 124], ghoul: ["ghoul", 155, 220, 84, 114], manticore: ["manticore", 126, 222, 141, 141] }[c];
  return `<div class="ab" style="inset:0;background:rgba(0,0,0,.5);z-index:20"></div>
  <div class="ab pop modal-in" role="dialog" aria-modal="true" aria-label="Quest Created" style="inset:0">
    <div class="ab dark" style="${box(38, 217, 317, H)}border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.35)"></div>
    <div class="ab" style="${box(38, 217, 317, top)}background:#F3EBDD;border-radius:10px 10px 0 0"></div>
    ${hard ? IMG(...pic) : ""}
    <div class="ab" style="${box(102, 182, 190, 35)}background:#F3EBDD;border-radius:10px 10px 0 0"></div>
    ${TC(102, 192, 190, "Quest Created!", "lb bd", "font-size:16px;line-height:16px")}
    ${hard ? "" : IMG(...pic)}
    <div class="ab cream-card" style="${box(47, 351 + o, 300, 100)}"></div>
    ${T(66, 365 + o, "Task:", "m16")}${T(66, 388 + o, esc(dr.title), "m14", "max-width:150px;overflow:hidden;text-overflow:ellipsis")}
    ${T(229, 365 + o, "Difficulty:", "m16")}${T(229, 388 + o, d.label, `m14 bd ${dr.diff}`)}
    ${T(80, 423 + o, `HP ${d.hp}/${d.hp}`)}${bar(144, 424 + o, 145, 10, 1)}
    <div class="ab cream-card" style="${box(72, 463 + o, 250, 60)}"></div>
    ${ICO("i_laurels", 89, 483 + o, 24)}${T(116, 486 + o, `+${d.xp} XP`, "m16")}${IMG("div_v", 194, 473 + o, 6, 40)}${IMG("i_coins", 205, 483 + o, 24, 24)}${T(231, 486 + o, `+${d.gold} Gold`, "m16")}
    ${BTN(113, 535 + o, 170, 30, A("addToList"), "Add to list", "btn light", "", "border-radius:8px")}
  </div>`;
};
MODALS.guildSettings = () => popup("Guild Settings", 180, `${pbtn(365, "Edit Guild Name", A("editGuild", "name"))}${pbtn(419, "Edit Description", A("editGuild", "desc"))}${pbtn(473, "Leave Guild", A("askLeave"), "red")}`).html;
MODALS.invite = () => {
  const g = S.guild;
  return popup("Invite Members", 230, `<div class="ab m13 c" style="${box(80, 340, 232)}line-height:15px">Share this code with family and friends so they can join ${esc(g.name)}.</div>
    ${BTN(117, 386, 160, 48, A("copyCode"), `<span class="t bd" style="font-size:18px;letter-spacing:.02em">${g.code}</span>`, "btn light", "Invitation code " + g.code)}
    ${pbtn(444, modal.copied ? "Copied!" : "Copy Code", A("copyCode"), "dk")}${pbtn(498, "Done", A("close"))}`).html;
};
MODALS.memberOptions = () => {
  const m = member(modal.id);
  return popup(esc(m.name), 180, `${pbtn(365, "View Profile", A("viewMember", m.id))}${pbtn(419, "Change Role", A("roles"))}${pbtn(473, "Remove from Guild", A("askRemove", m.id), "red")}`).html;
};
MODALS.viewMember = () => {
  const m = member(modal.id);
  const pic = PORTRAIT[m.id] ? IMG("p_" + m.id, 138, 352, 117, 96) : IMG("a_" + m.id, 156, 354, 80, 80);
  return popup(esc(m.name), 216, `${pic}${TC(60, 456, 272, `${esc(m.cls)} · Lv. ${m.lv}`, "m14", "line-height:17px")}${TC(60, 478, 272, `${m.role} · ${m.online ? "Online" : "Offline"}`, "m12", "line-height:15px")}${pbtn(503, "Close", A("close"))}`).html;
};
MODALS.roles = () => {
  const g = S.guild;
  const people = [{ id: "you", name: S.player.name + " (you)", role: S.player.myRole }].concat(g.members.map((m) => ({ id: m.id, name: m.name, role: m.role })));
  const roles = modal.roles;
  const rowsH = Math.min(people.length, 5) * 40;
  const H = rowsH + 106;
  const pop = popup("Manage Roles", H, "");
  const y0 = pop.y + 33 + 18;
  const rows = people.map((pp, i) => `<div class="ab" style="${box(16, i * 40, 240, 40)}">
      ${T(0, 8, esc(pp.name), "m12", "line-height:15px;max-width:136px;overflow:hidden;text-overflow:ellipsis")}
      <label class="ab" style="${box(140, 0, 100, 30)}background:#F1F1F1;border:1px solid #210203;border-radius:4px;box-shadow:0 2px 3px rgba(0,0,0,.2)">
        <span class="ab t" style="left:7px;top:8px;font:400 11px/13px Montserrat">${roles[pp.id]}</span>${IMG("i_caret_down_d", 81, 8, 12, 12)}
        <select ${A("setRole", pp.id)} aria-label="Role for ${esc(pp.name)}" style="position:absolute;inset:0;opacity:0;cursor:pointer;font-size:16px">${["Leader", "Officer", "Member"].map((r) => `<option${r === roles[pp.id] ? " selected" : ""}>${r}</option>`).join("")}</select></label>
      ${i < people.length - 1 ? `<div class="ab" style="${box(0, 34, 240, 1)}background:#C9BFAF"></div>` : ""}</div>`).join("");
  return popup("Manage Roles", H, `
    <div class="ab scroll" data-scroll="roles" style="${box(60, y0, 272, rowsH)}">${rows}<div style="height:${people.length * 40}px"></div></div>
    ${TC(60, y0 + rowsH + 6, 272, "A guild always keeps at least one Guild Leader.", "m10", modal.err ? "color:#DD030A;font-weight:700" : "")}
    ${pbtn(y0 + rowsH + 30, "Save Roles", A("saveRoles"), "dk")}`).html;
};
MODALS.confirm = () => popup(modal.title, 172, `<div class="ab m12 c" style="${box(80, 369, 232)}line-height:15px">${modal.body}</div>
    ${pbtn(415, modal.cancel, A("close"))}${pbtn(469, modal.ok, A(modal.act, modal.arg), "red")}`).html;
MODALS.text = () => {
  const ta = modal.multi;
  return popup(modal.title, ta ? 200 : 160, `
    ${ta ? `<textarea id="mtext" class="ab field" style="${box(76, 367, 240, 74)}font-size:14px;line-height:18px;border:1px solid #210203" maxlength="${modal.max}">${esc(modal.value)}</textarea>`
      : `<input id="mtext" class="ab field" style="${box(76, 371, 240, 40)}font-size:15px;border:1px solid #210203" maxlength="${modal.max}" value="${esc(modal.value)}" autocomplete="off">`}
    ${modal.err ? TC(60, ta ? 446 : 416, 272, modal.err, "m12 bd", "color:#DD030A;line-height:15px") : ""}
    ${pbtn(ta ? 462 : 434, "Save", A("saveText"), "dk")}`).html;
};
MODALS.buy = () => {
  const s = skin(modal.id);
  return popNarrow("Buy Skin!", 306, 248, `${art(s.id, 196.5, 353, 110)}
    ${TC(77, 471, 240, `Do you want to get ${s.name}?`, "m12")}
    ${BTN(122, 496, 150, 40, A("confirmBuy", s.id), `<span class="t m16 cream">Buy  ${fmt(s.price)}</span>${IMG("i_coins", 0, 0, 22, 22, "position:relative")}`, "btn dk", "Buy " + s.name + " for " + fmt(s.price) + " gold")}`);
};
MODALS.nogold = () => {
  const s = skin(modal.id);
  return popNarrow("Not Enough Gold", 278, 306, `${art(s.id, 196.5, 325, 110)}
    ${TC(77, 450, 240, `You need ${fmt(s.price - S.player.gold)} more gold.`, "m13", "line-height:17px")}
    ${BTN(97, 482, 200, 40, A("tab", "quests"), "Find Quests", "btn dk")}${BTN(97, 530, 200, 40, A("close"), "Keep Shopping", "btn light")}`);
};
MODALS.unlocked = () => {
  const s = skin(modal.id);
  return popup("Skin Unlocked!", 270, `${art(s.id, 196.5, 320, 110)}${TC(60, 440, 272, `${s.name} is now in your collection.`, "m12", "line-height:15px")}
    ${pbtn(464, "Equip Now", A("equipNow", s.id), "dk")}${pbtn(518, "Keep Shopping", A("close"))}`, { y: 273 }).html;
};
MODALS.profileSettings = () => popup("Settings", 126, `${pbtn(392, "Change Name", A("changeName"))}${pbtn(446, "Log Out", A("askLogout"), "red")}`, { y: 345 }).html;

/* ---------------- Actions ---------------- */

const ACT = {
  close: () => close(),
  tab: (t) => {
    if (t === "quests" || t === "completed") go("quests", { tab: t === "quests" ? "active" : "completed" }, { replace: route.name === "quests" });
    else go("gquests", { tab: t === "gq-active" ? "active" : "completed" }, { replace: route.name === "gquests" });
  },
  filter: (v) => { ui.filter = v; render(); },

  /* Quests */
  newQuest: (mode) => { draft = { mode, title: "", desc: "", due: "", diff: null, err: null }; go("create"); },
  formBack: () => { draft = null; back(route.p.from || "quests"); },
  pickDiff: (k) => { draft.diff = k; if (draft.err === "diff") draft.err = null; render(); },
  clearDue: () => { draft.due = ""; render(); },
  createQuest: () => {
    if (!draft.title.trim()) { draft.err = "title"; render(); focus("#qtitle"); return; }
    if (!draft.diff) { draft.err = "diff"; render(); return; }
    draft.err = null; open({ type: "created" });
  },
  addToList: () => {
    track(draft.mode === "guild" ? "guild_quest_created" : "quest_created");
    const base = { id: "q" + Date.now().toString(36), title: draft.title.trim(), desc: draft.desc.trim(), due: draft.due, diff: draft.diff, status: "active" };
    if (draft.mode === "guild") {
      const others = S.guild.members.slice(0, 5).map((m) => m.id);
      S.quests.unshift({ ...base, guild: true, party: ["you", ...others], done: [] });
      save(); draft = null; history = []; go("gquests", { tab: "active" }, { replace: true }); toast("Guild quest added");
    } else {
      S.quests.unshift({ ...base, hp: DIFF[draft.diff].hp, pinned: false });
      save(); draft = null; history = []; go("quests", { tab: "active" }, { replace: true }); toast("Quest added to your list");
    }
  },
  editQuest: () => {
    const x = q(route.p.id);
    draft = { mode: "edit", id: x.id, title: x.title, desc: x.desc || "", due: x.due || "", diff: x.diff, err: null };
    go("create");
  },
  saveQuest: () => {
    if (!draft.title.trim()) { draft.err = "title"; render(); focus("#qtitle"); return; }
    const x = q(draft.id);
    const keep = x.hp / DIFF[x.diff].hp;
    if (draft.diff !== x.diff) x.hp = Math.max(1, Math.round(DIFF[draft.diff].hp * keep));
    Object.assign(x, { title: draft.title.trim(), desc: draft.desc.trim(), due: draft.due, diff: draft.diff });
    save(); draft = null; back("quests"); toast("Changes saved");
  },
  options: () => open({ type: "options" }),
  togglePin: () => { const x = q(route.p.id); x.pinned = !x.pinned; save(); close(); toast(x.pinned ? "Pinned to Home" : "Unpinned from Home"); },
  askDelete: () => open({ type: "del" }),
  deleteQuest: () => { track("quest_deleted"); S.quests = S.quests.filter((x) => x.id !== route.p.id); save(); history = []; go("quests", { tab: "active" }, { replace: true }); toast("Quest deleted"); },
  battleBack: () => { const x = q(route.p.id); back(x && x.guild ? "gquests" : "quests"); },

  complete: () => {
    const x = q(route.p.id);
    ui.hit = true;
    if (x.guild) {
      x.done.push("you");
      if (x.done.length >= x.party.length) { finish(x); }
      else {
        save(); render(); toast("Your part is done!");
        // Prototype: teammates finish their parts after 3 seconds
        const id = x.id;
        timer = setTimeout(() => { const y = q(id); if (!y || route.name !== "battle" || route.p.id !== id) return; y.done = y.party.slice(); finish(y); }, 3000);
      }
    } else { x.hp = 0; finish(x); }
  },
  claim: () => {
    const x = q(route.p.id), d = DIFF[x.diff];
    if (x.claimed) return;
    x.claimed = true; track("rewards_claimed"); trackCompleted(x.id);
    const p = S.player, from = p.level;
    const fx = { gold0: p.gold, xp0: p.xp, need0: xpToNext(p.level), gxp0: S.guild ? S.guild.xp : 0, gneed0: S.guild ? guildXpToNext(S.guild.level) : 1, glevel0: S.guild ? S.guild.level : 0 };
    p.gold += d.gold; p.lifetime++; p.xp += d.xp;
    while (p.xp >= xpToNext(p.level)) { p.xp -= xpToNext(p.level); p.level++; }
    const st = S.stats; st.n++;
    if (x.due && new Date(x.due + "T23:59:59") >= new Date(x.doneAt)) st.discipline++;
    if (x.diff !== "easy" && st.n % 2 === 0) st.focus++;
    if (st.n % 3 === 0) st.consistency++;
    if (st.n % 2 === 1) st.motivation++;
    if (x.guild && S.guild) {
      const g = S.guild; g.xp += d.xp; g.gold += d.gold; g.completed++;
      while (g.xp >= guildXpToNext(g.level)) { g.xp -= guildXpToNext(g.level); g.level++; }
    }
    fx.gLevelUp = !!(x.guild && S.guild && S.guild.level > fx.glevel0);
    save(); open({ type: "claimed", levelUp: p.level > from, fx });
    claimFx();
  },

  /* Guild */
  toGuild: () => back("guild"),
  guildSettings: () => open({ type: "guildSettings" }),
  editGuild: (field) => open({ type: "text", field, title: field === "name" ? "Edit Guild Name" : "Edit Description", value: S.guild[field], multi: field === "desc", max: field === "name" ? 32 : 120 }),
  askLeave: () => open({ type: "confirm", title: "Leave Guild?", body: `You'll leave ${esc(S.guild.name)} and its guild quests. You can rejoin with the invitation code.`, cancel: "Stay in Guild", ok: "Leave Guild", act: "leave" }),
  leave: () => { S.guild = null; S.quests = S.quests.filter((x) => !x.guild); save(); history = []; go("guild", {}, { replace: true }); toast("You left the guild"); },
  join: () => {
    const v = (document.getElementById("joincode")?.value || "").trim().toUpperCase();
    if (v === "SLAY-4821") {
      const s = sample(); S.guild = s.guild; S.quests = S.quests.filter((x) => !x.guild).concat(s.quests.filter((x) => x.guild));
      save(); render(); toast("You joined Procrastination Slayers");
    } else { ui.joinErr = true; render(); focus("#joincode"); }
  },
  invite: () => open({ type: "invite" }),
  copyCode: () => {
    try { navigator.clipboard.writeText(S.guild.code).catch(() => {}); } catch (e) { /* clipboard blocked */ }
    modal.copied = true; render();
  },
  memberOptions: (id) => open({ type: "memberOptions", id }),
  viewMember: (id) => open({ type: "viewMember", id }),
  roles: () => {
    const r = { you: S.player.myRole };
    S.guild.members.forEach((m) => (r[m.id] = m.role === "Member" ? "Member" : m.role === "Officer" ? "Officer" : "Leader"));
    open({ type: "roles", roles: r, err: false });
  },
  setRole: (id, v) => { modal.roles[id] = v; modal.err = false; render(); },
  saveRoles: () => {
    const r = modal.roles;
    if (!Object.values(r).includes("Leader")) { modal.err = true; render(); return; }
    S.player.myRole = r.you;
    S.guild.members.forEach((m) => (m.role = r[m.id] === "Leader" ? "Guild Leader" : r[m.id]));
    save(); close(); toast("Roles saved");
  },
  askRemove: (id) => { const m = member(id); open({ type: "confirm", title: "Remove Member?", body: `${esc(m.name)} will leave the guild and its guild quests.`, cancel: "Keep Member", ok: "Remove", act: "remove", arg: id }); },
  remove: (id) => {
    const m = member(id);
    S.guild.members = S.guild.members.filter((x) => x.id !== id);
    S.quests.forEach((x) => { if (x.guild) { x.party = x.party.filter((p) => p !== id); x.done = x.done.filter((p) => p !== id); } });
    save(); close(); toast(m.name.split(" ")[0] + " was removed");
  },

  /* Shop */
  buy: (id) => { const s = skin(id); open({ type: S.player.gold >= s.price ? "buy" : "nogold", id }); },
  confirmBuy: (id) => {
    const s = skin(id);
    if (S.player.gold < s.price) { open({ type: "nogold", id }); return; }
    S.player.gold -= s.price; S.player.owned.push(id); save(); track("skin_bought");
    open({ type: "unlocked", id });
  },
  equipNow: (id) => go("customize", { sel: id }),
  pickSkin: (id) => { ui.sel = id; render(); },
  equip: (id) => { S.player.skin = id; save(); history = []; go("profile", {}, { replace: true }); toast(skin(id).name + " equipped"); },
  toProfile: () => back("profile"),

  /* Profile */
  profileSettings: () => open({ type: "profileSettings" }),
  changeName: () => open({ type: "text", field: "player", title: "Change Name", value: S.player.name, max: 16 }),
  saveText: () => {
    const v = (document.getElementById("mtext")?.value || "").trim();
    if (!v && modal.field !== "desc") { modal.err = "This can't be empty"; render(); focus("#mtext"); return; }
    if (modal.field === "player") S.player.name = v;
    else S.guild[modal.field] = v;
    save(); close(); toast("Saved");
  },
  askLogout: () => open({ type: "confirm", title: "Log Out?", body: "This prototype has no accounts, so logging out resets it to the sample adventurer.", cancel: "Stay Logged In", ok: "Log Out", act: "logout" }),
  logout: () => { S = sample(); save(); history = []; go("home", {}, { replace: true }); toast("Logged out · sample data restored"); },
};

function finish(x) {
  track(x.guild ? "guild_creature_defeated" : "creature_defeated");
  x.status = "done"; x.doneAt = Date.now(); x.claimed = false; x.pinned = false;
  save(); render();
  setTimeout(() => go("victory", { id: x.id }, { replace: true }), S.settings.motion ? 0 : 420);
}

/* ---------------- Rendering & events ---------------- */

const phone = () => document.getElementById("phone");
function render(fresh) {
  const keep = {};
  if (!fresh) document.querySelectorAll("[data-scroll]").forEach((el) => (keep[el.dataset.scroll] = [el.scrollTop, el.scrollLeft]));
  const ph = phone();
  const t = ph.querySelector(".toast");
  const scr = (SCREENS[route.name] || SCREENS.home)();
  const pop = modal && MODALS[modal.type] ? MODALS[modal.type]() : "";
  ph.innerHTML = scr + pop;
  if (t) ph.appendChild(t);
  document.querySelectorAll("[data-scroll]").forEach((el) => { const k = keep[el.dataset.scroll]; if (k) { el.scrollTop = k[0]; el.scrollLeft = k[1]; } });
  if (route.name === "customize" && fresh) { const r = ph.querySelector(".hscroll"); const i = SKINS.findIndex((s) => s.id === (route.p.sel || S.player.skin)); if (r && i > 1) r.scrollLeft = 16 + i * 138 - 133; }
  ui.hit = false;
  if (pop) { const f = ph.querySelector(".pop input, .pop textarea") || ph.querySelector(".pop[role=dialog]"); if (f) { if (!f.matches("input,textarea")) f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); } }
  else if (fresh) { const h = ph.querySelector("h1"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
  updateTitle();
}
function updateTitle() {
  const n = { home: "Home", quests: "Quests", battle: "Quest Battle", victory: "Victory", create: "New Quest", guild: "Guild", gquests: "Guild Quests", members: "Members", store: "Shop", profile: "Profile", customize: "Customize" }[route.name] || "";
  document.title = "To-Do Tome · " + n;
  /* Microsoft Clarity: tag each screen and popup so recordings and heatmaps can be filtered by them */
  try {
    if (typeof window.clarity === "function") {
      window.clarity("set", "screen", n || route.name);
      if (modal) window.clarity("set", "popup", modal.type);
    }
  } catch (e) { /* analytics unavailable */ }
}
const track = (name) => { try { if (typeof window.clarity === "function") window.clarity("event", name); } catch (e) { /* analytics unavailable */ } };
const focus = (sel) => setTimeout(() => { const el = document.querySelector(sel); if (el) el.focus(); }, 0);

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-go],[data-act]");
  if (!el || el.tagName === "SELECT") return;
  e.preventDefault();
  if (el.dataset.go) { let p = {}; try { p = el.dataset.p ? JSON.parse(el.dataset.p) : {}; } catch (_) { p = {}; } go(el.dataset.go, p); }
  else if (ACT[el.dataset.act]) ACT[el.dataset.act](el.dataset.arg);
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.tagName === "SELECT" && el.dataset.act) ACT[el.dataset.act](el.dataset.arg !== undefined ? el.dataset.arg : el.value, el.value);
  if (el.dataset.field === "due" && draft) { draft.due = el.value; render(); }
});
document.addEventListener("input", (e) => {
  const el = e.target;
  if (draft && el.dataset.field && el.dataset.field !== "due") {
    draft[el.dataset.field] = el.value;
    if (draft.err === "title" && el.dataset.field === "title" && el.value.trim()) { draft.err = null; el.classList.remove("err"); document.querySelectorAll('[style*="left:150px;top:228px"], #terr').forEach((n) => n.remove()); }
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && modal.type !== "created") close();
  if (e.key === "Enter" && e.target.id === "mtext" && e.target.tagName === "INPUT") ACT.saveText();
  if (e.key === "Enter" && e.target.id === "joincode") ACT.join();
  if (e.key === "Enter" && e.target.id === "qtitle") e.target.blur();
});

function fit() {
  const ph = phone(), w = window.innerWidth, h = window.innerHeight;
  const small = w <= 500;
  ph.classList.toggle("full", small);
  const pad = small ? 0 : 40;
  ph.style.transform = `scale(${Math.min((w - pad) / 393, (h - pad) / 852)})`;
}
window.addEventListener("resize", fit);
setInterval(() => { const el = document.querySelector('.scr > .t.bd.white'); if (el) { const d = new Date(); el.textContent = (d.getHours() % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0"); } }, 30000);

fit();
render(true);
