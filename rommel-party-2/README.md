# Rømmel Party 2

Et originalt norsk 3D-partyspill i nettleseren for 2–8 spillere: brettspill med kamera bak skulderen, 15 gjenstander og 10 minispill. Ingen navn, modeller, lyd eller brett er kopiert fra andre partyspill.

## Kjør spillet
Statisk side uten byggesteg. Lokalt: `python -m http.server 8000`, åpne `http://localhost:8000`. Kan også publiseres med GitHub Pages.

## Innhold
- **Figurvalg:** hver spiller velger sin egen av 16 figurer (8 Hyper3D-figurer og 8 lekefigurer), brukt både på brettet og i minispillene.
- **Brettspill:** 2–8 spillere (mennesker og roboter), terning, veiskiller, butikk, kister, feller og pokaler.
- **Brett:** solnedgangsørken med ruiner, rør og utskårne steinfliser.
- **Minispill i brettrunden:** Skytestuen (tredjeperson skyting), Snøkulerull, Flammekulene (lava), Neonslangen (lysspor), Malekampen og Bombekrigen (kasser og bombekrefter).
- **Øvrige minispill (kan velges i menyen):** Hammerløypa, Flisminnet, Nøkkelregnet og Trollbomba.
- **Robotnivå:** Lett, Normal, Vanskelig, Nådeløs.

## Kontroller
| Spiller | Bevege | Hopp | Handling |
|---|---|---|---|
| 1 | WASD | Mellomrom | F |
| 2 | Piltaster | Enter | Høyre Shift |
| 3 | IJKL | U | O |
| 4 | Num 8456 | Num 0 | Num 9 |

Håndkontroller støttes, og første spiller får styrespak på berøringsskjerm. Brettet: klikk eller tast 1–9, C for oversikt.

## Testet / ikke testet
- Testet i programvaregjengitt Chrome: oppstart, figurvalg, en full kamp med 8 roboter over 8 runder, og de seks brettspill-minispillene med roboter til slutt, uten konsollfeil.
- Ikke testet: menneskelig styring i minispill, håndkontroller, berøring/mobil, lyd og ytelse på ekte skjermkort.

## Begrensninger
- 10 av planlagte 48 minispill.
- Kulissene i brettet og de nye banene er laget i kode (`src/scenery.js`), ikke i Blender.

## Ressurser
Three.js (MIT), himmel fra Poly Haven (CC0), lekefigurer og kulisser laget i Blender (`tools/blender_kit.py`), Hyper3D-figurer og -kulisser laget av eieren, figuranimasjoner fra CC0-skjelett (Quaternius).

## Spill på nett

Velg **Spill på nett → Opprett spill**. De andre velger **Finn spill** (eller skriver romkoden). Inntil 8 spillere, ledige plasser fylles med roboter.
Verten kjører spillet og må holde fanen synlig. Forbindelsen er PeerJS (WebRTC, MIT-lisens, ligger i `vendor/peerjs`).
Testet med to nettleservinduer og simulert forbindelse; ikke testet mellom to fysiske enheter ennå.

Mus i minispillene (spiller 1 og nettspillere): venstreklikk = handling, høyreklikk = hopp. I Neonslangen spurter du med Shift, og lyssporene forsvinner etter 4,5 sekunder. I Skytestuen klikker du for å låse musen: mus sikter, hold venstre for å skyte, WASD går og tar sidesteg, mellomrom hopper, Esc frigjør musen.
