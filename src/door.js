/* ------------------------------------------------------------------
   Signing in without a second window.

   On a computer Google's own button opens a small window, and that
   window hands its answer to the page. On iPhones it often cannot: the
   browser keeps the two apart. So there the page itself goes to Google,
   and comes back with the answer in its address.

     Door.way()      does this browser need it?
     Door.plan(K)    an address that leads to Google, made ready
     Door.leave(p)   off we go
     Door.back()     at the start: does this page come back from there?
     Door.mine(c)    and is that the answer to what it has asked?
------------------------------------------------------------------- */
const Door = {
  at: 'https://accounts.google.com/o/oauth2/v2/auth', box: 'eight-skies-door',
  apple: () => /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1,
  alone: () => !!navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement,
  way() { return !window.native && (this.apple() || this.alone()); },
  home: () => location.origin + location.pathname.replace(/index\.html$/, ''),
  word: () => Bits.to64(crypto.getRandomValues(new Uint8Array(18))).replace(/\+/g, '-').replace(/\//g, '_'),

  /* s: only with this word does an answer count. n: Google puts its fingerprint into the answer, so that no old one can be used again */
  async plan(K) { const s = this.word(), n = this.word(), h = Bits.hex(await Lock.hash(n)); return { s, n, h, url: this.at + '?' + new URLSearchParams({ client_id: K.google.web, redirect_uri: this.home(), response_type: 'id_token', scope: 'openid email profile', nonce: h, state: s, prompt: 'select_account' }) }; },
  leave(p) { const t = JSON.stringify({ s: p.s, n: p.n }); for (const S of ['sessionStorage', 'localStorage']) try { window[S].setItem(this.box, t); } catch (e) { /* the other one, then */ } location.assign(p.url); },
  has(S, s) { try { const o = JSON.parse(window[S].getItem(this.box) || 'null'); return o && o.s === s ? o : null; } catch (e) { return null; } },
  forget() { for (const S of ['sessionStorage', 'localStorage']) try { window[S].removeItem(this.box); } catch (e) { /* nothing was there */ } },

  /* the answer does not stay in the address: nobody should send it to a friend along with the link */
  back() {
    const h = location.hash; if (!/[#&]state=/.test(h) || !/[#&](id_token|error)=/.test(h)) return null; const q = new URLSearchParams(h.slice(1)), s = q.get('state'), token = q.get('id_token') || ''; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    const own = this.has('sessionStorage', s), near = this.has('localStorage', s); if (own || near) this.forget(); return { token, no: token ? '' : q.get('error') || 'nothing', n: (own || near || { n: '' }).n, who: this.read(token) };
  },
  /* who it says somebody is. Firebase looks whether it is true */
  read(t) { try { return JSON.parse(Bits.back.decode(Bits.from64(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))) || {}; } catch (e) { return {}; } },
  /* is this the answer to what I have asked? */
  async mine(c, K) { return !!(c && c.token && c.n && c.who.aud === K.google.web && c.who.nonce === Bits.hex(await Lock.hash(c.n))); },
};
