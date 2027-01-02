// GitHub Pages shares Three.js and the room module with Solhavn.
import {readFile,writeFile} from 'node:fs/promises'
import {stripTypeScriptTypes} from 'node:module'
const source=await readFile('main.ts','utf8')
await writeFile('integration/standalone.js',stripTypeScriptTypes(source)
 .replace("'three'","'../rommel-party-2/vendor/three.module.js'")
 .replace("'./room.ts'","'./room.js'")
 .replace("new URL('./',","new URL('./public/',"))
