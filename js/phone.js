import { esc, clean } from './util.js';
import { t, initLang, setLang } from './i18n.js';
import { GAMES, byId } from './games/index.js';
import { Link, keepAwake } from './net.js';
import { ctx, plate, langs, ranking } from './ui.js';
initLang();
const app = document.querySelector('#app'), mem = {};
const store = { get: k => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch {} } };
let token = store.get('sm-token'); if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store.set('sm-token', token); }
let link = null, S = null, state = '', err = '', last = '', sure = false, picked = null;
let code = clean(new URLSearchParams(location.search).get('r'), 4).toUpperCase(), name = store.get('sm-name') || '';

function join() {
  code = clean(document.querySelector('#code').value, 9).toUpperCase().replace(/[^A-Z]/g, ''); name = clean(document.querySelector('#name').value, 14);
  if (code.length !== 4 || !name) { err = 'err_fields'; return render(); }
  err = ''; store.set('sm-name', name); state = 'connecting'; render(); keepAwake();
  link = new Link(code, () => ({ t: 'join', token, name }), {
    onMsg: m => {
      if (m?.t === 's') { if (S?.v && !m.v || S?.screen !== m.screen) sure = false; S = m; state = 'in'; render(); }
      else if (m?.t === 'no') out(m.why);
    },
    onState: s => { if (s === 'reconnecting') { state = s; render(); } else out(s); },
  });
}
function out(why = '') { link?.stop(); link = null; S = null; state = ''; err = why; render(); }

function render() {
  let h;
  if (!S) h = `<main class="door"><h1 class="logo">Sobremesa</h1><p class="tag">${t('tagline')}</p>
    <form id="join"><label for="code">${t('code')}</label><input id="code" class="codein" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}">
    <label for="name">${t('name')}</label><input id="name" maxlength="14" autocomplete="nickname" value="${esc(name)}">
    ${err ? `<p class="err" role="alert">${t(err)}</p>` : ''}<button class="btn" ${state ? 'disabled' : ''}>${state ? t('connecting') : t('join')}</button></form>
    ${langs()}<div class="tvlink"><a href="tv.html${location.search.includes('peer=') ? location.search : ''}">${t('open_tv')}</a><p>${t('open_tv_hint')}</p></div></main>`;
  else {
    const me = S.players.find(p => p.pid === S.me), c = ctx(S.players, S.me), boss = S.cap === S.me, n = S.players.filter(p => p.on).length;
    let body, foot = '';
    if (S.screen === 'game') {
      body = S.v ? byId(S.gid).phone(S.v, c) : `<p class="big">${t('wait_late')}</p>`;
      if (boss) foot = `<button type="button" class="quiet" data-end>${t(sure ? 'end_sure' : 'end_game')}</button>`;
    } else if (S.screen === 'results') {
      const mine = ranking(S.players, S.result.score).find(x => x.p.pid === S.me);
      body = `<p class="big">${S.result.team ? t('w_team_wins', { name: t(S.result.team) }) : mine ? t('your_place', { n: mine.place }) : t('look_tv')}</p>` +
        (boss ? `<div class="stack"><button type="button" class="btn" data-m="again">${t('again')}</button><button type="button" class="btn ghost" data-m="lobby">${t('other')}</button></div>` : `<p class="hint">${t('wait_pick2', { name: c.name(S.cap) })}</p>`);
    } else if (boss) body = `<h2>${t('you_pick')}</h2><div class="menu">${GAMES.map(g => {
      const ok = n >= g.min && n <= g.max, op = picked === g.id;
      return `<div class="item ${g.kind} ${ok ? '' : 'no'} ${op ? 'open' : ''}"><button type="button" data-pick="${g.id}" aria-expanded="${op}"><span class="ic" aria-hidden="true">${g.icon}&#xFE0E;</span><strong>${t('g_' + g.id)}</strong><small>${g.min}–${g.max}</small></button>${op ? `<p>${t('d_' + g.id)}</p>${ok ? `<button type="button" class="btn" data-start="${g.id}">${t('start')}</button>` : `<p class="need">${t('need', { min: g.min, max: g.max })}</p>`}` : ''}</div>`;
    }).join('')}</div><p class="hint">${t('tv_lang')}</p>${langs(S.tvl, 'data-tvl')}`;
    else body = `<p class="big">${t('wait_pick')}</p><p class="hint">${t('wait_pick2', { name: c.name(S.cap) })}</p>`;
    h = `<header class="me">${plate(me)}<strong>${esc(me?.name)}</strong><span>${S.screen === 'game' ? t('g_' + S.gid) : S.code}</span></header>${state === 'reconnecting' ? `<p class="lost" role="status">${t('reconnecting')}</p>` : ''}<main class="play">${body}</main><footer>${foot}${S.screen === 'game' ? '' : `<p class="hint">${t('my_lang')}</p>${langs()}<button type="button" class="quiet" data-leave>${t('leave')}</button>`}</footer>`;
  }
  if (h === last) return;
  // Behåll det man håller på att skriva när skärmen ritas om.
  const keep = [...app.querySelectorAll('input[id],textarea[id]')].map(e => [e.id, e.value, e.min + e.max, e === document.activeElement]);
  app.innerHTML = last = h;
  for (const [id, v, lim, foc] of keep) { const e = document.getElementById(id); if (e && lim === e.min + e.max) { e.value = v; if (foc) e.focus(); show(e); } }
}
function show(e) { if (e.dataset.out) { const o = document.querySelector(e.dataset.out); if (o) o.textContent = e.value; } }
app.addEventListener('input', e => { show(e.target); if (e.target.id === 'code') code = e.target.value; if (e.target.id === 'name') name = e.target.value; });
app.addEventListener('submit', e => { e.preventDefault(); if (!state) join(); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lang) { setLang(d.lang); render(); }
  else if (d.tvl) link?.send({ t: 'tvlang', l: d.tvl });
  else if (d.pick) { picked = picked === d.pick ? null : d.pick; render(); }
  else if (d.start) { link?.send({ t: 'start', id: d.start }); picked = null; }
  else if (d.m) link?.send({ t: d.m });
  else if ('end' in d) { if (sure) link?.send({ t: 'end' }); sure = !sure; render(); }
  else if ('leave' in d) { link?.send({ t: 'bye' }); const l = link; link = null; S = null; state = ''; setTimeout(() => l?.stop(), 300); render(); }
  else if (d.act) {
    const a = JSON.parse(d.act), f = d.from && document.querySelector(d.from);
    if (f) { if (!f.value.trim()) return f.focus(); a.val = f.value; }
    navigator.vibrate?.(15); link?.send({ t: 'act', a });
  }
});
render();
