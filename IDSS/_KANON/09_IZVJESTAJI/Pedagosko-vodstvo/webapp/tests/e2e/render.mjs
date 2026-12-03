// Render e2e for the login screen in a clean browser context (jsdom, no network).
// Proves: embedded config present, no settings panel, no demo UI, login form intact.
// Run: node tests/e2e/render.mjs   (requires: npm install jsdom)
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
await new Promise(r => setTimeout(r, 1500));

const d = dom.window.document;
const q = s => d.querySelectorAll(s).length;
const cfg = dom.window.IDSS_CONFIG
  ? { url: dom.window.IDSS_CONFIG.url, klen: dom.window.IDSS_CONFIG.kljuc.length }
  : null;
const rez = {
  IDSS_CONFIG: cfg,
  panel_postavke_tekst: d.body.textContent.includes('Postavke veze') ? 1 : 0,
  cfg_url_input: q('#cfg-url'),
  demo_tekst_vidljiv: d.querySelector('#aplikacija').textContent.toLowerCase().includes('demo') ? 1 : 0,
  demo_dugmad: q('button[id^=demo]'),
  email_polje: q('#prijava-email'),
  lozinka_polje: q('#prijava-lozinka'),
  zlato_dugme: q('button.dugme.zlato'),
  karton_lidera: q('.karton-lidera'),
  greska_prikazana: q('.prijava .poruka.greska'),
  h1: d.querySelector('.prijava h1')?.textContent,
  js_greske: greske,
};
console.log(JSON.stringify(rez, null, 1));

let ok = true;
const t = (naziv, uslov) => { console.log((uslov ? 'PASS' : 'FAIL') + '  ' + naziv); if (!uslov) ok = false; };
t('window.IDSS_CONFIG ugrađen (url + ključ >20 znakova)', !!cfg && cfg.klen > 20 && cfg.url.startsWith('https://'));
t('nema panela "Postavke veze"', rez.panel_postavke_tekst === 0);
t('nema #cfg-url inputa', rez.cfg_url_input === 0);
t('nema demo teksta u vidljivom UI', rez.demo_tekst_vidljiv === 0);
t('nema demo dugmadi', rez.demo_dugmad === 0);
t('polje E-pošta renderovano', rez.email_polje === 1);
t('polje Lozinka renderovano', rez.lozinka_polje === 1);
t('dugme "Prijavi se" (dugme zlato)', rez.zlato_dugme === 1);
t('karton lidera renderovan', rez.karton_lidera === 1);
t('nema prikazane greške o vezi', rez.greska_prikazana === 0);
t('h1 naslov ispravan', rez.h1 === 'Pedagoško vodstvo · IDSS i IMH');
t('nema JS grešaka pri renderu', greske.length === 0);
process.exit(ok ? 0 : 1);
