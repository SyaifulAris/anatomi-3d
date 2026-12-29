// Langkah 2: ringkaskan mesh, susun ikut sistem, mampatkan. Guna: node tools/02_build.mjs <raw> <TA2.csv> <keluar>
import fs from 'fs'; import path from 'path';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
import { namaMelayu } from './nama.mjs';
const [RAW, TA, OUT] = process.argv.slice(2);
await S.ready; await E.ready; S.useExperimentalFeatures = true;
fs.mkdirSync(OUT, { recursive: true });
const meta = JSON.parse(fs.readFileSync(RAW + '/meta.json'));
const fd = fs.openSync(RAW + '/geo.bin');
const base = n => n.replace(/\.(r|l|g|[oe]\d*[lr]?)$/, '').trim();
const sideOf = n => { const m = n.match(/\.(?:[oe]\d*)?([lr])$/); if (m) return m[1]; return /\bright\b/i.test(n) ? 'r' : /\bleft\b/i.test(n) ? 'l' : ''; };

// --- istilah Latin (TA2) ---
const latin = {};
for (const ln of fs.readFileSync(TA, 'utf8').split(/\r?\n/)) { const c = ln.replace(/^\uFEFF?"|"$/g, '').split(';'); if (c.length > 2 && c[1] && c[2]) latin[c[1].toLowerCase().trim()] ??= c[2].trim(); }

// --- warna mengikut bahan asal ---
const names = Object.entries(meta.mats).sort((a, b) => a[1] - b[1]).map(x => x[0]);
const RULES = [
  [/^Artery/, 'c4362c'], [/^Vein/, '3f68b0'], [/^Pulmonary artery/, '6a62b8'], [/^Pulmonary vein/, 'd2566a'], [/^Tendon|^Diaphragm-t/, 'e6dcc6'], [/^Ligament|^Articular capsule/, 'd3d9cf'],
  [/^Fascia/, 'c9cfd0'], [/^Bursa/, '7fb4c4'], [/^Cartilage/, 'b9d0d2'], [/^Bone|^Suture/, 'e6d9ba'], [/^Teeth-roots|^Dentine/, 'e3d3a8'], [/^Teeth/, 'f7f3e6'],
  [/^Nerve/, 'e9c23f'], [/^Lymph/, '6fae5b'], [/^Skin-in/, 'b97a63'], [/^Skin/, 'd9a98a'], [/^Nail/, 'e9c3b2'], [/^Fat/, 'e8c565'],
  [/^Brain-Inner|^Interlobar/, 'c98f82'], [/^Brain$/, 'd8a69a'], [/^Cerebellum/, 'c58a72'], [/^White matter/, 'ece4d6'], [/^Nucleus \(eff/, 'c4483a'], [/^Nucleus \(aff/, '4c83b4'], [/^Nucleus/, '9d6a86'], [/^LCR/, '7cc4c4'],
  [/^Parietal lobe/, 'd9a24e'], [/^Occipital lobe/, '9a86c4'], [/^Frontal lobe/, 'd98a7e'], [/^Temporal lobe/, '7fae7a'], [/^Limbic lobe/, 'c07aa0'], [/^Insula/, '6aa3b0'],
  [/^Cornea/, 'bcd8dc'], [/^Eye/, 'f1efe8'], [/^Iris/, '6b4a2c'], [/^Black/, '20201f'],
  [/^Lung-base/, 'd99a94'], [/^Lung/, 'd99a94'], [/^Bronchi/, 'cfd6c4'], [/^Intestine/, 'd99b84'], [/^Gallbladder/, '5f8a3a'], [/^Ductus/, '9aa83e'], [/^Gland/, 'd6a35c'], [/^Peritoneum/, 'e2b56e'], [/^Mucosa/, 'cc6f6c'],
  [/^Organ-/, '96453a'], [/^Organ/, 'b5594a'], [/^Text|^$/, 'c98d7c'],
  [/^Origin|^Muscular origin|^End-/, 'e0862f'],
];
const MUS = ['b0493f', 'a8433a', 'b85247', 'a54a42', 'b24a3a'];
const muscleMats = /^(Adductor|Abductor|Extension|Flexion|Trapezius|Ingestion|Phonation|Orbicularis|Internal rot|External rot|Depressor|Levator|Diaphragm|Superficial|Biarticular|Masticator|Extensor)/;
let mi = 0; const pal = names.map(n => { const r = RULES.find(r => r[0].test(n)); return r ? r[1] : muscleMats.test(n) ? MUS[mi++ % MUS.length] : (console.log('warna lalai', n), 'c0a090'); });
const extra = {}; const colour = h => { extra[h] ??= (pal.push(h), pal.length - 1); return extra[h]; };
const ORGAN = [[/^Liver$/, '8e3b31'], [/segment.* of liver \((\w+)\)/, null], [/^Stomach/, 'd58d7c'], [/^Spleen/, '7b3a4e'], [/^Pancreas/, 'dbb06a'], [/^Kidney/, '9a4338'], [/^Suprarenal/, 'dda94a'], [/^Urinary bladder/, 'd9a78c'], [/^(Ureter|Renal pelvis|Urethra)/, 'e2c27a'],
  [/^Oesophagus/, 'cf8a78'], [/^Duodenum/, 'dba07c'], [/^Jejunum/, 'dfa58d'], [/^Rectum/, 'b9735a'], [/colon/i, 'c98567'], [/^Vermiform/, 'c26a50'], [/^Tongue/, 'c9645e'], [/^Thyroid gland/, 'b8553f'], [/parathyroid/i, 'e3b34d'], [/^Testis/, 'dcb49c'], [/^Epididymis/, 'c98a6c'], [/^Prostate/, 'b97a64'], [/^Trachea/, 'c9d3cf'],
  [/^(Left|Right) ventricle/, 'a63d33'], [/^(Left|Right) atrium/, 'b9574b'], [/leaflet/, 'ecdcc0'], [/papillary/, 'c5695a'], [/thymus/, 'dcae8c'], [/^Epiglottis/, 'd9cfa6'], [/taenia/i, 'e3c0a4'], [/^Hairs|^Eyelash|^Pubic hairs/, '3b2a20'], [/^Lens/, 'cfe3e6'], [/^Vitreous/, 'c9dfe0'], [/^Retina/, 'd9825f'], [/^(Common|Bile) ?.*duct$|^Bile duct/, '6f9440']];
const SEG = ['b5574a', 'c98a4a', 'b3a04a', '6f9a5a', '4f938c', '5a7db0', '8a6bb0', 'b0628e'];

// --- kumpulan (togol) dan fail ---
const has = (p, ...a) => p.path.some(x => a.includes(base(x))) || a.includes(base(p.n));
function kumpulan(p) {
  const c = p.col;
  switch (p.sys) {
    case 1: return 'rangka'; case 2: return 'asal'; case 3: return 'sendi';
    case 4: return (c.includes('Fascia') || c.includes('Bursae') || c.includes('Tendon sheaths') || /fascia|bursa|retinaculum|tendon sheath|fibrous sheath|septum|aponeurosis of|Linea alba|sheath/i.test(p.n)) && !/^(Epicranial|Tensor)/.test(p.n) ? 'fascia' : 'otot';
    case 5: return has(p, 'Heart', 'Arteries of heart', 'Cardiac veins') ? 'jantung' : has(p, 'Venous system') ? 'vena' : 'arteri';
    case 6: return 'limfa';
    case 7: return has(p, 'Sense organs') ? 'deria' : has(p, 'Peripheral nervous system') ? 'saraf' : 'otak';
    case 8: return has(p, 'Respiratory system') ? 'respiratori' : has(p, 'Digestive system') ? 'hadam' : has(p, 'Urinary system') ? 'urinari' : has(p, 'Genital systems') ? 'pembiakan' : has(p, 'Endocrine glands') ? 'endokrin' : 'membran';
    case 9: return 'kulit';
  }
}
const FAIL = { rangka: 'rangka', sendi: 'sendi', asal: 'asal', otot: 'otot', fascia: 'fascia', arteri: 'salur', vena: 'salur', jantung: 'jantung', saraf: 'saraf', otak: 'otak', deria: 'saraf', limfa: 'saraf', respiratori: 'organ', hadam: 'organ', urinari: 'organ', pembiakan: 'organ', endokrin: 'organ', membran: 'fascia', kulit: 'kulit' };
const ERR = { rangka: .4, sendi: .35, asal: .5, otot: .75, fascia: .7, arteri: .3, vena: .35, jantung: .3, saraf: .3, otak: .4, deria: .12, limfa: .5, respiratori: .4, hadam: .5, urinari: .35, pembiakan: .35, endokrin: .3, membran: .8, kulit: .55 };
const lapis = (p, k) => k === 'kulit' ? 0 : k === 'fascia' ? 1 : k === 'otot' ? (/^Diaphragm/.test(p.n) ? 5 : p.d === undefined || p.d < .42 ? 1 : p.d < 1.05 ? 2 : 3) : ['arteri', 'vena', 'saraf', 'limfa'].includes(k) ? 4 : ['rangka', 'sendi', 'asal'].includes(k) ? 6 : 5;

// --- had koordinat ---
const lo = [9, 9, 9], hi = [-9, -9, -9]; const buf = (o, n) => { const b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, o); return b.buffer.slice(b.byteOffset, b.byteOffset + n); };
for (const p of meta.parts) { p.v = new Float32Array(buf(p.off, p.nv * 12)); p.lo = [9, 9, 9]; p.hi = [-9, -9, -9]; for (let i = 0; i < p.v.length; i++) { const k = i % 3; p.lo[k] = Math.min(p.lo[k], p.v[i]); p.hi[k] = Math.max(p.hi[k], p.v[i]); } for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.lo[k]); hi[k] = Math.max(hi[k], p.hi[k]); } }
const LEBIH = .03; for (let k = 0; k < 3; k++) { lo[k] -= LEBIH; hi[k] += LEBIH; } // ruang untuk kain penutup
const span = Math.max(...hi.map((h, k) => h - lo[k]));

// --- pembetulan ralat label dalam sumber (disemak dengan kedudukan sebenar) ---
const TUKAR = { 'Lat_Fis-ant-Horizont': 'Anterior horizontal ramus of lateral sulcus', 'Lat_Fis-ant-Vertical': 'Anterior vertical ramus of lateral sulcus', 'Lat_Fis-post': 'Posterior ramus of lateral sulcus', 'Sulcus interm_prim-Jensen': 'Intermediate sulcus of Jensen', "Inferior vein of left ventricle (//Posterior '')": 'Inferior vein of left ventricle (second)', 'Ascending part of trapezius muscle': 'Descending part of trapezius muscle', 'Descending part of trapezius muscle': 'Ascending part of trapezius muscle', 'Jejunum': 'Jejunum and ileum', 'Descending colon': 'Descending and sigmoid colon', 'Sigmoid colon': 'Rectum', 'Ascending colon': 'Caecum and ascending colon' };
const nBetul = n => { const b = base(n); return TUKAR[b] ? TUKAR[b] + n.slice(b.length) : n; };
for (const p of meta.parts) {
  p.n = nBetul(p.n); p.path = p.path.map(nBetul);
  if (/^Posterior leaflet of left/.test(p.n)) p.path = ['Left atrioventricular valve.g', ...p.path.slice(1)];
  const m = p.n.match(/\.(l|r)$/), x = (p.lo[0] + p.hi[0]) / 2; if (m && Math.abs(x) > .025 && (m[1] === 'l') !== (x > 0)) { console.log('tukar sisi', p.n); p.n = p.n.replace(/\.(l|r)$/, m[1] === 'l' ? '.r' : '.l'); }
}

// --- kain penutup (sarung pendek) dijana daripada bentuk kulit ---
const kain = (() => {
  const NA = 72, Y0 = .665, Y1 = .972, NY = 26, lv = Array.from({ length: NY }, () => []);
  for (const p of meta.parts) if (p.sys === 9 && !/Hairs|hairs/.test(p.n) && !p.path.some(x => /upper limb/.test(x))) for (let i = 0; i < p.v.length; i += 3) { const q = Math.round((p.v[i + 1] - Y0) / (Y1 - Y0) * (NY - 1)); for (const d of [-1, 0, 1]) lv[q + d]?.push([p.v[i], p.v[i + 2]]); }
  const zc = -.01; let R = lv.map(pt => Array.from({ length: NA }, (_, a) => { const t = a / NA * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t); let m = 0; for (const [x, z] of pt) m = Math.max(m, x * c + (z - zc) * s); return m; }));
  R = R.map(h => h.map((_, a) => { let m = 9; for (let b = 0; b < NA; b++) { const c = Math.cos((a - b) / NA * 2 * Math.PI); if (c > .08) m = Math.min(m, h[b] / c); } return m; }));
  for (let k = 0; k < 4; k++) R = R.map((r, y) => r.map((_, a) => { let t = 0, w = 0; for (const dy of [-1, 0, 1]) for (const da of [-1, 0, 1]) { const q = R[y + dy]; if (!q) continue; t += q[(a + da + NA) % NA]; w++; } return Math.max(t / w, _ * .985); }));
  const V = [], I = []; R.forEach((r, y) => r.forEach((h, a) => { const t = a / NA * 2 * Math.PI, H = h + .007, yy = Y0 + (Y1 - Y0) * y / (NY - 1); V.push(H * Math.cos(t), yy, zc + H * Math.sin(t)); if (y) { const b = (a + 1) % NA, A = (y - 1) * NA; I.push(A + a, A + NA + a, A + b, A + b, A + NA + a, A + NA + b); } }));
  const v = Float32Array.from(V), q = { n: 'Kain penutup', sys: 9, nv: v.length / 3, nt: I.length / 3, path: [], col: [], v, I, lo: [9, 9, 9], hi: [-9, -9, -9] }; v.forEach((x, i) => { q.lo[i % 3] = Math.min(q.lo[i % 3], x); q.hi[i % 3] = Math.max(q.hi[i % 3], x); }); return q;
})();
meta.parts.push(kain);

const files = {}; const parts = []; const desc = {}; let bad = 0;
const rig = meta.rig, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
for (const p of meta.parts) {
  const k = kumpulan(p), f = FAIL[k], n = base(p.n);
  let v = p.v, t = p.I ?? new Uint32Array(buf(p.off + p.nv * 12, p.nt * 12)), m = p.I ? new Int32Array(p.nt) : new Int32Array(buf(p.off + p.nv * 12 + p.nt * 12, p.nt * 4));
  // cantum verteks bertindih
  const map = new Map(), re = new Uint32Array(p.nv), wv = [];
  for (let i = 0; i < p.nv; i++) { const key = `${Math.round(v[i * 3] * 5e4)},${Math.round(v[i * 3 + 1] * 5e4)},${Math.round(v[i * 3 + 2] * 5e4)}`; let q = map.get(key); if (q === undefined) { q = wv.length / 3; map.set(key, q); wv.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); } re[i] = q; }
  v = new Float32Array(wv); const nv = v.length / 3;
  // normal licin
  const N = new Float32Array(v.length); const groups = {};
  for (let i = 0; i < p.nt; i++) {
    const a = re[t[i * 3]], b = re[t[i * 3 + 1]], c = re[t[i * 3 + 2]]; if (a === b || b === c || a === c) continue;
    const ux = v[b * 3] - v[a * 3], uy = v[b * 3 + 1] - v[a * 3 + 1], uz = v[b * 3 + 2] - v[a * 3 + 2], wx = v[c * 3] - v[a * 3], wy = v[c * 3 + 1] - v[a * 3 + 1], wz = v[c * 3 + 2] - v[a * 3 + 2];
    if (k === 'otak' && Math.hypot(ux, uy, uz) > .15 || k === 'otak' && Math.hypot(wx, wy, wz) > .15) continue; // bucu terpencil dalam sumber
    const x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const q of [a, b, c]) { N[q * 3] += x; N[q * 3 + 1] += y; N[q * 3 + 2] += z; }
    (groups[m[i]] ??= []).push(a, b, c);
  }
  const ext = Math.max(...p.hi.map((h, i) => h - p.lo[i])), abs = Math.min(ERR[k] / 1000, ext * .012);
  // warna organ
  let over = p.I ? colour('5f8a92') : null; if (p.sys >= 5 && p.sys !== 9 || /^Hairs|^Eyelash|^Pubic hairs/.test(n)) { const r = ORGAN.find(r => r[0].test(n)); if (r) over = colour(r[1] ?? SEG[['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'].indexOf(n.match(/\((\w+)\)/)[1])]); }
  const vi = new Map(), P = [], Nn = [], M = [], I = [];
  for (const [mat, idx] of Object.entries(groups)) {
    let ix = new Uint32Array(idx);
    if (ix.length > 90) { const sc = S.getScale(v, 3); const r = S.simplify(ix, v, 3, 0, abs / sc, Object.keys(groups).length > 1 ? ['LockBorder'] : []); if (r[0].length >= 12) ix = r[0]; }
    for (const q of ix) { const key = q + '_' + mat; let j = vi.get(key); if (j === undefined) { j = P.length; vi.set(key, j); P.push([v[q * 3], v[q * 3 + 1], v[q * 3 + 2]]); const l = Math.hypot(N[q * 3], N[q * 3 + 1], N[q * 3 + 2]) || 1; Nn.push([N[q * 3] / l, N[q * 3 + 1] / l, N[q * 3 + 2] / l]); M.push(over ?? +mat); } I.push(j); }
  }
  if (!I.length) { bad++; console.log('kosong', p.n); continue; }
  const F = files[f] ??= { P: [], N: [], M: [], L: [], I: [], parts: 0 };
  const ri = new Uint32Array(I), remap = E.reorderMesh(ri, true, false)[0], b0 = F.P.length, NP = [];
  for (let i = 0; i < P.length; i++) if (remap[i] !== 0xffffffff) NP[remap[i]] = i;
  for (const o of NP) { F.P.push(P[o]); F.N.push(Nn[o]); F.M.push(M[o]); F.L.push(F.parts); }
  const i0 = F.I.length; for (const q of ri) F.I.push(q + b0);
  // sendi yang boleh digerakkan: [anggota, berat tegar] (berat -1 = tisu lembut, dikira dalam shader)
  const c = p.lo.map((l, i) => (l + p.hi[i]) / 2); let g;
  const s = sideOf(p.n); const limb = p.col.some(x => /upper limb/i.test(x)) || has(p, 'Regions of upper limb') ? 'ul' : p.col.some(x => /lower limb|foot/i.test(x)) || has(p, 'Regions of lower limb') ? 'll' : null;
  const J = ['ull', 'ulr', 'lll', 'llr'];
  for (const [i, j] of J.entries()) {
    const R = rig[j], sx = j[2] === 'l' ? 1 : -1; if (s && s !== j[2]) continue; if (Math.sign(c[0]) !== sx) continue;
    const inUL = limb === 'ul' || (!limb && Math.abs(c[0]) > .19 && c[1] < 1.4); if ((j.startsWith('ul')) !== inUL) continue;
    const w = dot(c.map((x, q) => x - R.p[q]), R.a); const far = Math.max(dot(p.lo.map((x, q) => x - R.p[q]), R.a), dot(p.hi.map((x, q) => x - R.p[q]), R.a)); if (far < -.06) continue;
    let rigid = -1; if (p.sys === 1) rigid = /^Patella/.test(n) ? .5 : w > .01 ? 1 : 0; if (p.sys === 2) rigid = /Humerus|Femur|Scapula|Hip bone/.test(p.path[0]) ? 0 : /Patella/.test(p.path[0]) ? .5 : w > 0 ? 1 : 0; g = [i, rigid];
  }
  const e = { n, k, f, l: F.parts, i: [i0, F.I.length - i0], c: c.map(x => +x.toFixed(4)), r: +(Math.hypot(...p.hi.map((h, i) => h - p.lo[i])) / 2).toFixed(4), y: lapis(p, k), b: p.hi.map((h, i) => +((h - p.lo[i]) / 2).toFixed(4)) }; if (n === 'Hypothalamus') { e.b = [.01, .01, .01]; e.c = [0, 1.606, .008]; e.r = .015; }
  if (s) e.s = s; if (g) e.g = g; if (p.sys === 2) { e.t = base(p.path[0]); }
  const la = latin[n.toLowerCase()] ?? latin[n.replace(/\s*\([^)]*\)$/, '').toLowerCase()] ?? latin[n.replace(/ (bone|muscle)$/, '').toLowerCase()]; if (la) e.la = la;
  const bm = namaMelayu(n); if (bm) e.m = bm;
  const pp = p.path.map(base).filter((x, i, a) => x !== n && a.indexOf(x) === i && !/^(Visceral systems|Nervous system & Sense organs|Lymphoid organs)$/.test(x)); if (p.sys !== 2) e.p = pp;
  if (/segment.* of liver \(|^(Anterior|Posterior) segment of eyeball/.test(n)) e.alt = 1;
  const vw = {}; for (const q in p) if (q.startsWith('v_')) vw[q.slice(2)] = p[q]; if (Object.keys(vw).length) e.v = vw;
  const cnt = {}; M.forEach(x => cnt[x] = (cnt[x] ?? 0) + 1); e.q = +Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
  parts.push(e); F.parts++;
  if (p.desc && !/^(Jejunum and|Descending and|Caecum and|Rectum)/.test(n) && !desc[n] && p.sys !== 2) { const d = ringkas(p.desc, n); if (d) desc[n] = d; }
}
function ringkas(t, n) {
  t = t.replace(/\r/g, '').split(/\n==/)[0]; const L = t.split('\n').map(x => x.trim()).filter(Boolean); if (L.length && L[0].toUpperCase() === L[0]) L.shift();
  let s = L.join(' ').replace(/\s+/g, ' ').replace(/\( ?[,;][^)]*\)/g, '').replace(/\s+([.,;])/g, '$1').trim(); if (s.length < 25) return null;
  let o = ''; for (const q of s.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [s]) { if (o && o.length + q.length > 460) break; o += q; } return o.trim().slice(0, 700);
}
const susun = Object.keys(files); parts.sort((a, b) => susun.indexOf(a.f) - susun.indexOf(b.f) || a.l - b.l);
let tot = 0, bytes = 0; const fm = {};
for (const [f, F] of Object.entries(files)) {
  const n = F.P.length, a = new Uint8Array(n * 8), u = new Uint16Array(a.buffer), b = new Uint8Array(n * 4), sb = new Int8Array(b.buffer);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const qv = Math.round((F.P[i][k] - lo[k]) / span * 65535); if (qv < 0 || qv > 65535) throw Error('koordinat luar had ' + f); u[i * 4 + k] = qv; sb[i * 4 + k] = Math.round(F.N[i][k] * 127); } u[i * 4 + 3] = F.L[i]; b[i * 4 + 3] = F.M[i]; }
  const A = E.encodeGltfBuffer(a, n, 8, 'ATTRIBUTES'), B = E.encodeGltfBuffer(b, n, 4, 'ATTRIBUTES'), C = E.encodeGltfBuffer(new Uint8Array(Uint32Array.from(F.I).buffer), F.I.length, 4, 'TRIANGLES');
  fs.writeFileSync(path.join(OUT, f + '.bin'), Buffer.concat([A, B, C])); fm[f] = { nv: n, ni: F.I.length, np: F.parts, a: A.length, b: B.length, c: C.length };
  tot += F.I.length / 3; bytes += A.length + B.length + C.length; console.log(f.padEnd(9), 'bahagian', F.parts, 'segi tiga', F.I.length / 3, 'KB', Math.round((A.length + B.length + C.length) / 1024));
}
fs.writeFileSync(path.join(OUT, 'atlas.json'), JSON.stringify({ lo, span, hi, pal, files: fm, rig: meta.rig, parts }));
fs.writeFileSync(path.join(OUT, 'huraian.json'), JSON.stringify(desc));
console.log('JUMLAH segi tiga', tot, 'MB', (bytes / 1048576).toFixed(2), 'bahagian', parts.length, 'huraian', Object.keys(desc).length, 'latin', parts.filter(p => p.la).length, 'melayu', parts.filter(p => p.m).length, 'palet', pal.length, 'kosong', bad);
if (pal.length > 255) throw Error('palet');
