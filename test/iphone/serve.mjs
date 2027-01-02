// Plays the part of everybody else for the test on a made-up iPhone.
//   8001  the website as it is in this project, with a few lines added that write down what happens
//   8002  Google: the page where somebody signs in, and the three services that keep the progress
// It has another address than the website, just as Google has.
//   node serve.mjs <folder for the notes>
import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const OUT = process.argv[2] || 'look', DOCS = fileURLToPath(new URL('../../docs', import.meta.url)), G = 'http://127.0.0.1:8002', t0 = Date.now(), sha = s => crypto.createHash('sha256').update(s).digest('hex'), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', jpg: 'image/jpeg', woff2: 'font/woff2' };
fs.mkdirSync(OUT, { recursive: true });
const note = s => fs.appendFileSync(OUT + '/server.txt', ((Date.now() - t0) / 1000).toFixed(1).padStart(7) + '  ' + s + '\n');
const body = q => new Promise(r => { let b = ''; q.on('data', d => { b += d; }); q.on('end', () => r(b)); });

/* before the game: Google's services are the ones from here, and somebody has played a little already */
const BEFORE = `<script>
const NOTE = (what, more) => fetch('/note', { method: 'POST', body: JSON.stringify({ what, ...more }), keepalive: true }).catch(() => {}), WEB = window.fetch.bind(window);
window.fetch = (u, o) => WEB(typeof u === 'string' ? u.replace(/^https:\\/\\/(identitytoolkit|securetoken|firestore)\\.googleapis\\.com/, '${G}/$1') : u, o);
if (!localStorage.getItem('four-skies')) localStorage.setItem('four-skies', JSON.stringify({ mend: 2, sound: false, music: false, cleared: 3, stars: [7, 3, 1], seen: { lesson: 1, meet15: 1, meet16: 1, meet17: 1, meet18: 1, hello: 1, quicker: 9 } }));
NOTE('page', { back: /id_token/.test(location.hash), alone: !!navigator.standalone, sameWindow: !!sessionStorage.getItem('eight-skies-door'), sameMemory: !!localStorage.getItem('eight-skies-door'), agent: navigator.userAgent.replace(/^.*(CPU [^)]*).*?(Version.*)$/, '$1 $2') });
addEventListener('pageshow', e => { if (e.persisted) NOTE('back without an answer'); }); addEventListener('pagehide', e => NOTE('page put away', { kept: e.persisted })); addEventListener('resize', () => NOTE('size', { w: innerWidth, h: innerHeight })); addEventListener('error', e => NOTE('ERROR', { text: String(e.message).slice(0, 200), at: e.lineno })); addEventListener('unhandledrejection', e => NOTE('ERROR', { text: String(e.reason).slice(0, 200) }));
</script>`;
/* after it: the way to Google leads here */
const AFTER = `<script>
Door.at = '${G}/auth'; { let was = ''; setInterval(() => { const g = window.game, c = g && g.cloud, s = JSON.stringify({ screen: g && g.screen, ready: document.getElementById('load').hidden, signedIn: !!(c && c.in_), state: c && c.state, why: c && c.why, stars: typeof starCount === 'function' && g ? starCount() : 0, card: document.getElementById('shade').hidden ? '' : document.getElementById('card').innerText.replace(/\\s+/g, ' ').slice(0, 70) }); if (s !== was) { was = s; NOTE('game', JSON.parse(s)); } }, 700); }
</script>`;

/* A page with nothing on it, which goes the same way. When this one does not come back either, it is the made-up iPhone, and not the game */
const LIGHT = `<!DOCTYPE html><title>Light</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:600 24px system-ui;display:grid;place-items:center;height:90vh}</style><a href="${G}/auth?state=light&nonce=x&redirect_uri=${encodeURIComponent('http://localhost:8001/light/')}">Leave</a><p id="p"></p><script>p.textContent = /id_token/.test(location.hash) ? 'Here again' : 'Not yet'; fetch('/note', { method: 'POST', body: JSON.stringify({ what: 'light page', back: /id_token/.test(location.hash) }) });</script>`;

http.createServer(async (q, r) => {
  const p = new URL(q.url, 'http://x').pathname; if (p === '/light/') { r.writeHead(200, { 'content-type': TYPES.html }); return r.end(LIGHT); } if (p === '/note') { note('page    ' + await body(q)); r.writeHead(204); return r.end(); }
  const f = path.join(DOCS, decodeURIComponent(p).replace(/^\/eight-skies\//, '/').replace(/\/$/, '/index.html')); if (!f.startsWith(DOCS) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  if (f.endsWith('index.html')) note('website asked for the page'); let b = fs.readFileSync(f); if (f.endsWith('index.html')) b = b.toString().replace('<head>', () => '<head>' + BEFORE).replace(/<\/body>(?![\s\S]*<\/body>)/, () => AFTER + '</body>'); r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b);
}).listen(8001);

const kept = new Map(); let n = 0;
http.createServer(async (q, r) => {
  const u = new URL(q.url, G), head = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, say = (code, o) => { r.writeHead(code, { ...head, 'content-type': 'application/json' }); r.end(JSON.stringify(o)); }, no = (code, status, message = status) => { note('service no: ' + message); say(code, { error: { code, status, message } }); };
  if (q.method === 'OPTIONS') { r.writeHead(204, head); return r.end(); }
  if (u.pathname === '/auth') {
    const a = u.searchParams; note('google  asked: ' + JSON.stringify({ to: a.get('redirect_uri'), type: a.get('response_type'), scope: a.get('scope'), nonce: (a.get('nonce') || '').length, agent: (q.headers['user-agent'] || '').replace(/^.*(Version.*)$/, '$1') }));
    const token = `${b64({ alg: 'none' })}.${b64({ aud: a.get('client_id'), nonce: a.get('nonce'), email: 'somebody@mail.test', name: 'Somebody New' })}.signed`, back = a.get('redirect_uri') + '#' + new URLSearchParams({ state: a.get('state'), id_token: token, authuser: '0', prompt: 'none' });
    r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(`<!DOCTYPE html><title>Not Google</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>a{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font:600 24px system-ui;color:#246}</style><a href="${back.replace(/&/g, '&amp;')}">Go on</a>`);
  }
  const b = await body(q);
  if (u.pathname.startsWith('/identitytoolkit/')) { const f = new URLSearchParams(JSON.parse(b).postBody), w = JSON.parse(Buffer.from(f.get('id_token').split('.')[1], 'base64url')); if (sha(f.get('nonce') || '') !== w.nonce) return no(400, 'INVALID_ARGUMENT', 'MISSING_OR_INVALID_NONCE'); const id = 'u' + sha(w.email).slice(0, 10); note('service signed in: ' + id); return say(200, { localId: id, idToken: 'i.' + id, refreshToken: 'r.' + id, expiresIn: '3600', email: w.email, displayName: w.name }); }
  if (u.pathname.startsWith('/securetoken/')) { const t = new URLSearchParams(b).get('refresh_token') || ''; note('service a fresh sign'); return say(200, { id_token: 'i' + t.slice(1), refresh_token: t, expires_in: '3600' }); }
  if (u.pathname.startsWith('/firestore/')) {
    const id = u.pathname.split('/').pop(), o = kept.get(id); if ((q.headers.authorization || '') !== 'Bearer i.' + id) return no(403, 'PERMISSION_DENIED');
    if (q.method === 'GET') return o ? say(200, o) : no(404, 'NOT_FOUND'); if (q.method === 'DELETE') { kept.delete(id); return say(200, {}); }
    const d = { name: id, fields: JSON.parse(b).fields, updateTime: new Date(Date.now() + n++).toISOString() }; kept.set(id, d); note('service kept: ' + d.fields.d.stringValue.slice(0, 160)); return say(200, d);
  }
  no(404, 'NOT_FOUND');
}).listen(8002);
note('ready');
