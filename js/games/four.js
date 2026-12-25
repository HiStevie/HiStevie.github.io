import { Game, btn, isInt } from '../util.js';
import { t } from '../i18n.js';
const W = 7, H = 6, ROUNDS = 3;
// Brädet är en lista rad för rad, rad 0 överst. 0 = tom, 1 och 2 = spelarnas brickor.
export function line(b, i) {
  const who = b[i], x = i % W, y = Math.floor(i / W);
  if (!who) return null;
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    const run = [i];
    for (const s of [1, -1]) for (let k = 1; ; k++) {
      const a = x + dx * k * s, c = y + dy * k * s;
      if (a < 0 || a >= W || c < 0 || c >= H || b[c * W + a] !== who) break;
      run.push(c * W + a);
    }
    if (run.length >= 4) return run;
  }
  return null;
}
export const slot = (b, c) => { for (let y = H - 1; y >= 0; y--) if (!b[y * W + c]) return y * W + c; return -1; };
class Four extends Game {
  constructor(p) { super(p); this.n = 0; this.round(); }
  round() {
    if (++this.n > ROUNDS) return this.finish();
    this.b = Array(W * H).fill(0); this.i = (this.n - 1) % 2; this.phase = 'play'; this.win = null; this.run = []; this.clock();
  }
  get who() { return this.order[this.i]; }
  clock() { this.timer(this.on(this.who) ? 45 : 5); }
  presence() { if (this.phase === 'play' && this.on(this.who) !== (this.total > 5)) this.clock(); }
  act(pid, a) {
    if (a.t === 'next' && this.phase === 'reveal') return this.round();
    if (a.t !== 'drop' || this.phase !== 'play' || pid !== this.who || !isInt(a.c) || a.c < 0 || a.c >= W) return;
    const at = slot(this.b, a.c); if (at < 0) return;
    this.b[at] = this.i + 1;
    const run = line(this.b, at);
    if (run) { this.run = run; this.win = pid; this.score[pid] += 1; }
    if (run || this.b.every(Boolean)) { this.phase = 'reveal'; this.timer(12); return; }
    this.i = 1 - this.i; this.clock();
  }
  timeout() {
    if (this.phase === 'reveal') return this.round();
    const free = [3, 2, 4, 1, 5, 0, 6].filter(c => slot(this.b, c) >= 0);
    this.act(this.who, { t: 'drop', c: free[Math.floor(Math.random() * free.length)] });
  }
  tv() { return { phase: this.phase, n: this.n, m: ROUNDS, order: this.order, who: this.who, b: this.b, win: this.win, run: this.run, wins: { ...this.score } }; }
  phone() { return this.tv(); }
}
// Datorn vinner om den kan, blockerar annars och spelar helst i mitten.
function choose(G) {
  const free = [3, 2, 4, 1, 5, 0, 6].filter(c => slot(G.b, c) >= 0);
  const wins = (c, who) => { const b = [...G.b], at = slot(b, c); b[at] = who; return !!line(b, at); };
  // Undvik drag som öppnar för motståndaren direkt ovanför.
  const safe = free.filter(c => { const b = [...G.b]; b[slot(b, c)] = G.i + 1; const up = slot(b, c); if (up < 0) return true; b[up] = 2 - G.i; return !line(b, up); });
  return free.find(c => wins(c, G.i + 1)) ?? free.find(c => wins(c, 2 - G.i)) ?? (safe.length ? safe : free)[Math.random() < .7 ? 0 : Math.floor(Math.random() * (safe.length || free.length))];
}
const board = v => `<div class="board4">${v.b.map((x, i) => `<i class="d${x} ${v.run.includes(i) ? 'hit' : ''}"></i>`).join('')}</div>`;
const result = (v, c) => v.win ? t('f_wins', { name: c.name(v.win) }) : t('f_draw');
export default {
  id: 'four', min: 2, max: 2, icon: '●', kind: 'party', Cls: Four,
  bot: (G, pid) => G.phase === 'play' && G.who === pid ? { t: 'drop', c: choose(G) } : null,
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><div class="row duel">${v.order.map((p, i) => `<span class="duelist d${i + 1} ${v.phase === 'play' && v.who === p ? 'on' : ''}"><i class="dot d${i + 1}"></i><strong>${c.nameE(p)}</strong><b>${v.wins[p]}</b></span>`).join('')}</div>${board(v)}<p class="status">${v.phase === 'reveal' ? result(v, c) : t('turn_of', { name: c.name(v.who) })}</p>`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${result(v, c)}</p>${board(v)}${btn(t('next'), { t: 'next' })}`;
    const mine = v.who === c.me, me = v.order.indexOf(c.me) + 1;
    return `<p class="center"><i class="dot d${me}"></i> <strong>${mine ? t('your_turn') : t('turn_of', { name: c.name(v.who) })}</strong></p>${mine ? `<div class="drops">${[0, 1, 2, 3, 4, 5, 6].map(n => btn('▼', { t: 'drop', c: n }, { off: slot(v.b, n) < 0 })).join('')}</div>` : ''}${board(v)}`;
  },
};
