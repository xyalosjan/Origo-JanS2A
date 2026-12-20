// Skriver src/core/version.js: versjon fra ?v= i fimbulnatt.html og byggetidspunkt (Oslo-tid).
import fs from 'fs';
const html = fs.readFileSync(new URL('../../fimbulnatt.html', import.meta.url), 'utf8');
const v = (html.match(/game\.js\?v=(\d+)/) || [])[1] || '0';
const t = new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(',', '');
fs.writeFileSync(new URL('../src/core/version.js', import.meta.url), `// generert av scripts/stamp.mjs (ikke rediger)\nexport const VERSION = 'v${v}';\nexport const BUILT = '${t}';\n`);
console.log('versjon', 'v' + v, t);
