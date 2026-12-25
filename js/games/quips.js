import { Game, draw, shuffle, esc, btn, clean, isInt } from '../util.js';
import { L, t, both } from '../i18n.js';
import { said } from '../translate.js';
import { QUIPS, BOT_QUIPS } from '../content.js';
const ROUNDS = 4;
class Quips extends Game {
  constructor(p) { super(p); this.qs = draw('quips', QUIPS, ROUNDS); this.n = -1; this.next(); }
  next() {
    if (++this.n >= ROUNDS) return this.finish();
    this.sub = {}; this.votes = {}; this.list = []; this.phase = 'write'; this.timer(80);
  }
  startVote() {
    this.list = shuffle(Object.entries(this.sub).map(([pid, text]) => ({ pid, text, n: 0 })));
    if (this.list.length < 2) { this.phase = 'reveal'; this.timer(6); return; }
    this.phase = 'vote'; this.timer(45);
  }
  reveal() {
    for (const i of Object.values(this.votes)) this.list[i].n++;
    for (const a of this.list) this.score[a.pid] += a.n * 100 * (this.n === ROUNDS - 1 ? 2 : 1);
    this.phase = 'reveal'; this.timer(9);
  }
  presence() {
    if (this.phase === 'write' && Object.keys(this.sub).length && this.allDone(this.order, this.sub)) this.startVote();
    else if (this.phase === 'vote' && Object.keys(this.votes).length && this.allDone(this.order, this.votes)) this.reveal();
  }
  act(pid, a) {
    if (a.t === 'sub' && this.phase === 'write' && !(pid in this.sub)) {
      const s = clean(a.val, 90); if (!s) return;
      this.sub[pid] = s; if (this.allDone(this.order, this.sub)) this.startVote();
    } else if (a.t === 'vote' && this.phase === 'vote' && !(pid in this.votes) && isInt(a.i) && this.list[a.i] && this.list[a.i].pid !== pid) {
      this.votes[pid] = a.i; if (this.allDone(this.order, this.votes)) this.reveal();
    } else if (a.t === 'next' && this.phase === 'reveal') this.next();
  }
  timeout() { this.phase === 'write' ? this.startVote() : this.phase === 'vote' ? this.reveal() : this.next(); }
  tv() {
    const r = this.phase === 'reveal';
    return { phase: this.phase, n: this.n + 1, m: ROUNDS, q: this.qs[this.n], done: Object.keys(this.phase === 'write' ? this.sub : this.votes), list: this.list.map(a => r ? a : { text: a.text }) };
  }
  phone(pid) {
    const v = this.tv(); delete v.done;
    return { ...v, did: this.phase === 'write' ? pid in this.sub : pid in this.votes, mine: this.list.findIndex(a => a.pid === pid) };
  }
}
const blank = s => s.split('____').join('<span class="blank"></span>');
const line = q => blank(esc(L(q)));
export default {
  id: 'quips', min: 3, max: 16, icon: '✎', kind: 'party', scores: true, Cls: Quips,
  bot: (G, pid) => {
    if (G.phase === 'write' && !(pid in G.sub)) { const free = BOT_QUIPS.map(q => L(q)).filter(q => !Object.values(G.sub).includes(q)); return { t: 'sub', val: free[Math.floor(Math.random() * free.length)] }; }
    if (G.phase === 'vote' && !(pid in G.votes)) { const i = G.list.map((a, i) => a.pid === pid ? -1 : i).filter(i => i >= 0); return i.length ? { t: 'vote', i: i[Math.floor(Math.random() * i.length)] } : null; }
    return null;
  },
  tv: (v, c) => `<p class="kicker">${t('round', { n: v.n, m: v.m })}</p><h1 class="ask ${v.phase === 'write' ? '' : 'small'}">${blank(both(v.q))}</h1>` +
    (v.phase === 'write' ? `<p class="status">${t('q_write')}</p>${c.plates(v.done)}`
      : v.list.length < 2 ? `<p class="status">${t('q_none')}</p>`
      : `<ul class="notes n${v.list.length > 6 ? 'many' : 'few'}">${(v.phase === 'reveal' ? [...v.list].sort((a, b) => b.n - a.n) : v.list).map((a, i, l) => `<li class="${v.phase === 'reveal' && a.n && a.n === l[0].n ? 'top' : ''}">${said(a.text)}${a.pid ? `<small>${esc(c.name(a.pid))} · ${t('q_votes', { n: a.n })}</small>` : ''}</li>`).join('')}</ul><p class="status">${v.phase === 'vote' ? t('q_vote') : ''}</p>`),
  phone: (v, c) => {
    if (v.phase === 'reveal') return `<p class="big">${t('look_tv')}</p>${btn(t('next'), { t: 'next' })}`;
    if (v.did) return `<p class="big">${t('waiting')}</p>`;
    if (v.phase === 'write') return `<p class="ask-s">${line(v.q)}</p><textarea id="quip" maxlength="90" rows="3" aria-label="${t('q_write')}" placeholder="${t('q_write')}"></textarea>${btn(t('send'), { t: 'sub' }, { from: '#quip' })}`;
    return `<p class="ask-s">${line(v.q)}</p><p class="kicker">${t('q_vote')}</p><div class="stack">${v.list.map((a, i) => i === v.mine ? '' : btn(esc(a.text), { t: 'vote', i }, { cls: 'wide left paper' })).join('')}</div>`;
  },
};
