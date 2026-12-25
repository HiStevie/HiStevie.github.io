import { Game, deck, rank, suit, cardHTML, btn, last } from '../util.js';
import { t } from '../i18n.js';
function rank5(h) {
  const cnt = {}; for (const c of h) cnt[rank(c)] = (cnt[rank(c)] || 0) + 1;
  const g = Object.entries(cnt).map(([r, n]) => [n, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const rs = g.map(x => x[1]), flush = h.every(c => suit(c) === suit(h[0]));
  let st = -1; if (g.length === 5) { if (rs[0] - rs[4] === 4) st = rs[0]; else if (rs[0] === 12 && rs[1] === 3) st = 3; }
  if (st >= 0) return [flush ? 8 : 4, st];
  if (g[0][0] === 4) return [7, ...rs];
  if (g[0][0] === 3 && g[1][0] === 2) return [6, ...rs];
  if (flush) return [5, ...rs];
  if (g[0][0] === 3) return [3, ...rs];
  if (g[0][0] === 2) return [g[1][0] === 2 ? 2 : 1, ...rs];
  return [0, ...rs];
}
export const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] ?? 0) - (b[i] ?? 0); if (d) return d; } return 0; };
// Bästa femkortshanden av 5 till 7 kort.
export function best(cards) {
  let top = null;
  const pick = (from, h) => {
    if (h.length === 5) { const v = rank5(h); if (!top || cmp(v, top) > 0) top = v; return; }
    for (let i = from; i <= cards.length - (5 - h.length); i++) pick(i + 1, [...h, cards[i]]);
  };
  pick(0, []);
  return top;
}
// ps: [{pid, total, folded}] -> [{amount, who: [pid]}]
export function sidePots(ps) {
  const pots = []; let prev = 0;
  for (const l of [...new Set(ps.map(p => p.total))].filter(x => x > 0).sort((a, b) => a - b)) {
    const amount = ps.reduce((s, p) => s + Math.max(0, Math.min(p.total, l) - prev), 0);
    const who = ps.filter(p => !p.folded && p.total >= l).map(p => p.pid); prev = l;
    const prior = last(pots);
    if (prior && (!who.length || who.length === prior.who.length)) prior.amount += amount; else pots.push({ amount, who });
  }
  return pots;
}
const LEVELS = [[10, 20], [20, 40], [30, 60], [50, 100], [100, 200], [200, 400], [500, 1000]];
class Poker extends Game {
  constructor(p) { super(p); for (const q of this.order) this.score[q] = 1000; this.n = 0; this.btn = -1; this.hand(); }
  nextFrom(i, f) { for (let k = 1; k <= this.order.length; k++) { const j = (i + k) % this.order.length; if (f(this.p[this.order[j]], this.order[j])) return j; } return -1; }
  hand() {
    const alive = this.order.filter(p => this.score[p] > 0);
    if (alive.length < 2) return this.finish();
    [this.sb, this.bb] = LEVELS[Math.min(LEVELS.length - 1, Math.floor(this.n++ / 6))];
    this.deck = deck(); this.board = []; this.result = null; this.p = {};
    for (const q of this.order) { const live = this.score[q] > 0; this.p[q] = { live, cards: live ? this.deck.splice(0, 2) : [], bet: 0, total: 0, folded: !live, acted: false, last: null }; }
    const live = x => x.live;
    this.btn = this.nextFrom(this.btn, live);
    const s = alive.length === 2 ? this.btn : this.nextFrom(this.btn, live), b = this.nextFrom(s, live);
    this.put(this.order[s], this.sb); this.put(this.order[b], this.bb);
    this.cur = this.bb; this.minRaise = this.bb; this.phase = 'play'; this.i = b; this.advance();
  }
  presence() { if (this.phase === 'play' && this.on(this.who) !== (this.total > 5)) this.timer(this.on(this.who) ? 45 : 5); }
  put(q, n) { n = Math.min(n, this.score[q]); this.score[q] -= n; this.p[q].bet += n; this.p[q].total += n; }
  get who() { return this.order[this.i]; }
  advance() {
    const inn = this.order.filter(q => !this.p[q].folded);
    if (inn.length === 1) return this.showdown(false);
    const can = inn.filter(q => this.score[q] > 0);
    const need = (x, q) => !x.folded && this.score[q] > 0 && (x.bet < this.cur || (!x.acted && can.length > 1));
    const j = this.nextFrom(this.i, need);
    if (j >= 0) { this.i = j; this.timer(this.on(this.who) ? 45 : 5); return; }
    if (this.board.length === 5) return this.showdown(true);
    this.board.push(...this.deck.splice(0, this.board.length ? 1 : 3));
    for (const q of this.order) { const x = this.p[q]; x.bet = 0; x.acted = false; if (!x.folded) x.last = null; }
    this.cur = 0; this.minRaise = this.bb; this.i = this.btn; this.advance();
  }
  showdown(show) {
    const ps = this.order.map(q => ({ pid: q, total: this.p[q].total, folded: this.p[q].folded })), won = {}, val = {};
    if (show) for (const x of ps) if (!x.folded) val[x.pid] = best([...this.p[x.pid].cards, ...this.board]);
    for (const pot of sidePots(ps)) {
      let w = pot.who;
      if (show) { const top = last(w.map(q => val[q]).sort(cmp)); w = w.filter(q => cmp(val[q], top) === 0); }
      w = w.sort((a, b) => this.seat(a) - this.seat(b));
      const each = Math.floor(pot.amount / w.length); let odd = pot.amount % w.length;
      for (const q of w) { const n = each + (odd-- > 0 ? 1 : 0); this.score[q] += n; if (pot.who.length > 1 || !show || ps.filter(x => !x.folded).length === 1) won[q] = (won[q] || 0) + n; }
    }
    this.result = { show, won, kind: Object.fromEntries(Object.entries(val).map(([q, v]) => [q, v[0]])) };
    this.phase = 'reveal'; this.timer(20);
  }
  // Avslutas spelet mitt i en hand får alla tillbaka sina insatser.
  abort() { if (this.phase === 'play') for (const q of this.order) this.score[q] += this.p[q].total; }
  seat(q) { return (this.order.indexOf(q) - this.btn - 1 + this.order.length) % this.order.length; }
  act(pid, a) {
    if (a.t === 'next' && this.phase === 'reveal') return this.hand();
    if (this.phase !== 'play' || pid !== this.who) return;
    const x = this.p[pid], max = x.bet + this.score[pid];
    if (a.t === 'fold') { x.folded = true; x.last = 'p_folded'; }
    else if (a.t === 'call') { x.last = this.cur > x.bet ? 'call' : 'p_check'; this.put(pid, this.cur - x.bet); }
    else if (a.t === 'raise' && !x.acted) {
      let to = Math.round(Number(a.val)); if (!Number.isFinite(to)) return;
      to = Math.min(max, Math.max(to, this.cur + this.minRaise));
      if (to <= this.cur) return;
      if (to - this.cur >= this.minRaise) { this.minRaise = to - this.cur; for (const q of this.order) this.p[q].acted = false; }
      this.put(pid, to - x.bet); this.cur = to; x.last = 'raise';
    } else return;
    x.acted = true; this.advance();
  }
  timeout() { if (this.phase === 'reveal') return this.hand(); this.act(this.who, { t: this.cur > this.p[this.who].bet ? 'fold' : 'call' }); }
  view(pid) {
    const r = this.phase === 'reveal';
    return { phase: this.phase, order: this.order, who: this.who, board: this.board, btn: this.order[this.btn], blinds: [this.sb, this.bb], cur: this.cur, pot: this.order.reduce((s, q) => s + this.p[q].total, 0), chips: { ...this.score }, result: this.result,
      p: Object.fromEntries(this.order.map(q => { const x = this.p[q], see = q === pid || (r && this.result.show && !x.folded); return [q, { live: x.live, bet: x.bet, folded: x.folded, last: x.last, acted: x.acted, cards: see ? x.cards : x.cards.map(() => null) }]; })), min: this.cur + this.minRaise };
  }
  tv() { return this.view(null); }
  phone(pid) { return this.view(pid); }
}
const wins = (v, c) => Object.entries(v.result.won).map(([q, n]) => t('p_wins', { name: c.name(q), n }) + (v.result.show ? ` · ${t('h' + v.result.kind[q])}` : '')).join('<br>');
export default {
  id: 'poker', min: 2, max: 9, icon: '♠', kind: 'cards', Cls: Poker,
  bot: (G, pid) => {
    if (G.phase !== 'play' || G.who !== pid) return null;
    const x = G.p[pid], [a, b] = x.cards, call = G.cur - x.bet;
    const made = G.board.length ? best([...x.cards, ...G.board])[0] : rank(a) === rank(b) ? (rank(a) >= 8 ? 2 : 1) : Math.max(rank(a), rank(b)) >= 11 ? 1 : 0;
    if (made >= 2 && !x.acted && Math.random() < .6) return { t: 'raise', val: G.cur + G.minRaise * 2 };
    if (call > G.bb * 2 && !made && Math.random() < .85) return { t: 'fold' };
    if (call > G.score[pid] / 2 && made < 2) return { t: 'fold' };
    return { t: 'call' };
  },
  tv: (v, c) => `<p class="kicker">${t('p_blinds', { a: v.blinds[0], b: v.blinds[1] })}</p>
    <div class="felt"><div class="cards board">${[0, 1, 2, 3, 4].map(i => v.board[i] === undefined ? '<span class="card slot xl"></span>' : cardHTML(v.board[i], 'xl')).join('')}</div><p class="pot">${t('p_pot')} <b>${v.pot}</b></p></div>
    <p class="status">${v.phase === 'reveal' ? wins(v, c) : t('turn_of', { name: c.name(v.who) })}</p>
    <div class="seats">${v.order.map(q => { const x = v.p[q]; return `<div class="seat ${q === v.who && v.phase === 'play' ? 'on' : ''} ${x.folded ? 'gone' : ''} ${v.result?.won[q] ? 'won' : ''}">${c.plate(q)}<strong>${c.nameE(q)}${v.btn === q ? ' <i class="dealer">D</i>' : ''}</strong>${x.live ? `<div class="cards">${x.folded ? '' : x.cards.map(k => cardHTML(k)).join('')}</div><span>${v.phase === 'reveal' && v.result.show && !x.folded ? t('h' + v.result.kind[q]) : x.folded ? t('p_folded') : x.bet || (x.last ? t('p_check') : '')}</span><small>${t('chips', { n: v.chips[q] })}</small>` : `<span>${t('p_out')}</span>`}</div>`; }).join('')}</div>`,
  phone: (v, c) => {
    const x = v.p[c.me], chips = v.chips[c.me], top = `<p class="kicker">${t('chips', { n: chips })} · ${t('p_pot')} ${v.pot}</p>`;
    if (!x.live) return `<p class="big">${t('p_out')}</p><p class="hint">${t('look_tv')}</p>`;
    let h = top + `<div class="cards small">${v.board.map(k => cardHTML(k, 'sm')).join('')}</div><div class="cards mine ${x.folded ? 'gone' : ''}">${x.cards.map(k => cardHTML(k, 'xl')).join('')}</div>`;
    if (v.phase === 'reveal') return h + `<p class="ask-s">${wins(v, c)}</p>${btn(t('next'), { t: 'next' })}`;
    if (x.folded) return h + `<p class="hint">${t('p_folded')}</p>`;
    if (v.who !== c.me) return h + `<p class="hint">${t('turn_of', { name: c.name(v.who) })}</p>`;
    const max = x.bet + chips, call = Math.min(v.cur - x.bet, chips), lo = Math.min(v.min, max);
    h += `<p class="center"><strong>${t('your_turn')}</strong></p><div class="pair">${btn(t('p_fold'), { t: 'fold' }, { cls: 'ghost' })}${btn(call > 0 ? t('p_call', { n: call }) : t('p_check'), { t: 'call' })}</div>`;
    if (!x.acted && max > v.cur) h += (lo < max ? `<div class="raise"><input type="range" id="raise" min="${lo}" max="${max}" step="1" value="${lo}" data-out="#rv" aria-label="${t('p_raise')}"></div>${btn(`${t('p_raise')} <output id="rv">${lo}</output>`, { t: 'raise' }, { cls: 'alt', from: '#raise' })}` : btn(`${t('p_allin')} ${max}`, { t: 'raise', val: max }, { cls: 'alt' }));
    return h;
  },
};
