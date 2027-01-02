# Solhavn • fem mekaniske automater

Alle beløp gjelder virtuelle mynter. Spillet har ingen kjøp, uttak, ekte penger eller kontakt med en kasinotjeneste. Hvert betalte spinn koster 5, 10, 20, 50 eller 100 mynter. Gevinster inkluderer eventuell tilbakebetaling av innsatsen. En utbetaling på 3 etter innsats 5 gir altså et nettotap på 2.

## Spillene

Alle fem har fem hjul, tre rader og ni symboler. De syv første er vanlige, det åttende utløser frispinn og det niende er en joker. Hex-fargene angir tema, mørk flate og høylys.

| Automat | Tema og palett | Egen regel | Bonus | Tak på faktor |
|---|---|---|---|---|
| Dypdykk | Korallrev, #17d5bc / #113d56 / #ffd48c | Hvert nytt fall gir +1, inntil +3 per spinn | 3+ kompass gir 5 frispinn | 6× |
| Fjordgull | Vikingskatt, #fbb949 / #582d2b / #ffeda2 | En eller flere drager gir +1 på hele feltet | 3+ soler gir 6 frispinn | 6× |
| Nordlys | Polarnatt, #9d91ff / #26215c / #65f9d1 | Ved starten av et frispinn fyller første nordlys sitt hjul med jokere. Kometer beholdes | 3+ kometer gir 5 frispinn | 4× |
| Kruttønna | Kaperfart, #f96f55 / #421f36 / #ffcf70 | Hver bombe gir +2. Hvert fall i et frispinn gir ytterligere +1 | 3+ kart gir 6 frispinn | 9× |
| Iskrone | Vinterborg, #78dfff / #163b63 / #f2fbff | De to første ulveplassene på startfeltene i bonusen huskes til neste frispinn. Ved treff fjernes de under selve kaskaden | 3+ isfjell gir 6 frispinn | 5× |

## Symbolverdier

Hver celle viser grunnverdien ved fem like som andel av innsatsen. Symbolene kan ligge hvor som helst på brettet.

| ID | Dypdykk | Fjordgull | Nordlys | Kruttønna | Iskrone |
|---|---|---|---|---|---|
| 0 | Bølge 0,2× | Gran 0,2× | Stjerne 0,2× | Tau 0,2× | Istapp 0,2× |
| 1 | Skjell 0,2× | Øks 0,2× | Snøkrystall 0,2× | Krok 0,2× | Krystall 0,2× |
| 2 | Fisk 0,4× | Fjell 0,2× | Måne 0,4× | Sverd 0,2× | Furu 0,4× |
| 3 | Sjøstjerne 0,6× | Gullklump 0,4× | Planet 0,8× | Flagg 0,4× | Skjold 0,8× |
| 4 | Perle 0,8× | Hestesko 0,8× | Telt 1,2× | Kanon 0,6× | Borg 1,0× |
| 5 | Dykkerhjelm 1,0× | Langskip 1,2× | Lykt 1,6× | Tønne 1,0× | Diamant 1,4× |
| 6 | Skattekiste 1,2× | Krone 1,8× | Ravn 2,4× | Hodeskalle 1,8× | Krone 2,4× |
| 7 | Kompass | Sol | Komet | Kart | Isfjell |
| 8 | Blekksprut | Drage | Nordlys | Bombe | Ulv |

Fem like gir oppgitt verdi, seks gir 2×, syv gir 3× og åtte eller flere gir 5× denne verdien. Alle jokerne regnes med i én ordinær gruppe med størst utbetaling etter substitusjon. Ved likhet velges laveste symbol-ID. Andre grupper kan betale samtidig med egne ordinære symboler. Et felt med bare jokere uten standardsymboler utbetaler ingenting.

Faktoren starter på 1 og økes med én ved frispinn nummer 2, 4, 6, 8 og 10. Egenreglene legges til før taket i tabellen. Hver gruppe gir **innsats × symbolverdi × antallsfaktor × feltfaktor**. Utbetalingene i et felt summeres før alle vinnende ruter tas bort, de øvre symbolene faller ned i hvert hjul og nye fyller toppen. Maksimalt tolv felt evalueres per spinn, med åpningsfeltet medregnet.

Kun åpningsfeltet i hvert spinn utløser bonus. Tre eller flere bonussymboler under et frispinn gir to ekstra frispinn, opp til ti totalt. Bonussymboler kan aldri komme inn som nye symboler i en kaskade. To bonussymboler er et vanlig utfall uten gevinst eller ekstra signal. Bonusjakt endrer ingen odds. Det brukes ingen falske stopp, ekstra symbolbytter etter beregnet utfall eller «varm/kald»-indikatorer.

## Eksakte odds

For hvert betalt spinn trekker nettleseren med tilbakelegging fra 131 072 like sannsynlige rundenumre. De nederste 17 bitene fra et tilfeldig 32-bits heltall gir nøyaktig dette området. Hvert nummer og maskinens faste salt bestemmer alle felter, bonusspinn og kaskader for den runden. Samme nummer på samme maskin gir samme resultat ved samme innsats. Ingen tidligere runder, klokkeslett, saldo eller spillerprofil inngår. Modellen er lokal og åpen og egner seg kun til lek.

Tallene er beregnet ved å gå gjennom samtlige 655 360 muligheter. Andelene gjelder den samlede runden med alle gratisspinn. Treff betyr at minst én mynt utbetales, mens netto pluss krever at utbetalingen overstiger innsatsen. Gjennomsnittlig gevinst ved treff, standardavvik (σ) og maks er målt i ganger innsatsen. Forventet tilbakebetaling per spinn er RTP ganger innsatsen, inkludert nullutfall.

| Maskin | RTP | Treff | Netto pluss | Snitt ved treff | Bonus | Snitt mellom bonuser i spinn | σ | Maks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Dypdykk | 94,6815 % | 38,0501 % | 20,5002 % | 2,488× | 2,0721 % | 48,26 | 2,590 | 68,4× |
| Fjordgull | 94,2175 % | 38,9198 % | 22,5609 % | 2,421× | 1,7982 % | 55,61 | 2,444 | 63,2× |
| Nordlys | 95,8113 % | 37,3154 % | 24,3050 % | 2,568× | 1,3702 % | 72,98 | 2,510 | 87,2× |
| Kruttønna | 95,6027 % | 37,4512 % | 20,7153 % | 2,553× | 1,2283 % | 81,41 | 2,750 | 91,4× |
| Iskrone | 94,4240 % | 36,7226 % | 21,5004 % | 2,571× | 1,4000 % | 71,43 | 2,901 | 92,6× |

Relativt til de andre har Fjordgull og Nordlys lavest volatilitet, Dypdykk middels og Kruttønna og Iskrone høyest. Ved en hypotetisk rytme på ett betalt spinn per fem sekunder tilsvarer bonusintervallene omtrent 4,0 / 4,6 / 6,1 / 6,8 / 6,0 minutter. En bonus er aldri garantert innen et bestemt tidspunkt.

## Spinnsyklus

```text
Kontroller innsats og trekk mynter én gang.
Trekk et tilfeldig rundenummer.
For grunnspinnet og hvert tildelte frispinn
    Generer 15 ruter i hjulrekkefølge, fra toppen av hvert hjul.
    Bruk eventuelle låste jokere eller ekspansjon.
    Legg til bonus for minst tre bonussymboler, opp til ti frispinn.
    For inntil tolv evalueringer
        Beregn feltfaktor, jokergruppe, alle treff og utbetaling.
        Lagre animasjonsrammen og legg til gevinsten i summen.
        Avslutt fallet hvis det ikke finnes treff.
        Fjern vinnere, komprimer hvert hjul og fyll på fra toppen.
Vis rammene i rekkefølge og gjør opp totalsummen én gang.
```

## Endringer og verifikasjon

Endre `machines.json` for å bytte navn, tema, fargene i `colors` eller navnene i `symbols`. De syv verdiene i `pay` skal være positive multipler av 0,2. `wild` og `scatterChance` styrer tersklene i symbolgeneratoren. Hold summen under 1. Eksakte odds i endelig trekning beregnes på nytt ved endringer. `mode`, `spins`, `maxMult` og `salt` styrer spesialregelen, bonuslengden, faktortaket og den faste fordelingen av rundenumre. Behold `spins` mellom 1 og 10. Innsatser og antallet rundenumre ligger i `engine.ts`. Behold en toerpotens for antallet.

Kjør `node simulate.mjs --write` i prosjektmappen etter en endring for å skrive tilbake feltene `rtp`, `bonusRate`, `hitRate`, `profitRate`, `maxWin`, `sd`, `meanHit` og `interval`. Oppdater tabellene i dokumentasjonen. Kjør deretter `node simulate.mjs` for å kontrollere at verdiene stemmer, at alle RTP-er er innenfor intervallet og at eksempler med ulike innsatser skalerer riktig. Testen bruker Node 24.

## Opplevelse og nivåer

Vanlig startanimasjon bruker omtrent 310 ms for hjulene og 510 ms til å lande. Vinnergrupper lyser i omtrent 590 ms og tømmes over 190 ms før nye symboler faller. Bonusstart får en egen markering på 1,15 sekunder. En utbetaling som er lavere enn eller lik innsatsen, vises med faktisk størrelse. Alle premier regnes ut før animasjonen.

| Samlet utbetaling | Tilbakemelding ved positiv netto |
|---|---|
| Over 1× og under 2× | Seks mynter og et kort klikk, saldoen telles opp på ca. 0,3 sekunder |
| Fra 2× og under 5× | Seksten mynter, mekanisk myntlyd og samme opptelling |
| Fra 5× | 34 mynter, lengre lydsekvens, nærmere kamera og opptelling over ca. 1,06 sekunder |

Alle spill og innsatsnivåer er åpne fra første besøk. Solhavn gir bronse-, sølv- og gullrammer ved nivå 1, 3 og 5. Rammen er dekorasjon og påvirker ingen utfall. Den samme gevinstmodellen gjelder ved manuelt spill og automatisk spilling.
