import { Game, deck, rank, cardHTML, btn } from '../util.js';
import { t } from '../i18n.js';
const ROUNDS = 8;
export const total = h => { let s = 0, a = 0; for (const c of h) { const r = rank(c); if (r === 12) { a++; s += 11; } else s += Math.min(r + 2, 10); } while (s > 21 && a) { s -= 10; a--; } return s; };
export const natural = h => h.length === 2 && total(h) === 21;
class Black extends Game {
  constructor(p) { super(p); for (const q of this.order) this.score[q] = 1000; this.n = 0; this.shoe = []; this.round(); }
  round() {
    if (++this.n > ROUNDS) return this.finish();
    if (this.shoe.length < 80) this.shoe = deck(4);
    this.s = {}; this.dealer = [];
    for (const p of this.order) { if (this.score[p] < 10) this.score[p] = 100; this.s[p] = { bet: 0, ready: false, hand: [], done: false, res: null }; }
    this.phase = 'bet'; this.timer(40);
  }
  live() { return this.order.filter(p => this.s[p].hand.length); }
  deal() {
    const inn = this.order.filter(p => this.s[p].bet > 0);
    if (!inn.length) return this.round();
    for (const p of inn) { this.s[p].hand = [this.shoe.pop(), this.shoe.pop()]; this.s[p].done = natural(this.s[p].hand); }
    this.dealer = [this.shoe.pop(), this.shoe.pop()]; this.phase = 'play'; this.timer(60);
    if (natural(this.dealer)) return this.settle();
    this.check();
  }
  check() { if (this.live().every(p => this.s[p].done || !this.on(p))) this.settle(); }
  presence() {
    if (this.phase === 'bet' && this.order.some(p => this.s[p].bet) && this.order.every(p => this.s[p].ready || !this.on(p))) this.deal();
    else if (this.phase === 'play') this.check();
  }
  settle() {
    if (this.live().some(p => total(this.s[p].hand) <= 21 && !natural(this.s[p].hand))) while (total(this.dealer) < 17) this.dealer.push(this.shoe.pop());
    const d = total(this.dealer), dn = natural(this.dealer);
    for (const p of this.live()) {
      const x = this.s[p], n = total(x.hand), nat = natural(x.hand);
      x.res = n > 21 ? -x.bet : nat && !dn ? Math.floor(x.bet * 1.5) : dn && !nat ? -x.bet : d > 21 || n > d ? x.bet : n < d ? -x.bet : 0;
      this.score[p] += x.res;
    }
    this.phase = 'reveal'; this.timer(18);
  }
  act(pid, a) {
    const x = this.s[pid];
    if (a.t === 'next' && this.phase === 'reveal') return this.round();
    if (this.phase === 'bet' && !x.ready) {
      if (a.t === 'add' && [10, 50, 100, 500].includes(a.n)) x.bet = Math.min(this.score[pid], x.bet + a.n);
      else if (a.t === 'all') x.bet = this.score[pid];
      else if (a.t === 'clear') x.bet = 0;
      else if (a.t === 'ready' && x.bet) { x.ready = true; if (this.order.every(p => this.s[p].ready || !this.on(p))) this.deal(); }
    } else if (this.phase === 'play' && x.hand.length && !x.done) {
      if (a.t === 'hit') { x.hand.push(this.shoe.pop()); if (total(x.hand) >= 21) x.done = true; }
      else if (a.t === 'stand') x.done = true;
      else if (a.t === 'double' && x.hand.length === 2 && x.bet * 2 <= this.score[pid]) { x.bet *= 2; x.hand.push(this.shoe.pop()); x.done = true; }
      this.check();
    }
  }
  timeout() { this.phase === 'bet' ? this.deal() : this.phase === 'play' ? this.settle() : this.round(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n, m: ROUNDS, order: this.order, s: this.s, chips: { ...this.score }, dealer: r ? this.dealer : this.dealer.map((c, i) => i ? null : c) };
  }
  phone(pid) { const v = this.tv(); return { ...v, order: undefined, chips: this.score[pid], s: this.s[pid] }; }
}
const sum = h => h.length && !h.includes(null) ? `<b class="sum">${total(h)}</b>` : '';
const res = x => x.res === null ? '' : x.res > 0 ? t('b_win', { n: x.res }) : x.res < 0 ? (total(x.hand) > 21 ? t('b_bust') + '. ' : '') + t('b_lose', { n: -x.res }) : t('b_push');
export default {
  id: 'black', min: 1, max: 8, icon: '21', kind: 'cards', Cls: Black,
  bot: (G, pid) => {
    const x = G.s[pid];
    if (G.phase === 'bet' && !x.ready) return x.bet ? { t: 'ready' } : { t: 'add', n: G.score[pid] >= 50 ? 50 : 10 };
    if (G.phase === 'play' && x.hand.length && !x.done) return { t: total(x.hand) < 17 ? 'hit' : 'stand' };
    return null;
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><div class="felt"><small>${t('b_dealer')}</small><div class="cards">${v.dealer.length ? v.dealer.map(x => cardHTML(x, 'lg')).join('') : cardHTML(null, 'lg') + cardHTML(null, 'lg')}${sum(v.dealer)}</div></div>
    <div class="seats">${v.order.map(p => { const x = v.s[p]; return `<div class="seat ${v.phase === 'play' && x.hand.length && !x.done ? 'on' : ''} ${x.res > 0 ? 'won' : ''}">${c.plate(p)}<strong>${c.nameE(p)}</strong><div class="cards">${x.hand.map(k => cardHTML(k)).join('')}${sum(x.hand)}</div><span>${x.res !== null ? res(x) : x.bet ? t('b_your_bet', { n: x.bet }) : ''}</span><small>${t('chips', { n: v.chips[p] })}</small></div>`; }).join('')}</div>
    ${v.phase === 'bet' ? `<p class="status">${t('b_bet')}</p>` : ''}`,
  phone: (v, c) => {
    const x = v.s, top = `<p class="kicker">${t('chips', { n: v.chips })}</p>`;
    if (v.phase === 'bet') return x.ready ? top + `<p class="big">${t('b_your_bet', { n: x.bet })}</p><p class="hint">${t('waiting')}</p>`
      : top + `<p class="big">${t('b_your_bet', { n: x.bet })}</p><div class="chips">${[10, 50, 100, 500].map(n => btn(n, { t: 'add', n }, { cls: 'chip c' + n, off: x.bet >= v.chips })).join('')}</div><div class="pair">${btn(t('b_clear'), { t: 'clear' }, { cls: 'ghost' })}${btn(t('b_all'), { t: 'all' }, { cls: 'ghost' })}</div>${btn(t('b_ready'), { t: 'ready' }, { off: !x.bet })}`;
    if (!x.hand.length) return top + `<p class="big">${t('b_out')}</p>${v.phase === 'reveal' ? btn(t('next'), { t: 'next' }) : ''}`;
    const h = `<div class="topline"><small>${t('b_dealer')}</small>${v.dealer.map(k => cardHTML(k, 'sm')).join('')}${sum(v.dealer)}</div><div class="cards mine">${x.hand.map(k => cardHTML(k, 'lg')).join('')}${sum(x.hand)}</div>`;
    if (v.phase === 'reveal') return top + h + `<p class="big">${res(x)}</p>${btn(t('next'), { t: 'next' })}`;
    if (x.done) return top + h + `<p class="hint">${total(x.hand) > 21 ? t('b_bust') : t('waiting')}</p>`;
    return top + h + `<div class="pair">${btn(t('b_hit'), { t: 'hit' })}${btn(t('b_stand'), { t: 'stand' }, { cls: 'alt' })}</div>${x.hand.length === 2 && x.bet * 2 <= v.chips ? btn(t('b_double'), { t: 'double' }, { cls: 'ghost' }) : ''}`;
  },
};
