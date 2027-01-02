/* ------------------------------------------------------------------
   The game inside the app. It is the same page as on the website; this
   is what a phone does differently from a browser. The game asks for
   window.native wherever that matters.
     ready     what the phone has kept is put back before the game starts
     share     the phone's own way to send something on
     google    signing in goes through the phone, not through the page
     apple     the same with Apple, on iPhones
------------------------------------------------------------------- */
(() => {
  const C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return; const P = C.Plugins, $ = id => document.getElementById(id), KEPT_ = ['four-skies', 'four-skies-online'], had = {}; document.documentElement.classList.add('app', C.getPlatform());
  /* A phone that runs out of room may clear what a page has stored. What the app itself keeps stays, so there is a second copy */
  const ready = (async () => { for (const k of KEPT_) try { had[k] = localStorage.getItem(k); if (had[k] === null) { const r = await P.Preferences.get({ key: k }); if (r && r.value) { localStorage.setItem(k, r.value); had[k] = r.value; } } } catch (e) { /* then the game begins with what there is */ } })();
  const keep = () => { for (const k of KEPT_) try { const v = localStorage.getItem(k); if (v !== had[k]) { had[k] = v; if (v === null) P.Preferences.remove({ key: k }); else P.Preferences.set({ key: k, value: v }); } } catch (e) { /* next time */ } }; setInterval(keep, 20000); document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  /* signing in. The sign that comes back is for this game only */
  let open = ''; const S = P.SocialLogin, start = async K => { const k = JSON.stringify(K); if (open === k) return; await S.initialize({ google: { webClientId: K.google.web, ...(K.google.ios ? { iOSClientId: K.google.ios, iOSServerClientId: K.google.web } : {}), mode: 'online' }, ...(K.apple ? { apple: {} } : {}) }); open = k; };
  window.native = {
    name: C.getPlatform(), ready, keep, share: o => P.Share.share({ title: o.title, text: o.text, url: o.url, dialogTitle: 'Invite a friend' }),
    async google(K) { await start(K); const r = (await S.login({ provider: 'google', options: {} })).result || {}, p = r.profile || {}; if (!r.idToken) throw new Error('no answer'); return { token: r.idToken, by: 'google.com', name: p.name || p.givenName || '' }; },
    apple: C.getPlatform() === 'ios' ? async K => { await start(K); const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join(''), nonce = hex(crypto.getRandomValues(new Uint8Array(16))), shut = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)))); /* Apple signs the locked one, and Firebase asks for the open one: so nobody can use this answer a second time */ const r = (await S.login({ provider: 'apple', options: { scopes: ['email', 'name'], nonce: shut } })).result || {}, p = r.profile || {}; if (!r.idToken) throw new Error('no answer'); return { token: r.idToken, by: 'apple.com', nonce, name: [p.givenName, p.familyName].filter(Boolean).join(' ') }; } : null,
  };
  /* the back key of Android: a question, a card, a screen, and then out of the game */
  const back = () => {
    const g = window.game; if (!g || !$('load').hidden) return P.App.minimizeApp(); if (!$('knock').hidden) return g.knockOff(); if (!$('shade').hidden) { const b = ['cNo', 'cOk', 'cGo', 'cTeam'].map($).find(x => x && !x.disabled); if (b) b.click(); return; }
    if (g.screen === 'front') return P.App.minimizeApp(); if (g.screen === 'battle' && g.over) return; dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  };
  if (P.App) { P.App.addListener('backButton', back); /* eightskies://party/K7M4QX */ P.App.addListener('appUrlOpen', e => { const m = /(party|friend)[=\/]([A-Za-z0-9]{6,8})(&k=[a-z0-9]{6})?/.exec((e && e.url) || ''); if (m) location.hash = `#${m[1]}=${m[2].toUpperCase()}${m[3] || ''}`; }); }
  addEventListener('DOMContentLoaded', () => { if (P.SplashScreen) P.SplashScreen.hide({ fadeOutDuration: 250 }); });
})();
