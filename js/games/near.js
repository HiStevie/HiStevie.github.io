import { Game, draw, shuffle, esc, btn } from '../util.js';
import { L, t, both } from '../i18n.js';
import { NUMBERS } from '../content.js';
const ROUNDS = 8, POINTS = [100, 60, 30];
export const parse = v => { const s = String(v).replace(/\s/g, '').replace(',', '.'); return /^-?\d{1,9}(\.\d+)?$/.test(s) ? Number(s) : null; };
class Near extends Game {
  constructor(p) { super(p); this.qs = draw('numbers', NUMBERS, ROUNDS); this.n = -1; this.log = []; this.next(); }
  next() {
    if (++this.n >= this.qs.length) return this.finish();
    [this.q, this.a, this.year] = this.qs[this.n]; this.g = {}; this.got = {}; this.phase = 'ask'; this.timer(35);
  }
  reveal() {
    const diff = p => Math.abs(this.g[p] - this.a), all = Object.keys(this.g);
    for (const p of all) {
      const place = all.filter(q => diff(q) < diff(p)).length;
      this.got[p] = (POINTS[place] ?? 0) + (diff(p) === 0 ? 50 : 0); this.score[p] += this.got[p];
    }
    this.log.push({ q: this.q, a: String(this.a), r: all.map(pid => ({ pid, a: String(this.g[pid]), ok: this.got[pid] > 0 })) });
    this.phase = 'reveal'; this.timer(12);
  }
  presence() { if (this.phase === 'ask' && Object.keys(this.g).length && this.allDone(this.order, this.g)) this.reveal(); }
  act(pid, a) {
    if (a.t === 'num' && this.phase === 'ask' && !(pid in this.g)) {
      const x = parse(a.val); if (x === null) return;
      this.g[pid] = x; if (this.allDone(this.order, this.g)) this.reveal();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'ask' ? this.reveal() : this.next(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n + 1, m: this.qs.length, q: this.q, done: Object.keys(this.g), a: r ? this.a : null, g: r ? this.g : {}, got: this.got };
  }
  phone(pid) { return { ...this.tv(), done: undefined, did: pid in this.g }; }
}
export default {
  id: 'near', min: 1, max: 16, icon: '≈', kind: 'party', scores: true, Cls: Near,
  bot: (G, pid) => {
    if (G.phase !== 'ask' || pid in G.g) return null;
    const spread = G.year ? 25 : Math.max(2, G.a * .35);
    return { t: 'num', val: String(Math.max(0, Math.round(G.a + (Math.random() * 2 - 1) * spread))) };
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><h1 class="ask ${v.phase === 'reveal' ? 'small' : ''}">${both(v.q)}</h1>` +
    (v.phase === 'ask' ? c.plates(v.done)
      : `<p class="answer">${v.a}</p><ul class="tallies">${Object.keys(v.g).sort((p, q) => Math.abs(v.g[p] - v.a) - Math.abs(v.g[q] - v.a)).map(p => `<li class="${v.got[p] ? 'top' : ''}">${c.plate(p)}<strong>${v.g[p]}</strong><span>+${v.got[p]}</span></li>`).join('')}</ul>`),
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('you_got', { n: v.got[c.me] ?? 0 })}</p><p class="ask-s">${t('n_answer', { n: v.a })}</p>${btn(t('next'), { t: 'next' })}`;
    if (v.did) return `<p class="big">${t('waiting')}</p>`;
    return `<p class="ask-s">${esc(L(v.q))}</p><input id="num" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="${t('n_type')}" aria-label="${t('n_type')}">${btn(t('send'), { t: 'num' }, { from: '#num' })}`;
  },
};
