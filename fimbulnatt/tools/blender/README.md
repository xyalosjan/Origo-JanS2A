# Blender-verktøy for Fimbulnatt

Alle modellene i `assets/models/*.glb` er laget i Blender 5.3 med disse skriptene (lavpoly, flate farger).

- `fn_lib.py`: hjelpefunksjoner (materialer, bokser, kjegler, kuler), helt (`hero_base`), Åsa og GLB-eksport.
- `fn_models.py`: Eirik, de seks fiendene fra Jernskogen og sjefen Angerboda.
- `build_all.py`: bygger alt og skriver GLB-filer til `assets/models/`.

Kjør: `blender -b -P tools/blender/build_all.py`

Konvensjoner: Z opp i Blender, modellens front er Blender -Y (blir glTF +Z). Helter har noder som heter `leg_L`, `leg_R`, `arm_L`, `arm_R`, `body`, `head`, `weapon`; spillet animerer dem etter navn (Blender legger på `.001` ved dobbelte navn, spillet håndterer det). Fiender er slått sammen per materiale og blir til instansierte nett i spillet.
Mangler en modell, bruker spillet en enkel reservemodell.
