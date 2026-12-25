# Sobremesa

Partyspel för tv och mobil på spanska (latinamerikansk), engelska och svenska.
Tv:n visar spelet och mobilerna är handkontroller. Varje person väljer språk på sin egen mobil.

## Spela

1. Öppna `tv.html` på tv:n eller på en dator som är kopplad till den.
2. Skanna QR-koden med mobilen, eller öppna startsidan och skriv rumskoden.
3. Den som gick med först väljer spel på sin mobil.

| Spel | Español | English | Spelare |
|---|---|---|---|
| Snabbfinger | Dedo Rápido | Quick Finger | 1–16 |
| Alla Svarar | Todos Contestan | All Answer | 1–16 |
| Sant eller Falskt? | ¿Verdad o Mentira? | True or False? | 1–16 |
| Närmast Vinner | Casi Casi | Close Call | 1–16 |
| Lös Tunga | Lengua Suelta | Loose Tongue | 3–16 |
| Lagom | Al Punto | Just Right | 2–16 |
| Vem av Oss? | ¿Quién de Aquí? | Who Here? | 3–16 |
| Fyra i rad | Cuatro en Línea | Four in a Line | 2 |
| Nyckelord | Palabra Clave | Key Word | 4–16 |
| Vändåtta | Ocho Loco | Crazy Eight | 2–10 |
| Tjugoett | Veintiuno | Twenty-One | 1–8 |
| Bordspoker | Póker de Mesa | Table Poker | 2–9 |

Marker i kortspelen är bara på låtsas.

Den som gick med först kan lägga till botar, som spelar alla spel. Alla andra kan rösta på nästa spel.
Tv:n kan visa frågor och ord på två språk samtidigt (välj andra språket i lobbyn eller på ledarens mobil).
När tv:n visar två språk översätts även det spelarna skriver. Texten skickas då till Googles öppna översättningstjänst, som inte är officiell och kan sluta fungera.
Kortspelet Sista Kortet följer klassiska regler för färg- och sifferkort (108 kort) med egna kort och eget namn.
Efter en frågesport visar mobilerna rätt och fel svar, och ledaren kan visa dem på tv:n.
Ljudet och musiken slås på med var sin knapp i tv:ns lobby; därefter kan ledaren även styra musiken från mobilen.

## Lägg upp på GitHub Pages

Settings → Pages → Deploy from a branch → `main` och `/ (root)` → Save.

## Lägg till eget innehåll

Frågor, meningar, skalor och ord ligger i `js/content.js` i ordningen spanska, engelska, svenska.
Nya spel läggs i `js/games/` och registreras i `js/games/index.js`.

## Bra att veta

- Uppkopplingen använder den kostnadsfria tjänsten PeerJS för att para ihop enheterna. Fungerar den inte går det inte att skapa rum.
- Vissa mobilnät och företagsnät blockerar direktanslutning. Prova samma wifi som tv:n.
- Laddas tv-sidan om behålls rummet, men det pågående spelet avbryts.
- Filerna måste ligga på en webbserver. Det går inte att dubbelklicka på dem.

Tredjepartskod: PeerJS (MIT), qrcode-generator (MIT), typsnitten Shrikhand och Figtree (OFL).
