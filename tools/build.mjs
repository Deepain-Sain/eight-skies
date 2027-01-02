// Puts the parts of src/ into one page, docs/index.html. Nothing is minified: the page can be read in the browser as it is.
//   node tools/build.mjs
import fs from 'fs';

const HOME = 'https://deepain-sain.github.io/eight-skies/'; // where the game lives: only used for the picture and text of shared links
const TITLE = 'Eight Skies';
const ABOUT = 'A 3v3 battle game for the browser. Forty-two fighters from eight worlds, a story about the day the sun stood still, and fights with friends, together or against each other, wherever they are. Free, nothing to install.';

// all scripts share one scope, so the order counts
const PARTS = [
  'diag', 'data', 'growth', 'tale', 'glyphs', 'logic', 'joints', 'unpack', 'rig3d', 'poser', 'bodies', 'motion',
  'night', 'works', 'stage', 'fx', 'drawn', 'four', 'night4', 'glass5', 'inkfx', 'ink2', 'night_ink', 'glass_ink',
  'novel', 'moves', 'matter', 'craft', 'brush', 'open', 'realm', 'power', 'audio', 'director', 'body', 'view',
  'extras', 'newcomers', 'kits', 'film', 'usage', 'light', 'arrivals', 'worlds', 'visitors', 'quartet', 'nightfolk',
  'glassfolk', 'places', 'places_night', 'places_glass', 'phrases', 'own', 'form', 'real', 'own_a', 'own_b', 'own_c',
  'ways', 'guards', 'acts_kiln', 'acts_dusk', 'acts_grove', 'acts_stone', 'acts_storm', 'acts_gale', 'acts_tide',
  'acts_prism', 'acts_night', 'acts_glass', 'acts', 'homes', 'skyfilms', 'night_films', 'glass_films', 'finish',
  'reels', 'reels_a', 'reels_b', 'proems', 'proems_b', 'eyes', 'entry', 'entrances', 'entrances_b', 'trio', 'brushes',
  'stock', 'sounds2', 'lore', 'ui', 'titles', 'timing', 'progress', 'agents', 'lore2', 'night_book', 'glass_book',
  'lesson', 'front', 'meet', 'arrive', 'story', 'raise', 'sign', 'wire', 'party', 'pals', 'friends', 'palbook',
  'cloud', 'door', 'account', 'start',
];

const at = f => new URL('../' + f, import.meta.url), read = f => fs.readFileSync(at(f), 'utf8');
const strip = s => s.replace(/\nif \(typeof module !== 'undefined'\).*\n/g, '\n'); // that line is for the tests
const sizes = Object.fromEntries(fs.readdirSync(at('docs/a/')).filter(f => /\.(json|webp)$/.test(f)).map(f => [f, fs.statSync(at('docs/a/' + f)).size])); // for an honest loading bar
const face = (name, weight, file) => `@font-face { font-family: "${name}"; font-weight: ${weight}; font-display: swap; src: url(fonts/${file}) format("woff2"); }`;

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${TITLE}</title>
<meta name="description" content="${ABOUT}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#171b1d">
<link rel="canonical" href="${HOME}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${TITLE}">
<meta property="og:title" content="${TITLE}">
<meta property="og:description" content="${ABOUT}">
<meta property="og:url" content="${HOME}">
<meta property="og:image" content="${HOME}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Eight fighters, one from each world, on the stone sundial above the clouds.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="icon" href="icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="${TITLE}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preload" href="fonts/marcellus-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/alegreya-sans-500.woff2" as="font" type="font/woff2" crossorigin>
<style>
${[['Marcellus', 400, 'marcellus-400.woff2'], ...[500, 700, 800].map(w => ['Alegreya Sans', w, `alegreya-sans-${w}.woff2`])].map(f => face(...f)).join('\n')}
${read('src/style.css')}</style>
</head>
<body>
<noscript><p style="position:fixed;inset:0;z-index:99;display:grid;place-items:center;margin:0;padding:24px;text-align:center;font:500 20px/1.4 sans-serif;color:#f4eee2;background:#171b1d">Eight Skies is a game, and it needs JavaScript. Please switch it on for this page.</p></noscript>
${read('src/body.html')}
<script src="lib/three.min.js"></script>
${PARTS.map(f => `<script>\n${strip(read(`src/${f}.js`)).replace('sizes: {}', 'sizes: ' + JSON.stringify(sizes))}</script>`).join('\n')}
</body>
</html>
`;
fs.writeFileSync(at('docs/index.html'), page);
console.log('built docs/index.html,', Math.round(page.length / 1024), 'KB from', PARTS.length, 'parts');
