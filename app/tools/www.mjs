// Puts the game together for the app: the page from ../docs and the part that talks to the phone. Run from the app folder: npm run www
import fs from 'node:fs';
const at = p => new URL('../' + p, import.meta.url), from = new URL('../../docs/', import.meta.url), to = at('www/');
const ONLY_WEB = new Set(['share.jpg', 'manifest.webmanifest', '.nojekyll', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'privacy.html', 'delete.html']); // what only a website needs
fs.rmSync(to, { recursive: true, force: true }); fs.cpSync(from, to, { recursive: true, filter: f => !ONLY_WEB.has(f.split(/[\\/]/).pop()) });
let page = fs.readFileSync(new URL('index.html', to), 'utf8'); const lib = '<script src="lib/three.min.js"></script>'; if (page.split(lib).length !== 2) throw new Error('The page looks different from what this tool knows.');
page = page.replace(lib, '<script src="native.js"></script>\n' + lib).replace(/<link rel="(canonical|manifest|apple-touch-icon|icon)"[^>]*>\n/g, '').replace(/<meta (property="og:|name="twitter:)[^>]*>\n/g, '').replace(/<meta name="(mobile-web-app-capable|apple-mobile-web-app-[a-z-]+)"[^>]*>\n/g, '');
if (process.env.CHECK) { page = page.replace('</body>', '<script src="check.js"></script>\n</body>'); fs.copyFileSync(at('tools/check.js'), new URL('check.js', to)); } // a test build: the game shows itself
fs.writeFileSync(new URL('index.html', to), page); fs.copyFileSync(at('native.js'), new URL('native.js', to)); const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(new URL(e.name + '/', d)) : fs.statSync(new URL(e.name, d)).size), 0);
console.log('www is ready,', Math.round(size(to) / 1e6), 'MB');
