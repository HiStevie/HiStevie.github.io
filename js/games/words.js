import { Game, draw, shuffle, esc, btn, clean, isInt, rnd } from '../util.js';
import { L, t, both } from '../i18n.js';
import { said } from '../translate.js';
import { WORDS } from '../content.js';
// Kort: 0 = Mango, 1 = Agave, 2 = neutral, 3 = chili
class Words extends Game {
  constructor(p) {
    super(p); 
    // Människorna delas ut först, så att de blir ledtrådsgivare.
    const seats = [...this.order].sort((a, b) => this.isBot(a) - this.isBot(b));
    this.teams = [seats.filter((_, i) => i % 2 === 0), seats.filter((_, i) => i % 2 === 1)];
    this.turn = rnd(2);
    this.words = draw('words', WORDS, 20);
    this.key = shuffle([...Array(7).fill(this.turn), ...Array(6).fill(1 - this.turn), ...Array(6).fill(2), 3]);
    this.open = Array(20).fill(false); this.err = null; this.win = null; this.startClue();
  }
  left(tm) { return this.key.filter((k, i) => k === tm && !this.open[i]).length; }
  guide(tm = this.turn) { return this.teams[tm][0]; }
  // Första anslutna spelaren i laget ger ledtrådarna.
  seatGuide() { const tm = this.teams[this.turn], i = tm.findIndex(p => this.on(p)); if (i > 0) tm.unshift(...tm.splice(i, 1)); }
  presence() { if (this.phase === 'clue' && !this.on(this.guide()) && this.teams[this.turn].some(p => this.on(p))) this.startClue(); }
  startClue() { this.seatGuide(); this.clue = null; this.pick = null; this.err = null; this.phase = 'clue'; this.timer(this.on(this.guide()) ? 120 : 6); }
  swap() { this.turn = 1 - this.turn; this.startClue(); }
  end(tm, chili = false) { this.win = tm; this.chili = chili; for (const p of this.teams[tm]) this.score[p] = 1; this.phase = 'reveal'; this.timer(8); }
  act(pid, a) {
    if (a.t === 'next' && this.phase === 'reveal') return this.finish();
    if (!this.teams[this.turn].includes(pid)) return;
    const boss = pid === this.guide();
    if (a.t === 'clue' && this.phase === 'clue' && boss) {
      const s = clean(a.val, 24), low = s.toLowerCase();
      if (!s || /\s/.test(s) || this.words.some((w, i) => !this.open[i] && w.includes(low))) { this.err = 'w_bad'; return; }
      if (!isInt(a.n) || a.n < 1 || a.n > 7) return;
      this.err = null; this.clue = { s, n: a.n }; this.tries = a.n + 1; this.phase = 'guess'; this.timer(120);
    } else if (this.phase === 'guess' && !boss) {
      if (a.t === 'pick' && isInt(a.i) && this.open[a.i] === false) this.pick = this.pick === a.i ? null : a.i;
      else if (a.t === 'stop') this.swap();
      else if (a.t === 'ok' && this.pick !== null && a.i === this.pick) {
        const i = this.pick, k = this.key[i]; this.open[i] = true; this.pick = null;
        if (k === 3) return this.end(1 - this.turn, true);
        for (const tm of [0, 1]) if (!this.left(tm)) return this.end(tm);
        if (k !== this.turn || --this.tries < 1) this.swap();
      }
    }
  }
  timeout() { this.phase === 'reveal' ? this.finish() : this.swap(); }
  view(all) {
    const full = all || this.phase === 'reveal';
    return { phase: this.phase, turn: this.turn, teams: this.teams, words: this.words, key: this.key.map((k, i) => full || this.open[i] ? k : null), open: this.open, clue: this.clue, pick: this.pick, tries: this.tries, left: [this.left(0), this.left(1)], win: this.win, chili: this.chili };
  }
  tv() { return this.view(false); }
  phone(pid) { return { ...this.view(pid === this.guide(0) || pid === this.guide(1)), err: pid === this.guide() ? this.err : null }; }
  winners() { return this.win === null ? null : `team${this.win}`; }
}
const MARK = ['●', '▲', '', '🌶'];
const grid = (v, tap) => `<div class="grid">${v.words.map((w, i) => {
  const k = v.key[i], cls = `w ${k !== null ? 'k' + k : ''} ${v.open[i] ? 'open' : ''} ${v.pick === i ? 'pick' : ''}`;
  const inner = `<span>${both(w)}</span>${k !== null && MARK[k] ? `<em aria-hidden="true">${MARK[k]}</em>` : ''}`;
  return tap && !v.open[i] ? `<button class="${cls}" data-act='{"t":"pick","i":${i}}'>${inner}</button>` : `<span class="${cls}">${inner}</span>`;
}).join('')}</div>`;
const clueTxt = (v, txt = esc) => `<span class="clue tm${v.turn}">${txt(v.clue.s)} <b>${v.clue.n}</b></span>`;
export default {
  id: 'words', min: 4, max: 16, icon: '⚿', kind: 'party', Cls: Words,
  bot: (G, pid) => {
    if (!G.teams[G.turn].includes(pid)) return null;
    if (G.phase === 'clue') return G.guide() === pid ? { t: 'clue', val: 'bip', n: 1 } : null;
    // Finns det en människa som gissar i laget får hen bestämma.
    if (G.phase !== 'guess' || G.guide() === pid || G.teams[G.turn].some(q => q !== G.guide() && !G.isBot(q) && G.on(q))) return null;
    if (G.pick !== null) return { t: 'ok', i: G.pick };
    const left = G.open.map((o, i) => o ? -1 : i).filter(i => i >= 0), own = left.filter(i => G.key[i] === G.turn), safe = left.filter(i => G.key[i] !== 3);
    const from = Math.random() < .65 && own.length ? own : safe;
    return { t: 'pick', i: from[Math.floor(Math.random() * from.length)] };
  },
  tv: (v, c) => `<div class="wtop">${[0, 1].map(i => `<div class="tbox tm${i} ${v.turn === i && v.phase !== 'reveal' ? 'on' : ''}"><strong>${MARK[i]} ${t('team' + i)}</strong><span>${t('w_left', { n: v.left[i] })}</span><div class="row">${v.teams[i].map(p => c.plate(p)).join('')}</div></div>`).join(`<div class="wmid">${v.phase === 'reveal' ? `<h1>${t('w_team_wins', { name: t('team' + v.win) })}</h1>${v.chili ? `<p>${t('w_chili')}</p>` : ''}` : v.clue ? `${clueTxt(v, said)}<p>${t('w_tries', { n: v.tries })}</p>` : `<p>${t('w_clue_wait', { name: c.name(v.teams[v.turn][0]) })}</p>`}</div>`)}</div>${grid(v)}`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('w_team_wins', { name: t('team' + v.win) })}</p>${btn(t('next'), { t: 'next' })}`;
    const tm = v.teams[0].includes(c.me) ? 0 : 1, boss = v.teams[tm][0] === c.me, mine = v.turn === tm;
    let h = `<p class="kicker tm${tm}">${MARK[tm]} ${t('team' + tm)}${boss ? ' · ' + t('w_guide') : ''}</p>`;
    if (v.clue) h += `<p class="center">${clueTxt(v)}</p>`;
    if (!mine) return h + `<p class="hint">${t('w_other')}</p>${grid(v)}`;
    if (boss && v.phase === 'clue') return h + grid(v) + (v.err ? `<p class="err">${t(v.err)}</p>` : '') + `<input id="wclue" maxlength="24" autocomplete="off" autocapitalize="off" placeholder="${t('w_ph')}" aria-label="${t('w_ph')}"><p class="hint">${t('w_num')}</p><div class="nums">${[1, 2, 3, 4, 5].map(n => btn(n, { t: 'clue', n }, { from: '#wclue' })).join('')}</div>`;
    if (boss) return h + grid(v);
    if (v.phase === 'clue') return h + `<p class="hint">${t('w_clue_wait', { name: c.name(v.teams[tm][0]) })}</p>${grid(v)}`;
    return h + `<p class="hint">${t('w_guess')} · ${t('w_tries', { n: v.tries })}</p>${grid(v, true)}<div class="sticky">${v.pick !== null ? btn(t('w_confirm', { w: v.words[v.pick] }), { t: 'ok', i: v.pick }) : ''}${btn(t('w_stop'), { t: 'stop' }, { cls: 'ghost' })}</div>`;
  },
};
