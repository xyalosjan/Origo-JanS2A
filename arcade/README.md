# Solhavn · Spillsalen

[Spill i havna](../solhavn.html?sal=1) eller prøv [øvingssalen](./index.html). Alt er fiktive spillmynter uten kjøp, uttak eller ekte kasinotilknytning. Ingen nettleser eller PC på automatene. Skjermbildet følger kabinettets fysiske skjerm under innzooming. Etterpå viser et HTML-lag hjul og knapper med skarp tekst. På stående skjermer får panelet ekstra høyde for berøring.

## Start lokalt

Bruk Node 24 i denne mappen.

```sh
npm install && npm run dev
```

Åpne adressen Vite skriver ut. Øvingssalen trenger ingen serverkonto. Alle spillressurser lastes fra samme nettsted. Etter installasjon kan du kjøre uten internett. Lokal lagring gir 150 øvingsmynter første gang du åpner eller fokuserer siden hver UTC-dag. Solhavn har sin egen lommebok som lagres i nettleseren. Saldoen følger ikke automatisk med til andre enheter. Den eksisterende huben bruker nettverk for flerspiller og innlogging.

## Spill

- I Solhavn kan du følge teppet gjennom kasinoet eller åpne kartet med M og velge Spillsalen. Gå bort til en automat og trykk E eller knappen i bildet.
- I øvingssalen kan du også klikke på en skjerm, bruke knappene eller velge 1–5. WASD flytter deg i rommet.
- Pil venstre og høyre endrer innsats. Mellomrom starter ett spinn. Velg i for regler og Auto for 3, 5 eller 10 spinn med stoppbetingelser. Esc lukker et åpent panel eller reiser deg. Q går rett ut.
- Med standard gamepad velger du automat i øvingssalen med venstre/høyre og A. A spinner, B avslutter, skulderknappene endrer innsats, X viser informasjon og Y åpner Auto. Naviger med styrekorset og bekreft fokusert knapp med Start.
- Lyden kan slås av ved automaten. Redusert bevegelse i systemet fjerner kamerarystelser, kamerareise og partikler.

## Progresjon og kontroll

En ny spiller i havna får 100 mynter. Det rekker til 20 spinn på laveste innsats uten utbetaling. Fra tom saldo gir to kvalifiserte 30-sekundersperioder i havna seks mynter. Én slik periode i et tilkoblet spill gir ti. Du kan også selge fisk. Alle automater er tilgjengelige med en gang. Rammen skifter fra bronse til sølv ved 200 XP og gull ved 400 XP neste gang du setter deg. Nivå endrer aldri trekningene.

[Spillregler, fordeling, tabeller og pseudokode](MATH.md) beskriver alle fem. Spillmotoren velger ett av 131 072 like sannsynlige rundenumre. Oppgjøret omfatter alle fall og frispinn, også når du går fra automaten underveis. En brå nettleserkrasj mellom trekk og oppgjør kan miste en pågående gevinst. Denne lokale spilløkonomien er ikke sikret mot endringer i nettleseren.

## Kode og bygg

- main.ts starter øvingssalen. room.ts laster kabinettet og kobler kamera, kontroll og lommebok. camera.ts tilpasser utsnittet. ui.ts og ui.css tegner de 45 symbolene, hjulene og knappene. sound.ts lager korte mekaniske lyder lokalt.
- engine.ts trekker og spiller ut en runde. symbols.ts beregner grupper og fall. bonus.ts implementerer spesialregler. machines.json angir navn, farger, symbolnavn, verdier og sannsynligheter.
- Ved temaendring, tilpass også SVG-formene i ui.ts. Juster pay, wild, scatterChance, spins og maxMult for å endre utbetaling og variasjon. Kjør node simulate.mjs --write etter endringer, kontroller med npm run simulate og oppdater MATH.md.
- Kjør npx tsc --noEmit og npm run build. dist inneholder en selvstendig versjon. npm run preview starter den lokalt. integration inneholder room.js, standalone.js og display.css. Kopier de tre til samme mappe som denne README-filen for GitHub Pages. De gjenbruker Three.js r170 fra ../rommel-party-2/vendor/. Vite bruker TypeScript-kildene direkte under utvikling.
- Modellen ligger ferdig i public/sol.glb. Bygg den på nytt med SLOT_RAW=1 blender -b --factory-startup -P model.py og deretter npm run compress. Slett den midlertidige public/slot.glb etter komprimering. Modellen har 9 732 trekanter per kabinett med krakk. De fem deler geometri. Three.js har MIT-lisens. Google Draco-dekoderen under public/draco har Apache 2.0-lisens.
