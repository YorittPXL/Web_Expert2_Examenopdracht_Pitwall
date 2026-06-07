# Geïmplementeerde functies

Hieronder loop ik de examenvereisten één voor één af: hoe ik het heb opgelost en waar het in de code zit. De EXTRA's staan apart onderaan.

## 1. Architectuur & navigatie

- **3 hoofdschermen** via tabbladnavigatie: Sessions, Garage, History.
- **Stacknavigatie** in de Garage-flow: van de auto-lijst naar de auto-detail, naar de setup-editor en de sessie-detail.
- **Drawer navigator** (zijmenu) met Home, Profile, Saved Setups en Settings.
- **Safe area context** via `SafeAreaProvider` en `useSafeAreaInsets`, zodat niks achter de notch of statusbalk valt.
- **Context API** voor de globale state (auth, eenheden, online-status, sessies) - dit is meteen het EXTRA-punt rond statusbeheer.

## 2. UI/UX

- **App icon en splash screen** geconfigureerd in `app.json` (icon, adaptive icon voor Android, splash met achtergrondkleur die past bij het donkere thema). Het splash screen wordt ook programmatisch beheerd: het blijft staan tot de fonts geladen zijn.
- **Responsive design** met flexbox; op een paar plekken (de slider en de bandenmodal) schaal ik mee met de schermbreedte via `Dimensions`, zodat het ook op een smal toestel (iPhone SE) niet breekt.
- **Twee soorten animaties** met React Native Reanimated:
 - *BrakeBiasSlider*: een auto-icoontje dat vloeiend meebeweegt (`withSpring`) wanneer je de rembalans aanpast.
 - *TireModal*: een modal die met een schaal- en fade-animatie (`withSpring` + `withTiming`) openschuift wanneer je op een band tikt.
- **Formuliervalidatie**: bij login en registratie wordt gecontroleerd op lege velden, minimumlengtes en of de wachtwoorden overeenkomen. Bij setup-waarden wordt op getallen gevalideerd.
- **Foutafhandeling met feedback**: een herbruikbaar `ErrorMessage`-component met een "Retry"-knop, plus `Alert`-meldingen bij fouten.
- **Laadstatussen**: een `LoadingSpinner`-component en `ActivityIndicator` tijdens het wachten op data.

## 3. Data

- **Local Storage**: AsyncStorage voor caching en lokale data (`services/storage.ts`), SecureStore voor de login (`services/auth.ts`).
- **REST API**: een mock-backend via json-server (`services/api.ts`) met circuits, auto's, setups en sessies - volledige CRUD waar relevant.
- **Externe API**: OpenWeatherMap voor het live weer (`services/weather.ts`).

## 4. Native functies

Ik heb er meer dan één geïmplementeerd:

- **Locatie (GPS)**: in het Sessions-scherm detecteert de app via `expo-location` op welk circuit je zit (dichtstbijzijnde circuit op basis van coördinaten).
- **Camera**: in de setup-editor kun je via `expo-image-picker` een foto maken (of uit de galerij kiezen) en koppelen aan een setup.
- **Share**: een setup kan via het native deelscherm (`Share.share`) als overzicht doorgestuurd worden naar teamleden.

Permissies zijn netjes geregeld in `app.json` (camera, locatie) met duidelijke uitlegteksten, en de gebruiker wordt altijd om toestemming gevraagd voordat de camera of locatie gebruikt wordt.

## 5. Authenticatie

- Registreren, inloggen en uitloggen, met de credentials veilig opgeslagen in **SecureStore**.
- Bij het opstarten checkt de app of er iemand ingelogd is en stuurt door naar de juiste plek.
- Logout zit in het Settings-scherm in de drawer.

## 6. Performantie

- **Caching**: het cache-met-fallback-patroon door de hele app (en de 10-minuten-cache voor het weer).
- **Offline**: `NetInfo` detecteert de verbinding, de `OfflineBanner` informeert de gebruiker, en alle leesschermen vallen terug op de cache. Sessies starten en bewerken werkt ook offline (lokaal).
- **Lijst-optimalisatie**: `FlatList` met `initialNumToRender` / `windowSize` voor de History-lijst, en data wordt pas geladen wanneer een tab in beeld komt (`useFocusEffect`).

---

## EXTRA-punten

De opdracht had ook een aantal EXTRA's, en die heb ik allemaal kunnen meenemen:

- **Statusbeheer met Context API** in plaats van Redux (`PitWallContext`).
- **Platformspecifieke aanpassingen** met `Platform.OS` / `Platform.select`, onder andere voor het gedrag van `KeyboardAvoidingView`.
- **Meer dan 3 custom componenten**: `BrakeBiasSlider`, `TireModal`, `WeatherWidget`, `SetupCard`, `OfflineBanner`, `LoadingSpinner` en `ErrorMessage`.
- **Unittesten** voor de conversies, validatie, auth en storage.
- **Integratietesten** voor de API en het weer, met gemockte modules.
- **UI-test** voor de login-flow (`login.ui.test.tsx`).
- **77,62% coverage**, dus boven de gevraagde 70% (meer hierover in [TESTSTRATEGIE.md](TESTSTRATEGIE.md)).

## Korte lijst van schermen

Even een overzicht van de schermen zelf:

- **Landing**: intro met de features en de knoppen naar login/register.
- **Login / Register**: authenticatie met validatie.
- **Sessions**: circuit kiezen (via GPS of handmatig), het weer laden, een auto en setup kiezen en de sessie starten. Lopende sessies staan bovenaan.
- **Garage**: de lijst met auto's, een auto toevoegen of verwijderen, en doorklikken naar de setups.
- **Setup-editor**: de zes categorieën (Tyres, Electronics, Mechanical, Dampers, Aero, Alignment), plus foto's, notities, opslaan en delen.
- **History**: de afgesloten sessies met het weer, de setup en foto's.
- **Profile**: het profiel met wat statistieken.
- **Saved Setups**: alle setups, gegroepeerd per auto.
- **Settings**: eenheden wisselen (PSI/Bar, °C/°F) en uitloggen.
