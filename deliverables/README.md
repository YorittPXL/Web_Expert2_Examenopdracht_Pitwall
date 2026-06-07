# PitWall

PitWall is mijn examenopdracht voor Web Expert 2. Het is een mobiele app (React Native + Expo) voor GT3/GT4-teams: engineers en coureurs kunnen er hun auto-setups mee bijhouden en aanpassen op basis van het circuit en de weersomstandigheden. Aan een raceweekend wordt een setup constant bijgesteld per sessie, circuit en weertype, en dat wou ik op een overzichtelijke manier in een mobiele app gieten.

De concrete setup-parameters (de zes categorieën zoals banden, aero, dempers...) heb ik overgenomen uit de setup-editor van ACC, omdat dat een herkenbare en realistische indeling is van wat je aan een GT3-auto afstelt.

De UI is volledig in het Engels, de documentatie en code-commentaar in het Nederlands.

## Documentatie

Ik heb de documentatie opgesplitst per onderwerp, dat leek me overzichtelijker dan één lange tekst:

| Bestand | Wat erin staat |
|---|---|
| [INSTALLATIE.md](INSTALLATIE.md) | Hoe je het project installeert en opstart, en waar je je IP moet aanpassen |
| [ARCHITECTUUR.md](ARCHITECTUUR.md) | De mappenstructuur, de navigatie en hoe alles samenhangt |
| [API.md](API.md) | De json-server REST API en de weer-API |
| [FUNCTIES.md](FUNCTIES.md) | Lijst van geïmplementeerde functies, afgezet tegen de examenvereisten |
| [TESTSTRATEGIE.md](TESTSTRATEGIE.md) | Hoe ik getest heb en wat de coverage is |
| [BEKENDE_PROBLEMEN.md](BEKENDE_PROBLEMEN.md) | Bekende problemen, beperkingen en wat ik later nog zou toevoegen |

## Snel opstarten

Heel kort samengevat (de details staan in [INSTALLATIE.md](INSTALLATIE.md)):

```bash
npm install                  # dependencies installeren
json-server db.json --port 3000   # in map mock-server, in een aparte terminal
npm start                    # de app starten, daarna QR-code scannen met Expo Go
```

> Belangrijk: pas het IP-adres aan in `services/api.ts` (regel met `default:`) naar het IP van je eigen computer, anders bereikt je telefoon de json-server niet. Zie [INSTALLATIE.md](INSTALLATIE.md).

## Technologie

- **React Native** met **Expo**
- **Expo Router** voor de navigatie (file-based)
- **Context API** voor de globale state
- **AsyncStorage** (caching + lokale data) en **SecureStore** (login)
- **json-server** als mock-backend en **OpenWeatherMap** voor het weer
- **Jest** + **@testing-library/react-native** voor de tests
