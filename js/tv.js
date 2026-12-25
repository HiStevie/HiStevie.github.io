/* global qrcode */
import { esc, clean, lastIndex } from './util.js';
import { t, initLang, setLang, getLang, LANGS, LANG_NAMES, initSecond, setSecond, getSecond } from './i18n.js';
import { rules } from './rules.js';
import { reviewTV } from './review.js';
import { music } from './music.js';
import { onTranslated } from './translate.js';
import { byId } from './games/index.js';
import { host, newCode, keepAwake } from './net.js';
import { ctx, plate, langs, ranking } from './ui.js';
initLang(); initSecond();
const oops = e => {
  const d = document.getElementById('oops') || document.body.appendChild(Object.assign(document.createElement('p'), { id: 'oops' }));
  d.textContent = `${e?.message || e} · ${(navigator.userAgent.match(/(Chrome|Firefox|Version)\/[\d.]+/) || [''])[0]}`;
};
addEventListener('error', e => oops(e.error || e.message));
addEventListener('unhandledrejection', e => oops(e.reason));
// Felsökning på tv:n: öppna tv.html?debug så syns webbläsaren och de senaste meddelandena.
const debug = new URLSearchParams(location.search).has('debug'), trail = [];
function note(text) {
  if (!debug) return;
  trail.push(text); if (trail.length > 6) trail.shift();
  const d = document.getElementById('debug') || document.body.appendChild(Object.assign(document.createElement('pre'), { id: 'debug' }));
  d.textContent = `${navigator.userAgent}\n${trail.join('\n')}`;
}
const $ = s => document.querySelector(s), MAX = 16;
const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
let code = store.get('sm-code') || newCode(), up = false, screen = 'lobby', game = null, mod = null, result = null, nextPid = 1, last = '', seen = '', cue = '';
const players = [], votes = new Map();
let showReview = false; // resultatsidan: ställning eller rätta svar
let peek = null; // spelet som ledaren läser om; visas i lobbyn
const BOT_NAMES = ['Don Chispa', 'Doña Tuerca', 'Capitán Wifi', 'Sir Bip', 'Lady Byte', 'Turbo Nacho', 'Kung Kabel', 'Tant Skruv', 'Señor Taco', 'Agent Gurka', 'El Tostador', 'Blipp Blopp', 'Profe Churro', 'Mega Abuela', 'Dr. Bulle', 'Robo Rulle', 'Miss Mutter', 'Capitán Queso', 'Sergeant Sylt', 'Pixel Pelle', 'La Licuadora', 'Disco Dammsug', 'Baron Batteri', 'Tía Antena', 'Köttbulle 3000', 'Sr. Enchufe'];
const botName = () => { const free = BOT_NAMES.filter(n => !players.some(p => p.name === n)); return free[Math.floor(Math.random() * free.length)] || 'Bot ' + nextPid; };
// Platserna sparas så att ledaren och färgerna finns kvar om tv-sidan laddas om.
try { const s = JSON.parse(store.get('sm-players')); nextPid = s.next; for (const p of s.list) players.push({ ...p, on: !!p.bot, seen: Date.now() }); } catch {}
const save = () => store.set('sm-players', JSON.stringify({ next: nextPid, list: players.map(({ token, pid, name, color, bot }) => ({ token, pid, name, color, bot })) }));
const on = () => players.filter(p => p.on);
const humans = () => players.filter(p => !p.bot);
const cap = () => (humans().find(p => p.on) || humans()[0])?.pid ?? null;
const tally = () => { const n = {}; for (const [pid, id] of votes) if (players.some(p => p.pid === pid && p.on)) n[id] = (n[id] || 0) + 1; return n; };
const freeColor = want => { const used = players.map(p => p.color), free = [...Array(16).keys()].filter(c => !used.includes(c)); return free.includes(want) ? want : free[0] ?? 0; };
const pub = () => players.map(p => ({ pid: p.pid, name: p.name, color: p.color, on: p.on, bot: !!p.bot, in: game ? game.has(p.pid) : true }));
const joinURL = () => { const u = new URL('./', location.href); u.search = ''; const x = new URLSearchParams(location.search).get('peer'); u.searchParams.set('r', code); if (x) u.searchParams.set('peer', x); return u; };

function start(id) {
  const m = byId(id), ps = on().filter(p => m?.bot || !p.bot);
  if (!m || ps.length < m.min || ps.length > m.max) return note(`start ${id} nekad: ${ps.length} spelare`);
  mod = m; result = null; peek = null; votes.clear(); seen = ''; game = new m.Cls(ps); screen = 'game'; sync(); note(`start ${id} klar, skärm: ${document.body.dataset.screen}`);
}
function finish() { result = { id: mod.id, score: game.score, team: game.winners?.() ?? null, review: game.log?.length ? game.log : null }; showReview = false; game = null; screen = 'results'; }
function lobby() { peek = null; game = null; result = null; screen = 'lobby'; for (let i = players.length; i--;) if (!players[i].on) players.splice(i, 1); sync(); }
function sync() {
  if (game && !game.over) {
    const here = players.map(p => +p.on).join('');
    if (here !== seen) { seen = here; try { game.presence(); } catch (e) { console.error(e); } }
  }
  if (game?.over) finish();
  save(); chime();
  const list = pub(), base = { t: 's', screen, code, players: list, cap: cap(), gid: mod?.id, tvl: getLang(), tvl2: getSecond() || '', music: ctxAudio ? !!stopMusic : null, result, showReview, votes: tally() };
  for (const p of players) if (p.conn?.open) {
    try { p.conn.send({ ...base, me: p.pid, voted: votes.get(p.pid) ?? null, v: game && game.has(p.pid) ? JSON.parse(JSON.stringify(game.phone(p.pid))) : null }); } catch (e) { console.error(e); oops(e); }
  }
  render(list);
}
// Ljud: korta toner när något händer. Slås på med knappen i lobbyn (webbläsaren kräver ett klick).
let audio = null, ctxAudio = null, stopMusic = null;
// Webbläsaren tillåter bara ljud efter ett klick, så både ljud och musik startas med en knapp.
const audioCtx = () => { ctxAudio ||= new (window.AudioContext || window.webkitAudioContext)(); ctxAudio.resume?.(); return ctxAudio; };
function toggleMusic() {
  if (stopMusic) { stopMusic(); stopMusic = null; }
  else stopMusic = music(audioCtx(), () => screen === 'game' ? 'game' : 'lobby');
  last = ''; sync();
}
function tone(...notes) {
  if (!audio) return;
  notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.18, at); g.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(g).connect(audio.destination); o.start(at); o.stop(at + .23); });
}
function chime() {
  const now = screen === 'game' ? `${mod.id} ${game.phase} ${game.n} ${game.who ?? game.turn ?? ''}` : `${screen} ${on().length}`;
  if (now === cue) return;
  const was = cue; cue = now;
  if (screen === 'results') tone(523, 659, 784, 1047);
  else if (screen === 'lobby') { if (on().length > +was.split(' ')[1]) tone(587, 880); }
  else if (game.phase === 'reveal') tone(659, 988);
  else tone(440);
}
function act(fn) { try { fn(); } catch (e) { console.error(e); oops(e); } sync(); }

function onConn(conn) {
  let me = null;
  conn.on('data', m => {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { if (me && me.conn === conn) { me.seen = Date.now(); if (!me.on) { me.on = true; sync(); } } conn.send({ t: 'pong' }); return; }
    if (m.t === 'join') {
      const token = clean(m.token, 40), name = clean(m.name, 14); if (!token || !name) return;
      me = players.find(p => p.token === token);
      if (!me) { me = players.find(p => !p.on && !p.bot && p.name.toLowerCase() === name.toLowerCase()) || null; if (me) me.token = token; }
      if (!me) {
        if (players.length >= MAX) { const i = game ? -1 : lastIndex(players, p => p.bot); if (i < 0) { conn.send({ t: 'no', why: 'err_full' }); return; } players.splice(i, 1); }
        me = { token, pid: 'p' + nextPid++, color: freeColor(m.color) }; players.push(me);
      } else if (me.conn !== conn) { const old = me.conn; me.conn = null; old?.close(); }
      Object.assign(me, { conn, name, on: true, seen: Date.now() }); note(`join ${name}`); sync(); return;
    }
    if (!me || me.conn !== conn) return note(`${m.t} från okänd anslutning`);
    const boss = me.pid === cap();
    note(`${m.t} ${m.id || m.a?.t || ''} från ${me.name}${boss ? ' (ledare)' : ''}`);
    if (m.t === 'act') { if (game && game.has(me.pid) && m.a && typeof m.a === 'object' && (m.a.t !== 'next' || boss)) act(() => game.act(me.pid, m.a)); }
    else if (m.t === 'vote') { if (screen !== 'game' && byId(String(m.id))) { votes.get(me.pid) === m.id ? votes.delete(me.pid) : votes.set(me.pid, String(m.id)); sync(); } }
    else if (m.t === 'bye') { const p = me; me = null; drop(p, !game?.has(p.pid)); }
    else if (!boss) return;
    else if (m.t === 'start' && screen !== 'game') start(String(m.id));
    else if (m.t === 'again' && screen === 'results') start(mod.id);
    else if (m.t === 'bot' && screen !== 'game') { if (m.add && players.length < MAX) { const name = botName(), pid = 'p' + nextPid++; players.push({ token: 'bot-' + pid, pid, name, color: freeColor(), on: true, bot: true }); } else if (!m.add) { const i = lastIndex(players, p => p.bot); if (i >= 0) players.splice(i, 1); } sync(); }
    else if (m.t === 'lobby' && screen === 'results') lobby();
    else if (m.t === 'end' && screen === 'game') { game.abort?.(); finish(); sync(); }
    else if (m.t === 'peek' && screen !== 'game') { peek = byId(String(m.id))?.id ?? null; sync(); }
    else if (m.t === 'review' && screen === 'results') { showReview = !showReview; last = ''; sync(); }
    else if (m.t === 'music' && ctxAudio) toggleMusic();
    else if (m.t === 'tvlang2') { setSecond(m.l); last = ''; sync(); }
    else if (m.t === 'tvlang' && LANGS.includes(m.l)) { setLang(m.l); last = ''; sync(); }
  });
  conn.on('close', () => { if (me?.conn === conn) { me.on = false; me.conn = null; sync(); } });
}
function drop(p, gone) { p.on = false; p.conn = null; if (gone) { const i = players.indexOf(p); if (i >= 0) players.splice(i, 1); } sync(); }
function kick(pid) { const p = players.find(x => x.pid === pid); if (!p || game) return; const c = p.conn; c?.open && c.send({ t: 'no', why: 'err_kicked' }); setTimeout(() => c?.close(), 400); drop(p, true); }

const second = () => `<div class="langs" role="group">${['', ...LANGS].map(l => `<button type="button" data-lang2="${l}" aria-pressed="${l === (getSecond() || '')}">${l ? LANG_NAMES[l] : t('none')}</button>`).join('')}</div>`;
function render(list = pub()) {
  const c = ctx(list); let h;
  if (screen === 'lobby') {
    const u = joinURL(), q = qrcode(0, 'M'); q.addData(u.href); q.make();
    h = `<section class="lobby"><div class="brand">${peek ? `<h2 class="peek">${t('g_' + peek)}</h2>${rules(peek)}` : `<h1 class="logo">Sobremesa</h1><p>${t('tagline')}</p>`}
      <div class="langwrap">${langs()}<button type="button" class="ghost" data-full>${t('full')}</button><button type="button" class="ghost" data-sound aria-pressed="${!!audio}">${t(audio ? 'sound_on' : 'sound_off')}</button><button type="button" class="ghost" data-music aria-pressed="${!!stopMusic}">${t(stopMusic ? 'music_on' : 'music_off')}</button></div><div class="langwrap second"><span>${t('tv_lang2')}</span>${second()}</div></div>
      <div class="join"><div class="qr" role="img" aria-label="QR">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div>
      <div><p class="scan">${t('scan')}</p><p class="url">${t('or_go', { url: u.host + u.pathname })}</p><p class="kicker">${t('code')}</p><p class="code">${code}</p></div></div></section>
      <section class="tablecloth"><div class="row places">${list.length ? list.map(p => `<button type="button" class="place" data-kick="${p.pid}" aria-label="${t('remove', { name: p.name })}">${plate(p)}<strong>${esc(p.name)}</strong></button>`).join('') : `<p class="empty">${t('empty_table')}</p>`}</div>
      <p class="status">${!up ? t('tv_net') : cap() ? t('cap_picks', { name: c.name(cap()) }) : ''}</p>${Object.keys(tally()).length ? `<p class="votes">${t('votes')}: ${Object.entries(tally()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `${t('g_' + id)} ♥${n}`).join(' · ')}</p>` : ''}</section>`;
  } else if (screen === 'game') {
    h = `<header class="bar"><span class="logo">Sobremesa</span><strong>${t('g_' + mod.id)}</strong><span class="bcode">${code}</span></header><section class="stage g-${mod.id}">${mod.tv(JSON.parse(JSON.stringify(game.tv())), c)}</section>
      ${mod.scores ? `<footer class="scores">${ranking(list, game.score).map(({ p, s }) => `<span>${plate(p)}<b>${s}</b></span>`).join('')}</footer>` : ''}`;
  } else {
    const r = ranking(list, result.score), first = r.filter(x => x.place === 1);
    const toggle = result.review ? `<button type="button" class="ghost" data-review>${t(showReview ? 'show_ranking' : 'show_review')}</button>` : '';
    h = showReview && result.review ? `<section class="results"><p class="kicker">${t('g_' + result.id)} · ${t('review')}</p>${reviewTV(result.review, c)}${toggle}</section>` : `<section class="results"><p class="kicker">${t('g_' + result.id)} · ${t('final')}</p><h1 class="ask">${result.team ? t('w_team_wins', { name: t(result.team) }) : first.length === 1 ? t('wins', { name: first[0].p.name }) : t('tie')}</h1>
      <ol class="podium">${r.map(x => `<li class="${x.place === 1 ? 'first' : ''}"><b>${x.place}</b>${plate(x.p)}<strong>${esc(x.p.name)}</strong>${result.team ? '' : `<span>${x.s}</span>`}</li>`).join('')}</ol><p class="status">${t('cap_picks', { name: c.name(cap()) })}</p>${toggle}</section>`;
  }
  document.body.dataset.screen = screen;
  document.body.classList.toggle('peeking', screen === 'lobby' && !!peek);
  document.body.classList.toggle('dual', !!getSecond() && getSecond() !== getLang());
  if (h !== last) { $('#app').innerHTML = last = h; }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.lang) { setLang(b.dataset.lang); sync(); }
  else if (b.dataset.lang2 !== undefined) { setSecond(b.dataset.lang2); last = ''; sync(); }
  else if ('review' in b.dataset) { showReview = !showReview; last = ''; sync(); }
  else if (b.dataset.kick) kick(b.dataset.kick);
  else if ('sound' in b.dataset) { if (audio) audio = null; else { audio = audioCtx(); tone(587, 880); } render(); }
  else if ('music' in b.dataset) toggleMusic();
  else if ('full' in b.dataset) document.documentElement.requestFullscreen?.().catch(() => {});
});
setInterval(() => {
  const now = Date.now(); let ch = false;
  for (const p of players) if (p.on && !p.bot && now - p.seen > 10000) { p.on = false; ch = true; }
  if (ch) sync();
  if (game?.deadline && now >= game.deadline) act(() => game.timeout());
  $('#time').style.transform = `scaleX(${game?.deadline ? Math.max(0, (game.deadline - now) / 1000 / game.total) : 0})`;
}, 250);
// Datorspelarna gör ett drag i taget så att man hinner följa med.
setInterval(() => {
  if (!game || !mod.bot || !humans().some(p => p.on)) return;
  for (const p of players) if (p.bot && game.has(p.pid)) { const a = mod.bot(game, p.pid); if (a) return act(() => game.act(p.pid, a)); }
}, 1100);
onTranslated(() => render());
note('startad');
host(() => code, {
  onOpen: () => { up = true; store.set('sm-code', code); render(); },
  onTaken: n => { up = false; if (n > 4) code = newCode(); render(); },
  onDown: () => { up = false; if (screen === 'lobby') render(); },
  onConn,
});
keepAwake(); render();
