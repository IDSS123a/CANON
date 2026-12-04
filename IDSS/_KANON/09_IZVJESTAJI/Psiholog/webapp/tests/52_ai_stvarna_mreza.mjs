// Test v6 sa STVARNIM fetch-om i lokalnim HTTP serverom koji glumi Google (zastoj, tišina, ponavljanje, spor ali ispravan odgovor).
// Ništa ne izlazi na internet; podaci su sintetički. Rok modela je u testu skraćen na 1,5 s.
// Pokretanje: node --experimental-strip-types --no-warnings tests/52_ai_stvarna_mreza.mjs
import http from 'node:http'; import url from 'node:url'; import path from 'node:path';
const FN = path.join(path.dirname(url.fileURLToPath(import.meta.url)), '..', 'supabase', 'functions', 'psih-ai-ocjena.ts');
const GOOD = { ukupna_ocjena: 'dobra', sazetak: 'S.', snage: ['a'], zapazanja_i_nedostaci: ['b'], procjena_po_oblastima: [], preporuka_direktoru: { odluka: 'odobriti', obrazlozenje: 'J.', koraci: [] }, pitanja_za_psihologa: [], ogranicenja: '' };
const ev = o => 'data: ' + JSON.stringify(o) + '\r\n\r\n';
let scenarij = {};
const srv = http.createServer((req, res) => {
  const model = req.url.split('/models/')[1].split(':')[0]; const s = scenarij[model] || 'ok';
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  if (s === 'zastoj') { res.write(ev({ candidates: [{ content: { parts: [{ text: '{"uk' }] } }] })); return; }       // nikad ne završava
  if (s === 'tisina') return;                                                                                     // ni prvi dio
  if (s === 'ponavlja') { const iv = setInterval(() => { if (res.destroyed) return clearInterval(iv); res.write(ev({ candidates: [{ content: { parts: [{ text: 'Ponavljanje istog teksta bez kraja. '.repeat(6) }] } }] })); }, 5); req.on('close', () => clearInterval(iv)); return; }
  if (s === 'sporo') { const t = JSON.stringify(GOOD); let i = 0; const iv = setInterval(() => { if (i >= t.length) { clearInterval(iv); res.end(ev({ candidates: [{ content: { parts: [{ text: '' }] }, finishReason: 'STOP' }], usageMetadata: { candidatesTokenCount: 40, thoughtsTokenCount: 900 } })); return; } res.write(ev({ candidates: [{ content: { parts: [{ text: t.slice(i, i + 20) }] } }] })); i += 20; }, 30); return; }
  res.end(ev({ candidates: [{ content: { parts: [{ text: JSON.stringify(GOOD) }] }, finishReason: 'STOP' }] }));
});
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const port = srv.address().port;
const pravi = globalThis.fetch; let otvoreni = 0;
globalThis.fetch = (u, i) => {
  if (String(u).includes('generativelanguage')) { otvoreni++; return pravi(String(u).replace('https://generativelanguage.googleapis.com', `http://127.0.0.1:${port}`), i); }
  const ime = String(u).split('/rpc/')[1]; const o = { idss_psih_profil: { ok: true, uloga: 'direktor', email: 'direktor@idss.ba' }, idss_psih_arhiva: { ok: true, izvjestaji: [{ id: 'x', godina: 2026, mjesec: 11, podnesen_u: '2026-12-01' }] }, idss_psih_ucitaj: { ok: true, izvjestaj: { id: 'x', godina: 2026, mjesec: 11, sadrzaj: { a: 1 } } } }[ime];
  return Promise.resolve(new Response(JSON.stringify(o), { status: 200 }));
};
const rs = globalThis.setTimeout; globalThis.setTimeout = (fn, ms, ...ost) => rs(fn, ms === 3000 ? 0 : (ms >= 30000 && ms <= 45000) ? 1500 : ms, ...ost);   // rok modela 1,5 s
const LOG = []; console.error = (...a) => LOG.push(a.join(' '));
let h; globalThis.Deno = { serve: x => { h = x; }, env: { toObject: () => ({ SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'a', GEMINI_API_KEY: 'k' }) } };
await import(url.pathToFileURL(FN).href);
const poziv = async () => { LOG.length = 0; const t0 = Date.now(); const r = await (await h(new Request('https://x/f', { method: 'POST', headers: { authorization: 'Bearer ' + 'd'.repeat(30) } }))).json(); return { ms: Date.now() - t0, r }; };
let prolaz = 0, pad = 0; const t = (u, opis, x) => { if (u) prolaz++; else { pad++; console.log('PAD:', opis, JSON.stringify(x).slice(0, 400)); } };
const SVI = { 'gemini-3.8-flash': 'zastoj', 'gemini-3.6-flash': 'tisina', 'gemini-3.5-flash-lite': 'ponavlja', 'gemini-2.5-flash': 'zastoj' };
for (const [naziv, sc, ocekivano] of [['zastoj nakon prvog dijela', { 'gemini-3.8-flash': 'zastoj' }, 'isteklo vrijeme'], ['tišina', { 'gemini-3.8-flash': 'tisina' }, 'isteklo vrijeme'],
                                      ['ponavljanje', { 'gemini-3.8-flash': 'ponavlja' }, 'ponavljanje teksta'], ['sporo ali ispravno', { 'gemini-3.8-flash': 'sporo' }, null]]) {
  scenarij = sc; const { ms, r } = await poziv();
  if (ocekivano) {
    t(r.ok && r.model === 'gemini-3.6-flash', naziv + ' → sljedeći model daje ocjenu', r);
    t(LOG.some(l => l.includes('model":"gemini-3.8-flash') && l.includes('razlog=' + ocekivano)), naziv + ' → razlog u zapisu', LOG);
  } else t(r.ok && r.model === 'gemini-3.8-flash' && LOG.some(l => l.includes('"misli":900')), naziv + ' → prihvaćen, zapisani tokeni razmišljanja', [r, LOG]);
  t(ms < 4000, naziv + ' → bez dugog čekanja', ms);
}
scenarij = SVI; { const { r } = await poziv();
  t(!r.ok && /nije odgovorila na vrijeme/.test(r.poruka) && /bez prvog dijela/.test(r.poruka) && /ponavljanje teksta/.test(r.poruka) && /\[funkcija v6\]/.test(r.poruka), 'svi zakažu → jasna poruka s tragom', r);
  t(!LOG.join(' ').includes('Ponavljanje istog teksta'), 'zapis ne sadrži tekst modela', LOG); }
console.log(`AI funkcija (stvarna mreža): ${prolaz} prolaz, ${pad} pad`);
srv.closeAllConnections(); srv.close(); process.exit(pad ? 1 : 0);
