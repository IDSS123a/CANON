// Test Edge funkcije psih-ai-ocjena u Nodeu (bez mreže): Supabase RPC i Gemini su lažni, podaci su sintetički.
// Pokretanje: node --experimental-strip-types --no-warnings tests/51_ai_funkcija.mjs
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
const DIR = path.dirname(url.fileURLToPath(import.meta.url));
const FN = path.join(DIR, '..', 'supabase', 'functions', 'psih-ai-ocjena.ts');
let handler; let ENV = {};
globalThis.Deno = { serve: (h) => { handler = h; }, env: { toObject: () => ENV } };
const sadrzaj = { rad_sa_ucenicima: { individualni_razgovori: 12, napomena: 'Sintetički sadržaj.' }, zakljucak: 'Sintetički zaključak.' };
// Sintetički identitet koji NE smije stići do modela.
const IME = 'Testna Psihologinja', TEL = '+38761999777', MAIL = 'psiholog.test@primjer.ba';
const IZV = { id: 'iz-1', godina: 2026, mjesec: 11, status: 'podnesen', ciklus: 1, na_vrijeme: true, podnesen_u: '2026-12-03T10:00:00Z',
  ime_prezime: IME, telefon: TEL, email: MAIL, bodovi: { konacno: 883 }, sadrzaj, rizici: [{ kod: 'R1', opis: 'o', ozbiljnost: 'srednja', status: 'otvoren', korektivna_mjera: 'm', rok_mjere: '2026-12-20' }], preporuke: [{ naslov: 'n', obrazlozenje: 'z', utjecaj: 'u' }] };
const D = 'Bearer ' + 'd'.repeat(30), P = 'Bearer ' + 'p'.repeat(30);
const FX = {
  [D]: { idss_psih_profil: { ok: true, uloga: 'direktor', email: 'direktor@idss.ba' }, idss_psih_arhiva: { ok: true, izvjestaji: [{ id: 'iz-0', godina: 2026, mjesec: 10, podnesen_u: '2026-11-04T09:00:00Z' }, IZV, { id: 'iz-2', mjesec: 12, podnesen_u: null }] }, idss_psih_ucitaj: { ok: true, izvjestaj: IZV } },
  [P]: { idss_psih_profil: { ok: true, uloga: 'psiholog', email: MAIL } },
};
const mk = (st, b) => ({ ok: st >= 200 && st < 300, status: st, json: async () => { if (b === undefined) throw new Error('bez tijela'); return b; } });
const GOOD = { ukupna_ocjena: 'dobra', sazetak: 'Sažetak.', snage: ['a'], zapazanja_i_nedostaci: ['b'], procjena_po_oblastima: [{ oblast: 'Učenici', procjena: 'ok' }],
  preporuka_direktoru: { odluka: 'odobriti uz napomene', obrazlozenje: 'Jer.', koraci: ['k'] }, pitanja_za_psihologa: ['p?'], ogranicenja: 'nema' };
const OK = () => mk(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(GOOD) }] } }], modelVersion: 'lazni-model' });
let gem = [], gemOdg;
const f = async (u, i) => {
  if (u.includes('generativelanguage')) { const model = u.split('/models/')[1].split(':')[0]; const b = JSON.parse(i.body); gem.push({ u, model, puno: !!b.generationConfig.thinkingConfig, b, h: i.headers }); return gemOdg(model, b); }
  const ime = u.split('/rpc/')[1]; const o = FX[i.headers.Authorization]?.[ime]; return o === undefined ? mk(401, null) : mk(200, o);
};
const baza = { SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_ANON_KEY: 'anon', GEMINI_API_KEY: 'k' };
const ROKOVI = []; const origTimeout = AbortSignal.timeout.bind(AbortSignal);
AbortSignal.timeout = (ms) => { ROKOVI.push(ms); return origTimeout(ms); };
globalThis.fetch = f;   // funkcija koristi globalni fetch: nijedan poziv ne izlazi na mrežu
await import(url.pathToFileURL(FN).href);
const realSetTimeout = globalThis.setTimeout; globalThis.setTimeout = (fn, ms) => realSetTimeout(fn, 0);   // pauza između krugova bez čekanja
const poziv = async (auth, m = 'POST', env = baza, odg = OK) => { gem = []; gemOdg = odg; ENV = env; const r = await handler(new Request('https://x/f', { method: m, headers: auth ? { authorization: auth } : {} })); return { http: r.status, ...(r.status === 204 ? {} : await r.json()) }; };
let prolaz = 0, pad = 0; const t = (uslov, opis, x) => { if (uslov) prolaz++; else { pad++; console.log('PAD:', opis, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };

// 1. Uspjeh + anonimizacija
let r = await poziv(D);
t(r.ok && r.ocjena.ukupna_ocjena === 'dobra' && r.izvjestaj.id === 'iz-1' && r.izvjestaj.mjesec === 11, 'direktor dobija ocjenu posljednjeg podnesenog izvještaja', r);
t(r.verzija === 'v5' && r.model === 'lazni-model', 'odgovor nosi verziju funkcije i model', r);
t(gem.length === 1 && gem[0].model === 'gemini-3.8-flash', 'prvi pokušaj je gemini-3.8-flash', gem.map(g => g.model));
const q = JSON.stringify(gem[0].b);
t(!q.includes(IME) && !q.includes(TEL) && !q.includes(MAIL), 'ime, telefon i e-pošta psihologa nisu poslani modelu');
t(!q.includes('"bodovi"') && !q.includes('883'), 'bodovi nisu poslani modelu');
t(gem[0].h['x-goog-api-key'] === 'k' && !gem[0].u.includes('k=') && !gem[0].u.includes('key'), 'ključ samo u zaglavlju, ne u adresi', gem[0].u);
// 2. AI_MODEL iz tajne ide prvi; neispravno ime se ignoriše
r = await poziv(D, 'POST', { ...baza, AI_MODEL: 'gemini-9-test' }); t(gem[0].model === 'gemini-9-test', 'AI_MODEL je prvi u lancu', gem.map(g => g.model));
r = await poziv(D, 'POST', { ...baza, AI_MODEL: 'x/../y' }); t(gem[0].model === 'gemini-3.8-flash', 'neispravan AI_MODEL se ignoriše', gem.map(g => g.model));
// 3. 404 na prvom modelu → sljedeći model uspijeva
r = await poziv(D, 'POST', baza, (m) => m === 'gemini-3.8-flash' ? mk(404, { error: { message: 'model not found' } }) : OK());
t(r.ok && gem.map(g => g.model).join() === 'gemini-3.8-flash,gemini-3.6-flash', '404 → prelazak na sljedeći model', gem.map(g => g.model));
// 4. 400 zbog parametra → isti model s najmanjim skupom (bez thinkingConfig)
r = await poziv(D, 'POST', baza, (m, b) => b.generationConfig.thinkingConfig ? mk(400, { error: { message: 'Unknown name thinkingBudget' } }) : OK());
t(r.ok && gem.length === 2 && gem[0].puno && !gem[1].puno && gem[1].model === 'gemini-3.8-flash', '400 → isti model bez thinkingConfig', gem.map(g => [g.model, g.puno]));
// 5. Svi modeli 404 → jasna poruka s HTTP kodom, detaljima i verzijom
r = await poziv(D, 'POST', baza, () => mk(404, { error: { message: 'gone' } }));
t(!r.ok && r.kod === 'GRESKA_AI' && /HTTP 404/.test(r.poruka) && /\[funkcija v5\]/.test(r.poruka) && /gemini-3\.5-flash-lite: 404/.test(r.poruka), 'svi 404 → poruka s HTTP 404, tragom i verzijom', r);
t(gem.length === 4, 'svaki od 4 modela pokušan tačno jednom', gem.length);
// 6. 429 → odmah stop (kvota), bez drugih modela
r = await poziv(D, 'POST', baza, () => mk(429, { error: { message: 'quota' } }));
t(!r.ok && /kvota/.test(r.poruka) && /HTTP 429/.test(r.poruka) && gem.length === 1, '429 → poruka o kvoti, bez daljih pokušaja', [r, gem.length]);
// 7. 403 → poruka o ključu
r = await poziv(D, 'POST', baza, () => mk(403, { error: { message: 'denied' } }));
t(!r.ok && /ključ nije prihvaćen/.test(r.poruka) && /HTTP 403/.test(r.poruka), '403 → poruka o ključu', r);
// 8. 503 svuda → dva kruga pa poruka o preopterećenju
r = await poziv(D, 'POST', baza, () => mk(503, undefined));
t(!r.ok && /preopterećena/.test(r.poruka) && gem.length === 8, '503 → dva kruga (8 poziva) i poruka o preopterećenju', [r.poruka, gem.length]);
// 9. 503 pa uspjeh u drugom krugu
let n = 0; r = await poziv(D, 'POST', baza, () => (++n <= 4 ? mk(503, {}) : OK()));
t(r.ok && gem.length === 5, '503 u prvom krugu → uspjeh u drugom', gem.length);
// 10. Isteklo vrijeme jednog modela → sljedeći model (nema 90 s čekanja ni generičke poruke)
r = await poziv(D, 'POST', baza, (m) => { if (m === 'gemini-3.8-flash') throw new DOMException('timeout', 'TimeoutError'); return OK(); });
t(r.ok && gem.map(g => g.model).join() === 'gemini-3.8-flash,gemini-3.6-flash', 'isteklo vrijeme → sljedeći model', gem.map(g => g.model));
r = await poziv(D, 'POST', baza, () => { throw new DOMException('timeout', 'TimeoutError'); });
t(!r.ok && /nije odgovorila na vrijeme/.test(r.poruka) && /bez odgovora/.test(r.poruka), 'svi istekli → poruka o vremenu s tragom', r);
// 11. Neispravan JSON od modela
r = await poziv(D, 'POST', baza, () => mk(200, { candidates: [{ content: { parts: [{ text: 'nije json' }] }, finishReason: 'MAX_TOKENS' }] }));
t(!r.ok && r.kod === 'GRESKA_AI' && /MAX_TOKENS/.test(r.poruka), 'neispravan AI odgovor → greška s razlogom', r);
r = await poziv(D, 'POST', baza, () => ({ ok: true, status: 200, json: async () => { throw new Error('x'); } }));
t(!r.ok && /Neispravan odgovor/.test(r.poruka), 'neparsiv odgovor → greška', r);
// 12. Ovlaštenja i metode (nepromijenjeno ponašanje)
r = await poziv(P); t(!r.ok && r.kod === 'NEOVLASTEN' && r.http === 403 && gem.length === 0, 'psihologu zabranjeno, model se ne poziva', r);
r = await poziv(null); t(!r.ok && r.http === 401, 'bez prijave → 401', r);
r = await poziv('Bearer kratko'); t(!r.ok && r.http === 401, 'neispravan token → 401', r);
r = await poziv(D, 'GET'); t(!r.ok && r.http === 405, 'GET → 405', r);
r = await poziv(D, 'OPTIONS'); t(r.http === 204, 'OPTIONS → 204');
r = await poziv(D, 'POST', { ...baza, GEMINI_API_KEY: '' }); t(!r.ok && r.kod === 'NIJE_POSTAVLJENO', 'bez ključa → NIJE_POSTAVLJENO', r);
r = await poziv(D, 'POST', { ...baza, AI_DOZVOLJENI_EMAIL: 'neko.drugi@idss.ba' }); t(!r.ok && r.kod === 'NEOVLASTEN', 'drugi direktorov e-mail nije dozvoljen', r);

// 13. Vremenska ograničenja (N-02): po modelu najviše 45 s, ukupno ispod 100 s čekanja objavljene stranice
ROKOVI.length = 0; r = await poziv(D, 'POST', baza, () => { throw new DOMException('timeout', 'TimeoutError'); });
const gemRokovi = ROKOVI.filter(ms => ms !== 20000);
t(gemRokovi.length > 0 && Math.max(...gemRokovi) <= 45000, 'svaki poziv modela traje najviše 45 s', gemRokovi);
t(gemRokovi.length > 0 && Math.max(...gemRokovi) <= 85000, 'ukupni okvir 85 s (stranica čeka 100 s)', gemRokovi);
console.log(`AI funkcija (psiholog): ${prolaz} prolaz, ${pad} pad`); process.exit(pad ? 1 : 0);
