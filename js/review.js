// Sammanställning efter en frågesport. Varje fråga: { q, a: rätt svar, r: [{ pid, a: svar, ok }] }
import { esc } from './util.js';
import { L, t, both } from './i18n.js';
export const reviewTV = (list, c) => `<ol class="review ${list.length > 8 ? 'many' : ''}">${list.map((x, i) => `<li><p><b>${i + 1}.</b> ${both(x.q)}</p><strong>${both(x.a)}</strong><div class="who">${[true, false].map(ok => {
  const who = x.r.filter(r => r.ok === ok);
  return who.length ? `<span class="${ok ? 'yes' : 'no'}">${ok ? '✓' : '✗'} ${who.map(r => c.plate(r.pid)).join('')}</span>` : '';
}).join('')}</div></li>`).join('')}</ol>`;
export const reviewPhone = (list, me) => `<h2>${t('review')}</h2><ol class="review">${list.map((x, i) => {
  const mine = x.r.filter(r => r.pid === me).pop();
  return `<li class="${mine ? mine.ok ? 'yes' : 'no' : ''}"><p><b>${i + 1}.</b> ${esc(L(x.q))}</p><p>${t('right_answer')}: <strong>${esc(L(x.a))}</strong></p><p class="own">${mine
    ? `${mine.ok ? '✓' : '✗'} ${t('your_answer')}: ${mine.a === null ? '–' : esc(L(mine.a))}` : t('no_answer')}</p></li>`;
}).join('')}</ol>`;
