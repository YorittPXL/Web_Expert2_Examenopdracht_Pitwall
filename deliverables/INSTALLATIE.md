# Installatie & opstarten

## Wat je nodig hebt

De app draait via Expo Go op een echt toestel. Web mode werkt voor snel testen, maar de native onderdelen (camera, GPS, share) werken daar niet goed.
## Stappen

### 1. Dependencies installeren

In de hoofdmap van het project:

```bash
npm install
```

### 2. json-server installeren (eenmalig)

```bash
npm install -g json-server
```

### 3. IP-adres aanpassen (belangrijk!)

Je telefoon en computer zitten op hetzelfde wifi-netwerk, maar je telefoon weet niet wat "localhost" is - die moet het IP-adres van je computer kennen.

Open **`services/api.ts`** en pas de regel met `default:` aan:

```ts
const API_BASE = Platform.select({
  web: 'http://localhost:3000',
  default: 'http://192.168.X.X:3000', // <-- HIER het IP van je computer
});
```

Je IP vind je met:
- **Windows:** `ipconfig` (kijk bij "IPv4-adres" van je wifi-adapter)
- **Mac/Linux:** `ifconfig` of `ip addr`

> Let op: dit IP verandert soms (ander netwerk, router herstart). Werkt de data niet, check dan eerst dit.

### 4. Weer-API-sleutel instellen

Maak een gratis account op [openweathermap.org](https://openweathermap.org/api), kopieer je API-key en zet die in **`services/weather.ts`** (constante `WEATHER_API_KEY`).

### 5. json-server starten

In een **aparte terminal**, vanuit de map `mock-server`:

```bash
cd mock-server
json-server db.json --port 3000
```

Laat deze terminal openstaan. De API draait nu op `http://localhost:3000`.

### 6. App starten

In de hoofdmap (een tweede terminal):

```bash
npm start
```

Scan de QR-code met Expo Go. Tip: als je net iets aan `app.json` hebt veranderd, start dan met een schone cache: `npx expo start -c`.

---

## Alle commando's beknopt

| Commando | Wat het doet | Waar |
|---|---|---|
| `npm install` | Dependencies installeren | hoofdmap |
| `npm install -g json-server` | json-server installeren (1x) | overal |
| `cd mock-server` + `json-server db.json --port 3000` | Mock-backend starten | aparte terminal |
| `npm start` | Expo starten (QR-code) | hoofdmap |
| `npx expo start -c` | Expo starten met schone cache | hoofdmap |
| `npm test` | Alle tests draaien | hoofdmap |
| `npm run test:coverage` | Tests met coverage-rapport | hoofdmap |

**Niet vergeten:** IP aanpassen in `services/api.ts` (stap 3) en de weer-key in `services/weather.ts` (stap 4).
