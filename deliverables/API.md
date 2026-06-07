# API-documentatie

De app praat met twee API's: mijn eigen mock-backend via **json-server**, en de externe **OpenWeatherMap** API voor het weer.

## 1. json-server (mock-backend)

Alle requests lopen via `services/api.ts`. Basis-URL is `http://<ip>:3000` (op web `localhost`, op een toestel het IP van je computer - zie INSTALLATIE.md).

Ik heb in `api.ts` een eigen `fetchWithTimeout` gemaakt met een time-out van 5 seconden. Zonder die time-out blijft een fetch standaard ~30 seconden hangen als de server onbereikbaar is; nu schakelt de app snel over naar de cache.

De database (`mock-server/db.json`) heeft vier collecties: `circuits`, `cars`, `setups` en `sessions`.

### Circuits

| Methode | Endpoint | Beschrijving |
|---|---|---|
| GET | `/circuits` | Alle circuits |
| GET | `/circuits/:id` | Eén circuit |

```json
{
  "id": "spa",
  "name": "Spa-Francorchamps",
  "country": "Belgium",
  "latitude": 50.4372,
  "longitude": 5.9714
}
```

De `latitude`/`longitude` gebruik ik voor twee dingen: het weer ophalen voor dat circuit, en het dichtstbijzijnde circuit bepalen op basis van je GPS-locatie.

### Auto's

| Methode | Endpoint | Beschrijving |
|---|---|---|
| GET | `/cars` | Alle auto's |
| GET | `/cars/:id` | Eén auto |
| POST | `/cars` | Nieuwe auto toevoegen |
| DELETE | `/cars/:id` | Auto verwijderen |

```json
{
  "id": "porsche-992-gt3",
  "name": "Porsche 992.2 GT3 Cup",
  "category": "GT3",
  "manufacturer": "Porsche"
}
```

### Setups

| Methode | Endpoint | Beschrijving |
|---|---|---|
| GET | `/setups` | Alle setups |
| GET | `/setups?carId=:id` | Setups voor één auto (gefilterd) |
| GET | `/setups/:id` | Eén setup |
| POST | `/setups` | Nieuwe setup aanmaken |
| PATCH | `/setups/:id` | Setup bijwerken |
| DELETE | `/setups/:id` | Setup verwijderen |

Een setup is het grootste object. De waarden zijn ingedeeld in zes categorieën. Die indeling (en de concrete parameters) heb ik overgenomen uit de setup-editor van ACC, omdat dat een realistische weergave is van wat je aan een echte GT3-auto afstelt:

```json
{
  "id": "spa-quali",
  "carId": "porsche-992-gt3",
  "circuitId": "spa",
  "name": "Spa Quali",
  "createdAt": "2025-04-10T10:00:00.000Z",
  "tyres":       { "compound": "Dry", "tyreSet": 1, "pressureFL": 27.5, "pressureFR": 27.5, "pressureRL": 27.5, "pressureRR": 27.5 },
  "electronics": { "tc1": 3, "tc2": 1, "abs": 2, "engineMap": 1 },
  "mechanical":  { "antiRollBarFront": 4, "antiRollBarRear": 2, "brakeBias": 57.0, "brakePower": 90, "diffPreload": 80, "steeringRatio": 14 },
  "dampers":     { "bumpFL": 5, "bumpFR": 5, "bumpRL": 5, "bumpRR": 5, "reboundFL": 7, "reboundFR": 7, "reboundRL": 7, "reboundRR": 7 },
  "aero":        { "rideHeightFront": 54, "rideHeightRear": 68, "splitter": 2, "rearWing": 6, "brakeDuctsFront": 3, "brakeDuctsRear": 3 },
  "alignment":   { "camberFL": -3.5, "camberFR": -3.5, "camberRL": -3.0, "camberRR": -3.0, "toeFL": 0.1, "toeFR": 0.1, "toeRL": 0.2, "toeRR": 0.2, "casterLF": 12, "casterRF": 12 },
  "notes": "Optioneel tekstveld",
  "photos": ["file:///..."]
}
```

> `photos` bevat lokale file-URI's van foto's die met de camera/galerij zijn toegevoegd. Die staan op het toestel zelf, niet op de server.

### Sessions (History)

| Methode | Endpoint | Beschrijving |
|---|---|---|
| GET | `/sessions` | Alle afgesloten sessies |
| POST | `/sessions` | Sessie opslaan (bij "End Session") |
| DELETE | `/sessions/:id` | Sessie verwijderen |

```json
{
  "id": "1712750400000",
  "circuitId": "spa",
  "carId": "porsche-992-gt3",
  "setupId": "spa-quali",
  "date": "2025-04-10T12:00:00.000Z",
  "weather": { "temperature": 18.4, "humidity": 65, "windSpeed": 3.2, "description": "light rain", "icon": "10d" },
  "notes": "Optioneel"
}
```

## 2. OpenWeatherMap (extern)

Voor het live weer gebruik ik de gratis "Current Weather" API van OpenWeatherMap. Dit gebeurt in `services/weather.ts`.

```
GET https://api.openweathermap.org/data/2.5/weather
    ?lat={latitude}&lon={longitude}&units=metric&appid={API_KEY}
```

Ik vraag het weer op met de coördinaten van het gekozen circuit en zet de respons om naar mijn eigen, kleinere formaat (alleen temperatuur, luchtvochtigheid, windsnelheid, beschrijving en icoon).

**Caching:** weerdata wordt 10 minuten lokaal gecachet (per circuit). Vraag je binnen die 10 minuten opnieuw het weer voor hetzelfde circuit, dan komt het uit de cache in plaats van een nieuwe API-call. Als de API faalt (offline), valt de app terug op de laatst opgeslagen (eventueel verlopen) cache, zodat er toch nog iets getoond wordt.

> De API-key staat in de code. Voor een echt project zou je die in een environment-variabele zetten, maar voor deze opdracht heb ik het simpel gehouden.
