# Rømmel Party 2 – 2.5D LIVE

Et norsk partyspill for 2–4 spillere, bygget som et live 2.5D-brett med konkurranser, items og kaos. Inspirert av Pummel Party, men med egne regler og norsk rømmel-humor.

**Mål:** Først til 15 Rømmelpoeng vinner.

## Spill

Åpne `index.html`, eller gå til `/rommel-party-2/` på GitHub Pages.

- Velg 2–4 spillere.
- Slå på CPU for å fylle ledige plasser.
- Kast terningen og flytt rundt det perspektivte 2.5D-brettet.
- Bruk items, trigge dueller og vinn live-konkurranser.

## 2.5D-brettet

Brettet bruker CSS-perspektiv med hevede ruter og 3D-brikker. Brettet vrir seg svakt når du holder over det, og brikkene løfter seg over rutenettet.

## Live-konkurranser

Etter hver fulle runde starter en av tre konkurranser. Alle spillerne gjennomfører den samme utfordringen, og poengene deles ut slik:

- 1. plass: 5 Rømmelpoeng
- 2. plass: 2 Rømmelpoeng

Konkurransene er:

1. **Pizzakast** – stopp markøren nær midten av den grønne sonen.
2. **Rømmel-reaksjon** – vent på grønt lys og trykk fortest mulig.
3. **Knappekrig** – hamre løs i fire sekunder; flest trykk vinner.

## Live-duell

Land på en duellrute for å utfordre en tilfeldig motspiller. Begge venter på signalet, og den første som trykker vinner 3 poeng. Trykker du for tidlig, går seieren til motstanderen.

## Items

| Item | Effekt |
|---|---|
| 🥊 Punching Glove | Slår en motspiller 3 ruter tilbake |
| 🥛 Surmelk | Motspilleren mister neste tur |
| 🐟 Fiskekake | Blokkerer neste negative effekt |
| 🫳 Rømmel-tyveri | Stjeler opptil 3 poeng |
| 🍕 Pizza | Spis og få 2 poeng |

## CPU

Spiller 1 er alltid menneskelig. Spiller 2–4 kan styres av CPU. CPU kaster terningen automatisk, deltar i konkurranser og duellerer med realistiske resultater.

## Teknisk

Selvstendig HTML-fil med innebygd CSS og JavaScript. Ingen rammeverk, byggesteg eller eksterne avhengigheter. Fungerer på desktop og mobil.
