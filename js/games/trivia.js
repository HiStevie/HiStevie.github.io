import { Game, draw, shuffle, esc, btn, isInt } from '../util.js';
import { L, t, both } from '../i18n.js';
import { TRIVIA } from '../content.js';
const ROUNDS = 10;
// Frågan döljs medan någon svarar, så att man inte kan buzza först och läsa sedan.
const HIDDEN = ['Pregunta oculta: responde de memoria', 'Question hidden: answer from memory', 'Frågan är dold: svara ur minnet'];
class Trivia extends Game {
  constructor(p) { super(p); this.qs = draw('trivia', TRIVIA, ROUNDS); this.n = -1; this.log = []; this.next(); }
  next() {
    if (++this.n >= this.qs.length) return this.finish();
    const [q, ...a] = this.qs[this.n], ord = shuffle([0, 1, 2, 3]);
    this.q = q; this.opts = ord.map(i => a[i]); this.good = ord.indexOf(0);
    this.locked = []; this.said = []; this.who = null; this.phase = 'open'; this.timer(25);
  }
  reveal() { this.log.push({ q: this.q, a: this.opts[this.good], r: this.said }); this.phase = 'reveal'; this.timer(5); }
  wrong() {
    this.score[this.who] -= 50; this.locked.push(this.who);
    this.who = null;
    if (this.order.every(p => this.locked.includes(p) || !this.on(p))) return this.reveal();
    this.phase = 'open'; this.timer(15);
  }
  presence() {
    if (this.phase === 'answer' && !this.on(this.who)) { this.who = null; this.phase = 'open'; this.timer(15); }
    if (this.phase === 'open' && this.order.every(p => this.locked.includes(p) || !this.on(p))) this.reveal();
  }
  act(pid, a) {
    if (a.t === 'buzz' && this.phase === 'open' && !this.locked.includes(pid)) { this.who = pid; this.phase = 'answer'; this.timer(10); }
    else if (a.t === 'ans' && this.phase === 'answer' && pid === this.who && isInt(a.i)) {
      this.said.push({ pid, a: this.opts[a.i] ?? null, ok: a.i === this.good });
      if (a.i === this.good) { this.score[pid] += 100; this.reveal(); } else this.wrong();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'reveal' ? this.next() : this.phase === 'answer' ? (this.said.push({ pid: this.who, a: null, ok: false }), this.wrong()) : this.reveal(); }
  tv() { return { phase: this.phase, n: this.n + 1, m: this.qs.length, q: this.q, opts: this.opts, who: this.who, locked: this.locked, good: this.phase === 'reveal' ? this.good : null }; }
  phone() { return this.tv(); }
}
export default {
  id: 'trivia', min: 1, max: 16, icon: '☝', kind: 'party', scores: true, Cls: Trivia,
  // Boten väntar en stund så att människorna hinner först, och svarar rätt ungefär varannan gång.
  bot: (G, pid) => {
    if (G.phase === 'open' && !G.locked.includes(pid)) return (G.deadline - Date.now()) / 1000 < G.total - 9 && Math.random() < .25 ? { t: 'buzz' } : null;
    if (G.phase === 'answer' && G.who === pid) return { t: 'ans', i: Math.random() < .5 ? G.good : Math.floor(Math.random() * 4) };
    return null;
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p>
    <h1 class="ask">${both(v.phase === 'answer' ? HIDDEN : v.q)}</h1>
    <ol class="opts">${v.opts.map((o, i) => `<li class="${v.good === i ? 'good' : v.good !== null ? 'dim' : ''}"><b>${'ABCD'[i]}</b><span>${both(o)}</span></li>`).join('')}</ol>
    <p class="status">${v.phase === 'open' ? t('buzz_open') : v.phase === 'answer' ? t('answers', { name: c.name(v.who) }) : v.who ? t('right', { name: c.name(v.who) }) : t('nobody')}</p>`,
  phone: (v, c) => {
    if (v.phase === 'open') return v.locked.includes(c.me) ? `<p class="big">${t('buzz_out')}</p>`
      : `<p class="ask-s">${esc(L(v.q))}</p>${btn(t('buzz'), { t: 'buzz' }, { cls: 'buzzer' })}`;
    if (v.phase === 'answer') return v.who === c.me
      ? `<p class="hint">${esc(L(HIDDEN))}</p><div class="stack">${v.opts.map((o, i) => btn(`<b>${'ABCD'[i]}</b> ${esc(L(o))}`, { t: 'ans', i }, { cls: 'wide left' })).join('')}</div>`
      : `<p class="big">${t('answers', { name: c.name(v.who) })}</p>`;
    return `<p class="big">${v.who ? t('right', { name: c.name(v.who) }) : t('nobody')}</p><p class="ask-s">${esc(L(v.opts[v.good]))}</p>${btn(t('next'), { t: 'next' })}`;
  },
};
