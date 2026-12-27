# Eten en bewegen

Webapp voor een gezin met diabetes type 1: weekmenu, boodschappenlijst, glucose na maaltijden, hypo's, beweging en gewicht. De app werkt zonder account en ook zonder verbinding.

## Gebruiken

Na samenvoegen met `main` staat de app op `https://ancoloop.github.io/Diabefit/eten-en-bewegen/`. Zet hem via het deelmenu van je browser op je beginscherm.

## Gegevens

- Alles staat in de opslag van de browser op het toestel zelf. Er is geen server en geen automatische synchronisatie.
- Via Instellingen (tandwiel) deel je het menu en de lijst als bestand, of maak je een reservekopie.
- **Deze repo is openbaar.** Zet er nooit een reservekopie of persoonlijke gegevens in. Namen, allergie, gewicht en trainingstijden vul je in de app in.

## Claude (niet verplicht)

Met een eigen API-sleutel leest de app screenshots, zoekt hij recepten en geeft hij eetadvies. De sleutel staat leesbaar in de browseropslag, dus gebruik een aparte sleutel met een lage limiet. Anthropic bewaart de verstuurde gegevens 30 dagen.

De app geeft geen insulineadvies en is geen medisch hulpmiddel.

## Ontwikkelen

Geen bouwstap nodig.

```sh
npm start   # http://localhost:8080
npm test
```

| Bestand | Inhoud |
| --- | --- |
| `js/app.js` | schermen en acties |
| `js/gegevens.js` | vaste maaltijden, verpakkingen, schattingen |
| `js/profiel.js` | standaardprofiel en allergiecontrole |
| `js/opslag.js` | lokale opslag, delen en reservekopie |
| `js/claude.js` | koppeling met de Claude API |
| `data/recepten.json` | startrecepten |
| `vendor/anthropic.js` | `@anthropic-ai/sdk`, gebundeld met esbuild |

Voeg je een bestand toe, zet het dan ook in de lijst in `sw.js`.
