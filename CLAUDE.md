# Sobremesa

Partyspel för tv och mobil. Användaren skriver svenska. Spelet finns på latinamerikansk spanska
(inte spanska från Spanien), engelska och svenska.

## Bakgrund
Användaren ville ha ett eget spel i stil med partyroom.tv på sin GitHub, med alla spel och funktioner därifrån.
Egna namn, frågor och utseende används; kopiera inte namn, texter eller grafik från andra spel.
Valt för första versionen: partyspel och kortspel, tv + mobiler, nytt publikt repo, svenska som tredje språk.
Byggt senare: fyra i rad, botar (alla spel), omröstning, ljud.
Inte byggt: övriga brädspel (fastigheter, hexagon-ö, tågrutter), röstchatt, tittarskärm för andra hem.

## Uppbyggnad
Statisk sajt utan byggsteg, för GitHub Pages. Använd relativa sökvägar.
- `tv.html` + `js/tv.js`: tv:n är värd och kör all spellogik.
- `index.html` + `js/phone.js`: mobilen visar sin vy och skickar handlingar.
- `js/net.js`: WebRTC via PeerJS molntjänst, återanslutning.
- `js/games/*.js`: ett spel per fil. Klassen har `act`, `timeout`, `tv`, `phone`; modulen har `tv(v, c)` och `phone(v, c)` som ger HTML.
- `js/i18n.js`: gränssnittstexter. `js/content.js`: frågor och ord. Ordning: spanska, engelska, svenska.

## Regler
- Data från mobiler är opålitlig: kontrollera den i `act` och använd `esc()` för all text från spelare.
- `phone(pid)` får aldrig innehålla andras dolda kort eller svar.
- Endast ledaren (`cap`) får skicka `next`. Varje spel har `presence()` så att ingen väntar på frånkopplade.
- Varje spel har instruktioner i `js/rules.js`; ändras reglerna ska texten ändras.
- Nya texter måste finnas på alla tre språken.

## Tester
`npm install`, `npx playwright install chromium`, sedan `npm test` (regler), `npm run test:layout`, `npm run test:e2e` (tv + fyra mobiler).
Inte testat: riktiga telefoner, PeerJS molntjänst över internet.
