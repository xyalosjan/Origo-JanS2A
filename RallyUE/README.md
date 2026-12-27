# Rally for Unreal Engine 5.9

Dette er C++-prosjektet for Rally. Grenen inneholder ingen publisert nettversjon. Motstanderen er fortsatt CPU. Nettspill krever separat integrasjon av spillernes input, kampstatus og romtjeneste.

## Bygg på Windows

Installer UE 5.9 med Wasm i Epic Games Launcher, Visual Studio med C++ for Unreal, Blender med NumPy og Python 3. Installer [emsdk](https://github.com/emscripten-core/emsdk) med emsdk install 6.0.10 og emsdk activate 6.0.10. Kjør i PowerShell i denne mappen med faktiske lokale stier.

```powershell
.\BuildWeb.ps1 -Sdk C:\emsdk -CheckOnly
.\BuildWeb.ps1 -Sdk C:\emsdk -Blender 'C:\Program Files (x86)\Steam\steamapps\common\Blender\blender.exe'
```

Angi -UE hvis motoren ligger utenfor brukerens Epic Games-mappe. Bygget regenererer to 4K-teksturer fra samme Blender-kode og importerer dem før pakking. De øvrige Unreal-ressursene ligger i Content/Rally. Art/make.py og hall.py er modellkildene. WebBuild er lokal utviklingsutdata. Test først med Unreals medfølgende webserver og en WebGPU-nettleser. Kontroller krav til HTTPS og cross-origin isolation før hosting. Publiser bare kontrollert Shipping-utdata, aldri hele prosjektmappen som spill.
