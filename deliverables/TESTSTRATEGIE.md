# Teststrategie

De testing is een EXTRA-onderdeel van de opdracht. Ik heb geprobeerd de drie gevraagde testtypes te dekken: unit-, integratie- en UI-tests, en boven de 70% coverage uit te komen.

Voor de tests heb ik de standaard React Native-aanpak gebruikt: **Jest** met de **jest-expo** preset, en **@testing-library/react-native** voor de UI-test. Dat moest ik wel grotendeels zelf uitzoeken, maar het werkte uiteindelijk vlot.

## Waar de tests staan

Alle tests zitten in de map `testing_examen_extra/` en draaien met `npm test`.

| Bestand | Type | Wat het test | Aantal |
|---|---|---|---|
| `units.test.ts` | Unit | PSI ↔ Bar en °C ↔ °F conversies, formattering, randgevallen | 15 |
| `validation.test.ts` | Unit | Bereik-checks, lege invoer, minimumlengtes | 16 |
| `auth.test.ts` | Integratie | Registreren/inloggen/uitloggen (SecureStore gemockt) | 8 |
| `storage.test.ts` | Integratie | Opslaan/laden/verwijderen (AsyncStorage gemockt) | 5 |
| `api.test.ts` | Integratie | Alle REST-calls met gemockte fetch + fallback bij fouten | 17 |
| `weather.test.ts` | Integratie | Weer ophalen + omzetten, caching, offline-fallback | 6 |
| `login.ui.test.tsx` | UI | De login-flow: validatie, succesvolle login, foutmelding | 5 |
| **Totaal** | | | **72** |

## Coverage

Gemeten over `services/`, `utils/` en het login-scherm:

```
Statements : 77.62%
Branches   : 97.82%
Functions  : 90.47%
Lines      : 77.62%
```

In `jest.config.js` heb ik een `coverageThreshold` van 70% ingesteld. Dat betekent dat de testrun automatisch faalt als de coverage onder de 70% zakt - zo is de eis hard afgedwongen en niet alleen een momentopname.

Na `npm run test:coverage` staat er ook een visueel HTML-rapport in `coverage/lcov-report/index.html`, waar je per bestand ingekleurd ziet welke regels getest zijn.

## Aanpak per type

**Unit tests** richten zich op de pure functies in `utils/` - conversies en validatie. Die hebben geen afhankelijkheden, dus die kun je rechtstreeks testen met in- en uitvoer. Ik test ook randgevallen zoals 0, grenswaarden en heen-en-terug-conversies.

**Integratietests** testen de services die met de buitenwereld praten. Omdat ik geen echte server of toestel wil aanspreken tijdens het testen, mock ik de afhankelijkheden:
- `SecureStore` en `AsyncStorage` worden vervangen door een simpele in-memory opslag.
- De globale `fetch` wordt gemockt zodat ik kan controleren welke URL, methode en body de app verstuurt, én kan simuleren dat de server faalt (offline). Zo test ik ook de fallback-paden.

**UI-test** voor de belangrijkste flow (inloggen). Hier render ik het echte `LoginScreen` met `@testing-library/react-native`, binnen een nep-context, en simuleer wat een gebruiker doet: velden invullen en op de knop drukken. Ik controleer of de validatie werkt (foutmelding bij lege velden), of `handleLogin` met de juiste gegevens wordt aangeroepen, en of er bij succes genavigeerd wordt.

## Commando's

```bash
npm test                 # alle tests
npm run test:coverage    # met coverage-rapport
npm test auth            # enkel auth.test.ts
```

## Wat ik nog zou kunnen uitbreiden

De coverage zit nu vooral op de logica en op één UI-flow. Als ik meer tijd had, zou ik UI-tests toevoegen voor de registratie en de setup-editor, en de schermen die nu enkel handmatig getest zijn (Garage, History) ook automatisch dekken. Voor de scope van deze opdracht vond ik de huidige set een goede balans.
