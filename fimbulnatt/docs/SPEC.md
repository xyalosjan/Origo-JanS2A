# Byggeprompt: Fimbulnatt

Arbeidstittel: **Fimbulnatt**. Et 3D horde-survival-roguelite i nettleseren, bygget inn i `xyalosjan/Origo-JanS2A`.

**Til Jan, før du godkjenner:**

- Ingenting er bygget eller pushet. Dette er bare prompten.
- Navn, tema (norrøn mytologi) og alle tall er forslag. Si fra om du vil ha et annet tema, færre eller flere helter, kortere run eller noe helt annet.
- Tallene er startverdier som ikke er prøvespilt. Prompten har to stoppunkter der du spiller og gir tilbakemelding (etter første rike og etter første hele run).
- Skylagring krever at du kjører én SQL-linje i Supabase (står i del 19). Spillet virker uten.
- Alt under streken er selve prompten. Den er skrevet slik at den kan limes inn i en helt ny samtale uten annen kontekst.

---

## 1. Oppdraget

Du skal bygge et komplett, spillbart og polert spill kalt **Fimbulnatt** og levere det i GitHub-repoet `xyalosjan/Origo-JanS2A`, som publiseres på GitHub Pages: `https://xyalosjan.github.io/Origo-JanS2A/`. Spillet skal kunne åpnes på `https://xyalosjan.github.io/Origo-JanS2A/fimbulnatt.html`.

Eieren er Jan, en norsk student som bygger en liten spillhub («JanS2A Game Hub») på fritiden. Han har allerede et bordtennisspill og et 3D-casinospill i samme repo. Han vil ha et nytt spill inspirert av Vampire Survivors, Warhammer Survivors, Risk of Rain 2, Brotato, Hades II og Megabonk, i 2.5D eller 3D. Han spiller selv mye, så han merker forskjellen på et spill som bare «virker» og et som føles godt. Følelsen i bevegelse, treff og progresjon er derfor viktigere enn mengden innhold.

Du har ikke sett samtalen der dette ble planlagt. Alt du trenger står her. Der prompten og virkeligheten i repoet er uenige, er det repoet som gjelder. Sjekk det først.

All tekst i spillet skal være på norsk bokmål. Kode, filnavn og kommentarer kan være på engelsk eller norsk, men vær konsekvent.

### Hva som er «ferdig»

Spillet er ferdig når en ny spiller kan åpne lenken, forstå hva hen skal gjøre uten å lese noe langt, spille et fullt run på 22–28 minutter gjennom tre riker og en sluttboss, dø eller vinne, bruke det hen tjente til å bli sterkere, og ha lyst til å starte et nytt run. Alle systemene i denne prompten finnes, er koblet sammen og er testet. Bildefrekvensen holder seg, og de eksisterende spillene i repoet virker som før.

### Hva du skal prioritere når noe må vike

1. Eksisterende sider i repoet skal aldri ødelegges.
2. Spillfølelse og lesbarhet: styring, treff-respons, tydelige farer.
3. Ytelse: jevn bildefrekvens med mange fiender.
4. Et sammenhengende run fra start til slutt.
5. Innholdsmengde.

Hvis du går tom for tid eller kapasitet, lever færre våpen og fiender som er gjennomarbeidet, heller enn alt halvferdig. Si tydelig fra om hva som mangler. Ikke lever plassholdere som ser ferdige ut.

---

## 2. Rammer i repoet

Dette er status per 20. desember 2026. Bekreft det selv med `gh`/`git` før du begynner.

- Repo: `xyalosjan/Origo-JanS2A`, offentlig, standardgren `main`. GitHub Pages bygger direkte fra `main`, mappe `/`, uten byggesteg («legacy»). Det som ligger i `main`, er det som blir publisert. Pages kjører Jekyll, så filer og mapper som begynner med understrek blir ikke publisert.
- `index.html` er hubben. Den har en liste med kort (`<a class="card">`) for hvert spill.
- `roguelike3d.html` med mappen `rl3d/` er casinospillet. Det bruker three.js 0.160.0 fra unpkg via importmap, og laster egne skript i rekkefølge med `?v=`-parameter for å unngå gammel cache.
- `auth.js` gir det globale objektet `S2A`: `S2A.user`, `S2A.username`, `S2A.onChange(cb)`, `S2A.load(spillnavn)` og `S2A.save(spillnavn, data)`. Lagringen går til Supabase-tabellen `saves`, der hvert spill har sin egen kolonne (`pingpong`, `roguelike`, `roguelike3d`). `auth.js` legger også en innloggingsknapp med id `s2aBtn` fast øverst til høyre på siden.
- `package.json`, `vite.config.js` og Tailwind-oppsettet finnes, men brukes ikke av Pages. Ikke gjør spillet avhengig av dem.

### Det du har lov til å endre

- Opprett `fimbulnatt.html` i rota og mappen `fimbulnatt/` med alt spillet trenger.
- Legg til ett nytt kort i `index.html`, i samme stil som de to som finnes. Ikke endre noe annet i fila.
- Ikke endre, flytt eller slett noen andre filer. Det gjelder spesielt `auth.js`, `rl3d/`, `roguelike3d.html`, `Bordtennis*.html`, og logoene.
- Ikke legg `node_modules` eller andre byggeavhengigheter i repoet.
- Du har lov til å committe og pushe direkte til `main`, slik historikken i repoet viser at det gjøres. Skriv commit-meldinger på norsk i samme korte stil som de eksisterende. Avslutt hver melding med linjen `Co-authored-by: Perplexity <noreply@perplexity.ai>`.

### Opphavsrett

Lån mekanikker og struktur, ikke navn, figurer, grafikk, lyd eller tekst fra de seks spillene. Fimbulnatt bruker norrøn mytologi og norsk folketro, som er fritt tilgjengelig. Ingen eksterne bilde- eller lydfiler med uklar lisens. Alt lages i kode, eller med egne genererte filer du legger i `fimbulnatt/assets/`.

---

## 3. Designpilarer

Hver pilar svarer på noe de seks spillene gjør godt, eller noe de får kritikk for.

1. **Du er stormen.** Som i Vampire Survivors skal spilleren gå fra sårbar til skjermfyllende sterk i løpet av et run. Våpen angriper av seg selv. Spilleren styrer posisjon, ferdigheter og valg.
2. **Et valg hvert 20.–30. sekund.** Level-ups skal komme tett, særlig i starten. Første level-up skal komme innen 20 sekunder. Trege åpninger er den vanligste kritikken i sjangeren.
3. **Bevegelse er et våpen.** Fra Megabonk og Hades II: ekte 3D-terreng med høyder, hopp og dash med usårbarhet. Du skal kunne unngå alt hvis du er god nok.
4. **Bygg, ikke bare tall.** Fra Brotato, Risk of Rain 2 og Hades II: flere lag som virker sammen. Våpen og passiver gir evolusjoner, våpenklasser gir settbonus, gjenstander stables, gudegaver forandrer ferdighetene dine.
5. **Tiden jobber mot deg.** Fra Risk of Rain 2: faren stiger med klokka. Å bli lenger gir mer bytte, men alt blir farligere. Spilleren velger selv når hen tenner varden.
6. **Alt som kan drepe deg, vises først.** Warhammer Survivors får kritikk for at det blir uleselig sent i runnet. Her skal fiendeangrep alltid ha varsel på bakken, fiendeprosjektiler ha én fast farge, og spillerens egne effekter aldri skjule farer.
7. **Hvert run gir noe.** Tap gir fortsatt valuta, opplåsninger og fremdrift på oppdrag. Første run skal gi råd til minst én permanent oppgradering.
8. **Spillet forklarer seg selv.** Evolusjonsoppskrifter vises på kortene. Alle tall kan slås opp i pausemenyen. Uklare kombinasjoner er en gjenganger i kritikken av sjangeren.

Hva som er hentet fra hvert spill:

| Spill | Det vi tar | Det vi unngår |
|---|---|---|
| Vampire Survivors | Auto-våpen, 6 våpen + 6 passiver, evolusjoner via bosskister, XP-skår, reroll/skip/banish, permanente oppgraderinger for valuta | Flatt, tomt kart og fiender som bare går rett mot deg |
| Warhammer Survivors | Fiendefraksjoner med egen identitet per rike, følgesvenner som våpen, helter som reddes i verden | Uleselig sluttspill, treg XP, skjulte oppskrifter |
| Risk of Rain 2 | Fare som stiger med tid og rike, varde som må lades mens bossen angriper, kister som koster gull, gjenstander som stables, proc-koeffisient, eliter med affiks | Lange transportetapper og leting etter utgangen |
| Brotato | Butikk mellom etappene med låsing og reroll, våpenklasser med settbonus, helter med tydelige fordeler og ulemper, stort statistikkark | Bittesmå arenaer og manglende bevegelsesdybde |
| Hades II | Dash, aktive ferdigheter, gudegaver per ferdighetsplass med sjeldenhetsgrader og duo-gaver, veivalg med synlig belønning, kort med budsjett, vanskelighetsgrader, bosser i faser | Mange valutaer med uklart formål (vi har to) |
| Megabonk | Hopp og høydeforskjeller, helligdommer i terrenget, sluttstorm hvis du somler, opplåsning gjennom oppdrag | Eksponentiell vegg i vanskelighetsgrad, få kart |

---

## 4. Verden, tone og historie

Fimbulvinteren har kommet. Tre vintre uten sommer, og nå den siste natten. De ni verdenene fryser, og det som bor i mørket, kryper ut. Ved foten av Yggdrasil står Langhuset, det siste stedet med ild. Derfra sendes voktere ut for å tenne vardene i rikene rundt, én etter én, før de går ned til roten der Nidhogg gnager.

Tonen er mørk og alvorlig, men ikke tung. Tørr humor i korte replikker, aldri memer. Tekst holdes kort: én til to setninger om gangen. Historien fortelles i replikker i Langhuset mellom run, i kodeksen og i korte linjer når en boss dukker opp.

Faste figurer i Langhuset:

| Figur | Rolle | Stemme |
|---|---|---|
| Volven Heid | Gir skjebnekort, kommenterer forrige run | Gåtefull, vennlig |
| Smeden Brokk | Selger permanente oppgraderinger | Gretten dverg, stolt av håndverket |
| Lovsigeren Tora | Styrer Fimbulgrad (vanskelighetsgrad) | Streng, rettferdig |
| Skalden Brage | Holder sagaveggen (oppdrag) og kodeksen | Selvhøytidelig, morsom uten å vite det |
| Loke | Dukker opp ved «Lokes veddemål» i rikene | Sjarmerende og upålitelig |

Skriv minst 8 replikker per figur som roterer, og minst 3 som reagerer på hva som skjedde i forrige run (døde tidlig, slo en boss første gang, vant).

---

## 5. Kamera, styring og bevegelse

### Kamera

Verdenen er ekte 3D. Kameraet er et perspektivkamera med fast retning, slik at spillet leses som 2.5D:

- Synsfelt 50°, vippet 55° ned fra horisontalen, avstand 22 m fra spilleren. Ingen rotasjon.
- Følger spilleren mykt (kritisk dempet, ca. 0,12 s). Forskyves opptil 2,5 m mot sikteretningen.
- Zoomer ut til 26 m under bosskamp og når det er over 250 fiender i live.
- Ting som står mellom kamera og spiller (trær, klipper), blir halvgjennomsiktige.
- Kamerarist ved store treff, med styrke som kan justeres ned til null i innstillingene.

### Styring

| Handling | Tastatur og mus | Kontroller | Berøring |
|---|---|---|---|
| Bevege seg | WASD eller piltaster | Venstre stikke | Venstre virtuelle stikke |
| Sikte | Musepeker | Høyre stikke | Automatisk |
| Hopp | Mellomrom | A | Knapp |
| Dash | Shift eller høyre museknapp | B eller RT | Knapp |
| Ferdighet 1 | Q | X | Knapp |
| Ferdighet 2 | E | Y | Knapp |
| Ultimat | R | LB + RB | Knapp |
| Bruk (kister, altere) | F | A i nærheten | Trykk på objektet |
| Pause og oversikt | Esc eller Tab | Start | Knapp |

Automatisk sikting kan slås på i innstillingene og er alltid på ved berøring. Da er sikteretningen mot nærmeste fiende, eller bevegelsesretningen hvis ingen er nær. Taster kan bindes om.

### Bevegelse

Tallene er startverdier. Det viktige er at det føles kvikt og presist: ingen treg akselerasjon, ingen glidning på vanlig underlag.

- Løpefart 6,0 m/s. Full fart nås på 0,08 s, stopp på 0,06 s.
- Hopp: startfart 9 m/s, tyngdekraft 30 m/s², toppunkt ca. 1,35 m, ca. 0,6 s i lufta. Full styring i lufta. Hopp tar deg over lave bølger og sjokkringer, og ned fra avsatser.
- Dash: 5,5 m på 0,18 s i bevegelsesretningen (eller sikteretningen hvis du står stille). Usårbar i 0,25 s. Går gjennom fiender. Nedkjøling 2,2 s, én ladning. Kan brukes i lufta.
- Bakker: nedover gir opptil +15 % fart, oppover opptil −10 %.
- Avsatser: spilleren kan hoppe ned. Bakkefiender må gå rundt via ramper. Det gir pusterom og gjør høyde til et taktisk valg.
- Etter å ha tatt skade er spilleren usårbar i 0,35 s.
- Inndata bufres: et dash- eller hopptrykk inntil 0,12 s for tidlig utføres likevel.

---

## 6. Strukturen i et run

Et run består av tre riker og en sluttkamp. Mål for et seiersrun: 22–28 minutter.

```
Langhuset → velg helt → Rike 1 → Leir → Rike 2 → Leir → Rike 3 → Leir → Yggdrasils rot (Nidhogg) → Seier
```

- Rike 1 er alltid **Jernskogen**. Det er det enkleste og fungerer som opplæring.
- Etter hvert rike velger spilleren mellom to porter til neste rike. Portene viser rikets navn, boss, et tilfeldig værforhold og en garantert belønning (for eksempel hvilken gud som har alter der). De tre mulige rikene etter Jernskogen er Nivlmyra, Muspelgropa og Nåstrand, så hvert run besøker to av tre.
- Mellom rikene er spilleren i **Leiren** (butikk, smed, volve, hvile). Klokka står stille der.
- Etter seier kan spilleren fortsette i **Endeløs natt**: rikene går i ring med faren multiplisert opp for hver runde.

### Inne i et rike

Kartet er et åpent, avgrenset terreng på omtrent 150 m i diameter. Spilleren starter i midten. Et sted på kartet står **Varden**, et stort bål som ikke er tent. Den vises på minikartet fra start.

| Tid | Hva som skjer |
|---|---|
| 0:00 | Fiender begynner å komme. Nye fiendetyper legges til etter tabellen i del 12 |
| 1:30 | Svermbølge i 30 s: 1,6 × så mange svermfiender, fra én retning |
| 3:00 | Rikets høvding (miniboss) kommer. Slipper en høvdingkiste |
| 4:30 | Elitepatrulje: tre eliter i følge |
| 5:30 | Omringing: en ring av svermfiender lukker seg sakte rundt spilleren |
| 6:00 | Varsel: «Stormen nærmer seg» |
| 7:00 | **Fimbulstormen** hvis varden ikke er tent: fiender får +15 % liv og +3 % fart hvert 10. sekund, sikten faller, stormånder kommer |

Spilleren kan tenne varden når som helst ved å holde F i 1 s. Da skjer dette:

1. Rikets boss kommer etter 3 s.
2. En sirkel på 14 m rundt varden må lades i 60 s. Ladingen går bare mens spilleren står inne i sirkelen.
3. Antall fiender øker med 25 % så lenge ladingen pågår.
4. Når ladingen er 100 % og bossen er død, dør resten av fiendene, alle XP-skår trekkes inn, og en port åpnes. Spilleren kan åpne gjenværende kister i ro før hen går gjennom.

Avveiningen er hele poenget: tenner du tidlig, er bossen svakere og du er svakere. Blir du lenge, får du mer XP og flere kister, men faren stiger og stormen kommer.

---

## 7. Formler

Samle alle justerbare tall i én fil (`data/balance.js`). Tallene i denne prompten er startverdier. **Målkurvene i del 22 er fasiten.** Hvis simuleringen viser at tallene ikke treffer målene, juster tallene, ikke målene.

**Fare.** Ett tall styrer hvor farlig verden er:

```
F = (1 + 0,08 × minutter spilt i riker) × 1,30^(riker fullført) × gradfaktor × (1 + Forbannelse)
```

Klokka teller bare i riker, ikke i leir eller menyer. F er omtrent 1,0 ved start, 1,6 ved slutten av rike 1, 2,1–3,2 i rike 2 og 3,7–4,7 i rike 3.

- Fiendeliv = grunnliv × F.
- Fiendeskade = grunnskade × (1 + 0,45 × (F − 1)).
- Fiendefart øker ikke med F. Bare stormen og enkelte affikser øker fart.
- Bosser bruker egne livstall fra del 12 og skaleres bare med gradfaktor og Forbannelse.

**Skade spilleren gjør.**

```
treff = våpenskade(nivå) × (1 + Skade) × (1 + klassebonus) × (krit ? Krit-skade : 1) × målets sårbarhet
```

Krit-sjanse starter på 5 %, Krit-skade på 150 %.

**Skade spilleren tar.** Først rulles Unnvikelse (tak 60 %). Deretter: `skade × (1 − Rustning / (Rustning + 30))`, minst 1. Hver fiende kan bare skade ved berøring én gang per 0,5 s.

**Angrepsfart.** `nedkjøling = grunnverdi / (1 + Angrepsfart)`, aldri under 20 % av grunnverdien.

**Proc-koeffisient.** Hvert våpen har en koeffisient mellom 0,2 og 1,5. Sjansen for alle «ved treff»-effekter ganges med den. Raske våpen med mange treff har lav koeffisient, trege og tunge har høy. Skade over tid utløser aldri «ved treff»-effekter. Det hindrer uendelige kjeder.

**Stabling av gjenstander.**

- Lineær: effekt = a × antall. Brukes for skade, liv og lignende.
- Hyperbolsk: effekt = 1 − 1 / (1 + a × antall). Brukes for alt som er en sjanse eller en reduksjon, slik at det aldri når 100 %.

**Erfaring.** `XP til neste nivå = avrund(8 + 4 × N + 0,35 × N²)` der N er nåværende nivå. Hvert drap slipper alltid XP. Skår trekkes inn innenfor Plukkeradius (start 2,5 m). Maks 300 skår på bakken. Over det slås de eldste sammen til større skår, slik at ingenting går tapt.

**Antall fiender.** Regissøren holder antall levende fiender på et måltall som stiger gjennom riket:

| Tid i riket | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | Varde tent |
|---|---|---|---|---|---|---|---|---|
| Måltall | 25 | 60 | 110 | 160 | 220 | 280 | 340 | 400 |

Måltallet ganges med 1 + 0,15 × rikets plass i runnet (0, 1, 2) og med (1 + Forbannelse). Hardt tak: 450 levende fiender på «Høy», 300 på «Middels», 200 på «Lav». Fiender dukker opp i grupper på 3–8, 22–30 m fra spilleren, utenfor bildet, på gangbart terreng. Fiender som er mer enn 45 m unna, flyttes til en ny posisjon nær spilleren i stedet for å stå igjen.

**Eliter.** Sjanse per fiende som dukker opp: `min(6 %, 5 % × (F − 1))`. Aldri eliter i de første 60 sekundene av rike 1.

**Statuseffekter.**

| Effekt | Virkning | Stabling |
|---|---|---|
| Brann | 20 % av treffets skade hvert 0,5 s i 3 s | Inntil 5 lag, tiden fornyes |
| Frost | −25 % fart i 2,5 s | 4 lag gir Frosset i 1,5 s. Bosser bremses bare 15 % og fryser ikke |
| Sjokk | Neste treff sender 40 % skade videre til 2 fiender i nærheten | Fornyes |
| Gift | 8 % av våpenets skade per sekund per lag i 5 s | Inntil 20 lag |
| Blødning | 30 % av treffets skade per sekund i 4 s | Stables ikke, fornyes |
| Merke | Målet tar +25 % krit-sjanse og +25 % krit-skade i 5 s | Fornyes |

**Gull.** Gull gis direkte ved drap og gjelder bare i runnet. Svermfiender 0,25, skyttere 0,5, tanker 1,5, eliter × 8, høvding 40, boss 120. Ganges med (1 + Grådighet). Priser ganges med prisfaktor `P = 1,35^(rikets plass i runnet)`.

**Ultimat.** Lades til 100. +1 per drap, +10 per elite, +0,5 per sekund under bosskamp.

---

## 8. Egenskaper

Alle vises i pausemenyen med nåværende verdi og en forklaring på én linje.

| Egenskap | Start | Virkning |
|---|---|---|
| Maks liv | 100 | Hvor mye skade du tåler |
| Regenerering | 0 | Liv per sekund |
| Rustning | 0 | Reduserer skade etter formelen i del 7 |
| Unnvikelse | 0 % | Sjanse til å unngå et treff helt. Tak 60 % |
| Livstyv | 0 % | Andel av skaden du gjør som heler deg. Tak 5 % av maks liv per sekund |
| Skade | 0 % | Øker all skade |
| Angrepsfart | 0 % | Kortere tid mellom våpenangrep |
| Krit-sjanse | 5 % | Sjanse for kritisk treff |
| Krit-skade | 150 % | Skade ved kritisk treff |
| Område | 0 % | Større sveip, eksplosjoner og auraer |
| Varighet | 0 % | Lengre levetid på effekter, tårn og skyer |
| Prosjektiler | 0 | Ekstra prosjektiler på våpen som skyter |
| Prosjektilfart | 0 % | Raskere prosjektiler |
| Ferdighetshast | 0 % | Kortere nedkjøling på Q og E |
| Bevegelsesfart | 0 % | Raskere løp |
| Plukkeradius | 2,5 m | Hvor langt unna XP og gull trekkes inn |
| Hell | 0 | Bedre sjeldenhet på tilbud. Sjanse for fjerde kort = Hell / (Hell + 100) |
| Grådighet | 0 % | Mer gull |
| Lærdom | 0 % | Mer XP |
| Forbannelse | 0 % | Flere og seigere fiender, og dermed mer bytte |
| Følgeskade | 0 % | Skade fra følgesvenner og byggverk |
| Gjenoppliving | 0 | Ekstra liv. Gjenoppstår med 50 % liv og en sjokkbølge |

---

## 9. Helter

Åtte helter. Åsa og Eirik er åpne fra start. Hver helt har et startvåpen, et særtrekk med fordel og ulempe, to ferdigheter (Q og E) og en ultimat (R). Ferdighetsskade oppgis i prosent av en grunnverdi som er 20 × (1 + Skade) × (1 + 0,04 × nivå).

Utseende: stiliserte lavpoly-figurer, ca. 1,8 m høye, bygget av enkle former. Hver helt skal kunne kjennes igjen på silhuett og hovedfarge alene.

### Åsa Skjoldmøy (åpen fra start)

- **Utseende:** Bred og stødig. Rundt skjold med jernbule på venstre arm, langsverd, rød kappe, flettet lyst hår, hjelm uten horn. Hovedfarge rød.
- **Rolle:** Nærkamp og tank. Tilgivende for nybegynnere.
- **Tall:** Liv 130, Rustning 2, fart 5,8 m/s.
- **Startvåpen:** Langsverd.
- **Særtrekk, Skjoldmur:** Hvert 8. sekund blokkerer skjoldet ett treff helt. Ulempe: −10 % Angrepsfart.
- **Q, Skjoldstøt** (8 s): Stormer 6 m frem. 150 % skade, kraftig tilbakeslag og 1,5 s lamming på alt hun treffer.
- **E, Hærrop** (14 s): Fiender innen 8 m bremses 40 % i 4 s. Åsa får +20 Rustning like lenge.
- **R, Valkyriens dom:** Hopper høyt og slår ned der pekeren er (inntil 12 m). 600 % skade i 9 m radius. Usårbar i lufta.

### Eirik Ravnskytte (åpen fra start)

- **Utseende:** Slank, hette og grønn kappe, bue og kogger, ravnefjær i hetta. Hovedfarge grønn.
- **Rolle:** Avstand og presisjon.
- **Tall:** Liv 90, fart 6,3 m/s, +10 % Krit-sjanse.
- **Startvåpen:** Jaktbue.
- **Særtrekk, Falkeblikk:** +25 % skade mot fiender mer enn 10 m unna. Ulempe: −15 % skade mot fiender nærmere enn 4 m.
- **Q, Pileregn** (9 s): Velger et område på 5 m radius. 8 nedslag à 40 % over 2 s.
- **E, Bakoverhopp** (7 s): Ruller 7 m bakover og legger en fotangel som bremser 60 % i 3 s.
- **R, Ravnestorm:** 12 ravner jager fiender i 6 s. Hvert hakk gjør 120 % og gir Merke.

### Sigrun Runemester

- **Utseende:** Høy og smal, lang blå kappe med lysende runer, stav med iskrystall, hvitt hår. Hovedfarge isblå.
- **Rolle:** Områdeskade og nedkjøling.
- **Tall:** Liv 80, fart 6,0 m/s, +20 % Område.
- **Startvåpen:** Isbolt.
- **Særtrekk, Overlading:** Å bruke Q eller E nullstiller nedkjølingen på alle våpen. Ulempe: −20 maks liv (allerede regnet inn).
- **Q, Frostnova** (10 s): 200 % frostskade i 7 m radius. Fryser vanlige fiender i 2 s.
- **E, Blink** (6 s): Teleporterer inntil 9 m til pekeren. Eksplosjon på 120 % der hun forsvinner fra.
- **R, Fimbulrune:** Tegner en rune på 12 m radius i 8 s. Fiender inni bremses 50 % og tar 80 % skade hvert 0,5 s. Sigruns våpen angriper 50 % raskere mens hun står i runen.
- **Låses opp:** Nå nivå 20 i ett run.

### Bjørn Berserk

- **Utseende:** Diger, bar overkropp med bjørnefell over skuldrene, tveegget øks, rødt skjegg, arr. Hovedfarge brun og blodrød.
- **Rolle:** Risiko og belønning i nærkamp.
- **Tall:** Liv 110, fart 6,0 m/s.
- **Startvåpen:** Tveegget øks.
- **Særtrekk, Blodrus:** +1 % Skade og +0,5 % Angrepsfart for hver prosent liv han mangler (tak +60 % og +30 %). Ulempe: all helbredelse virker 30 % dårligere.
- **Q, Raseri** (12 s): Ofrer 15 % av nåværende liv. +40 % Angrepsfart og +10 % Livstyv i 6 s.
- **E, Bjørnesprang** (8 s): Hopper 8 m. 180 % skade i 4 m radius ved landing.
- **R, Bersærkergang:** I 8 s kan han ikke dø (liv stopper på 1), +100 % Skade, +30 % fart. Etterpå heles 20 % av skaden han gjorde, inntil 50 % av maks liv.
- **Låses opp:** Beseir Angerboda.

### Ylva Vargtemmer

- **Utseende:** Liten og kvikk, grå ulvepels som hette, to korte spyd, alltid to varger ved siden. Hovedfarge grå og gul.
- **Rolle:** Følgesvenner.
- **Tall:** Liv 95, fart 6,2 m/s, +30 % Følgeskade.
- **Startvåpen:** Vargflokk (starter med to varger i stedet for én).
- **Særtrekk, Flokk:** Følgesvenner gjenoppstår på 4 s i stedet for 8. Ulempe: −25 % skade på alle våpen som ikke er i klassen Følge.
- **Q, Jaktrop** (10 s): Følgesvenner angriper dobbelt så raskt i 5 s. Ylva får +20 % fart.
- **E, Fotangel** (3 ladninger, 6 s per ladning): Legger en felle som binder en fiende i 3 s og gir Blødning.
- **R, Fenrisunge:** Kaller en kjempevarg i 12 s. Bittene gjør 400 % og treffer alt foran den.
- **Låses opp:** Finn buret hennes i Jernskogen og knus det. Buret dukker opp fra og med det tredje runnet.

### Tyra Seidkone

- **Utseende:** Krokrygget, mørk lilla kappe, stav med dyreskalle, bjeller og bein i beltet, øyne som lyser grønt. Hovedfarge lilla og giftgrønn.
- **Rolle:** Statuseffekter og skade over tid.
- **Tall:** Liv 85, fart 6,0 m/s.
- **Startvåpen:** Gandrøyk.
- **Særtrekk, Seid:** Statuseffektene hennes varer 50 % lenger og tikker 20 % raskere. Ulempe: −15 % skade på direkte treff.
- **Q, Forbannelse** (9 s): Kjegle på 8 m. Fiender tar +30 % skade fra alt i 6 s.
- **E, Åndeferd** (11 s): Blir ånd i 1,5 s. Usårbar, går gjennom fiender, og hver hun passerer får 3 lag Gift.
- **R, Nornenes vev:** Binder inntil 30 fiender innen 12 m sammen i 8 s. 60 % av skaden én tar, deles på alle.
- **Låses opp:** Beseir Bergelme.

### Torgrim Smed

- **Utseende:** Kort og bred, lærforkle, stor slegge, glødende tang i beltet, sotete skjegg med jernringer. Hovedfarge oransje og jerngrå.
- **Rolle:** Byggverk og kontroll av området.
- **Tall:** Liv 105, fart 5,6 m/s, Rustning 3.
- **Startvåpen:** Ballista.
- **Særtrekk, Smikunst:** Byggverk gjør +40 % skade, og butikken i leiren har én vare ekstra. Ulempe: −20 % Angrepsfart på alle våpen som ikke er i klassen Felle.
- **Q, Reis tårn** (8 s): Setter opp en ekstra ballista i 12 s (inntil 2 fra denne ferdigheten).
- **E, Glødejern** (10 s): Kaster smeltet jern. Pøl på 5 m i 6 s som gir Brann og bremser 30 %.
- **R, Storsmia:** Slipper en ambolt som står i 10 s. Sjokkbølge på 150 % hvert sekund, og alle byggverk angriper 50 % raskere.
- **Låses opp:** Bruk 2000 gull i leirbutikken til sammen.

### Hrafn Skyggeganger

- **Utseende:** Tynn, helt i svart med ravnemaske, to dolker, kappe som flagrer som vinger. Hovedfarge svart med lilla glimt.
- **Rolle:** Fart og krit. Vanskeligst å spille.
- **Tall:** Liv 75, fart 7,0 m/s, to dash-ladninger.
- **Startvåpen:** Kastekniver.
- **Særtrekk, Bakhold:** I 3 s etter et dash har han +50 % Krit-sjanse, og hvert kritisk treff korter dash-nedkjølingen med 0,3 s. Ulempe: Rustning virker bare halvt på ham.
- **Q, Skyggesteg** (7 s): Farer 10 m i en linje. 220 % skade på alt i veien. Et drap nullstiller nedkjølingen.
- **E, Røykteppe** (12 s): Røyk på 6 m i 4 s. Fiender inni mister målet. Hrafn får +30 % Unnvikelse.
- **R, Tusen kutt:** Usårbar i 3 s mens han teleporterer mellom inntil 20 fiender og gjør 150 % på hver.
- **Låses opp:** Beseir en rikeboss og bli truffet høyst tre ganger i kampen.

---

## 10. Våpen, passiver og evolusjoner

### Regler

- Inntil 6 våpen og 6 passiver. Startvåpenet tar én plass.
- Våpen har 7 nivåer. Passiver har 5.
- Våpen angriper av seg selv. Noen bruker sikteretningen, noen velger mål selv.
- Hvert våpen tilhører én klasse og har ett element.
- **Evolusjon:** Når et våpen er på nivå 7 og spilleren eier partnerpassiven på minst nivå 3, blir våpenet til sin evolusjon neste gang spilleren åpner en høvdingkiste eller bosskiste. Evolusjonen tar samme plass. Kortet for et våpen viser alltid ikonet til partnerpassiven, og omvendt. Er partneren låst, viser kortet hvilken saga som låser den opp.
- 11 våpen og 10 passiver er åpne fra start. Åpne våpen: Langsverd, Tveegget øks, Jaktbue, Kastekniver, Isbolt, Lynrune, Ildkrans, Solrune, Ravner, Vargflokk og Bjørnesaks. En helt har alltid sitt eget startvåpen, også om det ellers er låst. Resten låses opp gjennom sagaveggen (del 15).

### Klassebonus

Bonusen avhenger av hvor mange utrustede våpen som har samme klasse.

| Klasse | 2 våpen | 3 våpen | 4 våpen |
|---|---|---|---|
| Blad | +6 % Skade, +1 % Livstyv | +14 %, +2 % | +25 %, +4 % |
| Skudd | +8 % Prosjektilfart, +5 % Krit-sjanse | +18 %, +10 % | +30 %, +18 % |
| Rune | +8 % Område, +4 % Ferdighetshast | +16 %, +8 % | +28 %, +14 % |
| Følge | +15 % Følgeskade | +35 % | +60 % og én ekstra følgesvenn på hvert Følge-våpen |
| Felle | +15 % Varighet, statuseffekter +10 % skade | +30 %, +20 % | +50 %, +35 % |

### Våpen

Skade er per treff på nivå 1. «Ned.» er nedkjøling i sekunder. «Proc» er proc-koeffisienten.

| # | Våpen | Klasse | Element | Slik virker det | Skade | Ned. | Proc |
|---|---|---|---|---|---|---|---|
| 1 | Langsverd | Blad | Fysisk | Sveip i 120° bue foran spilleren i sikteretningen, 3,2 m. Treffer alle | 16 | 1,1 | 1,0 |
| 2 | Tveegget øks | Blad | Fysisk | Virvel rundt spilleren, 2,6 m radius, 3 treff over 0,6 s | 7 | 2,2 | 0,5 |
| 3 | Spyd | Blad | Fysisk | Støt i sikteretningen, 5,5 m langt og 0,8 m bredt. Går gjennom alle, tilbakeslag | 22 | 1,4 | 1,0 |
| 4 | Krigshammer | Blad | Fysisk | Slår ned på nærmeste fiende innen 5 m. Sirkel på 2,8 m, bremser 30 % i 1,5 s | 30 | 2,6 | 1,0 |
| 5 | Jaktbue | Skudd | Fysisk | Pil mot nærmeste fiende, 16 m, går gjennom én | 12 | 0,8 | 1,0 |
| 6 | Kastekniver | Skudd | Fysisk | Tre kniver i vifte i sikteretningen, 10 m | 7 | 0,9 | 0,6 |
| 7 | Kasteøks | Skudd | Fysisk | Flyr 9 m ut i en bue og tilbake. Treffer alle begge veier | 18 | 1,8 | 0,8 |
| 8 | Armbrøst | Skudd | Fysisk | Tung bolt mot fienden med mest liv innen 18 m. Går gjennom alt, stort tilbakeslag | 45 | 2,8 | 1,5 |
| 9 | Isbolt | Rune | Frost | To isbolter mot tilfeldige fiender innen 12 m. Gir Frost | 10 | 1,2 | 0,8 |
| 10 | Lynrune | Rune | Lyn | Lyn slår ned på en tilfeldig fiende innen 14 m og hopper til to til (−20 % per hopp) | 20 | 2,0 | 0,7 |
| 11 | Ildkrans | Rune | Ild | To ildkuler kretser 3 m fra spilleren i 3 s, deretter 2,5 s pause | 8 | – | 0,4 |
| 12 | Solrune | Rune | Ild | Aura på 3 m rundt spilleren. Skader hvert 0,5 s | 4 | – | 0,2 |
| 13 | Ravner | Følge | Skygge | To ravner flyr ut og hakker fiender innen 14 m, ett hakk i sekundet. Plukker opp XP de flyr over | 9 | – | 0,5 |
| 14 | Vargflokk | Følge | Fysisk | Én varg som biter, ett bitt i sekundet. Kan slås ut i 8 s | 14 | – | 0,6 |
| 15 | Draugvakt | Følge | Skygge | To åndekrigere står vakt 2,5 m fra spilleren og hugger det som kommer nær | 12 | 1,2 | 0,6 |
| 16 | Huldrelys | Følge | Skygge | Et lys svever ved spilleren, søker en fiende hvert 2,5 s og eksploderer i 2,2 m | 24 | 2,5 | 0,8 |
| 17 | Bjørnesaks | Felle | Fysisk | Legger en saks bak spilleren hvert 2,5 s (inntil 5). Første fiende tar skade og sitter fast i 1,5 s | 35 | 2,5 | 1,0 |
| 18 | Tjæregryte | Felle | Ild | Kastes mot tetteste gruppe innen 12 m. Eksplosjon på 2,5 m og brennende pøl i 3 s | 20 | 3,0 | 0,8 |
| 19 | Gandrøyk | Felle | Gift | Giftsky på 3 m ved en tilfeldig fiende innen 10 m i 4 s. Ett lag Gift hvert 0,5 s | – | 3,5 | 0,3 |
| 20 | Ballista | Felle | Fysisk | Setter opp et tårn hvert 8. s (inntil 2, levetid 12 s). Skyter hvert 0,7 s, 14 m rekkevidde | 10 | 8,0 | 0,5 |

### Nivåer

| Våpen | Nivå 2 | Nivå 3 | Nivå 4 | Nivå 5 | Nivå 6 | Nivå 7 |
|---|---|---|---|---|---|---|
| Langsverd | +4 skade | +20 % område | +5 skade, −0,1 s | Sveiper også bak annenhver gang | +6 skade | +25 % område, hvert tredje sveip er kritisk |
| Tveegget øks | +2 skade | +15 % område | +1 treff | −0,3 s | +3 skade | +1 treff, +15 % område |
| Spyd | +5 skade | +1 m | Dobbeltstøt (andre gjør 60 %) | +6 skade | −0,2 s | +8 skade, +20 % krit-sjanse |
| Krigshammer | +8 skade | +20 % område | −0,3 s | Lammer 0,6 s (ikke bosser) | +10 skade | Dobbelt slag, det andre 50 % større |
| Jaktbue | +3 skade | +1 pil | Går gjennom én til | −0,1 s | +1 pil | +4 skade, piler spretter til ett nytt mål |
| Kastekniver | +1 kniv | +2 skade | Går gjennom én | +1 kniv | −0,15 s | +2 kniver, 15 % sjanse for Blødning |
| Kasteøks | +5 skade | +1 øks | +20 % størrelse | −0,2 s | +6 skade | +1 øks, andre treff på samme fiende +50 % |
| Armbrøst | +12 skade | −0,3 s | +15 % krit-sjanse | +15 skade | Bolten eksploderer ved første treff (2 m, 50 %) | +20 skade, +50 % krit-skade |
| Isbolt | +3 skade | +1 bolt | Splintres i tre skår (40 %) | +3 skade | +1 bolt | −0,2 s, Frost varer 50 % lenger |
| Lynrune | +1 nedslag | +5 skade | +2 hopp | +1 nedslag | +6 skade | +1 nedslag, gir Sjokk |
| Ildkrans | +1 kule | +2 skade | +0,5 m radius, +0,5 s | +1 kule | +3 skade, 10 % Brann | +1 kule, pausen kortes med 1 s |
| Solrune | +1 skade | +20 % område | +1,5 skade, fiender i auraen −10 % fart | +20 % område | +2 skade | +2 skade, fiender i auraen gjør 10 % mindre skade |
| Ravner | +1 ravn | +3 skade | 10 % sjanse for Merke | +1 ravn | +4 skade, +30 % fart | +1 ravn, henter også gull og gjenstander |
| Vargflokk | +4 skade | +1 varg | 20 % sjanse for Blødning | +5 skade, +20 % liv på vargene | +1 varg | +10 % skade per varg |
| Draugvakt | +1 vakt | +3 skade | Hver vakt stopper ett fiendeprosjektil hvert 4. s | +1 vakt | +4 skade | +1 vakt, hugg gir tilbakeslag |
| Huldrelys | +1 lys | +6 skade | +25 % radius | +1 lys | −0,4 s | +1 lys, etterlater skyggepøl i 2 s |
| Bjørnesaks | +10 skade | +2 sakser, −0,3 s | Treffer alle innen 1,5 m | +12 skade, gir Blødning | +3 sakser | Saksa spennes på nytt én gang |
| Tjæregryte | +6 skade | +20 % område | +1 gryte | Pølen varer 1,5 s lenger | +8 skade | +1 gryte, pøler bremser 30 % |
| Gandrøyk | +1 sky | +20 % område | +1 s | +1 sky | Gift tikker 25 % raskere | +1 sky, skyen følger nærmeste fiende sakte |
| Ballista | +3 skade | +4 s levetid | +1 tårn | Bolter går gjennom to | +4 skade, −0,1 s mellom skudd | +1 tårn, tårn eksploderer når de går ut (150 %, 3 m) |

### Passiver

| Passiv | Per nivå | Åpen fra start |
|---|---|---|
| Jernvilje | +3 Rustning | Ja |
| Blodhorn | +1,2 % Livstyv | Ja |
| Ørneøye | +5 % Krit-sjanse | Ja |
| Megingjord | +8 % Skade | Ja |
| Fjærham | +10 % Prosjektilfart, +3 % Bevegelsesfart | Ja |
| Brynestein | +7 % Angrepsfart | Ja |
| Vidsyn | +9 % Område | Ja |
| Seigrune | +10 % Varighet | Ja |
| Eikehjerte | +18 maks liv, og heler like mye | Ja |
| Lodestein | +25 % Plukkeradius | Ja |
| Tvillingrune | +1 Prosjektil på nivå 1, 3 og 5. +6 % Skade på nivå 2 og 4 | Nei |
| Iduns eple | +0,4 liv per sekund, +4 % helbredelse | Nei |
| Draupne | +10 % Grådighet, +5 Hell | Nei |
| Mimes brønn | +7 % Lærdom | Nei |
| Hermods sko | +5 % Bevegelsesfart, −4 % dash-nedkjøling | Nei |
| Hels merke | +8 % Forbannelse, +5 % Skade | Nei |

### Evolusjoner

| Våpen | + Passiv | = Evolusjon | Hva som endres |
|---|---|---|---|
| Langsverd | Jernvilje | Gram | Sveiper hele veien rundt og sender en sverdbølge 10 m i sikteretningen (70 %, går gjennom alt). +50 % skade |
| Tveegget øks | Blodhorn | Blodørn | Virvelen stopper aldri (treff hvert 0,25 s), +30 % radius. Hvert drap heler 1 liv, inntil 10 per sekund |
| Spyd | Ørneøye | Gungne | Kastes 14 m, styrer mot tetteste gruppe og kommer tilbake. Alle treff gir Merke |
| Krigshammer | Megingjord | Mjølne-ekko | Hvert slag kaller tre lyn (100 %) på tilfeldige fiender innen 10 m. Gir Sjokk |
| Jaktbue | Fjærham | Stormbue | Salver på fem piler i vifte hvert 0,5 s. Hver fjerde salve er et pileregn på tetteste gruppe |
| Kastekniver | Brynestein | Tusenegg | Jevn strøm på 12 kniver i sekundet i sikteretningen (60 % hver). Kritiske treff gir Blødning |
| Kasteøks | Hermods sko | Valravn | Øksene kretser 5 m fra spilleren i 3 s før de vender hjem. +2 % skade per prosent ekstra Bevegelsesfart |
| Armbrøst | Draupne | Dvergeskyts | Tre bolter på rad. Drap med bolten gir 2 gull. +100 % skade mot eliter, høvdinger og bosser |
| Isbolt | Mimes brønn | Hrimspyd | Boltene blir isspyd som går gjennom alt. Frosne fiender tar tredobbel skade og knuses i skår |
| Lynrune | Tvillingrune | Tors vrede | En tordensky følger spilleren (8 m) med seks nedslag i sekundet. Hvert 5. s et storlyn (500 %) på fienden med mest liv |
| Ildkrans | Seigrune | Surts krone | Stopper aldri. To ringer (3 m og 5,5 m) som går hver sin vei. Alle treff gir Brann |
| Solrune | Iduns eple | Balders glød | Heler 0,3 % av maks liv per fiende i auraen per sekund (tak 3 %). Pulserer hvert 4. s for 300 % og blender |
| Ravner | Lodestein | Odins øyne | To kjemperavner. Hugin stuper for 400 % hvert 3. s. Munin trekker inn all XP innen 25 m hvert 10. s og gir Merke til alt den passerer |
| Vargflokk | Blodhorn | Fenrisbarn | Kjempevarger som ikke kan slås ut. Bittene treffer alt foran dem og heler spilleren 2 % av skaden |
| Draugvakt | Eikehjerte | Einherjer | Seks gylne krigere som går ut og kjemper selv (inntil 10 m unna). Skjoldene stopper prosjektiler. +100 % skade |
| Huldrelys | Hels merke | Villjakt | Hvert 6. s rir en åndejakt over skjermen gjennom tetteste gruppe (4 m bred, 350 %). Lysene blir værende |
| Bjørnesaks | Seigrune | Jernskog | Saksene blir piggfelt på 3 m som varer 6 s (40 % hvert 0,5 s, bremser 40 %) |
| Tjæregryte | Vidsyn | Muspelbrann | Grytene deler seg i tre ved nedslag. Pølene varer 10 s og vokser sammen |
| Gandrøyk | Vidsyn | Nidånde | Skyene trekkes mot spilleren og blir en fast giftring på 6 m. Fiender som dør av Gift, etterlater en ny sky |
| Ballista | Jernvilje | Jernregn | Tårnene blir stående (inntil 3) og flytter seg etter spilleren. Skyter tre bolter om gangen. +5 Rustning per tårn |

### Level-up

- Spillet stopper, og tre kort vises. Sjansen for et fjerde kort er Hell / (Hell + 100).
- Kortene trekkes blant oppgraderinger til det spilleren eier, og nye våpen og passiver hvis det er ledig plass.
- Minst ett kort er en oppgradering av noe spilleren eier, hvis det finnes. Minst ett er noe nytt så lenge det er ledig plass. Samme ting vises aldri to ganger.
- Hvert kort viser ikon, navn, «Ny» eller «Nivå 3 → 4», nøyaktig hva som endres, klasse og element, og ikonet til evolusjonspartneren.
- **Bytt** trekker nye kort. **Hopp over** gir 25 % av XP-en tilbake. **Forvis** fjerner noe fra resten av runnet. Antall bruk kommer fra permanente oppgraderinger.
- Når alt er på maks: velg mellom 25 gull og 20 % liv.
- Valg med tastene 1–4, mus, kontroller eller berøring. Spilleren er usårbar i 0,5 s etterpå.

---

## 11. Gjenstander og gudegaver

### Gjenstander

Gjenstander kommer fra kister, butikken og helligdommer. De tar ingen plass og kan stables fritt. Fire grader: Vanlig (grå), Uvanlig (grønn), Legendarisk (gull) og Forbannet (lilla). 30 er åpne fra start. Resten låses opp på sagaveggen. «×proc» betyr at sjansen ganges med våpenets proc-koeffisient.

**Vanlige (20)**

| Gjenstand | Virkning | Per ekstra |
|---|---|---|
| Bryneolje | +8 % Skade | +8 % |
| Ulvetann | +6 % Angrepsfart | +6 % |
| Harefot | +5 % Bevegelsesfart | +5 % |
| Tørket kjøtt | +15 maks liv | +15 |
| Urtepose | +0,5 liv per sekund | +0,5 |
| Jernnagler | +2 Rustning | +2 |
| Skarp flint | +4 % Krit-sjanse | +4 % |
| Blodigle | 8 % sjanse ×proc for Blødning | +8 % |
| Trollhår | 10 % sjanse for å blokkere et treff helt | Hyperbolsk, a = 0,10 |
| Magnetnål | +20 % Plukkeradius | +20 % |
| Lykkemynt | +8 Hell | +8 |
| Pung | +10 % Grådighet | +10 % |
| Runepinne | +6 % Lærdom | +6 % |
| Glødekull | 10 % sjanse ×proc for Brann | +10 % |
| Rimkrystall | 10 % sjanse ×proc for Frost | +10 % |
| Tordenkile | Hvert tiende treff slår lyn: 60 % skade på tre fiender | +60 % skade |
| Krigstromme | Hvert drap gir +1 % Skade i 5 s, inntil 10 lag | +5 lag |
| Mjødflaske | Helsedrikker heler 25 % mer | +25 % |
| Piggskjold | Fiender som treffer deg, tar 12 skade × F | +12 |
| Stormkappe | −8 % dash-nedkjøling | Hyperbolsk, a = 0,08 |

**Uvanlige (14)**

| Gjenstand | Virkning | Per ekstra |
|---|---|---|
| Hornsplint | −10 % nedkjøling på Q og E | Hyperbolsk, a = 0,10 |
| Kjedebrynje | +6 Rustning, −2 % Bevegelsesfart | Samme |
| Dobbeltsåle | Ett ekstra hopp i lufta | +1, tak 3 |
| Varulvpels | Under 40 % liv: +25 % Angrepsfart og +15 % fart | +15 % og +10 % |
| Sprengrune | 10 % sjanse for at en drept fiende eksploderer (100 %, 3 m) | +50 % skade |
| Speilskår | 10 % sjanse for at et skytevåpen fyrer to ganger | +10 % |
| Blodbeger | Hvert drap heler 1 liv, inntil 30 per sekund | +1 |
| Vettelykt | XP-skår har 3 % sjanse for å gi 5 gull | +3 % |
| Hevnrune | Når du tar skade: sjokkbølge på 150 % i 5 m. 10 s nedkjøling | −1 s, minst 4 s |
| Jotunblod | +12 % skade mot eliter, høvdinger og bosser | +12 % |
| Nornespole | Ett ekstra Bytt per rike | +1 |
| Sølvbjelle | Følgesvenner: +20 % skade og +10 % angrepsfart | Samme |
| Fakkelolje | Statuseffekter gjør 20 % mer skade | +20 % |
| Skyggekappe | Usynlig i 1 s etter dash. Neste treff +50 % | +25 % |

**Legendariske (8)**

| Gjenstand | Virkning | Per ekstra |
|---|---|---|
| Brisingamen | Alle gudegaver tilbys én sjeldenhetsgrad høyere | +10 % virkning på gudegaver |
| Skidbladners seil | Én ekstra dash-ladning. Dash etterlater vind som gjør 80 % per sekund i 2 s | +1 ladning |
| Mimes hode | Alltid fire kort ved level-up. Ett ekstra Forvis per rike | +1 Forvis |
| Tyrfing | +40 % Skade. Hvert 20. s mister du 5 % av maks liv (kan ikke drepe) | +30 % Skade |
| Ravnekappe | Ultimaten lades 50 % raskere. Når den brukes, angriper alle våpen med en gang | +25 % |
| Gleipne | Fiender innen 6 m er 30 % tregere (eliter 15 %) | +2 m |
| Yggdrasils frø | Én Gjenoppliving. Brukes opp | +1 |
| Sleipnes sko | +20 % Bevegelsesfart. +1 % Skade per prosent ekstra fart | +10 % fart |

**Forbannede (6)** fås bare gjennom Lokes veddemål.

| Gjenstand | Gevinst | Pris |
|---|---|---|
| Lokes maske | +60 % Skade | −40 % maks liv |
| Fimbulurt | +100 % Lærdom | Fiender er 25 % raskere |
| Fåvnes gull | +100 % Grådighet | Du mister 10 % av gullet hver gang du blir truffet |
| Nidstang | Eliter kommer tre ganger så ofte og slipper alltid en gjenstand | Fiender har +50 % liv |
| Blodsed | +8 % Livstyv, og hvert drap heler 2 liv | Ingen regenerering, ingen helsedrikker |
| Lokes terning | Ett ekstra kort ved level-up | Ved hver level-up byttes én tilfeldig gjenstand ut med en annen av samme grad |

### Gudegaver

Gudegaver endrer hvordan helten virker. De kommer fra gudealtere i rikene, fra rikebosser og fra volven i leiren. Ved et alter velger spilleren én av tre gaver fra den guden.

Fem plasser, én gave i hver: **Våpen** (gjelder alle våpentreff), **Dash**, **Ferdighet** (gjelder Q og E), **Ultimat** og **Velsignelse** (passiv). En ny gave i en opptatt plass erstatter den gamle. Guder tilbyr helst gaver til tomme plasser.

Sjeldenhetsgrad bestemmer styrken på hovedtallet: Vanlig ×1,0, Sjelden ×1,25, Episk ×1,5, Heroisk ×2,0. Grunnsjanser 70 / 22 / 7 / 1 %, forskjøvet oppover av Hell. **Mjød** (fra kister og butikk) hever en valgt gave ett nivå: +40 % første gang, deretter +30 %, +20 %, +10 %.

| Gud | Tema | Våpen | Dash | Ferdighet | Ultimat | Velsignelse |
|---|---|---|---|---|---|---|
| **Odin** | Merke og krit | **Odins blikk:** 15 % sjanse ×proc for Merke | **Ravneflukt:** dash slipper to ravner som angriper i 4 s (100 %) | **Runevisdom:** Q og E gir +15 % Krit-sjanse i 4 s | **Allfaders dom:** alle som treffes, får Merke og tar garantert krit i 6 s | **Lidskjalv:** +10 % Lærdom, og alle kister og altere vises på minikartet |
| **Tor** | Lyn og Sjokk | **Tordenslag:** 12 % sjanse ×proc for lynnedslag (80 %) som gir Sjokk | **Lynsteg:** dash etterlater et lynspor i 1,5 s (60 % hvert 0,25 s) | **Statisk ladning:** Q og E sender kjedelyn (120 %) til fem mål | **Tordenvær:** tre lyn i sekundet innen 12 m under ultimaten og 5 s etter (150 %) | **Styrkebelte:** +12 % Skade, +15 % tilbakeslag |
| **Frøya** | Liv, sjarm og gull | **Hjertestikk:** 6 % sjanse ×proc for å sjarmere en vanlig fiende i 4 s | **Falkeham:** dash heler 2 % av maks liv (høyst hvert 3. s) og gir +20 % fart i 1,5 s | **Folkvangs gave:** Q og E gir et skjold på 8 % av maks liv i 5 s | **Valkyrjekall:** heler 25 % av maks liv, vekker følgesvenner og sjarmerer vanlige fiender innen 8 m | **Brisings glans:** +20 % Grådighet, +10 Hell |
| **Balder** | Lys og Brann | **Solbrann:** 15 % sjanse ×proc for Brann | **Lysglimt:** dash blender fiender innen 4 m i 1,5 s og gir Brann | **Glød:** Q og E etterlater et brennende felt på 4 m i 4 s (50 % hvert 0,5 s) | **Daggry:** en lyssøyle følger spilleren i 6 s (200 % per sekund, 5 m) | **Misteltein:** usårbar 0,5 s lenger etter treff, +0,5 liv per sekund |
| **Skade** | Frost og jakt | **Rimbitt:** 15 % sjanse ×proc for Frost | **Skispor:** dash etterlater en isstripe som bremser 50 % i 3 s | **Vinterjakt:** Q og E gjør +40 % skade mot fiender med Frost | **Fimbulpust:** fryser vanlige fiender innen 10 m i 3 s (bosser −40 % fart) | **Fjellro:** +8 Rustning, og frosne fiender tar +25 % skade |
| **Hel** | Gift og død | **Råte:** 15 % sjanse ×proc for to lag Gift | **Gjenferdssteg:** alle du dasher gjennom, får tre lag Gift | **Dødsmerke:** fiender truffet av Q og E tar +20 % fra Gift, Blødning og Brann i 6 s | **Naglfar:** fiender som dør under ultimaten, reiser seg som skygger (inntil 12, 10 s) | **Halvt levende:** +3 % Livstyv, og +15 % Skade under halvt liv |

**Legendariske gudegaver** tilbys bare når spilleren har minst to andre gaver fra samme gud. De tar ingen plass.

| Gud | Legendarisk gave |
|---|---|
| Odin | **Gungnes ed:** kritiske treff på fiender med Merke dreper dem under 15 % liv. Bosser tar i stedet +30 % |
| Tor | **Mjølners retur:** hvert 6. s kastes en hammer som går gjennom alt og kommer tilbake (400 %) |
| Frøya | **Sessrumne:** første dødelige treff i hvert rike heler deg i stedet 40 %, og fiender innen 10 m sjarmeres i 5 s |
| Balder | **Balders bål:** fiender som dør mens de brenner, sprer Brann til alle innen 4 m. Brann har ingen grense for lag |
| Skade | **Isbre:** frosne fiender som dør, knuses og gjør 20 % av sitt maks liv som frostskade i 4 m |
| Hel | **Helheims port:** Gift har ingen grense for lag. Fiender som dør av Gift, gir halvparten av lagene videre til nærmeste fiende |

**Duo-gaver** tilbys når spilleren har minst én gave fra begge gudene.

| Guder | Duo-gave |
|---|---|
| Odin + Tor | **Ravnelyn:** alt lyn gir Merke |
| Tor + Skade | **Tordenis:** Sjokk på en frossen fiende knuser den (300 % i 3 m) |
| Balder + Skade | **Damp:** Brann på en fiende med Frost gir en dampeksplosjon (200 %, 3 m) og fjerner begge |
| Frøya + Hel | **Liv og død:** helbredelse over maks liv blir til skjold, inntil 30 % |
| Odin + Hel | **Valfader:** fiender med Merke som dør, gir dobbel ultimat-ladning og har 10 % sjanse for å reise seg som skygge |
| Balder + Frøya | **Vårsol:** når du heles, får fiender innen 5 m Brann. Drap på brennende fiender heler 1 liv |

---

## 12. Fiender

### Lesbarhet

Dette er regler, ikke forslag. De er grunnen til at spillet er rettferdig.

- Alle fiendeangrep som gjør mer enn berøringsskade, har et varsel på bakken i minst 0,6 s: en rød form som fylles før angrepet treffer.
- Fiendeprosjektiler har én fast farge (sterk magenta med lys kjerne) som ikke brukes til noe annet. Fargen kan byttes i innstillingene.
- Spillerens egne effekter tegnes med lavere dekkevne enn fiendenes, og dekkevnen kan stilles ned til 30 %.
- Spilleren har alltid en lys ring under seg.
- Eliter er 30 % større og har en farget glød etter affiks.
- Farlige fiender (sprengere, skyttere, støtte) har en egen silhuett og farge som skiller seg fra svermen.

### Atferdstyper

| Type | Atferd |
|---|---|
| Sverm | Går mot spilleren. Lite liv, mange |
| Løper | Rask, lite liv. Kommer i klynger |
| Lader | Stopper, varsler en linje, stormer frem |
| Skytter | Holder avstand og skyter |
| Sprenger | Løper mot spilleren, varsler og eksploderer |
| Kaster | Holder avstand og kaster ting som lander i varslede sirkler |
| Tank | Treg, mye liv, tunge varslede angrep |
| Støtte | Holder seg bak og styrker andre. Bør drepes først |
| Splitter | Deler seg når den dør |
| Graver | Beveger seg under bakken og dukker opp med varsel |
| Flyger | Bryr seg ikke om terreng og høyde |
| Føder | Lager nye fiender til den dør |

### Fiender per rike

Liv og skade er grunnverdier før F. Fart i m/s. «Først» er når typen begynner å komme, målt fra rikets start.

**Jernskogen**

| Fiende | Type | Liv | Fart | Skade | XP | Først | Særtrekk |
|---|---|---|---|---|---|---|---|
| Myling | Sverm | 8 | 3,6 | 6 | 1 | 0:00 | Små og bleke. Kommer i klynger på 8–12 |
| Draug | Sverm | 18 | 3,0 | 9 | 2 | 0:30 | Standardfienden. Rustne våpen, blågrå hud |
| Jernvarg | Lader | 30 | 4,2 | 14 | 4 | 1:30 | Varsler 0,7 s, stormer 8 m i 11 m/s |
| Svartalv-skytte | Skytter | 22 | 3,2 | 12 | 4 | 2:30 | Holder 9–12 m. Pil hvert 2,5 s, 9 m/s |
| Råtesopp | Sprenger | 26 | 4,6 | 28 | 5 | 3:30 | Varsler 1,0 s, eksploderer i 3,5 m. Giftsky i 3 s |
| Skogtroll | Tank, kaster | 220 | 2,3 | 26 | 20 | 4:30 | Slag i kjegle (0,8 s varsel). Kaster stein hvert 5. s (3 m sirkel, 1,2 s varsel) |

**Nivlmyra**

| Fiende | Type | Liv | Fart | Skade | XP | Først | Særtrekk |
|---|---|---|---|---|---|---|---|
| Frostdraug | Sverm | 38 | 3,2 | 12 | 3 | 0:00 | Treff bremser spilleren 8 % i 2 s, inntil 3 lag |
| Isvette | Løper | 24 | 6,2 | 9 | 3 | 0:30 | Løper i sikksakk |
| Nøkk | Graver | 70 | 7,0 under isen | 24 | 7 | 1:30 | Kan ikke treffes under isen. Dukker opp med 1,0 s varsel (3 m) |
| Hrimheks | Støtte | 60 | 3,0 | – | 9 | 2:30 | Gir de seks nærmeste fiendene et isskjold hvert 8. s |
| Isgolem | Splitter | 160 | 2,6 | 22 | 8 | 3:30 | Blir til tre isskår (30 liv, fart 4,5) når den dør |
| Rimtusse | Tank | 420 | 2,2 | 30 | 28 | 4:30 | Frostpust i kjegle på 7 m (1,0 s varsel), 2 s, gir Frost |

**Muspelgropa**

| Fiende | Type | Liv | Fart | Skade | XP | Først | Særtrekk |
|---|---|---|---|---|---|---|---|
| Askeimp | Sverm | 60 | 3,6 | 14 | 4 | 0:00 | Små, svarte, med glødende øyne |
| Ildvette | Løper | 45 | 6,0 | 12 | 5 | 0:30 | Etterlater ildspor i 2 s |
| Sprengkull | Sprenger | 70 | 5,0 | 45 | 7 | 1:30 | 4 m eksplosjon, lavapøl i 4 s. Utløser andre Sprengkull i nærheten |
| Slaggkaster | Kaster | 110 | 2,8 | 26 | 10 | 2:30 | Holder 10–14 m. Tre lavakuler hvert 4. s (2,5 m sirkler, 1,1 s varsel) |
| Eldflue-sverm | Flyger | 28 | 5,2 | 8 | 2 | 3:30 | Bånd på 15 som feier over kartet i en rett linje |
| Muspelsønn | Tank | 700 | 2,4 | 38 | 40 | 4:30 | Slår i bakken: tre sjokkringer som vokser utover og må hoppes over |

**Nåstrand**

| Fiende | Type | Liv | Fart | Skade | XP | Først | Særtrekk |
|---|---|---|---|---|---|---|---|
| Beinrangel | Sverm | 55 | 3,4 | 13 | 4 | 0:00 | 25 % sjanse for å reise seg én gang med halvt liv. Ikke hvis den dør av Ild |
| Nåbiter | Løper | 50 | 6,4 | 11 | 5 | 0:30 | Hopper 6 m mot spilleren (0,5 s varsel) |
| Gjenferd | Flyger | 40 | 4,0 | 14 | 6 | 1:30 | Kan ikke skades i 1,5 s av hvert 4. s. Går gjennom vegger |
| Skyggeskytte | Skytter | 80 | 3,0 | 16 | 9 | 2:30 | Tre trege, målsøkende kuler hvert 4. s. Varer 4 s, kan dashes gjennom |
| Valkjøtt | Føder | 300 | 1,8 | 20 | 25 | 3:30 | Lager fire Beinrangler hvert 6. s, inntil 16 |
| Likvokter | Tank, støtte | 600 | 2,3 | 34 | 36 | 4:30 | Fiender innen 6 m tar 30 % mindre skade |

### Eliter

En elite er en vanlig fiende med fire ganger liv, 1,5 ganger skade, 30 % større, seks ganger XP og åtte ganger gull. 15 % sjanse for å slippe en helsedrikk. Hver elite har ett affiks:

| Affiks | Glød | Virkning |
|---|---|---|
| Brennende | Oransje | Etterlater ildspor. Treff gir spilleren Brann (3 per sekund i 3 s) |
| Rimkald | Lyseblå | Bremser spilleren 25 % innen 5 m. Isnova ved død som bremser 50 % i 2 s |
| Stormladd | Gul | Lyn slår ned der spilleren står hvert 5. s (1,0 s varsel) |
| Blodtørstig | Rød | +40 % fart. Heler 5 % når den treffer |
| Vokter | Hvit | Gir fire fiender i nærheten et skjold hvert 6. s |
| Speilet | Lilla | Lager to kopier med 25 % liv når den når halvt liv |

### Høvdinger

Kommer 3:00 i hvert rike og fra Kampsteiner. Slipper en høvdingkiste. Liv er grunnverdi × F.

| Rike | Høvding | Liv | Angrep |
|---|---|---|---|
| Jernskogen | Trollkongen Grim | 1500 | Kaster tre steiner på rad. Hopper og lander i en sirkel på 5 m |
| Nivlmyra | Nøkkemor | 2600 | Dykker og dukker opp under spilleren. Kaller tre Nøkker |
| Muspelgropa | Slaggfyrsten | 4200 | Regn av seks lavakuler. Én sjokkring |
| Nåstrand | Draugjarlen | 4200 | Sveiper med ljå i 180°. Reiser åtte Beinrangler |

### Rikebosser

Bossens liv bestemmes av plassen riket har i runnet, ikke av F: 9 000 på første plass, 30 000 på andre, 80 000 på tredje. Det ganges med gradfaktor og (1 + Forbannelse). Mål: 50–90 sekunders kamp. Hver boss presenteres med navn og én replikk, har egen musikk og en livsbar øverst på skjermen.

**Angerboda, Vargmor** (Jernskogen). En diger trollkvinne i ulvepels med klør av jern.

- **Fase 1 (100–60 %):** Vargkall: seks Jernvarger hvert 12. s. Klosveip: kjegle på 160°, 6 m, 0,8 s varsel. Sprang: hopper til spilleren, 5 m sirkel, 1,0 s varsel.
- **Fase 2 (under 60 %):** Blodmåne: arenaen mørkner, og tre vargskygger løper over den i varslede linjer (1,0 s). Alle angrep kommer 20 % raskere.

**Bergelme, den druknede** (Nivlmyra). En jotun av is og myrvann, halvt nedsunket.

- **Fase 1 (100–50 %):** Flodbølge: en vegg av vann går over arenaen med én åpning. Lave bølger kan hoppes over. Istapper: åtte sirkler faller ned (1,2 s varsel), gir Frost. Frostpust: sveiper 180° over 3 s.
- **Fase 2 (under 50 %):** Isen sprekker. Deler av gulvet blir vekselvis til kaldt vann som bremser 40 % og skader. Kaller to Hrimhekser hvert 20. s.

**Sinmara, Flammebruden** (Muspelgropa). Høy, i svart slagg med flammesverd og slør av ild.

- **Fase 1 (100–55 %):** Sverdkombo: tre slag på rad (kjegle, kjegle, sirkel), 0,6 s varsel hver. Ildregn: tolv sirkler over 4 s. Lavaringer: tre ringer som vokser utover og må hoppes over eller dashes gjennom.
- **Fase 2 (55–20 %):** Kanten av arenaen blir lava og krymper fra 26 m til 16 m radius. Flammesøyler: fire stråler som roterer sakte.
- **Fase 3 (under 20 %):** Alt går 25 % raskere.

**Garm, Helhunden** (Nåstrand). En svart kjempehund med brutte lenker og blodig bryst.

- **Fase 1 (100–50 %):** Utfall: tre dash på rad langs varslede linjer (0,5 s). Ul: bremser spilleren 30 % innen 10 m og kaller ti Beinrangler. Lenkesveip: lenkene roterer hele veien rundt i 14 m og må hoppes over.
- **Fase 2 (under 50 %):** Deler seg i tre skyggehunder. Alle må drepes innen 15 s, ellers heler Garm 15 %.

### Sluttbossen: Nidhogg

Arenaen er Yggdrasils rot: en rund flate på 30 m radius med digre røtter som dekning. Liv 160 000 × gradfaktor. Mål: 120–200 sekunders kamp.

- **Fase 1 (100–66 %), på bakken:** Halesveip (270° bak og til siden), Giftspy (en linje med giftpøler), Bitt (utfall med 0,7 s varsel), Rotfall (åtte sirkler).
- **Fase 2 (66–33 %), i lufta:** Nidhogg flyr rundt arenaen og spyr gift i varslede baner. Rotormer kommer opp av bakken. Tre runesirkler lyser opp. Står spilleren 4 s i hver, styrter Nidhogg ned og ligger lammet i 6 s med +50 % skade tatt.
- **Fase 3 (under 33 %), Ragnarok:** Giftig tåke krymper arenaen. Angrepene fra fase 1 kombineres. Hver gang han mister 10 % liv, går en sjokkring ut som må hoppes over.

Når han dør: stillhet i to sekunder, lyset kommer tilbake, seiersskjerm med en kort epilog og neste Fimbulgrad låses opp.

---

## 13. Riker og ting i terrenget

### Terreng

Hvert rike er et høydekart på omtrent 160 × 160 m, generert fra et frø slik at det varierer fra run til run, men følger faste regler for riket. Det spillbare området er avgrenset av klipper eller tåke. Terrenget har åser, platåer, ramper og avsatser. Trær, steiner og ruiner blokkerer bevegelse og prosjektiler.

| Rike | Utseende | Farger | Særpreg | Værforhold som kan trekkes |
|---|---|---|---|---|
| Jernskogen | Mørk granskog, mosegrodde steiner, en elv med bru, en ruin | Mørkegrønn, grå, kaldt måneskinn | Grunt vann bremser 20 %. Ingen andre farer | Måneskinn (+10 % Krit-sjanse), Tett skog (kortere sikt, +20 % XP) |
| Nivlmyra | Frossen myr, islagt innsjø, døde trær, tåke | Blågrå, hvit, turkis | Is er glatt. Myrhull bremser 40 %. Tåka tetner i perioder | Snøstorm (−10 % fart for alle), Klarvær (flere kister, flere eliter) |
| Muspelgropa | Svart stein, lavaelver, platåer med ramper | Svart, oransje, rødt | Lava skader og gir Brann. Geysirer bryter ut hvert 6. s med varsel | Askeregn (fiendeprosjektiler er tregere), Hetebølge (+25 % gull, lava vokser) |
| Nåstrand | Svart strand, skipsvrak, slangeskinn, grått hav | Grå, sykelig grønn, beinhvit | Tidevannet stiger hvert 90. s og oversvømmer lave områder. Gift drypper ned i varslede sirkler | Fullmåne (gjenferd oftere, +25 % XP), Stille (færre fiender, sterkere eliter) |
| Yggdrasils rot | Kjemperøtter, glødende sevje, giftgrønt mørke | Dyp grønn, gull | Bare sluttkampen | – |

### Ting i hvert rike

| Ting | Antall | Virkning |
|---|---|---|
| Liten kiste | 10 | Koster 50 × P. Gjenstand: 78 % vanlig, 20 % uvanlig, 2 % legendarisk |
| Stor kiste | 3 | Koster 120 × P. 75 % uvanlig, 22 % legendarisk, 3 % Mjød |
| Runekiste | 1 | Koster 300 × P. 70 % uvanlig × 2, 30 % legendarisk |
| Høvdingkiste | Fra høvding og boss | Gratis. 1, 3 eller 5 oppgraderinger til ting spilleren eier. Utløser evolusjon. De tre første i lagringen har fast utfall: 1, 3, 1 |
| Gudealter | 2 | Gratis. Velg én av tre gaver fra guden. Gudens symbol lyser over alteret og vises på minikartet |
| Helligdom | 4 tilfeldige | Se under |
| Urner og fakler | 20–30 | Kan knuses. 60 % gull, 10 % helsedrikk, 5 % magnet, 3 % bombe, 2 % fryseklokke |
| Varden | 1 | Avslutter riket |
| Hemmelighet | 0–1 | Helt som kan reddes, eller en runestein med kodekstekst |

Helsedrikk heler 20 % av maks liv. Magnet trekker inn all XP på kartet. Bombe dreper alle vanlige fiender i bildet. Fryseklokke fryser alle fiender i 5 s.

### Helligdommer

| Helligdom | Hva spilleren gjør | Hva hen får |
|---|---|---|
| Kampstein | Slår på steinen. En høvding med følge kommer | Høvdingkiste |
| Blodalter | Ofrer 25 % av nåværende liv | En uvanlig gjenstand |
| Grådighetsstein | Aktiverer. +15 % Forbannelse resten av riket | +40 % gull resten av riket |
| Lokes veddemål | Velger én av to forbannede gjenstander, eller går | Forbannet gjenstand |
| Ladestein | Står i sirkelen i 8 s mens fiender strømmer til | Velg én av tre varige +egenskaper |
| Runebrønn | Drikker | Heler 30 % og ett ekstra Bytt |

---

## 14. Leiren

Leiren er en rolig skjerm med leirbålet og heltene i bakgrunnen. Klokka står stille.

- **Butikken:** Fire varer (fem for Torgrim eller med Kjøpmann-kortet). Gjenstander og av og til Mjød. Priser: vanlig 45 × P, uvanlig 90 × P, legendarisk 360 × P, Mjød 150 × P. Varer kan **låses** gratis og blir da liggende til neste leir til samme pris. **Bytt varer** koster 10 × P første gang og 10 × P mer for hver gang.
- **Smeden:** Én gang per leir: hev et valgt våpen eller en passiv ett nivå for 100 × P.
- **Volven:** Én gang per leir: kjøp én gudegave (velg mellom to guder) for 120 × P.
- **Hvile:** Én gang per leir, gratis: velg mellom å hele 40 % liv og å få 60 × P gull.
- **Veivalg:** To porter med navn, boss, værforhold og garantert belønning.

Spilleren skal ha råd til omtrent fire små kister, én stor kiste og to til tre kjøp i leiren per rike. Juster gull og priser til det stemmer.

Runnet lagres når spilleren kommer til leiren, slik at det kan fortsettes derfra senere.

---

## 15. Langhuset: det som varer mellom run

To varige valutaer, ikke flere:

- **Runestøv** fås etter hvert run: `(drap / 40 + 12 × høvdinger + 40 × rikebosser + 3 × minutter + 150 ved seier) × (1 + 0,25 × grad)`. Et tapt første run skal gi omtrent 40. En seier omtrent 500.
- **Nornetråd** fås for hver fullført saga og for første seier på hver grad.

### Smia (permanente oppgraderinger, koster Runestøv)

| Linje | Per nivå | Nivåer | Grunnpris |
|---|---|---|---|
| Styrke | +4 % Skade | 5 | 30 |
| Seighet | +8 maks liv | 5 | 30 |
| Hud | +1 Rustning | 4 | 50 |
| Røtter | +0,15 liv per sekund | 4 | 40 |
| Hast | +2 % Bevegelsesfart | 3 | 60 |
| Kvikkhet | +3 % Angrepsfart | 4 | 50 |
| Vidde | +4 % Område | 3 | 60 |
| Lærdom | +4 % XP | 5 | 40 |
| Grådighet | +8 % gull | 5 | 30 |
| Lykke | +4 Hell | 4 | 50 |
| Magnet | +10 % Plukkeradius | 3 | 30 |
| Startgull | +30 gull ved start | 3 | 40 |
| Kvikke føtter | −5 % dash-nedkjøling | 2 | 80 |
| Bytt | +1 Bytt per run | 3 | 100 |
| Hopp over | +1 Hopp over per run | 2 | 80 |
| Forvis | +1 Forvis per run | 2 | 150 |
| Gjenfødsel | +1 Gjenoppliving | 1 | 500 |

Pris for neste nivå = grunnpris × (1 + nivå du har) + 5 × antall nivåer kjøpt totalt. Alt kan tilbakestilles gratis med full refusjon.

### Seidhytta (skjebnekort)

Kort velges før et run. Hvert kort koster **Hug**. Spilleren starter med 6 Hug og kan heve taket til 20 med Nornetråd (1 tråd per Hug). Kort låses opp med 1–3 Nornetråd, bortsett fra de fire som er belønninger på sagaveggen.

| Kort | Hug | Virkning |
|---|---|---|
| Ravnen | 1 | Ett ekstra Bytt per rike |
| Ulven | 1 | +15 % skade mot fiender med fullt liv |
| Eika | 2 | +30 maks liv, +0,3 liv per sekund |
| Smeden | 2 | Startvåpenet begynner på nivå 2 |
| Volven | 2 | Første gudealter i hvert rike tilbyr minst Sjelden |
| Kjøpmannen | 2 | Butikken har én vare ekstra, og første Bytt varer er gratis |
| Jegeren | 2 | +20 % skade mot eliter, høvdinger og bosser |
| Skalden | 3 | Ultimaten lades 30 % raskere og er full ved start |
| Nornen | 3 | Hver femte level-up har ett kort ekstra |
| Draugen | 3 | Én Gjenoppliving med 30 % liv. −15 % maks liv |
| Gullormen | 3 | +50 % gull. Butikken er 15 % dyrere |
| Tvillingene | 4 | +1 Prosjektil. −10 % Skade |
| Jotnen | 4 | +25 % Område. −8 % Bevegelsesfart |
| Stormen | 4 | 20 % flere fiender, +15 % XP |
| Hamskifteren | 5 | Velg et ekstra startvåpen blant dem du har låst opp |
| Ragnarok | 5 | Våpen kan evolvere allerede på nivå 6. Bosser har 25 % mer liv |

### Tinget (Fimbulgrad)

Vanskelighetsgrader som bygger på hverandre. Neste grad låses opp ved å vinne på den forrige. Hver grad gir 25 % mer Runestøv.

| Grad | Legger til |
|---|---|
| 0 | Grunnspillet |
| 1 | Fiender har 15 % mer liv |
| 2 | Eliter kommer dobbelt så ofte. Høvdinger har to eliter i følge |
| 3 | Fiender gjør 20 % mer skade. Helsedrikker heler 25 % mindre |
| 4 | Fimbulstormen kommer ett minutt tidligere |
| 5 | Bosser har 25 % mer liv og én ny angrepsvariant hver |
| 6 | Kister og butikk er 25 % dyrere |
| 7 | Fiender er 10 % raskere |
| 8 | Faren stiger 50 % raskere. Ingen gratis hvile i leiren |

Gradfaktoren i fareformelen er 1 + 0,08 × grad.

**Nornenes nåde** er en valgfri hjelp: hver gang spilleren taper, tar hen 2 % mindre skade i neste run, opptil 30 %. I tillegg finnes to glidebrytere i innstillingene for fiendeskade og fiendefart (50–100 %). Bruker spilleren disse, låses ikke nye grader opp.

### Sagaveggen (oppdrag)

Oppdrag krysses av automatisk og vises med fremdrift. Hvert fullført oppdrag gir 1 Nornetråd i tillegg til belønningen. Lag alle disse, og legg gjerne til flere av samme slag.

| Saga | Krav | Belønning |
|---|---|---|
| Første blod | Drep 100 fiender | Passiv: Iduns eple |
| Vardevokter | Tenn din første varde | Våpen: Krigshammer |
| Skogens herre | Beseir Angerboda | Helt: Bjørn |
| Lærenem | Nå nivå 20 i ett run | Helt: Sigrun |
| Isbryter | Beseir Bergelme | Helt: Tyra |
| Slukkeren | Beseir Sinmara | Våpen: Tjæregryte |
| Lenkebryter | Beseir Garm | Våpen: Huldrelys |
| Ormebane | Beseir Nidhogg | Fimbulgrad 1, Endeløs natt |
| Burets nøkkel | Befri Ylva i Jernskogen | Helt: Ylva |
| Storkunde | Bruk 2000 gull i butikken totalt | Helt: Torgrim |
| Urørt | Beseir en rikeboss med høyst tre treff tatt | Helt: Hrafn |
| Våpenmester | Evolver et våpen | Passiv: Tvillingrune |
| Smedens stolthet | Evolver fem ulike våpen | Våpen: Armbrøst |
| Fullt hus | Ha seks våpen og seks passiver i ett run | Passiv: Draupne |
| Samler | Ha 25 gjenstander i ett run | Gjenstand: Mimes hode |
| Gudenes yndling | Ha gaver fra fire guder i ett run | Gjenstand: Brisingamen |
| To herrer | Få en duo-gave | Passiv: Mimes brønn |
| Legende | Få en legendarisk gudegave | Kort: Volven |
| Slakter | Drep 10 000 fiender totalt | Våpen: Spyd |
| Massegrav | Drep 100 000 fiender totalt | Gjenstand: Tyrfing |
| Elitejeger | Drep 50 eliter totalt | Gjenstand: Jotunblod |
| Høvdingbane | Drep 20 høvdinger totalt | Våpen: Kasteøks |
| Flokkfører | Ha åtte følgesvenner samtidig | Våpen: Draugvakt |
| Fellemester | Drep 500 fiender med feller og byggverk | Våpen: Ballista |
| Giftblander | Ha 20 lag Gift på én fiende | Våpen: Gandrøyk |
| Kjedereaksjon | Drep 30 fiender med én eksplosjon | Gjenstand: Sprengrune |
| Lynrask | Tenn varden før 4:00 | Passiv: Hermods sko |
| Stormtrosser | Overlev to minutter i Fimbulstormen | Passiv: Hels merke |
| Gjerrigknark | Ha 500 gull på en gang | Gjenstand: Vettelykt |
| Veddemål | Ta en forbannet gjenstand | Gjenstand: Lokes terning |
| Fromhet | Bruk alle seks typer helligdom | Gjenstand: Yggdrasils frø |
| Luftig | Unngå 50 angrep ved å hoppe | Gjenstand: Dobbeltsåle |
| Danser | Dash 500 ganger totalt | Gjenstand: Skidbladners seil |
| Alle mann | Vinn med fire ulike helter | Kort: Hamskifteren |
| Vinterkriger | Vinn på Fimbulgrad 4 | Kort: Ragnarok |
| Ragnarok | Vinn på Fimbulgrad 8 | Gyllen ramme på alle helter |
| Evig natt | Fullfør seks riker i Endeløs natt | Gjenstand: Sleipnes sko |
| Arkivar | Fyll halve kodeksen | Kort: Skalden |

Våpen, passiver og gjenstander som ikke er nevnt som belønning og ikke er åpne fra start, kobles til sagaer du lager selv etter samme mønster.

### Kodeks

Alt spilleren har sett, samles her: helter, våpen med evolusjonsoppskrift, passiver, gjenstander, gudegaver, fiender (med liv, atferd og én linje tekst), bosser og riker. Det som ikke er oppdaget, vises som silhuett.

### Rekorder og Dagens saga

Lokale rekorder per helt: lengste tid, flest drap, høyeste nivå, høyeste grad vunnet, raskeste seier. **Dagens saga** er et run med frø fra dagens dato og fast helt, likt for alle, med egen rekord. Ingen felles toppliste: innloggingen i `auth.js` har bare brukernavn uten passord, så en felles liste ville vært lett å jukse med.

---

## 16. Skjermer og HUD

Grensesnittet lages i HTML og CSS over lerretet. Det skal være lesbart på en liten bærbar og på mobil. Bruk rem og clamp, ikke faste pikselstørrelser.

Stil: mørke flater med tynn gullkant, runeinspirerte hjørner, tydelig sans-serif til tall og en skarpere skrift til overskrifter. Sjeldenhetsfarger er de samme overalt.

**Ikoner.** Lag et eget ikonsett som enkle SVG-er i kode (én fil), ett per våpen, passiv, gjenstand, gudegave, statuseffekt og egenskap. Samme strektykkelse, to farger, og en ramme som viser klasse eller sjeldenhet. Ikke bruk emoji. De ser ulike ut på hver plattform.

**HUD under spill.**

- Øverst, hele bredden: tynn XP-linje med nivå.
- Øverst til venstre: portrett, livsbar med skjold, gjenopplivinger.
- Øverst i midten: klokke, faremåler med ord (Rolig, Urolig, Farlig, Dødelig, Fimbul) og gjeldende mål («Finn og tenn varden»).
- Øverst til høyre: gull og drap. Innloggingsknappen fra `auth.js` (`#s2aBtn`) skal skjules mens et run pågår og vises i menyene.
- Nederst i midten: dash, Q, E og R med nedkjøling som sirkel og tasten skrevet på.
- Nederst til venstre: seks våpen og seks passiver med nivåprikker. Et våpen som er klart til evolusjon, pulserer.
- Nederst til høyre: rundt minikart (40 m) med varde, kister, altere, helligdommer, høvding og boss.
- Bossens livsbar under klokka, med navn og faseskiller.
- Piler i kanten mot varden, høvdinger og eliter som er utenfor bildet.
- Skadetall: høyst 80 samtidig. Flere treff på samme fiende slås sammen. Kritiske treff er større og gule.

**Skjermer.**

1. Tittel: logo, «Trykk for å starte». Lyd starter først etter første trykk.
2. Langhuset: Start run, Helter, Smia, Seidhytta, Tinget, Sagaveggen, Kodeks, Innstillinger. Røde merker der noe nytt er tilgjengelig.
3. Heltevalg: figuren i 3D som roterer, tall, særtrekk, ferdigheter og startvåpen. Låste helter viser hva som kreves.
4. Level-up, kiste, alter, helligdom og leir som beskrevet over.
5. Pause: full oversikt over bygget med alle egenskaper, våpen, passiver, gjenstander, gudegaver og klassebonus, pluss innstillinger og «Gi opp».
6. Slutt: seier eller død, tid, drap, nivå, skade per våpen som stolper, Runestøv tjent, sagaer fullført og en stor «Igjen»-knapp. Fra død til nytt run skal det være høyst to trykk.

**Opplæring.** Ingen egen opplæringsbane. Første run viser fem korte hint når de blir aktuelle: bevegelse, at våpen angriper selv, dash, level-up og varden. Hvert hint vises én gang og kan slås av.

---

## 17. Bilde og lyd

### Bilde

- Stilisert lavpoly med flat skyggelegging og tydelige silhuetter. Fargepalett per rike som i del 13. Tåke i horisonten, kaldt hovedlys og varmt lys fra ild.
- Alle modeller bygges i kode av enkle former som slås sammen til én geometri per figur, med farge per hjørne. Ingen eksterne modeller er nødvendige. Bruk gjerne egne GLB-filer hvis du har verktøy til å lage dem, men spillet skal ikke avhenge av det.
- Animasjon uten skjelett: hopp, vugging, lening i fartsretningen, strekk og klem. Fiender blinker hvitt i 0,06 s når de treffes og sprekker i fargede biter når de dør.
- Effekter: sveipespor, prosjektilhaler, eksplosjonsringer, glødende runer, bakkemerker for varsel, partikler for ild, is, gift og lyn.
- Glød (bloom) på «Middels» og «Høy». Vignett. Kort treffstopp på 0,04 s ved store treff og kritiske treff på bosser.
- Skygger som mørke flekker under figurene. Ekte skyggekart bare på «Høy», og bare for spiller og terreng.

### Lyd

Alt lages med Web Audio i kode, slik det eksisterende casinospillet gjør. Ingen lydfiler er nødvendige.

- Lydeffekter for hvert våpen, treff, kritisk treff, drap, XP (stigende tone ved mange på rad), gull, level-up, kiste, evolusjon, alter, dash, hopp, skade tatt, lavt liv, bossvarsel, varde og hver ferdighet.
- Samme lyd spilles høyst én gang per 40 ms, og høyst 24 stemmer samtidig. Ellers blir 300 drap i sekundet til støy.
- Musikk i lag: drone, rammetromme, en strykeaktig melodi og kor. Lagene kommer inn etter hvert som faren stiger. Egen toneart og tempo per rike, egen bossmusikk, rolig tema i Langhuset og leiren.
- Egne volumkontroller for alt, musikk og effekter.

---

## 18. Teknisk oppbygning

### Rammer

- three.js 0.160.0 fra unpkg via importmap, samme versjon og kilde som `roguelike3d.html`. Ingen andre biblioteker under kjøring, bortsett fra Supabase-klienten som `auth.js` krever.
- Kildekoden skrives som ES-moduler i `fimbulnatt/src/`. Den pakkes til én fil, `fimbulnatt/dist/game.js`, med esbuild, der `three` og `three/addons/*` holdes utenfor pakken. `fimbulnatt.html` laster den med et versjonsnummer i adressen (`game.js?v=…`). Grunnen er at Pages mellomlagrer filer i ti minutter. Med mange løse moduler kan nettleseren få en blanding av ny og gammel kode.
- Både `src/` og `dist/` legges i repoet. `fimbulnatt/README.md` forklarer oppbygningen og nøyaktig kommando for å pakke på nytt.

### Filer

```
fimbulnatt.html
fimbulnatt/
  README.md
  dist/game.js
  src/
    main.js
    core/     loop, rng, input, audio, save, events, pool, spatial, math
    render/   renderer, instancing, models, vfx, telegraphs, postfx
    game/     player, heroes, weapons, projectiles, enemies, bosses, director,
              status, items, boons, pickups, world, realm, camp, meta, quests
    data/     balance, heroes, weapons, passives, items, boons, enemies, bosses,
              realms, cards, forge, quests, strings.no
    ui/       hud, menus, levelup, camp, codex, icons, styles
    dev/      debug, bot, sim
  tests/
```

### Prinsipper

- **Datadrevet.** Alt innhold ligger i `data/` som tabeller. Logikken leser tabellene. Et nytt våpen skal kunne legges til ved å skrive én oppføring og eventuelt én atferdsfunksjon.
- **All tekst i én fil** (`strings.no.js`), slik at oversettelse er mulig senere.
- **Fast tidssteg.** Simuleringen går 60 ganger i sekundet uavhengig av bildefrekvens, med høyst fem steg per bilde. Tegningen interpolerer mellom steg.
- **Frø.** All tilfeldighet går gjennom én generator med frø, slik at et run kan gjenskapes for feilsøking og for Dagens saga.
- **Simuleringen er skilt fra tegningen.** Spillogikken skal kunne kjøres i Node uten nettleser og uten three.js. Det er dette som gjør balansetesting mulig.
- **Hendelser.** Gjenstander, gudegaver og kort kobler seg på hendelser (`treff`, `drap`, `krit`, `skadeTatt`, `dash`, `ferdighet`, `ultimat`, `levelUp`, `kisteÅpnet`, `rikeFullført`). Ingen gjenstand skal ha egen kode spredt rundt i spillerens eller våpnenes logikk.
- **Ingen nye objekter per bilde.** Vektorer, lister og midlertidige verdier gjenbrukes. Fiender, prosjektiler, XP-skår, skadetall og partikler hentes fra ferdige lagre med fast størrelse og legges tilbake når de er brukt.

### Slik holdes bildefrekvensen

Mange fiender er hele poenget med sjangeren, og det er også det som oftest ødelegger slike spill i nettleseren. Følg dette fra første dag, ikke som en opprydding til slutt.

- **Fiender tegnes som instanser.** Én `InstancedMesh` per fiendetype med plass til hele taket. Én fiende er én rad i flate tallrekker (posisjon, fart, liv, tilstand, tidtakere), ikke et eget objekt med egen mesh. Det samme gjelder prosjektiler, XP-skår, bakkevarsler og partikler.
- **Romlig rutenett.** Alle oppslag av typen «hvem er nær dette punktet» går gjennom et rutenett med ruter på 2 m som bygges på nytt hvert steg. Ingen løkke som sammenligner alle med alle.
- **Veifinning med ett felles felt.** Regn ut ett retningsfelt mot spilleren over et rutenett på 1 m, oppdatert fire ganger i sekundet. Alle bakkefiender leser retningen fra ruta de står i og skyves fra hverandre med rutenettet over. Flygere går rett mot målet.
- **Kollisjon er sirkler i planet** pluss en høydesjekk. Et angrep som ligger lavt (sjokkring, lav bølge), treffer ikke en spiller som er høyere enn 0,6 m over bakken.
- **Fast antall lys.** Ett retningslys, ett omgivelseslys og høyst fire punktlys som flyttes dit de trengs. Antallet endres aldri under spill, for det tvinger frem ny kompilering av materialer.
- **Varm opp før start.** Alle materialer og effekter kompileres under lasteskjermen, slik at første eksplosjon ikke gir hakk.
- **Tak på alt:** 450 fiender, 600 prosjektiler, 300 XP-skår, 2000 partikler, 80 skadetall, 64 bakkevarsler. Når et tak er nådd, gjenbrukes den eldste, eller det nye slås sammen med noe som finnes.

**Mål du skal måle mot:**

| Mål | Krav |
|---|---|
| Bildefrekvens på en vanlig bærbar med innebygd grafikk, «Middels», 300 fiender | 60 bilder i sekundet i snitt, 99-persentilen av bildetid under 25 ms |
| Bildefrekvens på mobil, «Lav», 200 fiender | Minst 30 bilder i sekundet |
| Tegnekall per bilde | Under 120 |
| Simuleringssteg med 450 fiender | Under 4 ms |
| Lastetid til tittelskjerm | Under 3 s på vanlig bredbånd |
| Minnevekst over et run på 25 minutter | Ingen jevn stigning |

**Kvalitetsnivåer.** «Lav», «Middels» og «Høy» styrer oppløsning (pikseltetthet høyst 1, 1,5 og 2), fiendetak, partikkelmengde, glød og skygger. Første gang spillet åpnes, måles bildetiden i fem sekunder på tittelskjermen, og nivået velges ut fra det. Deretter senkes oppløsningen automatisk i små steg hvis bildetiden ligger over 20 ms i to sekunder, og heves igjen når det er rom for det.

Du kan ikke teste på en ekte mobil eller en svak bærbar herfra. Mål det du kan i en hodeløs nettleser, oppgi tallene ærlig, og si at mobil ikke er prøvd på ekte maskinvare.

---

## 19. Lagring

Lagringen skal aldri kunne miste fremdrift og aldri kunne ødelegge de andre spillenes data.

- **Lokalt først.** All varig fremdrift ligger i `localStorage` under nøkkelen `fimbulnatt.save.v1`. Spillet virker fullt ut uten innlogging.
- **Sky når spilleren er logget inn.** Bruk `S2A.load('fimbulnatt')` og `S2A.save('fimbulnatt', data)` fra `auth.js`. Lagre til skyen etter hvert run og ved kjøp i Langhuset, høyst én gang per ti sekunder.
- **Kolonnen finnes ikke ennå.** Tabellen `saves` har én kolonne per spill, og `fimbulnatt` er ikke opprettet. Du har ikke tilgang til databasen. `S2A.save` kaster ikke feil når kolonnen mangler, den skriver bare til konsollen, og `S2A.load` gir `null`. Spillet skal derfor oppføre seg helt normalt uten sky. Be Jan kjøre denne i SQL-editoren i Supabase, og si fra at skylagring ikke virker før det er gjort:

```sql
alter table public.saves add column if not exists fimbulnatt jsonb default '{}'::jsonb;
```

- **Sammenslåing.** Når både lokal og sky finnes: opplåsninger, kodeks og sagaer slås sammen (det som er låst opp ett sted, er låst opp). For valuta og kjøpte oppgraderinger vinner den som har nyest `oppdatert`. Aldri la en tom skylagring overskrive lokal fremdrift.
- **Versjon.** Lagringen har et versjonsnummer og en funksjon som løfter eldre versjoner til nyeste. En lagring som ikke kan leses, legges til side under en egen nøkkel i stedet for å slettes.
- **Run som pågår** lagres lokalt når spilleren kommer til leiren (helt, bygg, frø, rike, tid) og tilbys som «Fortsett» i Langhuset. Det slettes ved død eller seier.
- **Eksport og import.** I innstillingene: kopier lagringen som tekst, lim inn for å gjenopprette, og «Slett all fremdrift» med bekreftelse i to steg.

Innhold i lagringen: versjon, tidsstempel, Runestøv, Nornetråd, nivåer i Smia, Hug-tak, opplåste og valgte kort, høyeste grad, opplåste helter, våpen, passiver og gjenstander, fremdrift på sagaer, kodeks, rekorder, tellere (drap, dash, gull brukt), antall høvdingkister åpnet, innstillinger, hvilke hint som er vist.

---

## 20. Innstillinger og tilgjengelighet

- **Bilde:** kvalitetsnivå, automatisk oppløsning av eller på, kamerarist 0–100 %, dekkevne på egne effekter 30–100 %, skadetall av eller på, blink ved treff av eller på.
- **Lyd:** hovedvolum, musikk, effekter.
- **Styring:** automatisk sikting, ombinding av taster, dødsone for stikker, størrelse og plassering av berøringsknapper, «hold for å dashe» eller «trykk».
- **Tilgjengelighet:** fargevalg for fiendeprosjektiler og varsler (standard, og to som er laget for rødgrønn og blågul fargeblindhet), større tekst, redusert bevegelse (ingen rist, ingen blink, roligere overganger), Nornenes nåde av eller på, glidebrytere for fiendeskade og fiendefart.
- **Spillet:** språk (bare norsk nå, men valget skal finnes i koden), vis bildefrekvens, eksport og import av lagring.

Spillet stopper automatisk når fanen mister fokus. Alle menyer kan brukes med bare tastatur og med bare kontroller. Tekst har kontrast på minst 4,5:1 mot bakgrunnen.

---

## 21. Verktøy for feilsøking og testing

Bygg disse tidlig. De er grunnen til at du kan finne feil og justere balanse uten at et menneske må spille hundre run.

**Feilsøking i nettleseren.**

- `F3` viser bildefrekvens, bildetid (snitt og 99-persentil), tegnekall, trekanter, antall fiender, prosjektiler og skår, F, simuleringstid og frø.
- `fimbulnatt.html?debug=1` slår på et panel der du kan velge helt og rike, gi våpen, passiver, gjenstander og gudegaver, sette nivå, hoppe i tid, kalle frem en bestemt fiende eller boss, slå på udødelighet og fryse regissøren.
- `?seed=12345` gir et bestemt frø.
- `window.__FN` gir det samme til skript: `state()`, `start({helt, frø})`, `gi(type, id, nivå)`, `hoppTil(sekunder)`, `kall(fiende, antall)`, `bot(på)`, `feil()` (liste over fanget feil).
- Alle feil som ikke fanges, samles og vises som en liten rød teller i hjørnet i debug-modus. Spillet skal ikke stoppe helt på grunn av én feil i én effekt.

**Automatiske tester** (kjøres med Node, ligger i `fimbulnatt/tests/`, og README forklarer hvordan).

1. **Datasjekk.** Hver oppføring i `data/` har alle felt, unike id-er, tekst i `strings.no.js` og et ikon. Hver evolusjon peker på et våpen og en passiv som finnes. Hver saga har en belønning som finnes, og alt som er låst, har en saga som låser det opp.
2. **Regeltester.** Formlene i del 7 regnes riktig. Unnvikelse går aldri over 60 %. Hyperbolsk stabling når aldri 100 %. Skade over tid utløser ikke «ved treff». Evolusjon skjer bare når kravene er oppfylt. Lagring kan skrives, leses, løftes fra eldre versjon og slås sammen.
3. **Hodeløs simulering.** Hele spillogikken kjøres uten bilde med en bot som styrer. Boten går bort fra tetteste gruppe, holder seg unna varsler, plukker XP, åpner kister den har råd til, velger kort etter en enkel regel og tenner varden ved 6:00. Kjør minst 200 run per helt med ulike frø, og skriv ut tabellen i del 22. Simuleringen skal gå minst 50 ganger raskere enn sanntid.
4. **Røyktest i nettleser.** En hodeløs nettleser åpner siden, starter et run, lar boten spille i tre minutter, og sjekker at det ikke er feil i konsollen, at bildetiden holder kravet, og at level-up, kiste og pause kan åpnes og lukkes. Ta skjermbilder av hver skjerm og se på dem selv.
5. **Nabosjekk.** `index.html`, `roguelike3d.html` og `Bordtennis-profil.html` åpnes og lastes uten nye feil i konsollen, før og etter hver push.

Boten er ikke et menneske. Den finner feil, krasj og grove skjevheter i balansen. Den kan ikke si om spillet er gøy. Derfor finnes stoppunktene i del 23.

---

## 22. Målkurver

Dette er fasiten for balansen på Fimbulgrad 0. Tallene ellers i prompten er startverdier som justeres til disse stemmer. Mål dem i simuleringen, og bekreft dem med Jans egne run.

**Tempo.**

| Mål | Krav |
|---|---|
| Første level-up | Innen 15–20 s |
| Level-ups det første minuttet | 4–5 |
| Snitt mellom level-ups gjennom runnet | 18–26 s |
| Lengste ventetid mellom to level-ups | Høyst 45 s |
| Nivå når rike 1, 2 og 3 er ferdige | Omtrent 20, 38 og 55 |
| Tid til første evolusjon | 9–13 min |
| Evolusjoner i et seiersrun | 2–4 |
| Gjenstander i et seiersrun | 18–28 |
| Gudegaver i et seiersrun | 5–8 |
| Kamp mot rikeboss | 50–90 s |
| Kamp mot Nidhogg | 120–200 s |
| Lengde på et seiersrun | 22–28 min |

**Vanskelighetsgrad.**

| Mål | Krav |
|---|---|
| En helt ny spiller uten oppgraderinger | Dør i rike 1 eller tidlig i rike 2 i de første runnene, og kommer merkbart lenger for hvert av de fem første |
| Første seier for en middels god spiller | Etter 6–12 run |
| Boten med alt i Smia kjøpt, grad 0 | Vinner 50–70 % |
| Boten uten noe kjøpt, grad 0 | Vinner 5–20 % |
| Spredning mellom heltene (botens seiersandel) | Høyst 15 prosentpoeng mellom beste og dårligste |
| Hvor ofte et våpen velges blant vinnende bygg | Ingen våpen under 3 % eller over 25 % |
| Andel av dødsfall som kommer fra en fare uten varsel | 0 % |

**Kraftkurven.** Spilleren skal føle seg svak det første minuttet, trygg ved minutt 3–4, presset mot slutten av hvert rike, og sterkest i midten av rike 2 og 3 rett etter en evolusjon. Fiendene skal ta igjen forspranget mot slutten av hvert rike. Det skal aldri være en lang strekning der ingenting kan skade spilleren, og aldri en vegg der skaden plutselig mangedobles.

**Økonomi.** I hvert rike skal spilleren ha råd til omtrent fire små kister, én stor kiste og to til tre kjøp i leiren. Et tapt første run gir omtrent 40 Runestøv, nok til én oppgradering i Smia. En seier gir omtrent 500. Alt i Smia (omtrent 15 000 Runestøv til sammen) skal være kjøpt etter 40–60 run.

Skriv tallene simuleringen faktisk gir, i `fimbulnatt/README.md`, også de som ikke treffer målene.

---

## 23. Milepæler

Bygg i denne rekkefølgen. Hver milepæl ender med at testene går, at du selv har sett på skjermbilder, og at du har pushet. Spillet er tilgjengelig på direkteadressen fra første push. Kortet i `index.html` legges ikke til før i M8, slik at hubben ikke lenker til noe halvferdig.

Ikke gå videre til neste milepæl før kravene i den forrige er oppfylt. Hvis et krav ikke lar seg oppfylle, si det og forklar hvorfor, i stedet for å gå stille videre.

### M0: Grunnmur

- Les repoet og bekreft rammene i del 2. Åpne de eksisterende sidene og noter hvordan konsollen ser ut før du endrer noe.
- Opprett `fimbulnatt.html`, mappestrukturen, pakkekommandoen og README.
- Fast tidssteg, frø, inndata, kamera, et flatt testterreng, en kapsel som kan løpe, hoppe og dashe.
- `F3`-oversikten og `window.__FN`.

**Krav:** Siden laster på Pages uten feil. Kapselen styres med tastatur og mus. Nabosjekken er grønn.

### M1: Kjernen i kampen

- Åsa med Langsverd, Draug og Myling, XP-skår, level-up med tre kort, liv, død og omstart.
- Instansert tegning, romlig rutenett, retningsfelt, lagre med fast størrelse.
- Treffrespons: blink, tilbakeslag, skadetall, lyd, treffstopp.
- Regissør med måltall fra del 7.

**Krav:** 450 fiender på skjermen innenfor ytelseskravene i del 18. Første level-up innen 20 s. Det føles godt å slå og å bevege seg, vurdert ut fra opptak eller skjermbilder du selv har sett på.

### M2: Ett helt rike (første stoppunkt)

- Jernskogen med terreng, alle seks fiender, eliter, høvding, varde, Angerboda og port.
- Seks våpen (Langsverd, Tveegget øks, Jaktbue, Kastekniver, Isbolt, Ravner) med alle nivåer, seks passiver, to evolusjoner.
- Eirik som helt nummer to. Q, E og R for begge.
- Kister, gull, ti gjenstander, urner og pickups.
- HUD, pause med oversikt over bygget, sluttskjerm.
- Hodeløs simulering med bot.

**Krav:** Et rike kan spilles fra start til bossen er død, med begge heltene. Tempomålene i del 22 for rike 1 stemmer i simuleringen.

**Stopp her.** Send Jan lenken, tre til fem skjermbilder og en kort liste over hva som finnes. Be ham spille og svare på fire spørsmål: Føles bevegelsen riktig? Er det lett å se hva som er farlig? Kommer level-ups ofte nok? Hva savner han mest? Juster etter svarene før du går videre. Har Jan sagt på forhånd at du skal bygge alt uten stopp, hopper du over stoppet, men sender likevel lenken og spørsmålene.

### M3: Alle våpen, passiver og gjenstander

- Alle 20 våpen med nivåer og evolusjoner, alle 16 passiver, klassebonus.
- Alle 48 gjenstander, stabling, proc-koeffisient, statuseffekter.
- Bytt, Hopp over og Forvis.
- Ikoner for alt.

**Krav:** Datasjekken og regeltestene er grønne. Hvert våpen og hver evolusjon er prøvd i debug-modus og sett på skjermbilde. Ingen kombinasjon gir uendelig kjede eller krasj i 200 simulerte run.

### M4: Helter og gudegaver

- Alle åtte helter med modell, særtrekk, ferdigheter og ultimat.
- Alle seks guder med 30 gaver, sjeldenhetsgrader, Mjød, legendariske gaver og duo-gaver.
- Gudealtere og alle seks helligdommer, medregnet Lokes veddemål og de forbannede gjenstandene.

**Krav:** Hver helt kan vinne rike 1 i simuleringen. Spredningen mellom heltene er innenfor målet i del 22, eller avviket er oppgitt.

### M5: Hele runnet (andre stoppunkt)

- Nivlmyra, Muspelgropa og Nåstrand med terreng, farer, værforhold, fiender, høvdinger og bosser.
- Leiren med butikk, smed, volve, hvile og veivalg.
- Yggdrasils rot og Nidhogg med tre faser. Seiersskjerm.
- Fimbulstormen.

**Krav:** Et fullt run kan vinnes og tapes. Alle målene i del 22 er målt, og avvik er oppgitt. Ingen feil i konsollen gjennom et helt run i nettleser.

**Stopp her.** Send Jan lenken og be om ett eller to fulle run. Spør: Hvor ble det kjedelig? Hvor ble det urettferdig? Hvilken boss var best og dårligst? Var runnet for langt eller for kort? Juster før du går videre.

### M6: Langhuset

- Runestøv og Nornetråd, Smia, Seidhytta med kort og Hug, Tinget med Fimbulgrad 0–8, Nornenes nåde.
- Sagaveggen med alle sagaer og opplåsninger, kodeks, rekorder.
- Figurene i Langhuset med replikker.
- Lagring lokalt og i sky med sammenslåing, versjon, «Fortsett», eksport og import.

**Krav:** Fremdrift overlever at siden lastes på nytt. Spillet virker med og uten innlogging, og med og uten kolonnen i Supabase. Alt som er låst, kan låses opp. Økonomimålene i del 22 stemmer i simuleringen.

### M7: Finpuss

- Musikk i lag for hvert rike, bossmusikk, alle lydeffekter.
- Effekter, glød, overganger mellom skjermer, bosspresentasjoner.
- Kontroller og berøring. Innstillinger og tilgjengelighet fra del 20.
- Hintene i første run.
- Endeløs natt og Dagens saga.
- Ytelsesrunde: mål, finn det tregeste og fiks det.

**Krav:** Ytelseskravene i del 18 er målt og oppgitt. Spillet kan spilles med bare kontroller og, i en mobilvisning i nettleseren, med bare berøring.

### M8: Slipp

- Full gjennomgang av sjekklisten i del 25.
- Kortet i `index.html`: `<a href="fimbulnatt.html" class="card">` med samme oppbygning som de to som finnes (`.pill`, `.t`, `.s`). Tittel «Fimbulnatt», undertekst «Overlev natten. Tenn vardene. Felle Nidhogg.» eller lignende på én linje.
- README oppdatert med oppbygning, pakkekommando, hvordan testene kjøres, måltall og kjente mangler.
- Sluttrapport til Jan.

**Krav:** Den publiserte siden er åpnet og spilt i nettleser etter siste push. Nabosjekken er grønn. Hubben viser tre kort.

---

## 24. Arbeidsmåte

**Rekkefølge og omfang.** Dette er mye arbeid og vil gå over flere økter. Arbeid i milepæler, og la koden alltid være i en tilstand som kan kjøres. Hold en fil `fimbulnatt/STATUS.md` oppdatert med hva som er ferdig, hva som gjenstår og hva som er besluttet underveis. En senere økt skal kunne lese den og fortsette uten denne samtalen.

**Hvis du bruker flere agenter,** del etter filer som ikke overlapper (for eksempel én på fiender og bosser, én på våpen, én på grensesnitt), og bli enige om formatet i `data/` og hendelsene først. Gi hver agent denne prompten og en tydelig avgrensning. Du har fortsatt ansvaret for at helheten henger sammen. Les det de leverer, og kjør testene selv.

**Commit og push.**

- Små, hele commits rett til `main`, med korte norske meldinger i samme stil som historikken.
- Før hver push: pakk på nytt, kjør testene, kjør nabosjekken, og se med `git status` at bare `fimbulnatt.html`, `fimbulnatt/` og eventuelt `index.html` er endret.
- Etter hver push: vent til Pages har publisert, åpne den publiserte siden og bekreft at den nye versjonen faktisk lastes.
- Aldri tving en push, aldri skriv om historikk, aldri slett andres filer.

**Når noe er uklart.** Prompten beskriver hva spillet skal være. Den kan ikke forutse alt. Når noe mangler, velg det som passer best med designpilarene i del 3, og skriv valget i `STATUS.md`. Spør Jan bare når valget er dyrt å gjøre om, eller når du trenger noe bare han kan gi: SQL-kommandoen i del 19, og svarene ved de to stoppunktene.

**Når tallene ikke stemmer.** Tallene er startverdier som ikke er prøvespilt. Forvent å justere mange av dem. Målene i del 22 og Jans tilbakemelding bestemmer. Endre tall i `data/balance.js` og i tabellene, ikke i spredt logikk.

**Ærlig rapportering.** Etter hver milepæl sender du Jan en kort melding på norsk bokmål med:

1. Lenken til spillet.
2. Hva som er nytt, i tre til seks punkter.
3. Hva som er testet, og hvordan (simulering, hodeløs nettleser, skjermbilder).
4. Hva som ikke er testet eller ikke virker ennå. Si det rett ut.
5. Hva du trenger fra ham, hvis noe.

Skill alltid mellom «målt i simuleringen», «sett i hodeløs nettleser» og «ikke prøvd». Du kan ikke kjenne etter om spillet er gøy. Det kan bare Jan.

**Det du ikke skal gjøre.**

- Ikke kopier navn, figurer, tekst, lyd eller grafikk fra de seks spillene.
- Ikke legg til flerspiller, kjøp for ekte penger, reklame, sporing eller en felles toppliste.
- Ikke legg til en tredje varig valuta eller flere ressurser å samle. To er grensen.
- Ikke gjør spillet avhengig av en server du må drifte.
- Ikke la en penere effekt gå foran lesbarhet eller bildefrekvens.
- Ikke marker noe som ferdig fordi koden finnes. Det er ferdig når du har sett det virke.

---

## 25. Sjekkliste før du sier at spillet er ferdig

**Runnet**

- [ ] Et run kan startes fra Langhuset med hver av de åtte heltene.
- [ ] Alle fire riker kan spilles, og veivalget gir to av de tre siste.
- [ ] Varden kan tennes, bossen kommer, porten åpnes.
- [ ] Fimbulstormen starter ved 7:00 hvis varden ikke er tent.
- [ ] Leiren virker: butikk med låsing og bytte, smed, volve, hvile, veivalg.
- [ ] Nidhogg har tre faser og kan beseires. Seiersskjermen vises.
- [ ] Død gir sluttskjerm med Runestøv, og nytt run er høyst to trykk unna.

**Innhold**

- [ ] 20 våpen med 7 nivåer og 20 evolusjoner.
- [ ] 16 passiver med 5 nivåer.
- [ ] 48 gjenstander med riktig stabling.
- [ ] 6 guder med 5 gaver hver, 6 legendariske og 6 duo-gaver.
- [ ] 24 fiender, 6 eliteaffikser, 4 høvdinger, 4 rikebosser og Nidhogg.
- [ ] 6 helligdommer, 3 kistetyper pluss høvdingkiste, pickups.
- [ ] 17 linjer i Smia, 16 skjebnekort, Fimbulgrad 0–8, minst 38 sagaer.
- [ ] Kodeks med alt innhold.

**Følelse og lesbarhet**

- [ ] Hvert farlig angrep har varsel på bakken i minst 0,6 s.
- [ ] Fiendeprosjektiler har sin egen farge og synes gjennom egne effekter sent i runnet.
- [ ] Spilleren er lett å finne på skjermen med 400 fiender og seks evolverte våpen.
- [ ] Hvert kort forklarer nøyaktig hva det gjør, og viser evolusjonspartneren.
- [ ] Alle tall i bygget kan slås opp i pausemenyen.

**Teknikk**

- [ ] Ytelseskravene i del 18 er målt og oppgitt.
- [ ] Ingen feil i konsollen gjennom et fullt run.
- [ ] Lagring virker lokalt, i sky, og når skyen ikke svarer.
- [ ] Tastatur og mus, kontroller og berøring virker.
- [ ] Alle automatiske tester er grønne.
- [ ] `index.html`, `roguelike3d.html` og bordtennisspillet virker som før.
- [ ] Bare `fimbulnatt.html`, `fimbulnatt/` og ett kort i `index.html` er endret i repoet.
- [ ] README og `STATUS.md` er oppdatert, med kjente mangler.

Det som ikke kan krysses av, skal stå i sluttrapporten med årsak.

## 26. Grafikk v3: gjenstander, kister, altere og effekter

- Gjenstander: 25 stk i fire sjeldenhetsgrader (Vanlig, Sjelden, Episk, Legendarisk), definert i `src/data/defs.js` (`ITEMS`, `RARITY`). Legendariske er unike per runde.
- Kister (`CHEST_TIERS`): tre, jern og gull. Koster sølv, åpnes ved å gå inn i dem. Gullkiste gir valg mellom tre gjenstander. 16 kister ved start, ny kiste nær spilleren hvert 60. sekund.
- Altere (`SHRINES`): blod, lykke, kamp og visdom. Hold F i 0,8 sek (automatisk på mobil).
- Elite-affikser (`AFFIXES`): brann, is, lyn og jern. Elitene har egen aura, navn og livslinje, og slipper sølv og noen ganger gratis kiste.
- Pakter (`PACTS`): seks frivillige vanskeligheter fra tittelskjermen. Hver gir +20 % runestøv (Ætteslederne +40 %).
- Effekter: `src/render/vfx.js` (additive sprites, partikler, sveipende sverdbuer, lynnedslag, snø). Ikoner: `src/ui/icons.js`.
- Modeller: `tools/blender/fn_props.py` bygger `chest.glb` og `altar.glb`; de må stå i `assets/manifest.json`.
- Kamera: nærmere (avstand 15,5 på desktop) og trær mellom kamera og helt toner ut med dithering.

## 27. Egenskapsgjenstander, kasseåpning og karakterark

Gjenstandspoolen har 55 gjenstander. 30 av dem er nye og dekker de samme statistikktypene som Vampire Survivors, Brotato, Megabonk og Risk of Rain 2 bruker: angrepsfart, størrelse (areal på våpen og ferdigheter), prosjektilfart, varighet, gjennomboring, ferdighetsfart og ferdighetsskade, flaks, tilbakeslag, skadereduksjon, torner, livsstjeling, nærskade, skade mot friske fiender, skade ved lavt liv, kistrabatt, forbannelse og erfaring. I tillegg kommer effektgjenstander: Surtsflaske (brann sprer seg), Flakniv (blødning), Lynskaft (kjedelyn), Valhallkalk (permanent liv fra drap), Soppring (regenerering når du står stille), Ulveinstinkt (angrepsfart per kritisk treff), Runekast (bytt og forby), Mimirs brønn (ekstra nivå) og Hels skalle (forbannelse).

Kasseåpning: hver kiste og lykkealter åpner en rulett med 46 gjenstander der vinneren er trukket på forhånd av simuleringen (deterministisk fra frø). Trekiste og jernkiste gir én gave, gullkiste tre ruller der spilleren velger én. Rullen går i 5,2 sekunder (+0,7 sekunder per ekstra rull), tikker for hver flis den passerer, og klikk på rullen hopper over animasjonen. Sjeldenhet vises med farge: vanlig, sjelden, episk, legendarisk. Valg er låst til alle ruller har landet.

Karakterark (Tab eller I, knapp i HUD, knapp i pausemenyen): viser alle egenskaper med verdi, og ved klikk hvor hver bit kommer fra (grunnverdi, smie, egenskaper, gjenstander, aktiv ferdighet). Ved siden av ligger våpen med faktisk skade og rekkevidde, egenskaper og alle gjenstander med beskrivelse og regnet effekt. Logikken ligger i `src/game/stats.js`.

## 28. Grafikk v4: Risk of Rain 2-stil

- Dagslys-palett (lys himmel, varm sol, mettet gress) i stedet for mørk natt.
- Alle modellmesher er egne design bygget i Blender (tools/blender/fn_*.py) med malt AO i vertexfarger: heltene Åsa og Eirik, fiendene Irrlys, Bille, Lemurianer, Imp, Soppdyr, Steingolem, Steintitan, Alloy Vulture og Bighorn Bison, de fire dronene, kiste og skrin.
- Heltene er bundet til et CC0-skjelett (Quaternius SWAT, via Poly Pizza) og bruker dets animasjoner: Idle, Run, Sword_Slash, Gun_Shoot, Roll, Death. Ingen CC-BY-ressurser leveres med spillet. Energiblad, skjold og energibue er bygget i kode og festet til håndleddsbeinene (WristR / WristL). Hjelperingen under helten vises gjennom fiender.

## 29. Innhold v5: Risk of Rain 2-systemer

- Gjenstander følger RoR2-fargene: Vanlig (hvit), Uvanlig (grønn), Legendarisk (rød), Boss (gul). Nye gjenstander: Medkit, Personal Shield Generator (skjold-stolpe i HUD), Will-o'-the-wisp og Harvester's Scythe.
- Artefakter (tidligere pakter) er frivillige regler før runden: Evolusjon, Frenesi, Svermer, Brutalitet, Offer, Ære, Glass, Ondskap, Sjel, Slekt og Kommando. Hvert gir bonus på datakjerner etter varme.
- Droner: ødelagte droner (Gunner, Healing, Missile, Incinerator) står i verden. Hold F og betal sølv for å reparere dem. De følger spilleren (maks 6) og skyter, leger, sprenger eller brenner automatisk.
- Nye fiender: Alloy Vulture (flyvende skytter) og Bighorn Bison (tung stormer).

## 30. Ny retning: tredjepersons skyter i stil med Risk of Rain 2

Fimbulnatt er bygget om fra ovenfra-og-ned overlevelse til tredjepersons PvE-roguelike.

- Kamera: over skulderen, fri mus (pekerlås), siktekors i midten. Sikt beregnes fra kameraet og treffer fiender og terreng.
- Bevegelse: automatisk sprint (Ctrl bytter), hopp med kantklatring og veggsprang, ekstra hopp fra Hopoo Feather, gli (C), bunny hop, hoppeplater, utility på Shift.
- Ferdigheter: fire plasser per overlevende (VM, HM, Shift, R) med nedkjøling og ladninger.
- Løkke: finn teleporteren, aktiver med E, lad innenfor kuppelen mens en vokter angripes, gå videre. Fem baner og Commencement med Mithrix. Vanskelighet \(= (1 + 0{,}0506 \cdot d \cdot t_{min}) \cdot 1{,}15^{baner}\).
- Baner: 21 hovedbaner og 7 skjulte riker med egen palett, terrengstil, vær og fiendesett.
- Overlevende: 11 med opplåsing (Commando, Huntress og Mercenary er åpne fra start). Opplåsing lagres i skyen sammen med resten.
- Gjenstander: 60 gjenstander i fire sjeldenhetsgrader, kister med rulleåpning, skriner, droner og artefakter.
- Ikke med: looping, utstyr (Q), DLC-overlevende, spesialmekanikk i skjulte riker, flerspiller.
