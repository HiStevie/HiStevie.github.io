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
  const ps = mk(g.min === 2 && g.max === 2 ? 2 : 4), G = new g.Cls(ps);
  let k = 0;
  for (; k < 20000 && !G.over; k++) {
    if (G.phase === 'reveal') { G.act(ps[0].pid, { t: 'next' }); continue; }
    const p = ps.find(p => g.bot(G, p.pid)); assert(p, g.id + ' fastnade i ' + G.phase);
    const before = JSON.stringify([G.phase, G.tv()]); G.act(p.pid, g.bot(G, p.pid));
    assert(G.over || JSON.stringify([G.phase, G.tv()]) !== before || g.id === 'poker' || g.id === 'eights', g.id + ' drag utan effekt');
  }
  if (g.id !== 'eights') assert(G.over, g.id + ' blev inte klar');
}
console.log('features ok');
