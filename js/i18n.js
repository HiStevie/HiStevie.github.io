import { esc } from './util.js';
export const LANGS = ['es', 'en', 'sv'];
export const LANG_NAMES = { es: 'Español', en: 'English', sv: 'Svenska' };
let lang = 'es';
const read = () => { try { return localStorage.getItem('sm-lang'); } catch { return null; } };
export function initLang() {
  const q = new URLSearchParams(location.search).get('lang');
  const nav = (navigator.language || 'es').slice(0, 2);
  lang = [q, read(), nav].find(l => LANGS.includes(l)) || 'en';
  document.documentElement.lang = lang;
}
export const getLang = () => lang;
// Tv:ns andra språk (bara tv:n sätter det). Frågor och ord visas då på båda.
let second = null;
export const getSecond = () => second;
export const setSecond = l => { second = LANGS.includes(l) ? l : null; try { localStorage.setItem('sm-lang2', second || ''); } catch {} };
export const initSecond = () => { try { setSecond(new URLSearchParams(location.search).get('lang2') || localStorage.getItem('sm-lang2')); } catch {} };
// Färdig HTML för innehåll, med andra språket under om det är valt.
export const both = x => {
  const a = L(x), b = second && Array.isArray(x) ? x[LANGS.indexOf(second)] : a;
  return b === a ? esc(a) : `${esc(a)}<span class="alt" lang="${second}">${esc(b)}</span>`;
};
export function setLang(l) {
  if (!LANGS.includes(l)) return;
  lang = l; document.documentElement.lang = l;
  try { localStorage.setItem('sm-lang', l); } catch {}
}
// Innehåll lagras som [spanska, engelska, svenska]. En vanlig sträng är lika på alla språk.
export const L = x => Array.isArray(x) ? x[LANGS.indexOf(lang)] : x;
export const t = (k, p = {}) => (L(T[k]) ?? k).replace(/\{(\w+)\}/g, (_, n) => esc(L(p[n])));

export const T = {
  tagline: ['Juegos para después de comer', 'Games for after dinner', 'Spel för efter maten'],
  open_tv: ['Abrir en la tele', 'Open on the TV', 'Öppna på tv:n'],
  open_tv_hint: ['Abre esta página en la tele o en una compu conectada a ella.', 'Open this page on the TV, or on a computer connected to it.', 'Öppna den här sidan på tv:n eller på en dator som är kopplad till den.'],
  code: ['Código de la sala', 'Room code', 'Rumskod'],
  name: ['Tu nombre', 'Your name', 'Ditt namn'],
  join: ['Entrar', 'Join', 'Gå med'],
  connecting: ['Conectando…', 'Connecting…', 'Ansluter…'],
  reconnecting: ['Se perdió la conexión. Reconectando…', 'Connection lost. Reconnecting…', 'Anslutningen bröts. Försöker igen…'],
  err_room: ['No encontramos esa sala. Revisa el código que aparece en la tele.', 'No room with that code. Check the code on the TV.', 'Det finns inget rum med den koden. Kontrollera koden på tv:n.'],
  err_net: ['No se pudo conectar. Prueba con la misma red wifi que la tele.', 'Could not connect. Try the same wifi as the TV.', 'Det gick inte att ansluta. Prova samma wifi som tv:n.'],
  err_full: ['La sala está llena.', 'The room is full.', 'Rummet är fullt.'],
  err_kicked: ['Te sacaron de la sala.', 'You were removed from the room.', 'Du har tagits bort från rummet.'],
  err_fields: ['Escribe tu nombre y las 4 letras del código.', 'Enter your name and the 4-letter code.', 'Skriv ditt namn och kodens 4 bokstäver.'],
  tv_net: ['La tele no tiene conexión con el servicio de salas. Reintentando…', 'The TV cannot reach the room service. Retrying…', 'Tv:n når inte rumstjänsten. Försöker igen…'],
  scan: ['Escanea con el celular', 'Scan with your phone', 'Skanna med mobilen'],
  or_go: ['o entra a {url}', 'or go to {url}', 'eller gå till {url}'],
  empty_table: ['La mesa está vacía. ¡Que entre alguien!', 'The table is empty. Somebody sit down!', 'Bordet är tomt. Slå dig ner!'],
  cap_picks: ['{name} elige el juego desde su celular', '{name} picks the game on their phone', '{name} väljer spel på sin mobil'],
  you_pick: ['Tú eliges el juego', 'You pick the game', 'Du väljer spel'],
  wait_pick: ['Ya estás en la mesa', 'You have a seat', 'Du har en plats vid bordet'],
  wait_pick2: ['{name} elige el juego.', '{name} is picking the game.', '{name} väljer spel.'],
  wait_late: ['Hay un juego en marcha. Entras en el siguiente.', 'A game is under way. You are in for the next one.', 'Ett spel pågår. Du är med i nästa.'],
  start: ['Empezar', 'Start', 'Starta'],
  need: ['Se juega con {min} a {max} personas', 'Plays with {min} to {max} people', 'Spelas av {min} till {max} personer'],
  tv_lang: ['Idioma de la tele', 'TV language', 'Tv:ns språk'],
  my_lang: ['Idioma', 'Language', 'Språk'],
  end_game: ['Terminar el juego', 'End the game', 'Avsluta spelet'],
  end_sure: ['¿Terminar ahora? Toca otra vez', 'End now? Tap again', 'Avsluta nu? Tryck igen'],
  again: ['Jugar otra vez', 'Play again', 'Spela igen'],
  other: ['Elegir otro juego', 'Pick another game', 'Välj ett annat spel'],
  leave: ['Salir de la sala', 'Leave the room', 'Lämna rummet'],
  next: ['Seguir', 'Continue', 'Fortsätt'],
  wins: ['Gana {name}', '{name} wins', '{name} vinner'],
  tie: ['Empate en el primer lugar', 'Tied for first place', 'Delad förstaplats'],
  final: ['Resultado final', 'Final result', 'Slutresultat'],
  your_place: ['Quedaste en el lugar {n}', 'You finished in place {n}', 'Du kom på plats {n}'],
  look_tv: ['Mira la tele', 'Look at the TV', 'Titta på tv:n'],
  waiting: ['Esperando a los demás…', 'Waiting for the others…', 'Väntar på de andra…'],
  send: ['Enviar', 'Send', 'Skicka'],
  round: ['Ronda {n} de {m}', 'Round {n} of {m}', 'Runda {n} av {m}'],
  turn_of: ['Turno de {name}', "{name}'s turn", '{name} har turen'],
  your_turn: ['Te toca', 'Your turn', 'Din tur'],
  full: ['Pantalla completa', 'Full screen', 'Helskärm'],
  remove: ['Sacar a {name}', 'Remove {name}', 'Ta bort {name}'],
  chips: ['{n} fichas', '{n} chips', '{n} marker'],
  pts: ['{n} puntos', '{n} points', '{n} poäng'],

  color: ['Tu color', 'Your colour', 'Din färg'],
  share: ['Invitar a alguien', 'Invite someone', 'Bjud in någon'], copied: ['Enlace copiado', 'Link copied', 'Länken är kopierad'],
  help: ['¿Cómo se juega?', 'How do you play?', 'Hur spelar man?'],
  vote_next: ['Vota por el próximo juego', 'Vote for the next game', 'Rösta på nästa spel'], votes: ['Votos', 'Votes', 'Röster'],
  wait_next: ['sigue cuando quiera', 'continues when ready', 'går vidare när det passar'],
  bot_add: ['Sumar un bot', 'Add a bot', 'Lägg till bot'], bot_remove: ['Quitar un bot', 'Remove a bot', 'Ta bort bot'],
  bot_hint: ['Los bots juegan a todo y ocupan los lugares que faltan.', 'Bots play every game and fill the empty seats.', 'Botarna spelar alla spel och fyller tomma platser.'],
  sound_on: ['Sonido: sí', 'Sound: on', 'Ljud: på'], sound_off: ['Sonido: no', 'Sound: off', 'Ljud: av'],

  tv_lang2: ['Segundo idioma en la tele', 'Second language on the TV', 'Andra språk på tv:n'], none: ['Ninguno', 'None', 'Inget'],
  g_all: ['Todos Contestan', 'All Answer', 'Alla Svarar'],
  d_all: ['Todos contestan a la vez. Acertar suma 100, y más rápido da hasta 50 extra.', 'Everyone answers at once. A right answer gives 100, plus up to 50 for speed.', 'Alla svarar samtidigt. Rätt ger 100, och snabbhet ger upp till 50 extra.'],
  g_truth: ['¿Verdad o Mentira?', 'True or False?', 'Sant eller Falskt?'],
  d_truth: ['¿Es cierto o no? Todos contestan a la vez.', 'Is it true or not? Everyone answers at once.', 'Stämmer det eller inte? Alla svarar samtidigt.'],
  g_near: ['Casi Casi', 'Close Call', 'Närmast Vinner'],
  d_near: ['Escriban un número. Los tres más cercanos suman puntos, y acertar exacto da 50 extra.', 'Type a number. The three closest score, and an exact hit gives 50 extra.', 'Skriv ett tal. De tre närmaste får poäng, och exakt rätt ger 50 extra.'],
  pick_answer: ['Elige una respuesta', 'Pick an answer', 'Välj ett svar'],
  n_type: ['Escribe un número', 'Type a number', 'Skriv ett tal'], n_answer: ['Respuesta: {n}', 'Answer: {n}', 'Svaret: {n}'],
  you_got: ['+{n} puntos', '+{n} points', '+{n} poäng'],

  vote_this: ['Votar por este', 'Vote for this', 'Rösta på det här'], voted: ['Tu voto ✓', 'Your vote ✓', 'Din röst ✓'],
  review: ['Respuestas', 'Answers', 'Svaren'], right_answer: ['Correcta', 'Correct answer', 'Rätt svar'],
  your_answer: ['Tu respuesta', 'Your answer', 'Ditt svar'], no_answer: ['No contestaste', 'You did not answer', 'Du svarade inte'],
  show_review: ['Ver respuestas en la tele', 'Show answers on the TV', 'Visa svaren på tv:n'], show_ranking: ['Ver la clasificación', 'Show the ranking', 'Visa ställningen'],
  music_on: ['Música: sí', 'Music: on', 'Musik: på'], music_off: ['Música: no', 'Music: off', 'Musik: av'],
  music_hint: ['Para tener música, toca «Música» una vez en la tele.', 'For music, press “Music” once on the TV.', 'För musik: tryck på ”Musik” en gång på tv:n.'],
  auto_next: ['Sigue solo en unos segundos.', 'Moves on by itself in a few seconds.', 'Går vidare av sig självt om några sekunder.'],
  translate_note: ['Con dos idiomas, lo que escriban se envía a Google para traducirlo.', 'With two languages, what players type is sent to Google for translation.', 'Med två språk skickas det spelarna skriver till Google för översättning.'],
  g_who: ['¿Quién de Aquí?', 'Who Here?', 'Vem av Oss?'],
  d_who: ['Voten por la persona que mejor encaja. Si votas como la mayoría, sumas 100.', 'Vote for the person who fits best. Vote with the majority to score 100.', 'Rösta på den som passar bäst. Röstar du som de flesta får du 100 poäng.'],
  who_vote: ['Vota por alguien', 'Vote for someone', 'Rösta på någon'],
  who_none: ['No hubo mayoría', 'No majority', 'Ingen majoritet'],

  g_four: ['Cuatro en Línea', 'Four in a Line', 'Fyra i Rad'],
  d_four: ['Por turnos dejen caer fichas. Gana quien ponga cuatro seguidas. Al mejor de tres.', 'Take turns dropping discs. Four in a line wins the round. Three rounds.', 'Turas om att släppa brickor. Fyra i rad vinner ronden. Tre ronder.'],
  f_draw: ['Tablero lleno, empate', 'Board full, a draw', 'Fullt bräde, oavgjort'],
  f_wins: ['¡{name} hizo cuatro!', '{name} got four!', '{name} fick fyra!'],

  g_trivia: ['Dedo Rápido', 'Quick Finger', 'Snabbfinger'],
  d_trivia: ['Toca el botón antes que nadie y contesta. Acertar suma 100, fallar resta 50.', 'Hit the button first, then answer. Right gives 100, wrong costs 50.', 'Tryck först och svara sedan. Rätt ger 100, fel kostar 50.'],
  buzz: ['¡Yo!', 'Me!', 'Jag!'],
  buzz_open: ['¿Quién se la sabe?', 'Who knows it?', 'Vem kan den?'],
  buzz_out: ['Ya fallaste esta. Espera la siguiente.', 'You missed this one. Wait for the next.', 'Du svarade fel. Vänta på nästa.'],
  answers: ['{name} contesta', '{name} is answering', '{name} svarar'],
  right: ['¡Correcto, {name}!', 'Correct, {name}!', 'Rätt, {name}!'],
  nobody: ['Nadie acertó esta', 'Nobody got that one', 'Ingen kunde den'],

  g_quips: ['Lengua Suelta', 'Loose Tongue', 'Lös Tunga'],
  d_quips: ['Todos completan la misma frase. Luego votan por la más divertida.', 'Everyone finishes the same sentence. Then you vote for the funniest.', 'Alla avslutar samma mening. Sedan röstar ni på den roligaste.'],
  q_write: ['Escribe algo divertido', 'Write something funny', 'Skriv något roligt'],
  q_vote: ['Vota por la mejor', 'Vote for the best', 'Rösta på den bästa'],
  q_votes: ['Votos: {n}', 'Votes: {n}', 'Röster: {n}'],
  q_none: ['Faltaron respuestas esta vez', 'Not enough answers this time', 'För få svar den här gången'],

  g_scale: ['Al Punto', 'Just Right', 'Lagom'],
  d_scale: ['Una persona ve el punto secreto en la escala y da una pista. Los demás lo buscan.', 'One player sees the secret spot on the scale and gives a clue. The rest try to find it.', 'En person ser den hemliga punkten på skalan och ger en ledtråd. De andra letar.'],
  s_clue_you: ['Da una pista que quede justo en la marca', 'Give a clue that sits right on the mark', 'Ge en ledtråd som hamnar precis vid märket'],
  s_clue_other: ['{name} piensa en una pista', '{name} is thinking of a clue', '{name} funderar på en ledtråd'],
  s_guess: ['¿Dónde cae la pista?', 'Where does the clue land?', 'Var hamnar ledtråden?'],
  s_lock: ['Dejarla aquí', 'Lock it in', 'Lås här'],
  s_none: ['Se acabó el tiempo sin pista', 'Time ran out with no clue', 'Tiden gick ut utan ledtråd'],
  s_clue_by: ['Pista de {name}', "{name}'s clue", 'Ledtråd från {name}'],
  s_ph: ['Tu pista', 'Your clue', 'Din ledtråd'],

  g_words: ['Palabra Clave', 'Key Word', 'Nyckelord'],
  d_words: ['Dos equipos buscan sus palabras con pistas de una sola palabra. Quien toque el chile pierde.', 'Two teams find their words from one-word clues. Touch the chili and you lose.', 'Två lag hittar sina ord med ledtrådar på ett ord. Den som rör chilin förlorar.'],
  team0: ['Equipo Mango', 'Team Mango', 'Lag Mango'], team1: ['Equipo Agave', 'Team Agave', 'Lag Agave'],
  w_guide: ['Tú das las pistas', 'You give the clues', 'Du ger ledtrådarna'],
  w_clue_wait: ['{name} prepara una pista', '{name} is preparing a clue', '{name} förbereder en ledtråd'],
  w_guess: ['Toquen una palabra y confirmen', 'Tap a word, then confirm', 'Tryck på ett ord och bekräfta'],
  w_confirm: ['Confirmar «{w}»', 'Confirm “{w}”', 'Bekräfta ”{w}”'],
  w_stop: ['Terminar turno', 'End turn', 'Avsluta turen'],
  w_left: ['Quedan {n}', '{n} left', '{n} kvar'],
  w_tries: ['Intentos: {n}', 'Guesses: {n}', 'Gissningar: {n}'],
  w_bad: ['La pista debe ser una sola palabra que no esté en la mesa.', 'The clue must be a single word that is not on the table.', 'Ledtråden måste vara ett enda ord som inte finns på bordet.'],
  w_ph: ['Una palabra', 'One word', 'Ett ord'],
  w_num: ['¿Para cuántas palabras?', 'For how many words?', 'För hur många ord?'],
  w_chili: ['¡Tocaron el chile!', 'They touched the chili!', 'De rörde chilin!'],
  w_team_wins: ['Gana el {name}', '{name} wins', '{name} vinner'],
  w_other: ['Juega el otro equipo', 'The other team is playing', 'Det andra laget spelar'],
  w_chili_k: ['chile', 'chili', 'chili'],

  g_eights: ['Ocho Loco', 'Crazy Eight', 'Vändåtta'],
  d_eights: ['Quédate sin cartas. El 8 cambia de palo, el 2 hace robar dos, la Q salta y el as cambia el sentido.', 'Get rid of your cards. An 8 changes suit, a 2 makes the next player draw two, a Q skips and an ace reverses.', 'Bli av med dina kort. 8 byter färg, 2 ger nästa två kort, Q hoppar över och ess vänder riktningen.'],
  g_last: ['La Última', 'Last Card', 'Sista Kortet'],
  d_last: ['Quédate sin cartas, combina color o número y grita «¡Última!» cuando te quede una.', 'Get rid of your cards, match colour or number and shout “Last card!” when you have one left.', 'Bli av med dina kort, matcha färg eller siffra och ropa ”Sista kortet!” när du har ett kvar.'],
  l_now: ['Color actual', 'Current colour', 'Aktuell färg'], e_suit_color: ['Elige el color', 'Choose the colour', 'Välj färg'],
  l_c0: ['Rojo', 'Red', 'Röd'], l_c1: ['Amarillo', 'Yellow', 'Gul'], l_c2: ['Verde', 'Green', 'Grön'], l_c3: ['Azul', 'Blue', 'Blå'],
  l_call: ['¡Última!', 'Last card!', 'Sista kortet!'], l_said: ['{name} grita «¡Última!»', '{name} shouts “Last card!”', '{name} ropar ”Sista kortet!”'],
  l_catch: ['¡{name} no lo dijo!', '{name} didn’t say it!', '{name} glömde ropa!'], l_caught: ['{name} olvidó decirlo y roba 2', '{name} forgot to say it and draws 2', '{name} glömde ropa och tar 2 kort'],
  e_draw: ['Robar carta', 'Draw a card', 'Ta ett kort'],
  e_pass: ['Pasar', 'Pass', 'Passa'],
  e_suit: ['Elige el palo', 'Choose the suit', 'Välj färg'],
  e_cards: ['{n} cartas', '{n} cards', '{n} kort'],
  e_now: ['Palo actual', 'Current suit', 'Aktuell färg'],
  e_out: ['{name} se quedó sin cartas y gana {n} puntos', '{name} is out of cards and scores {n} points', '{name} blev av med alla kort och får {n} poäng'],

  g_black: ['Veintiuno', 'Twenty-One', 'Tjugoett'],
  d_black: ['Todos contra la banca. Acércate a 21 sin pasarte. Se juega con fichas de mentira.', 'Everyone against the dealer. Get close to 21 without going over. Play chips only.', 'Alla mot banken. Kom nära 21 utan att gå över. Bara låtsasmarker.'],
  b_bet: ['Haz tu apuesta', 'Place your bet', 'Lägg din insats'],
  b_ready: ['Listo', 'Ready', 'Klar'], b_clear: ['Borrar', 'Clear', 'Rensa'], b_all: ['Todo', 'All in', 'Allt'],
  b_hit: ['Otra carta', 'Hit', 'Ett kort till'], b_stand: ['Me planto', 'Stand', 'Stanna'], b_double: ['Doblar', 'Double', 'Dubbla'],
  b_dealer: ['Banca', 'Dealer', 'Banken'],
  b_your_bet: ['Apuesta: {n}', 'Bet: {n}', 'Insats: {n}'],
  b_out: ['No juegas esta ronda', 'You sit this round out', 'Du står över den här rundan'],
  b_win: ['Ganas {n}', 'You win {n}', 'Du vinner {n}'], b_lose: ['Pierdes {n}', 'You lose {n}', 'Du förlorar {n}'], b_push: ['Empate, recuperas tu apuesta', 'Push, you keep your bet', 'Oavgjort, du får tillbaka insatsen'],
  b_bust: ['Te pasaste', 'Bust', 'Över 21'],

  g_poker: ['Póker de Mesa', 'Table Poker', 'Bordspoker'],
  d_poker: ["Texas Hold'em con fichas de mentira. Gana quien se quede con todas.", "Texas Hold'em with play chips. Last one with chips wins.", "Texas Hold'em med låtsasmarker. Den som har marker kvar sist vinner."],
  p_fold: ['No voy', 'Fold', 'Lägg dig'], p_check: ['Paso', 'Check', 'Checka'], p_call: ['Igualar {n}', 'Call {n}', 'Syna {n}'],
  p_raise: ['Subir a', 'Raise to', 'Höj till'], p_allin: ['Todo', 'All in', 'All in'],
  p_pot: ['Pozo', 'Pot', 'Pott'], p_blinds: ['Ciegas {a}/{b}', 'Blinds {a}/{b}', 'Mörkar {a}/{b}'],
  p_folded: ['Fuera', 'Folded', 'Lagt sig'], p_out: ['Sin fichas', 'Out of chips', 'Slut på marker'],
  p_wins: ['{name} se lleva {n}', '{name} takes {n}', '{name} tar {n}'],
  h0: ['Carta alta', 'High card', 'Högt kort'], h1: ['Par', 'Pair', 'Par'], h2: ['Doble par', 'Two pair', 'Två par'], h3: ['Trío', 'Three of a kind', 'Triss'], h4: ['Escalera', 'Straight', 'Stege'], h5: ['Color', 'Flush', 'Färg'], h6: ['Full', 'Full house', 'Kåk'], h7: ['Póker', 'Four of a kind', 'Fyrtal'], h8: ['Escalera de color', 'Straight flush', 'Färgstege'],
};
