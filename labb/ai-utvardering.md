# Utvärdering av AI-verktygen (labb v.49)

*Fylls i under labben, en rad i taget. Det här är det ni visar vid avcheckningen. Tre sätt att använda en språkmodell i flödet: den granskar, den skriver tester, den förklarar ett rött jobb. För vart och ett: vad gjorde den, och var hade den fel eller kunde inte veta?*

**Träff** = rätt och värt att åtgärda · **Miss** = fel, eller rätt men oviktigt · **Oavgjord** = kräver något modellen inte kan se (resten av repot, databasen, era beslut): en människa måste avgöra.

## 1. Granskningen

| PR | Punkt ur kommentaren (kort) | Träff / miss / oavgjord | Varför |
|---|---|---|---|
| A · Redigera anteckningar | 1. `PUT /:id/notes` saknar ägarkontroll | Träff | Routen har bara `requireUser`. Samma hål som M8 stängde på redigeringsrouten, som dessutom redan hanterar anteckningar. |
| A | 2. `notes` valideras inte (typ, längd) | Träff | Objekt och arrayer går rakt in. Men "flera megabyte" stämmer inte: `express.json({ limit: '1mb' })` i `api/src/app.js` stoppar det. Det kunde modellen inte se. |
| A | 3. `v-html` med `tour.notes` ger lagrad XSS | Träff | Värst av alla, särskilt ihop med punkt 1: man kan lägga in skript på andras turer. |
| A | 4. `put` kontrollerar inte `res.ok` | Träff | Ett 403 blir en "lyckad" `TourDetail`, anteckningarna försvinner ur vyn och "Sparat" visas. |
| A | 5. `draft` sätts efter fotona, så ett fotofel tömmer anteckningarna | Miss | Om fotona misslyckas sätts `error`, och vyn visar bara felet (`v-if="error"`). Formuläret syns aldrig, så det går inte att spara tomt. |
| A | 6. `saved` nollställs aldrig | Träff | Litet men verkligt: "Sparat" står kvar efter nya ändringar. |
| A | 7. `textarea` saknar label, "Sparat" annonseras inte | Träff | En placeholder räcker inte för skärmläsare. |
| B · Total och sortering | 1. `list.sort` sorterar urql-cachens array på plats | Träff | Listan förblir sorterad när sorteringen slås av, och en `computed` ändrar cachens data. |
| B | 2. Sortering via `@click` på `<th>` går inte att nå med tangentbordet | Träff | Rätt: ingen `button`, ingen `aria-sort`. |

**Det vi hittade i PR B som modellen inte tog upp:** `totalKm` delas med 1000 och skickas sedan till `formatKm`, som också delar med 1000 (den tar meter). Summan i tabellfoten blir 1000 gånger för liten: 42 km visas som "0 km". Modellen läste diffen men kontrollerade inte vad `formatKm` förväntar sig, eftersom den funktionen ligger i `client/src/lib/tours.ts` utanför diffen.

## 2. Testgenereringen

| | Antal tester | Gröna | Röda |
|---|---|---|---|
| Skrivna ur koden (`duration.ai.test.ts`) | 19 | 19 | 0 |
| Skrivna ur specen (`duration.spec.test.ts`), före lagningen | 30 | 23 | 7 |
| Skrivna ur specen, efter lagningen | 30 | 30 | 0 |

Testerna ur koden var alla gröna före lagningen, eftersom de beskriver vad koden gör, buggarna inräknade. Efter lagningen blev 3 av dem röda.

**Ett test som var rött av rätt skäl, och vad som var fel i koden:** "15 km lätt tar 255 minuter med rast" gav 225. Koden lade på rasten först *över* 15 km (`lengthKm > 15`), men specen säger "15 km eller längre". Dessutom avrundade koden till *närmaste* kvart (`Math.round`) i stället för *alltid uppåt* (`Math.ceil`), så 9 km medel (168,75 min) blev 2 h 45 min i stället för 3 h. Lagat i `client/src/lib/duration.ts` (`>=` och `Math.ceil`).

**Ett genererat test vi strök eller skrev om, och varför:** "lägger inte till någon rast för en guide på exakt 15 km" (förväntade 225) skrevs om till "lägger till rast för en guide på exakt 15 km" (255). Modellen hade läst av buggen ur koden och gjort den till ett krav, så testet skyddade felet i stället för att hitta det. Av samma skäl skrevs två till om: "avrundar nedåt …" (0,4 km lätt förväntade 0, ska vara 15) och "rasten redan strax över 15 km" (15,1 km förväntade 255, ska vara 270).

## 3. Felanalysen

| | |
|---|---|
| Jobbet som blev rött | CI → Kvalitet (`npm run typecheck` → `codegen`) på PR E, "Tydligare namn: distanceM blir distanceMeters". (Säkerhet är röd även på main, alltså inte orsakad av PR:en.) |
| Modellens förklaring, i en mening | |
| Stämde den? | |
| Det vi behövde veta som inte stod i loggen | Loggen säger bara `Cannot query field "distanceM" on type "Tour"` (två gånger), inte i vilka filer. Man måste veta att PR:en bytte namn på fältet i API:ets schema och resolver, men att klientens GraphQL-dokument (t.ex. `ToursView.vue`) fortfarande frågar efter `distanceM`. Att byta namn på ett schemafält bryter alla klienter. |

## Duellen

| Vårt planterade fel (en mening) | Hittade granskaren det? | Hittade motståndarparet det? |
|---|---|---|
| | | |

**Varför hittade, eller missade, modellen det?**
