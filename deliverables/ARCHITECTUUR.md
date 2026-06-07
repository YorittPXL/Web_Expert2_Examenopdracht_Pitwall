# Architectuur

Hier leg ik uit hoe het project in elkaar zit: de mappenstructuur, de navigatie en hoe de data door de app stroomt.

## Mappenstructuur

```
Examenopdracht - PitWall/
├── app/                      # Alle schermen (Expo Router = file-based routing)
│   ├── _layout.tsx           # Root: fonts laden, SafeAreaProvider, Context provider
│   ├── index.tsx             # Auth-check: stuurt door naar login of de app
│   ├── (auth)/               # Schermen voor niet-ingelogde gebruikers
│   │   ├── landing.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   └── (drawer)/             # Schermen na het inloggen
│       ├── _layout.tsx       # Drawer navigator (zijmenu)
│       ├── profile.tsx
│       ├── saved.tsx
│       ├── settings.tsx
│       └── (tabs)/           # Tabbladnavigatie (3 hoofdschermen)
│           ├── _layout.tsx
│           ├── sessions.tsx
│           ├── history.tsx
│           └── garage/       # Stack-navigatie binnen de Garage-tab
│               ├── _layout.tsx
│               ├── index.tsx              # auto-lijst
│               ├── [carId].tsx            # auto-detail
│               ├── setup/[setupId].tsx    # setup-editor
│               └── session/[sessionId].tsx
├── components/               # Herbruikbare componenten (TireModal, BrakeBiasSlider, ...)
├── providers/
│   └── PitWallContext.tsx    # Globale state (auth, eenheden, online-status, sessies)
├── services/                 # api.ts, auth.ts, storage.ts, weather.ts
├── theme/                    # colors.ts, spacing.ts, typography.ts (design system)
├── types/index.ts            # Alle TypeScript types
├── utils/                    # units.ts (conversies), validation.ts
├── testing_examen_extra/     # De tests
└── mock-server/db.json       # De mock-database voor json-server
```

Ik heb geprobeerd alles netjes op te splitsen: schermen in `app/`, herbruikbare stukjes in `components/`, alle communicatie met de buitenwereld (API, opslag) in `services/`. Zo blijven de schermen redelijk leesbaar en zit de logica gegroepeerd.

## Navigatie

De navigatie is opgebouwd in lagen, met Expo Router (file-based routing). Van buiten naar binnen:

```
Drawer (zijmenu)
 └── Tabs (Sessions / Garage / History)
      └── Garage = Stack (auto-lijst, auto-detail, setup-editor)
```

- **Drawer navigator** (`(drawer)/_layout.tsx`): zijmenu met Home, Profile, Saved Setups en Settings (daar zit ook de logout).
- **Tab navigator** (`(tabs)/_layout.tsx`): de 3 hoofdschermen onderaan, Sessions, Garage en History.
- **Stack navigator** (`garage/_layout.tsx`): binnen Garage navigeer je dieper, van de lijst naar het detail naar het bewerken van een setup.

De mapnamen tussen haakjes zoals `(auth)`, `(drawer)` en `(tabs)` zijn route-groepen: ze groeperen schermen zonder zelf in het pad te verschijnen. Bestanden met blokhaken zoals `[carId].tsx` zijn dynamische routes (het ID komt uit de URL via `useLocalSearchParams`).

Alles zit in een `SafeAreaProvider` zodat de UI niet achter de notch of statusbalk verdwijnt.

## State management (Context API)

Voor de globale state gebruik ik de Context API: een context aanmaken, die met een Provider om de app heen zetten, en in elk scherm `useContext` gebruiken. De provider is `PitWallContext.tsx` en zit in het root-layout om alles heen.

Wat er in de context zit:
- **Auth:** of je ingelogd bent, wie er ingelogd is, en de functies `handleLogin` / `handleRegister` / `handleLogout`.
- **Eenheden:** PSI/Bar en Celsius/Fahrenheit, met toggle-functies. Wordt opgeslagen in AsyncStorage zodat je voorkeur bewaard blijft.
- **Online-status:** via `NetInfo` wordt bijgehouden of er internet is. De `OfflineBanner` reageert hierop.
- **Actieve sessies:** de lopende sessies, lokaal bewaard zodat ze een app-herstart overleven.

Elk scherm haalt wat het nodig heeft op met `useContext(PitWallContext)`.

## Datastroom

Er zijn drie plekken waar data kan zitten:

1. **json-server** (`mock-server/db.json`) - de "echte" backend met circuits, auto's, setups en afgesloten sessies. Bereikbaar via `services/api.ts`.
2. **OpenWeatherMap** - externe API voor het live weer, via `services/weather.ts`.
3. **Lokaal op het toestel** (`services/storage.ts` met AsyncStorage, en `services/auth.ts` met SecureStore).

Het belangrijkste patroon dat overal terugkomt is **cache-met-fallback**: bij een geslaagde API-call wordt de data in AsyncStorage gezet, en als de server onbereikbaar is (offline) wordt die cache geladen. Zo blijft de app bruikbaar zonder verbinding.

Een bewuste keuze: een **actieve sessie** wordt lokaal bewaard (AsyncStorage), niet op de server. Pas wanneer je de sessie beëindigt, wordt ze als afgesloten `Session` naar json-server gePOST en verschijnt ze in History. Zo is er een duidelijk verschil tussen "bezig" (lokaal) en "klaar" (server).

## Design system

In `theme/` staan drie bestanden: `colors.ts`, `spacing.ts` en `typography.ts`. In plaats van overal losse kleuren en maten te hardcoden, verwijs ik naar deze waarden (bv. `colors.accent`, `spacing.base`). Dat houdt de stijl consistent en als ik een kleur wil aanpassen hoef ik dat maar op één plek te doen. De styling zelf doe ik met `StyleSheet.create()`.
