// Builds dist/dict.txt for Lyric Workbench.
// Sources: CMU Pronouncing Dictionary (pronunciations), SCOWL via wordlist-english (commonness tiers),
// and the hand-maintained lists in lists/ (slang, curse words, tags, overrides, blocklist).
// Output line format: word <tier><flag> <pron> [<pron>...]
//   tier 1 (very common) … 8 (rare), 9 (not in SCOWL: names, jargon)
//   flag: s = slang, c = curse word, empty = neither
//   pron: phones encoded one character each (see MAP below)
// First line is a header: #v <date> <word count>
import { dictionary } from 'cmu-pronouncing-dictionary';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const L = f => fs.readFileSync(path.join(root, 'lists', f), 'utf8').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const tsv = f => L(f).map(l => l.split('\t'));

const C = ['B','CH','D','DH','F','G','HH','JH','K','L','M','N','NG','P','R','S','SH','T','TH','V','W','Y','Z','ZH'];
const V = ['AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'];
const VCH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-./:;<=>?@[]^_{|}~';
const MAP = {};
C.forEach((c, i) => MAP[c] = String.fromCharCode(97 + i));
V.forEach((v, i) => { for (let s = 0; s < 3; s++) MAP[v + s] = VCH[i * 3 + s]; });
const enc = (p, word) => p.split('#')[0].trim().split(/\s+/).map(x => {
  if (!(x in MAP)) throw new Error(`Bad phone "${x}" in pronunciation of "${word}"`); return MAP[x]; }).join('');

// commonness tiers from SCOWL
const wl = path.dirname(require.resolve('wordlist-english/package.json'));
const tierOf = new Map(), TC = { 10: 1, 20: 2, 35: 3, 40: 4, 50: 5, 55: 6, 60: 7, 70: 8 };
for (const t of [10, 20, 35, 40, 50, 55, 60, 70]) for (const v of ['english', 'american']) {
  const f = path.join(wl, `${v}-words-${t}.json`); if (!fs.existsSync(f)) continue;
  for (const w of JSON.parse(fs.readFileSync(f))) { const k = w.toLowerCase(); if (!tierOf.has(k) || tierOf.get(k) > TC[t]) tierOf.set(k, TC[t]); }
}

const rows = new Map();
for (const [k, p] of Object.entries(dictionary)) {
  const w = k.replace(/\(\d+\)$/, ''); if (!/^[a-z][a-z']*$/.test(w)) continue;
  const e = enc(p, w); if (!rows.has(w)) rows.set(w, { tier: tierOf.get(w) ?? 9, prons: [] });
  const r = rows.get(w); if (!r.prons.includes(e)) r.prons.push(e);
}
for (const [w, p] of tsv('overrides.tsv')) { const e = enc(p, w); const r = rows.get(w) ?? { tier: tierOf.get(w) ?? 3, prons: [] }; r.prons = [e, ...r.prons.filter(x => x !== e)]; rows.set(w, r); }

const flag = new Map();
for (const [file, f] of [['slang.tsv', 's'], ['curse.tsv', 'c']]) for (const [w, p] of tsv(file)) {
  const key = w.toLowerCase(), e = enc(p, key); const r = rows.get(key) ?? { tier: 3, prons: [] };
  if (!r.prons.includes(e)) r.prons.unshift(e); rows.set(key, r); flag.set(key, f);
}
for (const w of L('tag-slang.txt')) if (rows.has(w)) flag.set(w, 's');
const CURSE_RE = /(fuck|^shit(s|ty|ting|ted|head|show|storm|less|load|faced|hole)?$|^(bull|horse|dip|ape|bat|chicken)shit|^bitch|^asshole|^goddam|^motherf)/;
const curseTags = new Set(L('tag-curse.txt'));
for (const w of rows.keys()) { const b = w.replace(/'s$/, ''); if (curseTags.has(b) || CURSE_RE.test(b)) flag.set(w, 'c'); }
for (const w of flag.keys()) { const r = rows.get(w); if (r && r.tier > 3) r.tier = 3; }

const block = new Set(L('blocklist.txt').map(s => s.toLowerCase()));
let removed = 0;
for (const w of [...rows.keys()]) { const b = w.replace(/'s$/, '').replace(/s$/, ''); if (block.has(w) || block.has(w.replace(/'s$/, '')) || (block.has(b) && w.length - b.length <= 2)) { rows.delete(w); removed++; } }

const date = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10);
const out = [`#v ${date} ${rows.size}`];
for (const [w, r] of rows) out.push(`${w} ${r.tier}${flag.get(w) ?? ''} ${r.prons.join(' ')}`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'dict.txt'), out.join('\n'));
const cnt = f => [...flag.values()].filter(x => x === f).length;
console.log(`dist/dict.txt: ${rows.size} words, ${cnt('s')} slang, ${cnt('c')} curse, ${removed} blocked entries removed (version ${date})`);
