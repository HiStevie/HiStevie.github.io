import { esc, clean } from './util.js';
import { t, initLang, setLang, LANGS, LANG_NAMES } from './i18n.js';
import { rules } from './rules.js';
import { reviewPhone } from './review.js';
import { GAMES, byId } from './games/index.js';
import { Link, keepAwake } from './net.js';
import { ctx, plate, langs, ranking, COLORS } from './ui.js';
initLang();
const app = document.querySelector('#app'), mem = {};
const store = { get: k => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } }, set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch {} } };
let token = store.get('sm-token'); if (!token) { token = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store.set('sm-token', token); }
let link = null, S = null, state = '', err = '', last = '', sure = false, picked = null, help = false, copied = false;
let color = Number(store.get('sm-color') ?? -1);
let code = clean(new URLSearchParams(location.search).get('r'), 4).toUpperCase(), name = store.get('sm-name') || '';

function join() {
  code = clean(document.querySelector('#code').value, 9).toUpperCase().replace(/[^A-Z]/g, ''); name = clean(document.querySelector('#name').value, 14);
  if (code.length !== 4 || !name) { err = 'err_fields'; return render(); }
  err = ''; store.set('sm-name', name); state = 'connecting'; render(); keepAwake();
  link = new Link(code, () => ({ t: 'join', token, name, color }), {
    onMsg: m => {
      if (m?.t === 's') { if (S?.v && !m.v || S?.screen !== m.screen) { sure = false; help = false; } S = m; state = 'in'; render(); }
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
    <label>${t('color')}</label><div class="swatches">${COLORS.map((x, i) => `<button type="button" data-color="${i}" style="--c:${x}" aria-label="${t('color')} ${i + 1}" aria-pressed="${i === color}"></button>`).join('')}</div>
    ${err ? `<p class="err" role="alert">${t(err)}</p>` : ''}<button class="btn" ${state ? 'disabled' : ''}>${state ? t('connecting') : t('join')}</button></form>
    ${langs()}<div class="tvlink"><a href="tv.html${location.search.includes('peer=') ? location.search : ''}">${t('open_tv')}</a><p>${t('open_tv_hint')}</p></div></main>`;
  else {
    const me = S.players.find(p => p.pid === S.me), c = ctx(S.players, S.me), boss = S.cap === S.me, here = S.players.filter(p => p.on), bots = S.players.filter(p => p.bot).length;
    const fits = g => { const n = here.filter(p => g.bot || !p.bot).length; return n >= g.min && n <= g.max; };
    const votes = id => S.votes[id] ? `<em class="heart">♥${S.votes[id]}</em>` : '';
    // Alla ser samma spellista med regler. Ledaren startar, de andra röstar.
    const menu = () => `<div class="menu">${GAMES.map(g => {
      const ok = fits(g), op = picked === g.id;
      const action = !boss ? `<button type="button" class="btn ${S.voted === g.id ? '' : 'ghost'}" data-vote="${g.id}" aria-pressed="${S.voted === g.id}">${t(S.voted === g.id ? 'voted' : 'vote_this')}</button>`
        : ok ? `<button type="button" class="btn" data-start="${g.id}">${t('start')}</button>` : '';
      return `<div class="item ${g.kind} ${ok ? '' : 'no'} ${op ? 'open' : ''}"><button type="button" data-pick="${g.id}" aria-expanded="${op}"><span class="ic" aria-hidden="true">${g.icon}&#xFE0E;</span><strong>${t('g_' + g.id)}</strong>${votes(g.id)}<small>${g.min}–${g.max}</small></button>${op ? `<p class="lede">${t('d_' + g.id)}</p>${rules(g.id)}${ok ? '' : `<p class="need">${t('need', { min: g.min, max: g.max })}</p>`}${action}` : ''}</div>`;
    }).join('')}</div>`;
    let body, foot = '';
    if (S.screen === 'game') {
      body = S.v ? byId(S.gid).phone(S.v, c) : `<p class="big">${t('wait_late')}</p>`;
      if (boss) foot = `<button type="button" class="quiet" data-end>${t(sure ? 'end_sure' : 'end_game')}</button>`;
    } else if (S.screen === 'results') {
      const mine = ranking(S.players, S.result.score).find(x => x.p.pid === S.me);
      body = `<p class="big">${S.result.team ? t('w_team_wins', { name: t(S.result.team) }) : mine ? t('your_place', { n: mine.place }) : t('look_tv')}</p>` +
        (boss ? `<div class="stack">${S.result.review ? `<button type="button" class="btn alt" data-m="review">${t(S.showReview ? 'show_ranking' : 'show_review')}</button>` : ''}${fits(byId(S.result.id)) ? `<button type="button" class="btn" data-m="again">${t('again')}</button>` : ''}<button type="button" class="btn ghost" data-m="lobby">${t('other')}</button></div>` : `<p class="hint">${t('wait_pick2', { name: c.name(S.cap) })}</p>`  + `<p class="hint">${t('vote_next')}</p>` + menu());
      if (S.result.review) body += reviewPhone(S.result.review, S.me);
    } else if (boss) body = `<h2>${t('you_pick')}</h2>${menu()}<div class="pair"><button type="button" class="btn ghost" data-bot="1">${t('bot_add')}</button><button type="button" class="btn ghost" data-bot="0" ${bots ? '' : 'disabled'}>${t('bot_remove')}</button></div><p class="hint">${t('bot_hint')}</p><p class="hint">${t('tv_lang')}</p>${langs(S.tvl, 'data-tvl')}${S.music === null ? `<p class="hint">${t('music_hint')}</p>` : `<button type="button" class="btn ghost" data-music>${t(S.music ? 'music_on' : 'music_off')}</button>`}<p class="hint">${t('tv_lang2')}</p>${S.tvl2 ? `<p class="hint">${t('translate_note')}</p>` : ''}<div class="langs" role="group">${['', ...LANGS].map(l => `<button type="button" data-tvl2="${l}" aria-pressed="${l === S.tvl2}">${l ? LANG_NAMES[l] : t('none')}</button>`).join('')}</div>`;
    else body = `<p class="big">${t('wait_pick')}</p><p class="hint">${t('wait_pick2', { name: c.name(S.cap) })}</p><p class="hint">${t('vote_next')}</p>${menu()}`;
    if (S.screen === 'game') foot = `<button type="button" class="quiet" data-help aria-expanded="${help}">${t('help')}</button>${help ? rules(S.gid) : ''}` + foot;
    h = `<header class="me">${plate(me)}<strong>${esc(me?.name)}</strong><span>${S.screen === 'game' ? t('g_' + S.gid) : S.code}</span></header>${state === 'reconnecting' ? `<p class="lost" role="status">${t('reconnecting')} <button type="button" data-leave>${t('leave')}</button></p>` : ''}<main class="play">${body}</main><footer>${foot}${S.screen === 'game' ? '' : `<p class="hint">${t('my_lang')}</p>${langs()}<button type="button" class="quiet" data-share>${t(copied ? 'copied' : 'share')}</button><button type="button" class="quiet" data-leave>${t('leave')}</button>`}</footer>`;
  }
  if (h === last) return;
  // Behåll det man håller på att skriva när skärmen ritas om.
  const keep = [...app.querySelectorAll('input[id],textarea[id]')].map(e => [e.id, e.value, e.min + e.max, e === document.activeElement]);
  app.innerHTML = last = h;
  // Bara ledaren går vidare, så att ingen hoppar över resultatet för alla andra.
  if (S && S.cap === S.me) for (const b of app.querySelectorAll('[data-act]')) if (JSON.parse(b.dataset.act).t === 'next') b.insertAdjacentHTML('afterend', `<p class="hint">${t('auto_next')}</p>`);
  if (S && S.cap !== S.me) for (const b of app.querySelectorAll('[data-act]')) if (JSON.parse(b.dataset.act).t === 'next') { const p = document.createElement('p'); p.className = 'hint'; p.textContent = S.players.find(x => x.pid === S.cap)?.name + ' · ' + t('wait_next'); b.replaceWith(p); }
  for (const [id, v, lim, foc] of keep) { const e = document.getElementById(id); if (e && lim === e.min + e.max) { e.value = v; if (foc) e.focus(); show(e); } }
}
async function share() {
  const url = new URL(location.pathname, location.origin); url.searchParams.set('r', S.code);
  try {
    if (navigator.share) await navigator.share({ title: 'Sobremesa', url: url.href });
    else { await navigator.clipboard.writeText(url.href); copied = true; render(); setTimeout(() => { copied = false; render(); }, 2000); }
  } catch {}
}
function show(e) { if (e.dataset.out) { const o = document.querySelector(e.dataset.out); if (o) o.textContent = e.value; } }
app.addEventListener('input', e => { show(e.target); if (e.target.id === 'code') code = e.target.value; if (e.target.id === 'name') name = e.target.value; });
app.addEventListener('submit', e => { e.preventDefault(); if (!state) join(); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lang) { setLang(d.lang); render(); }
  else if (d.color) { color = +d.color; store.set('sm-color', color); render(); }
  else if (d.vote) link?.send({ t: 'vote', id: d.vote });
  else if (d.bot) link?.send({ t: 'bot', add: d.bot === '1' });
  else if ('help' in d) { help = !help; render(); }
  else if ('share' in d) share();
  else if ('music' in d) link?.send({ t: 'music' });
  else if (d.tvl2 !== undefined) link?.send({ t: 'tvlang2', l: d.tvl2 });
  else if (d.tvl) link?.send({ t: 'tvlang', l: d.tvl });
  else if (d.pick) { picked = picked === d.pick ? null : d.pick; if (S?.cap === S?.me) link?.send({ t: 'peek', id: picked }); render(); }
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
