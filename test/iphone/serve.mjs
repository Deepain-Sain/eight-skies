// Two small servers for the test on a made-up iPhone. 8001 is a page that somebody puts
// on the Home Screen, 8002 plays the part of Google: it has another address, asks for a
// tap, and sends the page back with something in its address.
import http from 'http';
import fs from 'fs';

const OUT = process.argv[2] || 'look', HERE = new URL('.', import.meta.url), t0 = Date.now();
const KEYS = JSON.parse(fs.readFileSync(new URL('../../docs/online.json', HERE), 'utf8')), HOME = 'https://deepain-sain.github.io/eight-skies/';
fs.mkdirSync(OUT, { recursive: true });
const note = s => { const l = ((Date.now() - t0) / 1000).toFixed(1).padStart(7) + '  ' + s; console.log(l); fs.appendFileSync(OUT + '/server.txt', l + '\n'); };
const real = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: KEYS.google.web, redirect_uri: HOME, response_type: 'id_token', scope: 'openid email profile', nonce: 'a-made-up-nonce-for-a-test', state: 'a-test', prompt: 'select_account' });
const made = 'http://127.0.0.1:8002/auth?to=' + encodeURIComponent('http://localhost:8001/probe/') + '&state=';

const PROBE = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Probe</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Probe"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="/icon-180.png">
<style>html,body{margin:0;height:100%;background:#234;color:#fff;font:16px system-ui}#g{position:fixed;inset:0;display:grid;grid-template:repeat(3,1fr)/1fr 1fr;gap:6px;padding:70px 8px 40px}#g>*{background:#468;border:0;color:#fff;font:600 20px system-ui;display:flex;align-items:center;justify-content:center;text-decoration:none}#s{position:fixed;left:8px;right:8px;top:30%;background:#000c;padding:8px;font:13px ui-monospace;pointer-events:none;white-space:pre-wrap}</style></head>
<body><div id="g"><button id="b1">1 assign</button><a id="b2">2 link</a><button id="b3">3 open</button><button id="b4">4 assign G</button><a id="b5">5 link G</a><button id="b6">6 open G</button></div><div id="s"></div><script>
const me = Math.random().toString(36).slice(2, 7), say = (what, more) => { const m = { me, what, ...more }; document.getElementById('s').textContent += what + ' ' + JSON.stringify(more || {}).slice(0, 120) + '\\n'; fetch('/log', { method: 'POST', body: JSON.stringify(m), keepalive: true }).catch(() => {}); };
const made = ${JSON.stringify(made)}, real = ${JSON.stringify(real)}, mode = ['fullscreen', 'standalone', 'minimal-ui', 'browser'].find(x => matchMedia('(display-mode: ' + x + ')').matches);
say('loaded', { hash: location.hash, alone: navigator.standalone, mode, memory: localStorage.getItem('mark'), window: sessionStorage.getItem('mark'), opener: !!window.opener, n: history.length, h: innerHeight, secure: isSecureContext, ua: navigator.userAgent });
if (/id_token/.test(location.hash)) { localStorage.setItem('came', me); if (window.opener) try { opener.postMessage('from ' + me, '*'); } catch (e) { say('cannot tell the opener'); } try { new BroadcastChannel('probe').postMessage('from ' + me); } catch (e) { /* none */ } }
for (const [n, f] of Object.entries({ hashchange: () => ({ hash: location.hash }), pageshow: e => ({ again: e.persisted }), pagehide: e => ({ again: e.persisted }), message: e => ({ from: e.origin, data: String(e.data).slice(0, 40) }), storage: e => ({ key: e.key, v: e.newValue }), focus: () => ({}), blur: () => ({}) })) addEventListener(n, e => say(n, f(e)));
document.addEventListener('visibilitychange', () => say('visibility', { v: document.visibilityState })); try { new BroadcastChannel('probe').onmessage = e => say('channel', { data: e.data }); } catch (e) { say('no channel'); }
const mark = n => { localStorage.setItem('mark', n + me); sessionStorage.setItem('mark', n + me); say('tap ' + n); }, $ = id => document.getElementById(id);
$('b1').onclick = () => { mark('1'); location.assign(made + '1'); }; $('b2').href = made + '2'; $('b2').onclick = () => mark('2'); $('b3').onclick = () => { mark('3'); const w = window.open(made + '3'); say('opened', { w: !!w }); };
$('b4').onclick = () => { mark('4'); location.assign(real); }; $('b5').href = real; $('b5').onclick = () => mark('5'); $('b6').onclick = () => { mark('6'); const w = window.open(real); say('opened', { w: !!w }); };
let k = 0; setInterval(() => { if (k++ < 40) fetch('/log', { method: 'POST', body: JSON.stringify({ me, what: 'alive ' + k }) }).catch(() => {}); }, 3000);
</script></body></html>`;
const MANIFEST = { name: 'Probe', short_name: 'Probe', start_url: './', scope: './', display: 'fullscreen', background_color: '#223344', theme_color: '#223344', icons: [{ src: '/icon-192.png', type: 'image/png', sizes: '192x192' }] };

http.createServer((q, r) => {
  const u = new URL(q.url, 'http://localhost:8001'), give = (type, b, code = 200) => { r.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); r.end(b); };
  if (u.pathname === '/log') { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => { note('page   ' + b); give('text/plain', ''); }); return; }
  if (u.pathname === '/probe/') return give('text/html', PROBE);
  if (u.pathname === '/probe/manifest.webmanifest') return give('application/manifest+json', JSON.stringify(MANIFEST));
  try { give('image/png', fs.readFileSync(new URL('../../docs' + u.pathname, HERE))); } catch (e) { give('text/plain', '', 404); }
}).listen(8001);

http.createServer((q, r) => {
  const u = new URL(q.url, 'http://127.0.0.1:8002'); if (u.pathname !== '/auth') { r.writeHead(404); return r.end(); }
  note('google ' + u.searchParams.get('state') + '  ' + q.headers['user-agent']); const to = u.searchParams.get('to') + '#state=' + u.searchParams.get('state') + '&id_token=made.up.token';
  r.writeHead(200, { 'content-type': 'text/html' }); r.end(`<!DOCTYPE html><meta charset="utf-8"><title>Not Google</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#fff}a{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font:600 24px system-ui;color:#246}</style><a id="a">Go on</a><script>a.onclick = () => { location.href = ${JSON.stringify(to)}; };</script>`);
}).listen(8002);
note('ready');
