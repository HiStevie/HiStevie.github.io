// Instruktioner per spel: en rad per steg, [spanska, engelska, svenska].
import { L } from './i18n.js';
import { esc } from './util.js';
export const RULES = {
trivia: [
  ["Aparece una pregunta. Toca ¡Yo! antes que los demás.","A question appears. Tap Me! before the others.","En fråga visas. Tryck Jag! före de andra."],
  ["Quien toca primero tiene 10 segundos para elegir la respuesta.","The first to tap has 10 seconds to pick the answer.","Den som trycker först har 10 sekunder på sig att välja svar."],
  ["Mientras alguien responde, la pregunta se esconde.","While someone is answering, the question is hidden.","Medan någon svarar är frågan dold."],
  ["Acertar suma 100 puntos. Fallar resta 50 y los demás pueden intentarlo.","Right gives 100 points. Wrong costs 50 and the others may try.","Rätt ger 100 poäng. Fel kostar 50 och de andra får försöka."],
  ["Son 10 preguntas. Gana quien tenga más puntos.","There are 10 questions. Most points wins.","Det är 10 frågor. Flest poäng vinner."],
],
all: [
  ["Todos ven la misma pregunta con cuatro respuestas.","Everyone gets the same question with four answers.","Alla får samma fråga med fyra svar."],
  ["Elige en tu celular antes de 20 segundos. No se puede cambiar.","Pick one on your phone within 20 seconds. You cannot change it.","Välj ett på mobilen inom 20 sekunder. Du kan inte ändra dig."],
  ["Acertar da 100 puntos y hasta 50 más por rapidez. Fallar no resta.","Right gives 100 points plus up to 50 for speed. Wrong costs nothing.","Rätt ger 100 poäng och upp till 50 för snabbhet. Fel kostar inget."],
  ["Son 10 preguntas.","There are 10 questions.","Det är 10 frågor."],
],
truth: [
  ["Aparece una afirmación en la tele.","A statement appears on the TV.","Ett påstående visas på tv:n."],
  ["Decide si es verdad o mentira antes de 20 segundos.","Decide whether it is true or false within 20 seconds.","Bestäm om det är sant eller falskt inom 20 sekunder."],
  ["Acertar da 100 puntos y hasta 50 más por rapidez.","Right gives 100 points plus up to 50 for speed.","Rätt ger 100 poäng och upp till 50 för snabbhet."],
  ["Son 10 afirmaciones.","There are 10 statements.","Det är 10 påståenden."],
],
near: [
  ["La pregunta se contesta con un número, por ejemplo un año.","The answer to each question is a number, such as a year.","Svaret på varje fråga är ett tal, till exempel ett årtal."],
  ["Escribe tu número en el celular antes de 35 segundos.","Type your number on your phone within 35 seconds.","Skriv ditt tal på mobilen inom 35 sekunder."],
  ["El más cercano gana 100 puntos, el segundo 60 y el tercero 30.","The closest gets 100 points, second 60 and third 30.","Närmast får 100 poäng, tvåan 60 och trean 30."],
  ["Acertar exacto da 50 extra. Son 8 preguntas.","An exact answer gives 50 extra. There are 8 questions.","Exakt rätt ger 50 extra. Det är 8 frågor."],
],
quips: [
  ["Todos reciben la misma frase incompleta.","Everyone gets the same unfinished sentence.","Alla får samma halva mening."],
  ["Termínala con algo divertido en 80 segundos.","Finish it with something funny within 80 seconds.","Avsluta den med något roligt inom 80 sekunder."],
  ["Luego vota por la mejor. No puedes votar por la tuya.","Then vote for the best one. You cannot vote for your own.","Rösta sedan på den bästa. Du kan inte rösta på din egen."],
  ["Cada voto vale 100 puntos, el doble en la última de 4 rondas.","Each vote is worth 100 points, double in the last of 4 rounds.","Varje röst ger 100 poäng, dubbelt i sista av 4 ronder."],
],
scale: [
  ["Una persona ve un punto secreto en una escala entre dos extremos.","One player sees a secret spot on a scale between two ends.","En person ser en hemlig punkt på en skala mellan två ytterligheter."],
  ["Da una pista que caiga justo ahí. Ejemplo, de frío a caliente: «café de ayer».","They give a clue that lands there. From cold to hot, say: “yesterday’s coffee”.","Hen ger en ledtråd som hamnar just där. Från kallt till varmt, till exempel: ”gårdagens kaffe”."],
  ["Los demás mueven la barra al lugar que creen y confirman.","The others move the slider to where they think it is and lock it in.","De andra drar reglaget dit de tror och låser."],
  ["Cuanto más cerca, más puntos: de 4 a 0. Quien da la pista recibe el promedio.","The closer, the more points: 4 down to 0. The clue giver gets the average.","Ju närmare desto fler poäng: 4 till 0. Ledtrådsgivaren får snittet."],
],
who: [
  ["Aparece una pregunta del tipo «¿quién de aquí…?».","A “who here would…?” question appears.","En fråga av typen ”vem av oss…?” visas."],
  ["Vota por la persona que mejor encaja. Puedes votar por ti.","Vote for the person who fits best. You may vote for yourself.","Rösta på den som passar bäst. Du får rösta på dig själv."],
  ["Si votaste como la mayoría (al menos dos votos), ganas 100 puntos.","If you voted with the majority (at least two votes), you get 100 points.","Röstade du som flest (minst två röster) får du 100 poäng."],
  ["Son 8 preguntas.","There are 8 questions.","Det är 8 frågor."],
],
words: [
  ["Hay dos equipos y 20 palabras. Cada equipo tiene quien da las pistas, y solo esas dos personas ven los colores.","Two teams and 20 words. Each team has a clue giver, and only those two see the colours.","Två lag och 20 ord. Varje lag har en ledtrådsgivare, och bara de två ser färgerna."],
  ["Quien da la pista dice una palabra y un número: para cuántas palabras sirve.","The clue giver enters one word and a number: how many words it fits.","Ledtrådsgivaren skriver ett ord och en siffra: hur många ord den passar."],
  ["El equipo toca una palabra y la confirma. Puede intentar una vez más que el número.","The team taps a word and confirms. They get one guess more than the number.","Laget trycker på ett ord och bekräftar. De får en gissning mer än siffran."],
  ["Si la palabra no es suya, pasa el turno. Quien toca el chile pierde.","If the word is not theirs, the turn passes. Touch the chili and you lose.","Är ordet inte lagets går turen över. Rör man chilin förlorar man."],
  ["Gana el equipo que encuentre primero todas las suyas.","The first team to find all its words wins.","Laget som först hittar alla sina ord vinner."],
],
four: [
  ["Juegan dos personas, o una contra un bot.","Two players, or one against a bot.","Två spelare, eller en mot en bot."],
  ["Por turnos, elige una columna para dejar caer tu ficha.","Take turns choosing a column to drop your disc in.","Turas om att välja en kolumn att släppa brickan i."],
  ["Gana la ronda quien ponga cuatro seguidas: en fila, columna o diagonal.","Four in a row, column or diagonal wins the round.","Fyra i följd vågrätt, lodrätt eller diagonalt vinner ronden."],
  ["Son 3 rondas.","There are 3 rounds.","Det är 3 ronder."],
],
last: [
  ["Cada quien recibe 7 cartas. Gana quien se quede primero sin cartas.","Everyone gets 7 cards. The first to run out wins.","Alla får 7 kort. Den som först blir av med alla vinner."],
  ["En tu turno juega una carta del mismo color, número o símbolo que la de arriba.","On your turn play a card with the same colour, number or symbol as the top one.","På din tur lägger du ett kort med samma färg, siffra eller symbol som det översta."],
  ["Si no puedes o no quieres, roba 1 carta. Si sirve, puedes jugarla enseguida; si no, pasa el turno.","If you cannot or will not play, draw 1 card. If it fits you may play it at once, otherwise the turn passes.","Kan eller vill du inte lägga tar du 1 kort. Går det att spela får du lägga det direkt, annars går turen vidare."],
  ["⊘ salta al siguiente. ⇄ cambia el sentido (entre dos, salta). +2: el siguiente roba 2 y pierde el turno.","⊘ skips the next player. ⇄ reverses (with two players it skips). +2: the next player draws 2 and misses the turn.","⊘ nästa står över. ⇄ byter riktning (vid två spelare som stopp). +2: nästa drar 2 kort och står över."],
  ["★ eliges el color. +4: eliges color y el siguiente roba 4 y pierde el turno; solo si no tienes el color actual. No se acumulan.","★ you choose the colour. +4: choose the colour, the next player draws 4 and misses the turn; only if you lack the current colour. No stacking.","★ du väljer färg. +4: välj färg, nästa drar 4 kort och står över; bara om du saknar den aktiva färgen. Inget staplas."],
  ["Al quedarte con una carta toca «¡Última!». Si te pillan antes de que empiece el siguiente turno, robas 2.","When you go down to one card tap “Last card!”. If someone catches you before the next turn starts, you draw 2.","När du får ett kort kvar måste du trycka ”Sista kortet!”. Hinner någon påpeka det innan nästa tur börjar tar du 2 kort."],
  ["Quien gana suma las cartas de los demás: números su valor, ⊘ ⇄ +2 valen 20, ★ y +4 valen 50.","The winner scores the others’ cards: numbers their value, ⊘ ⇄ +2 are 20, ★ and +4 are 50.","Vinnaren får poäng för de andras kort: siffror sitt värde, ⊘ ⇄ +2 ger 20, ★ och +4 ger 50."],
],
eights: [
  ["Recibes 5 cartas (7 si juegan dos). Gana quien se quede sin cartas.","You get 5 cards (7 with two players). First to run out wins the round.","Du får 5 kort (7 om ni är två). Först att bli av med alla vinner ronden."],
  ["En tu turno juega una carta del mismo palo o número que la de arriba.","On your turn play a card with the same suit or number as the top one.","På din tur lägger du ett kort med samma färg eller valör som det översta."],
  ["8: siempre se puede y eliges palo. 2: el siguiente roba dos y pierde el turno. Q: salta. As: cambia el sentido.","8: always allowed, you choose the suit. 2: next player draws two and misses a turn. Q: skip. Ace: reverse.","8: går alltid, du väljer färg. 2: nästa tar två kort och står över. Q: hoppar över. Ess: byter riktning."],
  ["Si no puedes, roba una carta. Si tampoco sirve, pasas.","If you cannot play, draw a card. If it does not fit, you pass.","Kan du inte lägga tar du ett kort. Passar det inte går turen vidare."],
  ["Quien gana suma lo que les queda a los demás. Son 3 rondas.","The winner scores the cards left in the others’ hands. 3 rounds.","Vinnaren får poäng för de andras kvarvarande kort. 3 ronder."],
],
black: [
  ["Empiezas con 1000 fichas de mentira. Apuesta y toca Listo.","You start with 1000 play chips. Place a bet and tap Ready.","Du börjar med 1000 låtsasmarker. Lägg insats och tryck Klar."],
  ["Acércate a 21 más que la banca sin pasarte. J, Q y K valen 10, el as 1 u 11.","Get closer to 21 than the dealer without going over. J, Q, K count 10, an ace 1 or 11.","Kom närmare 21 än banken utan att gå över. Kn, D, K är 10, ess 1 eller 11."],
  ["Pide otra carta, plántate, o dobla la apuesta y recibe solo una más.","Hit, stand, or double your bet and take exactly one more card.","Ta ett kort, stanna, eller dubbla insatsen och få exakt ett kort till."],
  ["La banca pide hasta 17. Un 21 con dos cartas paga 3 a 2. Son 8 rondas.","The dealer draws to 17. A two-card 21 pays 3 to 2. 8 rounds.","Banken drar till 17. 21 på två kort ger 3 mot 2. 8 ronder."],
],
poker: [
  ["Recibes 2 cartas que solo tú ves. En la mesa salen hasta 5 para todos.","You get 2 cards only you can see. Up to 5 shared cards appear on the table.","Du får 2 kort som bara du ser. Upp till 5 gemensamma kort läggs på bordet."],
  ["Antes y después de cada reparto: no vas, pasas, igualas o subes.","Between deals you fold, check, call or raise.","Mellan varje utlägg lägger du dig, checkar, synar eller höjer."],
  ["Gana la mejor mano de cinco cartas, o quien quede cuando los demás no van.","The best five-card hand wins, or whoever is left when the others fold.","Bästa femkortshanden vinner, eller den som är kvar när andra lagt sig."],
  ["De menor a mayor: carta alta, par, doble par, trío, escalera, color, full, póker, escalera de color.","Low to high: high card, pair, two pair, three of a kind, straight, flush, full house, four of a kind, straight flush.","Lägst till högst: högt kort, par, två par, triss, stege, färg, kåk, fyrtal, färgstege."],
  ["Las ciegas suben. Gana quien se quede con todas las fichas.","The blinds rise. The last player with chips wins.","Mörkarna höjs. Den som har marker kvar sist vinner."],
],
};
export const rules = id => `<ol class="rules">${(RULES[id] || []).map(s => `<li>${esc(L(s))}</li>`).join('')}</ol>`;
