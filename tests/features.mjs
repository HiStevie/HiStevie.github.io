// Regler för närvaro och datorspelare. Körs av npm test.
globalThis.location = { search: '' }; globalThis.document = { documentElement: {} };
const { GAMES, byId } = await import('../js/games/index.js');
const { line } = await import('../js/games/four.js');
import assert from 'assert';
const mk = n => [...Array(n)].map((_, i) => ({ pid: 'p' + i, name: 'N' + i, color: i, on: true }));

// Spelet går vidare när den enda som saknas tappar anslutningen.
for (const [id, a] of [['quips', { t: 'sub', val: 'x' }], ['who', { t: 'vote', i: 0 }]]) {
  const ps = mk(3), G = new (byId(id).Cls)(ps), was = G.phase;
  G.act('p0', a); G.act('p1', a); assert.equal(G.phase, was, id);
  ps[2].on = false; G.presence(); assert.notEqual(G.phase, was, id);
}
{ const ps = mk(4), G = new (byId('words').Cls)(ps), first = G.guide(); ps.find(p => p.pid === first).on = false; G.presence(); assert.notEqual(G.guide(), first); }

// Fyra i rad: rader i alla riktningar, och raden bryts inte över kanten.
const b = a => { const x = Array(42).fill(0); for (const i of a) x[i] = 1; return x; };
assert(line(b([35, 36, 37, 38]), 36)); assert(line(b([14, 21, 28, 35]), 14)); assert(line(b([14, 22, 30, 38]), 30)); assert(line(b([38, 32, 26, 20]), 20));
assert(!line(b([4, 5, 6, 7]), 6));

// Bara datorspelare: varje spel med bot går att spela klart utan att en giltig handling saknas.
for (const g of GAMES.filter(g => g.bot)) for (let run = 0; run < 50; run++) {
  const ps = mk(g.min === 2 && g.max === 2 ? 2 : 4).map(p => ({ ...p, bot: true })), G = new g.Cls(ps);
  let k = 0;
  for (; k < 20000 && !G.over; k++) {
    if (G.phase === 'reveal') { G.act(ps[0].pid, { t: 'next' }); continue; }
    let move; const p = ps.find(p => (move = g.bot(G, p.pid)));
    // Snabbfinger och Sista Kortet väntar med flit: spola fram klockan.
    if (!p && (['open', 'ask'].includes(G.phase) || G.exposed)) { G.deadline -= 5000; continue; }
    assert(p, g.id + ' fastnade i ' + G.phase);
    const before = JSON.stringify([G.phase, G.tv()]); G.act(p.pid, move);
    assert(G.over || JSON.stringify([G.phase, G.tv()]) !== before || g.id === 'poker' || g.id === 'eights', g.id + ' drag utan effekt');
  }
  if (g.id !== 'eights') assert(G.over, g.id + ' blev inte klar');
}
// En människa och tre botar: människan ger ledtrådarna.
{ const ps = mk(4).map((p, i) => ({ ...p, bot: i > 0 }));
  for (let run = 0; run < 30; run++) { assert.equal(new (byId('words').Cls)(ps).teams.flat().length, 4); const W = new (byId('words').Cls)(ps); assert(W.teams.some(tm => tm[0] === 'p0')); assert(new (byId('scale').Cls)(ps).guides.every(q => q === 'p0')); } }
assert(GAMES.every(g => g.bot));
// Sammanställningen: en rad per fråga, med rätt och fel per spelare.
for (const id of ['trivia', 'all', 'truth', 'near']) {
  const ps = mk(3).map(p => ({ ...p, bot: true })), g = byId(id), G = new g.Cls(ps);
  for (let k = 0; k < 3000 && !G.over; k++) {
    if (G.phase === 'reveal') { G.act('p0', { t: 'next' }); continue; }
    let move; const p = ps.find(p => (move = g.bot(G, p.pid)));
    if (p) G.act(p.pid, move); else G.deadline -= 5000;
  }
  assert(G.over, id); assert.equal(G.log.length, G.qs.length, id);
  assert(G.log.every(x => x.q && x.a != null && x.r.every(r => typeof r.ok === 'boolean')), id);
}
// Musiken: alla noter är rimliga i båda stilarna.
const { notes } = await import('../js/music.js');
for (const style of ['lobby', 'game']) for (let s = 0; s < 128; s++) for (const x of notes(style, s)) assert(x.n > 30 && x.n < 100 && x.len > 0 && x.v > 0, style + ' ' + s);
// Inga upprepningar förrän hela högen har visats, sedan börjar den om.
const { draw } = await import('../js/util.js'), C = await import('../js/content.js');
{
  const items = [...Array(25).keys()], a = draw('t', items, 10), b = draw('t', items, 10), c = draw('t', items, 10);
  assert.equal(new Set([...a, ...b, ...c.slice(0, 5)]).size, 25); assert.equal(new Set(c).size, 10);
}
for (const [name, list] of Object.entries(C)) assert.equal(new Set(list.map(x => JSON.stringify(name === 'WORDS' ? x : x[0]))).size, list.length, 'dubblett i ' + name);
for (const q of C.TRIVIA) assert.equal(new Set(q.slice(1).map(x => [].concat(x)[1] ?? [].concat(x)[0])).size, 4, 'lika svar: ' + q[0][1]);
// Sista Kortet: leken, +4-regeln och ropet.
{
  const L = await import('../js/games/last.js'), mod = byId('last');
  const all = [...Array(108).keys()], count = (s, v) => all.filter(c => L.color(c) === s && L.value(c) === v).length;
  for (let s = 0; s < 4; s++) { assert.equal(count(s, 0), 1); for (let v = 1; v <= 12; v++) assert.equal(count(s, v), 2); }
  assert.equal(count(4, 13), 4); assert.equal(count(4, 14), 4);
  const card = (s, v) => all.find(c => L.color(c) === s && L.value(c) === v);
  const setup = () => { const G = new mod.Cls(mk(3)); const [a, b, c] = G.order; G.disc = [card(0, 5)]; G.color = 0; return { G, a, b, c }; };
  let { G, a, b, c } = setup(); G.hands[a] = [card(0, 1), card(4, 14)];
  assert(!G.ok(card(4, 14), a), '+4 med färgen på hand'); G.hands[a] = [card(1, 1), card(4, 14)]; assert(G.ok(card(4, 14), a));
  G.act(a, { t: 'play', c: card(4, 14) }); G.act(a, { t: 'color', c: 2 }); assert.equal(G.hands[b].length, 11); assert.equal(G.who, c); assert.equal(G.color, 2);
  assert.equal(G.exposed, a); G.act(c, { t: 'catch' }); assert.equal(G.hands[a].length, 3); assert.equal(G.exposed, null);
  ({ G, a, b, c } = setup()); G.hands[a] = [card(0, 1), card(0, 2)]; G.act(a, { t: 'call' }); G.act(a, { t: 'play', c: card(0, 1) });
  assert.equal(G.exposed, null); G.act(b, { t: 'catch' }); assert.equal(G.hands[a].length, 1);
  ({ G, a, b, c } = setup()); G.hands[a] = [card(0, 1), card(0, 2)]; G.act(a, { t: 'play', c: card(0, 1) }); G.act(b, { t: 'draw' }); G.act(c, { t: 'catch' });
  assert.equal(G.hands[a].length, 1, 'för sent att påpeka');
  for (let n = 2; n <= 10; n++) {
    const ps = mk(n).map(p => ({ ...p, bot: true })), H = new mod.Cls(ps);
    for (let k = 0; k < 20000 && !H.over; k++) { if (H.phase === 'reveal') { H.act('p0', { t: 'next' }); continue; } let move; const p = ps.find(p => (move = mod.bot(H, p.pid))); if (p) H.act(p.pid, move); else H.deadline -= 5000; }
    assert(H.over, 'sista kortet med ' + n);
  }
}
console.log('features ok');
