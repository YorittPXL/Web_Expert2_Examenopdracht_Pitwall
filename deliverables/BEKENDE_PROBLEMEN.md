# Bekende problemen, beperkingen & toekomstige verbeteringen

Hier ben ik eerlijk over wat nog niet perfect is. Het meeste zijn bewuste keuzes om de scope behapbaar te houden, een paar dingen zijn echte beperkingen.

## Bekende problemen / beperkingen

### IP-adres moet handmatig aangepast worden
Omdat ik json-server lokaal draai, moet het IP-adres in `services/api.ts` overeenkomen met dat van de computer waarop de server draait. Verander je van netwerk, dan moet dat IP opnieuw aangepast worden. Niet ideaal, maar voor een mock-backend zonder echte hosting is dit de praktische oplossing (en het staat duidelijk in de installatie-instructies).

### Splash screen in Expo Go
Mijn eigen splash screen is correct geconfigureerd, maar in Expo Go zie je vooral het opstartscherm van Expo Go zelf. De eigen splash komt pas volledig tot zijn recht in een echte build (development build of standalone app). Dit is een beperking van Expo Go, niet van de configuratie.

### Offline werkt voor lezen, niet voor schrijven naar de server
Je kunt offline alles bekijken (alles wat gecachet is) en lokaal sessies starten/bewerken. Maar wijzigingen die naar de server moeten - een setup permanent opslaan, een auto toevoegen, een sessie beëindigen - vereisen verbinding. Er is geen sync-wachtrij die offline gemaakte wijzigingen later automatisch doorstuurt. Dit was een bewuste keuze: een volledige offline-sync met conflictafhandeling is een stuk complexer en valt buiten de scope van deze opdracht.

### Geen iOS standalone build getest
Ik heb de app getest via Expo Go op een toestel. Een echte `.ipa`-build voor iOS vereist een Mac met Xcode (of een EAS-build), wat ik niet heb opgezet.

### GPS-circuitdetectie is een benadering
Het dichtstbijzijnde circuit wordt bepaald met een eenvoudige afstandsberekening op de coördinaten (geen exacte Haversine-formule). Voor het kiezen van het juiste circuit uit een korte lijst is dat ruim voldoende, maar het is geen precieze afstand in kilometers.

### API-key staat in de code
De OpenWeatherMap-sleutel staat hardcoded in `services/weather.ts`. In een echt project zou dat in een environment-variabele moeten. Voor deze opdracht heb ik het simpel gehouden.

## Toekomstige verbeteringen

Dingen die ik zou toevoegen als ik verder bouw:

- **Echte offline-sync**: een wachtrij die offline gemaakte wijzigingen lokaal bewaart en automatisch naar de server stuurt zodra er weer verbinding is.
- **Setups vergelijken**: twee setups naast elkaar zetten om de verschillen te zien (handig om te begrijpen waarom de ene sneller is).
- **Rondetijden bijhouden** per sessie, met een grafiekje van de evolutie.
- **Meer UI-tests**: nu test ik vooral de logica en de login-flow; ik zou ook de setup-editor en de garage automatisch willen testen.
- **Foto's in de cloud**: nu staan foto's lokaal op het toestel. Met een echte backend zou ik die uploaden zodat ze tussen toestellen gedeeld kunnen worden.
- **Een echte build** (EAS) voor Android/iOS, zodat het splash screen en de native ervaring volledig kloppen en de app installeerbaar is zonder Expo Go.
- **Donker/licht thema**: nu is alles donker (passend bij de racesfeer), maar een lichte modus zou een nette toevoeging zijn.
