/* global qrcode */
import { esc, clean } from './util.js';
import { t, initLang, setLang, getLang, LANGS } from './i18n.js';
import { byId } from './games/index.js';
import { host, newCode, keepAwake } from './net.js';
import { ctx, plate, langs, ranking } from './ui.js';
initLang();
const $ = s => document.querySelector(s), MAX = 16;
const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
let code = store.get('sm-code') || newCode(), up = false, screen = 'lobby', game = null, mod = null, result = null, nextPid = 1, last = '';
const players = [];
const on = () => players.filter(p => p.on);
const cap = () => (on()[0] || players[0])?.pid ?? null;
const pub = () => players.map(p => ({ pid: p.pid, name: p.name, color: p.color, on: p.on, in: game ? game.has(p.pid) : true }));
const joinURL = () => { const u = new URL('./', location.href); u.search = ''; const x = new URLSearchParams(location.search).get('peer'); u.searchParams.set('r', code); if (x) u.searchParams.set('peer', x); return u; };

function start(id) {
  const m = byId(id), ps = on();
  if (!m || ps.length < m.min || ps.length > m.max) return;
  mod = m; result = null; game = new m.Cls(ps); screen = 'game'; sync();
}
function finish() { result = { id: mod.id, score: game.score, team: game.winners?.() ?? null }; game = null; screen = 'results'; }
function lobby() { game = null; result = null; screen = 'lobby'; for (let i = players.length; i--;) if (!players[i].on) players.splice(i, 1); sync(); }
function sync() {
  if (game?.over) finish();
  const list = pub(), base = { t: 's', screen, code, players: list, cap: cap(), gid: mod?.id, tvl: getLang(), result };
  for (const p of players) if (p.conn?.open) {
    try { p.conn.send({ ...base, me: p.pid, v: game && game.has(p.pid) ? JSON.parse(JSON.stringify(game.phone(p.pid))) : null }); } catch (e) { console.error(e); }
  }
  render(list);
}
function act(fn) { try { fn(); } catch (e) { console.error(e); } sync(); }

function onConn(conn) {
  let me = null;
  conn.on('data', m => {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { if (me && me.conn === conn) { me.seen = Date.now(); if (!me.on) { me.on = true; sync(); } } conn.send({ t: 'pong' }); return; }
    if (m.t === 'join') {
      const token = clean(m.token, 40), name = clean(m.name, 14); if (!token || !name) return;
      me = players.find(p => p.token === token);
      if (!me) {
        if (players.length >= MAX) { conn.send({ t: 'no', why: 'err_full' }); return; }
        const used = players.map(p => p.color), free = [...Array(16).keys()].filter(c => !used.includes(c));
        me = { token, pid: 'p' + nextPid++, color: free[0] ?? 0 }; players.push(me);
      } else if (me.conn !== conn) { const old = me.conn; me.conn = null; old?.close(); }
      Object.assign(me, { conn, name, on: true, seen: Date.now() }); sync(); return;
    }
    if (!me || me.conn !== conn) return;
    const boss = me.pid === cap();
    if (m.t === 'act' && game && game.has(me.pid) && m.a && typeof m.a === 'object') act(() => game.act(me.pid, m.a));
    else if (m.t === 'bye') { const p = me; me = null; drop(p, !game?.has(p.pid)); }
    else if (!boss) return;
    else if (m.t === 'start' && screen !== 'game') start(String(m.id));
    else if (m.t === 'again' && screen === 'results') start(mod.id);
    else if (m.t === 'lobby' && screen === 'results') lobby();
    else if (m.t === 'end' && screen === 'game') { game.abort?.(); finish(); sync(); }
    else if (m.t === 'tvlang' && LANGS.includes(m.l)) { setLang(m.l); last = ''; sync(); }
  });
  conn.on('close', () => { if (me?.conn === conn) { me.on = false; me.conn = null; sync(); } });
}
function drop(p, gone) { p.on = false; p.conn = null; if (gone) { const i = players.indexOf(p); if (i >= 0) players.splice(i, 1); } sync(); }
function kick(pid) { const p = players.find(x => x.pid === pid); if (!p || game) return; const c = p.conn; c?.open && c.send({ t: 'no', why: 'err_kicked' }); setTimeout(() => c?.close(), 400); drop(p, true); }

function render(list = pub()) {
  const c = ctx(list); let h;
  if (screen === 'lobby') {
    const u = joinURL(), q = qrcode(0, 'M'); q.addData(u.href); q.make();
    h = `<section class="lobby"><div class="brand"><h1 class="logo">Sobremesa</h1><p>${t('tagline')}</p>
      <div class="langwrap">${langs()}<button type="button" class="ghost" data-full>${t('full')}</button></div></div>
      <div class="join"><div class="qr" role="img" aria-label="QR">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>
      <div><p class="scan">${t('scan')}</p><p class="url">${t('or_go', { url: u.host + u.pathname })}</p><p class="kicker">${t('code')}</p><p class="code">${code}</p></div></div></section>
      <section class="tablecloth"><div class="row places">${list.length ? list.map(p => `<button type="button" class="place" data-kick="${p.pid}" aria-label="${t('remove', { name: p.name })}">${plate(p)}<strong>${esc(p.name)}</strong></button>`).join('') : `<p class="empty">${t('empty_table')}</p>`}</div>
      <p class="status">${!up ? t('tv_net') : list.length ? t('cap_picks', { name: c.name(cap()) }) : ''}</p></section>`;
  } else if (screen === 'game') {
    h = `<header class="bar"><span class="logo">Sobremesa</span><strong>${t('g_' + mod.id)}</strong><span class="bcode">${code}</span></header><section class="stage g-${mod.id}">${mod.tv(JSON.parse(JSON.stringify(game.tv())), c)}</section>
      ${['trivia', 'quips', 'scale'].includes(mod.id) ? `<footer class="scores">${ranking(list, game.score).map(({ p, s }) => `<span>${plate(p)}<b>${s}</b></span>`).join('')}</footer>` : ''}`;
  } else {
    const r = ranking(list, result.score), first = r.filter(x => x.place === 1);
    h = `<section class="results"><p class="kicker">${t('g_' + result.id)} · ${t('final')}</p><h1 class="ask">${result.team ? t('w_team_wins', { name: t(result.team) }) : first.length === 1 ? t('wins', { name: first[0].p.name }) : t('tie')}</h1>
      <ol class="podium">${r.map(x => `<li class="${x.place === 1 ? 'first' : ''}"><b>${x.place}</b>${plate(x.p)}<strong>${esc(x.p.name)}</strong>${result.team ? '' : `<span>${x.s}</span>`}</li>`).join('')}</ol><p class="status">${t('cap_picks', { name: c.name(cap()) })}</p></section>`;
  }
  document.body.dataset.screen = screen;
  if (h !== last) { $('#app').innerHTML = last = h; }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lang) { setLang(b.dataset.lang); sync(); }
  else if (b.dataset.kick) kick(b.dataset.kick);
  else if ('full' in b.dataset) document.documentElement.requestFullscreen?.().catch(() => {});
});
setInterval(() => {
  const now = Date.now(); let ch = false;
  for (const p of players) if (p.on && now - p.seen > 10000) { p.on = false; ch = true; }
  if (ch) sync();
  if (game?.deadline && now >= game.deadline) act(() => game.timeout());
  $('#time').style.transform = `scaleX(${game?.deadline ? Math.max(0, (game.deadline - now) / 1000 / game.total) : 0})`;
}, 250);
host(() => code, {
  onOpen: () => { up = true; store.set('sm-code', code); render(); },
  onTaken: n => { up = false; if (n > 4) code = newCode(); render(); },
  onDown: () => { up = false; if (screen === 'lobby') render(); },
  onConn,
});
keepAwake(); render();
