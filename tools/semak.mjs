// Semakan automatik data & kandungan (npm test)
import fs from 'fs'; import { KLINIK, PAPARAN } from '../src/klinik.js'; import { OTOT } from '../src/otot.js';
const A = JSON.parse(fs.readFileSync('public/data/atlas.json')), P = A.parts, N = new Set(P.map(p => p.n)), G = new Set(P.flatMap(p => p.p ?? [])); let e = 0; const x = (c, m) => { if (!c) { e++; console.log('GAGAL', m); } };
for (const [f, m] of Object.entries(A.files)) { x(fs.statSync(`public/data/${f}.bin`).size === m.a + m.b + m.c, f); x(P.filter(p => p.f === f).every((p, i) => p.l === i), 'susunan ' + f); }
for (const k of KLINIK) { x(k.n.some(n => N.has(n) || G.has(n)) || k.kul || k.re, 'tiada struktur: ' + k.t[0]); for (const n of k.n) if (!N.has(n) && !G.has(n)) console.log('nota: nama tidak wujud', n); for (const q of ['t', 'f', 'p', 'k']) x(k[q].length === 2 && k[q].every(Boolean), 'dwibahasa ' + k.t[0]); x(!k.v || PAPARAN[k.v], 'paparan ' + k.v); }
const ak = n => n.toLowerCase().replace(/[()]/g, '').replace(/ muscles?$/, ''), M = new Set(P.filter(p => p.k === 'otot').map(p => ak(p.n))); for (const n of OTOT.keys()) x(M.has(n), 'otot tidak dijumpai: ' + n);
for (const p of P) if (/^(Left|Right) (lung|kidney)/.test(p.n) || p.k === 'rangka' && p.s && Math.abs(p.c[0]) > .02) x((p.s === 'l') === (p.c[0] > 0), 'sisi ' + p.n);
for (const v of Object.keys(PAPARAN)) x(P.filter(p => p.v?.[v] !== undefined).length > 5, 'paparan kosong ' + v);
console.log(e ? e + ' ralat' : `OK: ${P.length} bahagian, ${KLINIK.length} topik klinikal, ${OTOT.size} otot`); process.exit(e ? 1 : 0);
