# Blender-verktøy for Fimbulnatt

Alle modellene i `assets/models/*.glb` er laget i Blender 5.3 med disse skriptene (lavpoly, flate farger).

- `fn_lib.py`: hjelpefunksjoner (materialer, bokser, kjegler, kuler), helt (`hero_base`), Åsa og GLB-eksport.
- `fn_models.py`: Eirik, de seks fiendene fra Jernskogen og sjefen Angerboda.
- `build_all.py`: bygger alt og skriver GLB-filer til `assets/models/`.

Kjør: `blender -b -P tools/blender/build_all.py`

Konvensjoner: Z opp i Blender, modellens front er Blender -Y (blir glTF +Z). Helter har noder som heter `leg_L`, `leg_R`, `arm_L`, `arm_R`, `body`, `head`, `weapon`; spillet animerer dem etter navn (Blender legger på `.001` ved dobbelte navn, spillet håndterer det). Fiender er slått sammen per materiale og blir til instansierte nett i spillet.
Mangler en modell, bruker spillet en enkel reservemodell.

## Risk of Rain 2-filer (v4 og v5)

- `fn_form.py`: organiske former (limb, ball, plate, ring, tube, spike, blade). `fn_ao.py`: bakt AO i vertexfarger.
- `fn_ror.py`, `fn_ror_enemies.py`, `fn_ror2.py`: fiender, sjef og droner. `fn_ror_heroes.py`, `fn_hero5.py`: helter.
- `fn_hero5.py` bygger Åsa og Eirik som egne meshes og binder dem stivt til skjelettet `CharacterArmature.001` fra Quaternius SWAT (CC0, Poly Pizza). Importer skjelettet først, deretter `build_hero5('asa')` og `export_hero5`.

## Helter (fn_hero6 og fn_h6_*)

Egne helter bygges parametrisk i Blender oppå Quaternius SWAT-skjelettet (CC0), slik at spillet kan gjenbruke SWAT-animasjonene.

- `fn_hero6.py`: kjerne (loft-bygger, primitiver, vekting, eksport med AO-baking)
- `fn_h6_parts.py`: delte deler (støvler, rustning, belter, hår, kapper)
- `fn_h6_heroes.py`: våpen og de elleve opprinnelige heltene
- `fn_h6_fem.py`: kvinnekropp, ansikt, hår og plagg
- `fn_h6_fheroes.py`: kvinnelige helter (Huntress, Artificer, Loader, Stifinner, Skygge, Knall, Rødfrakk)

Eksport: `export_hero6(mesh, path)` skriver en GLB uten animasjoner til `assets/models/<id>.glb`. Heltene ligger under `heroes` i `assets/manifest.json` og lastes ved behov.
