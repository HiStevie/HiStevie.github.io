import { Game, draw, shuffle, esc, btn, isInt } from '../util.js';
import { L, t, both } from '../i18n.js';
import { TRIVIA, TRUTHS } from '../content.js';
const ROUNDS = 10;
const YES = ['Verdad', 'True', 'Sant'], NO = ['Mentira', 'False', 'Falskt'];
// Alla svarar samtidigt. Två varianter: fyra alternativ, eller sant/falskt.
class AllQuiz extends Game {
  constructor(p, bag, items) { super(p); this.qs = draw(bag, items, ROUNDS); this.n = -1; this.log = []; this.next(); }
  next() {
    if (++this.n >= this.qs.length) return this.finish();
    this.load(this.qs[this.n]); this.ans = {}; this.got = {}; this.phase = 'ask'; this.timer(20);
  }
  reveal() {
    for (const [p, x] of Object.entries(this.ans)) {
      this.got[p] = x.i === this.good ? 100 + Math.round(50 * x.left) : 0;
      this.score[p] += this.got[p];
    }
    this.log.push({ q: this.q, a: this.opts[this.good], r: Object.entries(this.ans).map(([pid, x]) => ({ pid, a: this.opts[x.i], ok: x.i === this.good })) });
    this.phase = 'reveal'; this.timer(6);
  }
  presence() { if (this.phase === 'ask' && Object.keys(this.ans).length && this.allDone(this.order, this.ans)) this.reveal(); }
  act(pid, a) {
    if (a.t === 'ans' && this.phase === 'ask' && !(pid in this.ans) && isInt(a.i) && a.i >= 0 && a.i < this.opts.length) {
      this.ans[pid] = { i: a.i, left: Math.max(0, Math.min(1, (this.deadline - Date.now()) / 1000 / this.total)) };
      if (this.allDone(this.order, this.ans)) this.reveal();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'ask' ? this.reveal() : this.next(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n + 1, m: this.qs.length, q: this.q, opts: this.opts, done: Object.keys(this.ans), good: r ? this.good : null, got: this.got };
  }
  phone(pid) { return { ...this.tv(), done: undefined, did: pid in this.ans }; }
}
class Choice extends AllQuiz {
  constructor(p) { super(p, 'trivia', TRIVIA); }
  load([q, ...a]) { const ord = shuffle([0, 1, 2, 3]); this.q = q; this.opts = ord.map(i => a[i]); this.good = ord.indexOf(0); }
}
class Truth extends AllQuiz {
  constructor(p) { super(p, 'truths', TRUTHS); }
  load([q, yes]) { this.q = q; this.opts = [YES, NO]; this.good = yes ? 0 : 1; }
}
const game = (id, icon, Cls) => ({
  id, min: 1, max: 16, icon, kind: 'party', scores: true, Cls,
  // Boten väntar en stund och har rätt lite drygt varannan gång.
  bot: (G, pid) => G.phase === 'ask' && !(pid in G.ans) && (G.deadline - Date.now()) / 1000 < G.total - 5 && Math.random() < .35
    ? { t: 'ans', i: Math.random() < .4 ? G.good : Math.floor(Math.random() * G.opts.length) } : null,
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><h1 class="ask">${both(v.q)}</h1>
    <ol class="opts ${v.opts.length === 2 ? 'truth' : ''}">${v.opts.map((o, i) => `<li class="${v.good === i ? 'good' : v.good !== null ? 'dim' : ''}"><b>${'ABCD'[i]}</b><span>${both(o)}</span></li>`).join('')}</ol>
    ${v.phase === 'ask' ? c.plates(v.done) : ''}`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('you_got', { n: v.got[c.me] ?? 0 })}</p><p class="ask-s">${esc(L(v.opts[v.good]))}</p>${btn(t('next'), { t: 'next' })}`;
    if (v.did) return `<p class="big">${t('waiting')}</p>`;
    return `<p class="ask-s">${esc(L(v.q))}</p><div class="stack">${v.opts.map((o, i) => btn(`<b>${'ABCD'[i]}</b> ${esc(L(o))}`, { t: 'ans', i }, { cls: 'wide left' })).join('')}</div>`;
  },
});
export const all = game('all', '✓', Choice);
export const truth = game('truth', '?', Truth);
