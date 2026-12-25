import { Game, draw, shuffle, esc, btn, clean, rnd } from '../util.js';
import { L, t, both } from '../i18n.js';
import { said } from '../translate.js';
import { SCALES } from '../content.js';
export const points = d => d <= 4 ? 4 : d <= 10 ? 3 : d <= 18 ? 2 : d <= 27 ? 1 : 0;
class Scale extends Game {
  constructor(p) {
    super(p);
    // Bara människor ger ledtrådar (utom när det inte finns några).
    const people = this.order.filter(q => !this.isBot(q)), g = people.length ? people : this.order;
    this.guides = g.length <= 3 ? [...g, ...g] : [...g];
    this.m = this.guides.length; this.sc = draw('scales', SCALES, this.m); this.n = -1; this.next();
  }
  next() {
    if (++this.n >= this.m) return this.finish();
    this.guide = this.guides[this.n]; this.target = 5 + rnd(91); this.clue = null; this.g = {}; this.got = {};
    this.phase = 'clue'; this.timer(this.on(this.guide) ? 75 : 5);
  }
  reveal() {
    const got = Object.entries(this.g).map(([p, v]) => [p, points(Math.abs(v - this.target))]);
    for (const [p, n] of got) { this.got[p] = n; this.score[p] += n; }
    if (got.length) { const avg = Math.round(got.reduce((s, x) => s + x[1], 0) / got.length); this.got[this.guide] = avg; this.score[this.guide] += avg; }
    this.phase = 'reveal'; this.timer(7);
  }
  presence() {
    if (this.phase === 'clue' && !this.on(this.guide)) this.timer(5);
    else if (this.phase === 'guess' && Object.keys(this.g).length && this.allDone(this.order.filter(p => p !== this.guide), this.g)) this.reveal();
  }
  act(pid, a) {
    if (a.t === 'clue' && this.phase === 'clue' && pid === this.guide) {
      const s = clean(a.val, 50); if (s) { this.clue = s; this.phase = 'guess'; this.timer(60); }
    } else if (a.t === 'guess' && this.phase === 'guess' && pid !== this.guide && !(pid in this.g)) {
      const x = Number(a.val); if (!Number.isFinite(x)) return;
      this.g[pid] = Math.max(0, Math.min(100, Math.round(x)));
      if (this.allDone(this.order.filter(p => p !== this.guide), this.g)) this.reveal();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'reveal' ? this.next() : this.reveal(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n + 1, m: this.m, sc: this.sc[this.n], guide: this.guide, clue: this.clue, done: Object.keys(this.g), target: r ? this.target : null, g: r ? this.g : {}, got: this.got };
  }
  phone(pid) { return { ...this.tv(), target: pid === this.guide || this.phase === 'reveal' ? this.target : null, did: pid in this.g }; }
}
const zones = x => x === null ? '' : [[27, 1], [18, 2], [10, 3], [4, 4]].map(([w, p]) => { const a = Math.max(0, x - w), b = Math.min(100, x + w); return `<i class="z z${p}" style="left:${a}%;width:${b - a}%"></i>`; }).join('');
const band = (v, pins = '') => `<div class="scale"><div class="band">${zones(v.target)}${pins}</div><div class="ends"><span>${both(v.sc[0])}</span><span>${both(v.sc[1])}</span></div></div>`;
export default {
  id: 'scale', min: 2, max: 16, icon: '◐', kind: 'party', scores: true, Cls: Scale,
  bot: (G, pid) => {
    if (G.phase === 'clue' && G.guide === pid) return { t: 'clue', val: '🤖' };
    if (G.phase === 'guess' && G.guide !== pid && !(pid in G.g)) return { t: 'guess', val: G.target + Math.floor(Math.random() * 51) - 25 };
    return null;
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p>
    ${v.clue ? `<p class="lead">${t('s_clue_by', { name: c.name(v.guide) })}</p><h1 class="ask">${said(v.clue)}</h1>` : `<h1 class="ask small">${v.phase === 'reveal' ? t('s_none') : t('s_clue_other', { name: c.name(v.guide) })}</h1>`}
    ${band(v, Object.entries(v.g).map(([p, x], i) => `<span class="pin ${i % 2 ? 'low' : ''}" style="left:${x}%">${c.plate(p)}<b>+${v.got[p]}</b></span>`).join(''))}
    ${v.phase === 'guess' ? `<p class="status">${t('s_guess')}</p>${c.plates([...v.done, v.guide])}` : ''}`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${v.clue ? `+${v.got[c.me] ?? 0}` : t('s_none')}</p>${band(v)}${btn(t('next'), { t: 'next' })}`;
    if (v.phase === 'clue') return v.guide === c.me
      ? `<p class="ask-s">${t('s_clue_you')}</p>${band(v)}<input id="clue" maxlength="50" autocomplete="off" placeholder="${t('s_ph')}" aria-label="${t('s_ph')}">${btn(t('send'), { t: 'clue' }, { from: '#clue' })}`
      : `<p class="big">${t('s_clue_other', { name: c.name(v.guide) })}</p>`;
    if (v.guide === c.me || v.did) return `<p class="big">${t('waiting')}</p>`;
    return `<p class="kicker">${t('s_guess')}</p><p class="ask-s">${esc(v.clue)}</p><input type="range" id="pos" min="0" max="100" value="50" aria-label="${t('s_guess')}"><div class="ends"><span>${esc(L(v.sc[0]))}</span><span>${esc(L(v.sc[1]))}</span></div>${btn(t('s_lock'), { t: 'guess' }, { from: '#pos' })}`;
  },
};
