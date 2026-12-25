import { Game, deck, suit, rank, cardHTML, btn, SUITS, isInt, shuffle, last } from '../util.js';
import { t } from '../i18n.js';
const R8 = 6, R2 = 0, RQ = 10, RA = 12, HANDS = 3;
export const worth = c => rank(c) === R8 ? 50 : rank(c) === RA ? 1 : Math.min(rank(c) + 2, 10);
class Eights extends Game {
  constructor(p) { super(p); this.n = 0; this.deal(); }
  deal() {
    this.n++; this.dir = 1; this.pending = null; this.drew = false; this.win = null;
    const k = this.order.length;
    this.pile = deck(k > 5 ? 2 : 1); this.hands = {};
    for (const p of this.order) this.hands[p] = this.pile.splice(0, k === 2 ? 7 : 5);
    const i = this.pile.findIndex(c => ![R8, R2, RQ, RA].includes(rank(c)));
    this.disc = this.pile.splice(i, 1); this.suit = suit(this.disc[0]);
    this.i = (this.n - 1) % k; this.phase = 'play'; this.clock();
  }
  get who() { return this.order[this.i]; }
  clock() { this.timer(this.on(this.who) ? 45 : 5); }
  presence() { if (this.phase === 'play' && this.on(this.who) !== (this.total > 5)) this.clock(); }
  step(n = 1) { const k = this.order.length; this.i = (((this.i + this.dir * n) % k) + k) % k; }
  ok(c) { return rank(c) === R8 || suit(c) === this.suit || rank(c) === rank(last(this.disc)); }
  take(p, n) {
    let got = 0;
    while (n-- > 0) {
      if (!this.pile.length) { const top = this.disc.pop(); this.pile = shuffle(this.disc); this.disc = [top]; }
      if (!this.pile.length) break;
      this.hands[p].push(this.pile.pop()); got++;
    }
    return got;
  }
  endTurn(n = 1) { this.pending = null; this.drew = false; this.step(n); this.clock(); }
  won(p) {
    this.gain = this.order.reduce((s, q) => s + this.hands[q].reduce((a, c) => a + worth(c), 0), 0);
    this.score[p] += this.gain; this.win = p; this.phase = 'reveal'; this.timer(20);
  }
  act(pid, a) {
    if (a.t === 'next' && this.phase === 'reveal') return this.n >= HANDS ? this.finish() : this.deal();
    if (this.phase !== 'play' || pid !== this.who) return;
    const h = this.hands[pid];
    if (this.pending) {
      if (a.t === 'suit' && isInt(a.s) && a.s >= 0 && a.s < 4) { this.suit = a.s; this.endTurn(); }
      return;
    }
    if (a.t === 'play' && h.includes(a.c) && this.ok(a.c)) {
      h.splice(h.indexOf(a.c), 1); this.disc.push(a.c); this.suit = suit(a.c);
      if (!h.length) return this.won(pid);
      const r = rank(a.c);
      if (r === R8) { this.pending = true; return; }
      if (r === RA) this.dir *= -1;
      if (r === R2) { this.step(); this.take(this.who, 2); this.endTurn(); }
      else this.endTurn(r === RQ || (r === RA && this.order.length === 2) ? 2 : 1);
    } else if (a.t === 'draw' && !this.drew) {
      this.drew = true; const got = this.take(pid, 1);
      if (!got || !this.ok(last(h))) this.endTurn();
    } else if (a.t === 'pass' && this.drew) this.endTurn();
  }
  timeout() {
    if (this.phase === 'reveal') return this.act(null, { t: 'next' });
    const p = this.who;
    if (this.pending) return this.act(p, { t: 'suit', s: suit(this.hands[p][0]) });
    const c = this.on(p) ? undefined : this.hands[p].find(x => this.ok(x));
    if (c !== undefined) { this.act(p, { t: 'play', c }); if (this.pending) this.act(p, { t: 'suit', s: suit(this.hands[p][0]) }); return; }
    if (!this.drew) this.act(p, { t: 'draw' });
    if (this.phase === 'play' && this.who === p && this.drew) this.endTurn();
  }
  tv() {
    return { phase: this.phase, n: this.n, m: HANDS, who: this.who, order: this.order, dir: this.dir, top: last(this.disc), suit: this.suit, pending: !!this.pending, count: Object.fromEntries(this.order.map(p => [p, this.hands[p].length])), win: this.win, gain: this.gain };
  }
  phone(pid) {
    const hand = [...this.hands[pid]].sort((a, b) => a % 52 - b % 52);
    return { ...this.tv(), hand, ok: hand.map(c => this.ok(c)), drew: this.drew };
  }
}
const S = s => `<span class="suit s${s}">${SUITS[s]}&#xFE0E;</span>`;
export default {
  id: 'eights', min: 2, max: 10, icon: '8', kind: 'cards', Cls: Eights,
  bot: (G, pid) => {
    if (G.phase !== 'play' || G.who !== pid) return null;
    const h = G.hands[pid], n = s => h.filter(c => suit(c) === s && rank(c) !== R8).length;
    if (G.pending) return { t: 'suit', s: [0, 1, 2, 3].sort((a, b) => n(b) - n(a))[0] };
    const c = h.find(x => G.ok(x) && rank(x) !== R8) ?? h.find(x => G.ok(x));
    return c !== undefined ? { t: 'play', c } : { t: G.drew ? 'pass' : 'draw' };
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><div class="felt"><div class="piles">${cardHTML(null, 'xl')}${cardHTML(v.top, 'xl')}<div class="now"><small>${t('e_now')}</small>${S(v.suit)}<span class="dir" aria-hidden="true">${v.dir > 0 ? '→' : '←'}</span></div></div></div>
    <p class="status">${v.phase === 'reveal' ? t('e_out', { name: c.name(v.win), n: v.gain }) : t('turn_of', { name: c.name(v.who) })}</p>
    <div class="seats">${v.order.map(p => `<div class="seat ${p === v.who && v.phase === 'play' ? 'on' : ''}">${c.plate(p)}<strong>${c.nameE(p)}</strong><span>${t('e_cards', { n: v.count[p] })}</span></div>`).join('')}</div>`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('e_out', { name: c.name(v.win), n: v.gain })}</p>${btn(t('next'), { t: 'next' })}`;
    const mine = v.who === c.me;
    let h = `<div class="topline">${cardHTML(v.top)}${S(v.suit)}<strong>${mine ? t('your_turn') : t('turn_of', { name: c.name(v.who) })}</strong></div>`;
    if (mine && v.pending) return h + `<p class="kicker">${t('e_suit')}</p><div class="suits">${[0, 1, 2, 3].map(s => btn(S(s), { t: 'suit', s }, { cls: 'paper' })).join('')}</div>`;
    h += `<div class="hand">${v.hand.map((x, i) => mine && v.ok[i] ? `<button class="cbtn" data-act='{"t":"play","c":${x}}'>${cardHTML(x)}</button>` : `<span class="cbtn ${mine ? 'no' : ''}">${cardHTML(x)}</span>`).join('')}</div>`;
    return h + (mine ? `<div class="sticky">${v.drew ? btn(t('e_pass'), { t: 'pass' }) : btn(t('e_draw'), { t: 'draw' })}</div>` : '');
  },
};
