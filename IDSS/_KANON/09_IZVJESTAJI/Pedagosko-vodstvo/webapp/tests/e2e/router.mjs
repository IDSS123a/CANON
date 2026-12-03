// Router e2e: every nav screen must render SOMETHING into #glavni.
// With no network, Api calls fail and the router catch renders an error
// message — so an EMPTY #glavni (or a ReferenceError) means a broken
// screen reference. Regression test for DEC-29 (bare `ekranIzvjestaj`).
// Run: node tests/e2e/router.mjs   (requires jsdom)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom/lib/api.js')); }
catch { ({ JSDOM } = require('/tmp/node_modules/jsdom/lib/api.js')); }
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const korijen = join(dirname(fileURLToPath(import.meta.url)), '../..');
const html = readFileSync(join(korijen, 'index.html'), 'utf-8');
const greske = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'https://internationale-deutsche-schule-sarajevo.github.io/CANON/Pedagosko-vodstvo/',
});
dom.window.addEventListener('error', e => greske.push('window.error: ' + e.message));
await new Promise(r => setTimeout(r, 1200));

const KABINETI = ['pocetna', 'izvjestaj', 'idss', 'imh', 'harmonizacija', 'mentorstvo',
  'radionice', 'potencijali', 'tranzicije', 'preporuke', 'rizici', 'kalendar', 'arhiva', 'pregledi', 'admin'];

// Simuliraj prijavljenog korisnika (bez mreže — RPC pozivi failaju i router
// prikazuje poruku greške; bitno je da ekran NIJE prazan i da nema ReferenceError).
dom.window.eval(`UI.stanje.profil = { ime: 'Test', uloga: 'lider' };`);

let ok = true;
const t = (naziv, uslov) => { console.log((uslov ? 'PASS' : 'FAIL') + '  ' + naziv); if (!uslov) ok = false; };

for (const k of KABINETI) {
  greske.length = 0;
  dom.window.eval(`UI.idi('${k}');`);
  await new Promise(r => setTimeout(r, 700));
  const glavni = dom.window.document.getElementById('glavni');
  const djeca = glavni ? glavni.children.length : -1;
  const refGreska = greske.some(g => /ReferenceError|is not defined/.test(g));
  t(`ekran "${k}" renderuje sadržaj (djeca: ${djeca})`, djeca >= 1);
  if (refGreska) { console.log('FAIL    ReferenceError: ' + greske.filter(g => /ReferenceError/.test(g)).join('; ')); ok = false; }
}

process.exit(ok ? 0 : 1);
