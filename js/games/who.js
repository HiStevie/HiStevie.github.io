import { Game, draw, shuffle, esc, isInt, btn } from '../util.js';
import { L, t, both } from '../i18n.js';
import { WHO } from '../content.js';
const ROUNDS = 8;
// Alla röstar på en spelare. Poäng till den som röstade som flest (minst två lika).
class Who extends Game {
  constructor(p) { super(p); this.qs = draw('who', WHO, ROUNDS); this.n = -1; this.next(); }
  next() {
    if (++this.n >= ROUNDS) return this.finish();
    this.votes = {}; this.top = []; this.phase = 'vote'; this.timer(30);
  }
  count() { const n = {}; for (const q of Object.values(this.votes)) n[q] = (n[q] || 0) + 1; return n; }
  reveal() {
    const n = this.count(), max = Math.max(0, ...Object.values(n));
    this.top = max > 1 ? Object.keys(n).filter(q => n[q] === max) : [];
    for (const [p, q] of Object.entries(this.votes)) if (this.top.includes(q)) this.score[p] += 100;
    this.phase = 'reveal'; this.timer(12);
  }
  presence() { if (this.phase === 'vote' && Object.keys(this.votes).length && this.allDone(this.order, this.votes)) this.reveal(); }
  act(pid, a) {
    if (a.t === 'vote' && this.phase === 'vote' && !(pid in this.votes) && isInt(a.i) && this.order[a.i]) {
      this.votes[pid] = this.order[a.i]; if (this.allDone(this.order, this.votes)) this.reveal();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'vote' ? this.reveal() : this.next(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n + 1, m: ROUNDS, q: this.qs[this.n], order: this.order, done: Object.keys(this.votes), count: r ? this.count() : {}, top: this.top };
  }
  phone(pid) { return { ...this.tv(), done: undefined, did: pid in this.votes }; }
}
export default {
  id: 'who', min: 3, max: 16, icon: '☺', kind: 'party', scores: true, Cls: Who,
  bot: (G, pid) => G.phase === 'vote' && !(pid in G.votes) ? { t: 'vote', i: Math.floor(Math.random() * G.order.length) } : null,
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><h1 class="ask">${both(v.q)}</h1>` +
    (v.phase === 'vote' ? `<p class="status">${t('who_vote')}</p>${c.plates(v.done)}`
      : `<ul class="tallies">${v.order.filter(p => v.count[p]).sort((a, b) => v.count[b] - v.count[a]).map(p => `<li class="${v.top.includes(p) ? 'top' : ''}">${c.plate(p)}<strong>${c.nameE(p)}</strong><span>${t('q_votes', { n: v.count[p] })}</span></li>`).join('')}</ul><p class="status">${v.top.length ? '' : t('who_none')}</p>`),
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${v.top.length ? v.top.map(c.nameE).join(' · ') : t('who_none')}</p>${btn(t('next'), { t: 'next' })}`;
    if (v.did) return `<p class="big">${t('waiting')}</p>`;
    return `<p class="ask-s">${esc(L(v.q))}</p><div class="stack">${v.order.map((p, i) => btn(c.nameE(p), { t: 'vote', i }, { cls: 'paper' })).join('')}</div>`;
  },
};
