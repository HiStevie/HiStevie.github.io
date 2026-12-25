export const rnd = n => Math.floor(Math.random() * n);
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const clean = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
// Tv-webbläsare är ofta gamla och saknar .at() och findLastIndex().
export const last = a => a[a.length - 1];
export const lastIndex = (a, f) => { for (let i = a.length; i--;) if (f(a[i])) return i; return -1; };
export const isInt = n => Number.isInteger(n);

// Kort: 0-51, färg = c/13, valör = c%13 (0 = tvåa ... 12 = ess). Id över 51 = extra kortlek.
export const suit = c => Math.floor((c % 52) / 13);
export const rank = c => (c % 52) % 13;
export const deck = (n = 1) => shuffle([...Array(52 * n).keys()]);
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const SUITS = ['♠', '♥', '♣', '♦'];
export const cardHTML = (c, cls = '') => c === null || c === undefined
  ? `<span class="card back ${cls}" aria-hidden="true"></span>`
  : `<span class="card s${suit(c)} ${cls}"><b>${RANKS[rank(c)]}</b><i>${SUITS[suit(c)]}&#xFE0E;</i></span>`;

// Knapp som skickar en handling till tv:n. from = css-väljare för ett fält vars värde ska följa med.
export const btn = (label, act, { cls = '', off = false, from = '' } = {}) =>
  `<button class="btn ${cls}" data-act="${esc(JSON.stringify(act))}"${from ? ` data-from="${from}"` : ''}${off ? ' disabled' : ''}>${label}</button>`;

// Gemensam grund för alla spel. All spellogik körs på tv:n.
export class Game {
  constructor(players) {
    this.players = players;
    this.order = shuffle(players.map(p => p.pid));
    this.score = Object.fromEntries(this.order.map(p => [p, 0]));
    this.deadline = null; this.over = false;
  }
  timer(sec) { this.deadline = sec ? Date.now() + sec * 1000 : null; this.total = sec; }
  on(pid) { return !!this.players.find(p => p.pid === pid)?.on; }
  has(pid) { return this.order.includes(pid); }
  allDone(list, map) { return list.filter(p => this.on(p)).every(p => p in map); }
  presence() {}
  isBot(pid) { return !!this.players.find(p => p.pid === pid)?.bot; }
  finish() { this.over = true; this.deadline = null; }
}

// Drar n rader utan upprepning: en rad kommer inte tillbaka förrän hela högen har visats (sparas på tv:n).
const dealt = {};
export function draw(bag, items, n) {
  const key = 'sm-dealt-' + bag, id = x => JSON.stringify(x);
  if (!dealt[bag]) { try { dealt[bag] = JSON.parse(localStorage.getItem(key)); } catch (e) {} }
  let seen = new Set(dealt[bag]);
  const out = shuffle(items.filter(x => !seen.has(id(x)))).slice(0, n);
  if (out.length < n) { seen = new Set(); out.push(...shuffle(items.filter(x => !out.includes(x))).slice(0, n - out.length)); }
  out.forEach(x => seen.add(id(x))); dealt[bag] = [...seen];
  try { localStorage.setItem(key, JSON.stringify(dealt[bag])); } catch (e) {}
  return out;
}
