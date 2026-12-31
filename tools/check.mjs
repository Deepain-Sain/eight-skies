// Are all scripts of the built page sound when they are read one after another in one scope, and is every file there that the game may ask for?
import fs from 'fs'; import vm from 'vm';

const at = f => new URL('../' + f, import.meta.url), page = fs.readFileSync(at('docs/index.html'), 'utf8'); let bad = 0;
const parts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
try { new vm.Script(parts.join('\n;\n')); console.log('ok   scripts:', parts.length); } catch (e) { bad++; console.log('BAD  ' + e.message, String(e.stack).split('\n').slice(0, 3).join(' | ').slice(0, 300)); }

for (const f of [...page.matchAll(/(?:src|href)="((?:lib|fonts|icon|manifest)[^"]*)"/g), ...page.matchAll(/url\(((?:fonts|a)\/[^)]+)\)/g)].map(m => m[1])) if (!fs.existsSync(at('docs/' + f))) { bad++; console.log('BAD  missing', f); }
const sizes = JSON.parse(page.match(/sizes: (\{"[^}]+\})/)[1]); let n = 0; for (const [f, s] of Object.entries(sizes)) { const q = at('docs/a/' + f); if (!fs.existsSync(q) || fs.statSync(q).size !== s) { bad++; console.log('BAD  build again: ' + f + ' has changed'); } n++; }
console.log('ok   files in docs/a:', n); process.exit(bad ? 1 : 0);
