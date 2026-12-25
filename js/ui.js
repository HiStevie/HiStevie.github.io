import { esc } from './util.js';
import { LANGS, LANG_NAMES, getLang } from './i18n.js';
export const COLORS = ['#ff7a3d', '#2fb7a3', '#f2c230', '#e84a7f', '#8ecb4a', '#5aa9f2', '#c58af0', '#f29a9a', '#d9d2bf', '#c98b4e', '#49d0e0', '#b6b0ff', '#f0e27a', '#ff9ed1', '#7fd6a0', '#e06a4a'];
export const plate = p => p ? `<span class="plate ${p.on ? '' : 'off'}" style="--c:${COLORS[p.color % 16]}"><i>${esc([...p.name].slice(0, 2).join(''))}</i></span>` : '';
export const ctx = (players, me = null) => {
  const f = pid => players.find(p => p.pid === pid);
  return {
    me, name: pid => f(pid)?.name ?? '–', nameE: pid => esc(f(pid)?.name ?? '–'), plate: pid => plate(f(pid)),
    plates: done => `<div class="row plates">${players.filter(p => p.in !== false).map(p => `<span class="${done.includes(p.pid) ? 'ok' : 'wait'}">${plate(p)}</span>`).join('')}</div>`,
  };
};
export const langs = (cur = getLang(), attr = 'data-lang') => `<div class="langs" role="group">${LANGS.map(l => `<button type="button" ${attr}="${l}" lang="${l}" aria-pressed="${l === cur}">${LANG_NAMES[l]}</button>`).join('')}</div>`;
export const ranking = (players, score) => {
  const r = players.filter(p => p.pid in score).sort((a, b) => score[b.pid] - score[a.pid]);
  return r.map(p => ({ p, s: score[p.pid], place: 1 + r.filter(q => score[q.pid] > score[p.pid]).length }));
};
