// Sista Kortet: bli först av med korten. 108 kort per lek i fyra färger plus jokrar.
import { Game, shuffle, btn, isInt, last } from '../util.js';
import { t } from '../i18n.js';
const SKIP = 10, REV = 11, TWO = 12, WILD = 13, FOUR = 14;
// Kortets nummer i leken: 25 per färg (en nolla, två av 1-9, stopp, vänd och +2), sedan 4 jokrar och 4 "+4".
export const color = c => { const i = c % 108; return i < 100 ? Math.floor(i / 25) : 4; };
export const value = c => { const i = c % 108; if (i >= 100) return i < 104 ? WILD : FOUR; const k = i % 25; return k < 19 ? Math.ceil(k / 2) : SKIP + Math.floor((k - 19) / 2); };
export const points = c => value(c) >= WILD ? 50 : value(c) >= SKIP ? 20 : value(c);
const wild = c => color(c) === 4;
class LastCard extends Game {
  constructor(p) {
    super(p);
    this.pile = shuffle([...Array(108 * (this.order.length > 7 ? 2 : 1)).keys()]);
    this.hands = {};
    for (const q of this.order) this.hands[q] = this.pile.splice(0, 7);
    // Första kortet på kastbunken är alltid en vanlig siffra.
    this.disc = this.pile.splice(this.pile.findIndex(c => value(c) < SKIP), 1); this.color = color(this.disc[0]);
    this.i = 0; this.dir = 1; this.pending = null; this.drew = null; this.win = null;
    this.called = {}; this.exposed = null; this.msg = null; this.mood = {}; this.phase = 'play'; this.clock();
  }
  get who() { return this.order[this.i]; }
  clock() { this.timer(this.on(this.who) ? 45 : 5); }
  presence() { if (this.phase === 'play' && this.on(this.who) !== (this.total > 5)) this.clock(); }
  step(n) { const k = this.order.length; this.i = (((this.i + this.dir * n) % k) + k) % k; }
  // +4 får bara läggas av den som saknar den aktiva färgen.
  ok(c, p = this.who) {
    if (value(c) === FOUR) return !this.hands[p].some(x => color(x) === this.color);
    return wild(c) || color(c) === this.color || value(c) === value(last(this.disc));
  }
  playable(c, p) { return this.ok(c, p) && (this.drew === null || this.drew === c); }
  take(p, n) {
    let got = null;
    while (n-- > 0) {
      if (!this.pile.length) { const top = this.disc.pop(); this.pile = shuffle(this.disc); this.disc = [top]; }
      if (!this.pile.length) break;
      got = this.pile.pop(); this.hands[p].push(got);
    }
    if (this.hands[p].length > 1) { delete this.called[p]; if (this.exposed === p) this.exposed = null; }
    return got;
  }
  endTurn(n = 1) {
    if (this.hands[this.who].length > 1) delete this.called[this.who];
    this.pending = null; this.drew = null; delete this.mood[this.who]; this.step(n); this.clock();
  }
  // Effekten av kortet som just lagts (när färgen är vald).
  effect(c) {
    const v = value(c);
    if (v === REV) this.dir *= -1;
    if (v === TWO || v === FOUR) { this.step(1); this.take(this.who, v === TWO ? 2 : 4); this.endTurn(); }
    else this.endTurn(v === SKIP || (v === REV && this.order.length === 2) ? 2 : 1);
  }
  won(p, c) {
    if (value(c) === TWO || value(c) === FOUR) { this.step(1); this.take(this.who, value(c) === TWO ? 2 : 4); }
    this.gain = this.order.reduce((s, q) => s + this.hands[q].reduce((a, x) => a + points(x), 0), 0);
    this.score[p] += this.gain; this.win = p; this.exposed = null; this.phase = 'reveal'; this.timer(8);
  }
  act(pid, a) {
    if (a.t === 'next' && this.phase === 'reveal') return this.finish();
    if (this.phase !== 'play') return;
    const h = this.hands[pid];
    // "Sista kortet!": före man lägger sitt näst sista kort, eller efteråt om ingen hunnit påpeka det.
    if (a.t === 'call') {
      if (this.called[pid] || !(this.exposed === pid || (pid === this.who && h.length === 2))) return;
      this.called[pid] = true; if (this.exposed === pid) this.exposed = null; this.msg = { k: 'l_said', p: pid }; return;
    }
    if (a.t === 'catch') {
      const p = this.exposed; if (!p || p === pid) return;
      this.exposed = null; this.take(p, 2); this.msg = { k: 'l_caught', p }; return;
    }
    if (pid !== this.who) return;
    if (this.pending !== null) {
      if (a.t === 'color' && isInt(a.c) && a.c >= 0 && a.c < 4) { this.color = a.c; this.effect(this.pending); }
      return;
    }
    const play = a.t === 'play' && h.includes(a.c) && this.playable(a.c, pid), draw = a.t === 'draw' && this.drew === null;
    if (!play && !draw && !(a.t === 'pass' && this.drew !== null)) return;
    // När nästa spelare börjar sin tur är det för sent att påpeka.
    if (this.exposed !== pid) this.exposed = null;
    this.msg = this.msg?.p === pid ? this.msg : null;
    if (play) {
      h.splice(h.indexOf(a.c), 1); this.disc.push(a.c);
      if (!wild(a.c)) this.color = color(a.c);
      if (!h.length) return this.won(pid, a.c);
      if (h.length === 1 && !this.called[pid]) this.exposed = pid;
      if (wild(a.c)) this.pending = a.c; else this.effect(a.c);
    } else if (draw) {
      const c = this.take(pid, 1);
      if (c !== null && this.ok(c, pid)) this.drew = c; else this.endTurn();
    } else this.endTurn();
  }
  best(p) { const n = [0, 1, 2, 3].map(s => this.hands[p].filter(c => color(c) === s).length); return n.indexOf(Math.max(...n)); }
  timeout() {
    if (this.phase === 'reveal') return this.finish();
    const p = this.who;
    if (this.pending !== null) return this.act(p, { t: 'color', c: this.best(p) });
    // Den som tappat anslutningen får ett giltigt kort lagt åt sig, annars kan omgången låsa sig.
    const c = this.on(p) ? undefined : this.hands[p].find(x => this.playable(x, p));
    if (c !== undefined) { this.act(p, { t: 'play', c }); if (this.pending !== null) this.act(p, { t: 'color', c: this.best(p) }); return; }
    if (this.drew === null) this.act(p, { t: 'draw' });
    if (this.who === p && this.drew !== null) this.act(p, { t: 'pass' });
  }
  tv() {
    return { phase: this.phase, who: this.who, order: this.order, dir: this.dir, top: last(this.disc), color: this.color, pending: this.pending !== null, count: Object.fromEntries(this.order.map(p => [p, this.hands[p].length])), called: Object.keys(this.called), exposed: this.exposed, msg: this.msg, win: this.win, gain: this.gain };
  }
  phone(pid) {
    const hand = [...this.hands[pid]].sort((a, b) => a % 108 - b % 108);
    return { ...this.tv(), hand, ok: hand.map(c => pid === this.who && this.playable(c, pid)), drew: this.drew !== null && pid === this.who };
  }
}
const MARK = ['●', '▲', '■', '◆'];
const face = c => { const v = value(c); return v < SKIP ? v : ['⊘', '⇄', '+2', '★', '+4'][v - SKIP]; };
const card = (c, cls = '') => `<span class="card uc u${color(c)} ${cls}"><b>${face(c)}</b><i>${MARK[color(c)] ?? ''}</i></span>`;
const chip = s => `<span class="uchip u${s}">${MARK[s]} ${t('l_c' + s)}</span>`;
export default {
  id: 'last', min: 2, max: 10, icon: '1', kind: 'cards', Cls: LastCard,
  bot: (G, pid) => {
    if (G.phase !== 'play') return null;
    // Boten väntar några sekunder efter en glömsk spelare, så att människorna hinner reagera.
    const waited = G.total - (G.deadline - Date.now()) / 1000;
    if (G.exposed && G.exposed !== pid) {
      if (waited < 4) return null;
      if (Math.random() < .5) return { t: 'catch' };
    }
    if (G.who !== pid) return null;
    if (G.pending !== null) return { t: 'color', c: G.best(pid) };
    const h = G.hands[pid], c = h.find(x => G.playable(x, pid) && !wild(x)) ?? h.find(x => G.playable(x, pid));
    if (c === undefined) return { t: G.drew === null ? 'draw' : 'pass' };
    // Ibland glömmer även boten att ropa.
    if (h.length === 2 && !G.called[pid] && (G.mood[pid] ??= Math.random() < .8)) return { t: 'call' };
    return { t: 'play', c };
  },
  tv: (v, c) => `<div class="felt"><div class="piles"><span class="card back xl" aria-hidden="true"></span>${card(v.top, 'xl')}<div class="now"><small>${t('l_now')}</small>${chip(v.color)}<span class="dir" aria-hidden="true">${v.dir > 0 ? '→' : '←'}</span></div></div></div>
    <p class="status">${v.phase === 'reveal' ? t('e_out', { name: c.name(v.win), n: v.gain }) : v.msg ? t(v.msg.k, { name: c.name(v.msg.p) }) : t('turn_of', { name: c.name(v.who) })}</p>
    <div class="seats">${v.order.map(p => `<div class="seat ${p === v.who && v.phase === 'play' ? 'on' : ''}">${c.plate(p)}<strong>${c.nameE(p)}</strong><span>${t('e_cards', { n: v.count[p] })}</span>${v.called.includes(p) ? `<small class="shout">${t('l_call')}</small>` : ''}</div>`).join('')}</div>`,
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('e_out', { name: c.name(v.win), n: v.gain })}</p>${btn(t('next'), { t: 'next' })}`;
    const mine = v.who === c.me;
    let h = `<div class="topline">${card(v.top)}${chip(v.color)}<strong>${mine ? t('your_turn') : t('turn_of', { name: c.name(v.who) })}</strong></div>`;
    if (v.msg) h += `<p class="hint">${t(v.msg.k, { name: c.name(v.msg.p) })}</p>`;
    if (v.exposed && v.exposed !== c.me) h += btn(t('l_catch', { name: c.name(v.exposed) }), { t: 'catch' }, { cls: 'wide alt' });
    if (!v.called.includes(c.me) && (v.exposed === c.me || (mine && v.hand.length === 2))) h += btn(t('l_call'), { t: 'call' }, { cls: 'wide shoutbtn' });
    if (mine && v.pending) return h + `<p class="kicker">${t('e_suit_color')}</p><div class="stack">${[0, 1, 2, 3].map(s => btn(`${MARK[s]} ${t('l_c' + s)}`, { t: 'color', c: s }, { cls: 'wide u' + s })).join('')}</div>`;
    h += `<div class="hand">${v.hand.map((x, i) => v.ok[i] && !v.pending ? `<button class="cbtn" data-act='{"t":"play","c":${x}}'>${card(x)}</button>` : `<span class="cbtn ${mine ? 'no' : ''}">${card(x)}</span>`).join('')}</div>`;
    return h + (mine ? `<div class="sticky">${v.drew ? btn(t('e_pass'), { t: 'pass' }) : btn(t('e_draw'), { t: 'draw' })}</div>` : '');
  },
};
