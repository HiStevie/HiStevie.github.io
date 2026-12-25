// Egen bakgrundsmusik som spelas upp direkt i webbläsaren (inga ljudfiler).
// Fyra takter i loop: lugn bossakänsla i lobbyn, stillsammare och glesare under spelen.
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
// Ackord per takt: [basnot, ...ackordtoner] som MIDI-noter.
const CHORDS = [[45, 57, 60, 64, 67], [50, 57, 60, 65, 69], [43, 55, 59, 62, 65], [48, 55, 59, 64, 67]];
const TUNE = [ // åttondelar, 0 = paus
  [76, 0, 72, 0, 74, 76, 0, 0], [77, 0, 74, 0, 72, 0, 69, 0],
  [74, 0, 71, 0, 72, 74, 0, 67], [72, 0, 0, 71, 0, 67, 0, 0]];
export const STYLES = { lobby: { bpm: 108, gain: 1 }, game: { bpm: 92, gain: .55 } };
// Noterna på en åttondel: [{ n, len (i åttondelar), v, type }]
export function notes(style, step) {
  const bar = Math.floor(step / 8) % 4, i = step % 8, [bass, ...chord] = CHORDS[bar], out = [];
  if (i === 0 || i === 3 || i === 4) out.push({ n: i === 3 ? bass + 7 : bass, len: i === 0 ? 2.5 : 1.5, v: .5, type: 'sine' });
  if (style === 'lobby') {
    if (i === 1 || i === 4 || i === 6) for (const n of chord) out.push({ n, len: 1, v: .11, type: 'triangle' });
    if (TUNE[bar][i] && Math.floor(step / 32) % 2) out.push({ n: TUNE[bar][i], len: 1.4, v: .22, type: 'sine' });
  } else if (i % 2 === 0) out.push({ n: chord[(i / 2) % chord.length] + 12, len: 1.2, v: .16, type: 'triangle' });
  return out;
}
export function music(audio, getStyle) {
  const out = audio.createGain(); out.gain.value = .22; out.connect(audio.destination);
  let step = 0, next = audio.currentTime + .1;
  const tick = () => {
    if (next < audio.currentTime) next = audio.currentTime + .05; // efter en paus: spela inte ikapp
    while (next < audio.currentTime + .6) {
      const style = getStyle(), s = STYLES[style], eighth = 30 / s.bpm;
      for (const x of notes(style, step)) {
        const o = audio.createOscillator(), g = audio.createGain(), end = next + x.len * eighth;
        o.type = x.type; o.frequency.value = hz(x.n);
        g.gain.setValueAtTime(.001, next); g.gain.linearRampToValueAtTime(x.v * s.gain, next + .015); g.gain.exponentialRampToValueAtTime(.001, end);
        o.connect(g); g.connect(out); o.start(next); o.stop(end + .02);
      }
      next += eighth; step++;
    }
  };
  tick(); const id = setInterval(tick, 150);
  return () => { clearInterval(id); out.disconnect(); };
}
