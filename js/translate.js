// Översätter det spelarna skriver så att tv:n kan visa det på båda språken.
// Använder Googles öppna (inofficiella) översättningsadress: ingen nyckel behövs, men den kan sluta svara
// när som helst. Då visas bara originaltexten. Inget skickas när tv:n visar ett enda språk.
import { esc } from './util.js';
import { getLang, getSecond } from './i18n.js';
const cache = {};
let ready = () => {};
export const onTranslated = f => { ready = f; };
function lookup(text, to) {
  const key = to + '|' + text;
  if (!(key in cache)) {
    cache[key] = null;
    fetch(`https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${to}&q=${encodeURIComponent(text)}`, { referrerPolicy: 'no-referrer' })
      .then(r => r.json()).then(j => { const [s, from] = j[0]; cache[key] = from !== to && s.toLowerCase() !== text.toLowerCase() ? s : ''; if (cache[key]) ready(); })
      .catch(() => {});
  }
  return cache[key];
}
// HTML för en skriven text: originalet, och under det översättningen till tv:ns språk.
export function said(text) {
  const second = getSecond();
  if (!second || second === getLang() || !/[a-zà-ÿ]/i.test(text)) return esc(text);
  return esc(text) + [getLang(), second].map(l => { const s = lookup(text, l); return s ? `<span class="alt" lang="${l}">${esc(s)}</span>` : ''; }).join('');
}
