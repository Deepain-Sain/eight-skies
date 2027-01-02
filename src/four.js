/* ------------------------------------------------------------------
   The four who came last: Samay Dhoop keeps the hours, Caspar Lume
   cuts light, Tavi Renn runs with the wind and Hedda Stroud shares a
   shell. How they are painted, and the parts of them that move on
   their own: a fan of nine panes, a kite, a pinwheel, the dial on a
   forearm, and two shields that close.
------------------------------------------------------------------- */
Drawn.group('four', `uniform float uDis, uLit, uUpY; uniform vec3 uDisC;
  vec3 vor(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 8., b = 8.; vec2 id = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(h2(i + g), h2(i + g + 17.3)) * .82 + .09; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(b - a, h2(id + .5), h2(id + 5.5)); }
  vec3 gcol(float h) { return h < .30 ? vec3(.10, .24, .52) : h < .50 ? vec3(.07, .42, .42) : h < .62 ? vec3(.56, .10, .20) : h < .74 ? vec3(.86, .55, .18) : h < .88 ? vec3(.66, .76, .80) : vec3(.30, .18, .46); }`,
`occ = mix(uOcc.x, 1., vC.r); float ry = vR.y - uUpY; vec2 q3 = vR.xy + vR.z;
  if (uK < .5) { base *= .92 + .14 * fb(vR.xy * uP.xy + vR.z * 30.); } /* woven, or leather */
  else if (uK < 1.5) { base *= .93 + .12 * fb(vR.xy * vec2(60., 90.) + vR.z * 30.); float lo = step(ry, 1.02), bnd = smoothstep(.835, .842, vUv.y) * (1. - smoothstep(.955, .962, vUv.y)) * lo, tk = abs(fract(vUv.x * 90.) - .5), lg = step(.5, fract(vUv.x * 18. + .1)) * step(fract(vUv.x * 18. + .1), .60), tl = mix(.045, .085, lg), tick = (1. - smoothstep(.10, .16, tk)) * step(.952 - tl, vUv.y) * step(vUv.y, .952), ln = (1. - smoothstep(.0016, .0030, abs(vUv.y - .842))) + (1. - smoothstep(.0016, .0030, abs(vUv.y - .955))), br = clamp(max(tick, ln) * lo, 0., 1.);
    base = mix(base, vec3(.16, .13, .33), bnd * .5); base = mix(base, vec3(.86, .62, .30), br); shade = mix(shade, vec3(.46, .29, .17), br); deep = mix(deep, vec3(.22, .13, .10), br); add = uE * br * uLit * .7; } /* a coat with the hours on its hem */
  else if (uK < 2.5) { float gr = fb(vR.xy * vec2(24., 60.) + vR.z * 24.), g2 = vn(vR.xy * vec2(180., 190.) + vR.z * 160.), ly = abs(fract(vR.y * 26. + .25 * gr) - .5); base *= .88 + .20 * gr + .06 * g2; base *= 1. - .10 * (1. - smoothstep(.04, .10, ly)); } /* sandstone */
  else if (uK < 3.5) { base = mix(uDeep * .85, uBase, .30 + .70 * min(uLit, 1.)); shade = deep = base * .84; add = uE * (uP.x + uP.y * uLit); } /* something that glows */
  else if (uK < 4.5) { float fz = pow(1. - abs(dot(N, V)), 1.5); base = mix(vec3(.62, .52, .44), vec3(.95, .97, .98), fz); shade = base * .8; deep = base * .6; }
  else if (uK < 5.5) { occ = mix(.6, 1., vC.r); float bz = vn(vec2(vUv.x * 70., vUv.y * 6.)), e = smoothstep(.12, .20, vUv.y); base *= .90 + .18 * bz; base = mix(vec3(.90, .72, .42), base, e); shade = mix(vec3(.52, .36, .20), shade, e); }
  else if (uK < 6.5) { /* glass between lines of lead */
    vec3 q; if (uP.x < .5) q = vor(vR.xy * vec2(17., 13.) + vec2(vR.z * 14., vR.z * 5.)); else if (uP.x < 1.5) { vec2 g = vec2(vUv.x * 26., vUv.y * 5.2); float cx = fract(g.x) - .5, y = fract(g.y), id = floor(g.x) * 7. + floor(g.y) * 13., ar = y - (.80 + .17 * (1. - pow(abs(cx) * 2., 1.7))), e = min(.5 - abs(cx), abs(ar) * .9); e = min(e, y < .5 ? abs(cx) * .8 + .3 : 9.); q = vec3(e * .62, h2(vec2(id, 3.)), h2(vec2(id, 9.))); } else if (uP.x < 2.5) q = vor(vR.xy * vec2(15., 13.) + vR.z * 9.); else q = vor(vec2(vUv.x - .5, vUv.y) * vec2(16., 9.) + floor(vC.g * 3. + .05));
    vec3 gc = gcol(q.y) * (.80 + .45 * q.z); float ld = 1. - smoothstep(.055, .075, q.x), hl = smoothstep(.12, .55, q.x), w2 = vn(vR.xy * vec2(38., 20.) + vR.z * 20.), lm = dot(gc, vec3(.3, .6, .1)); base = gc * (.80 + .55 * hl + .14 * w2); shade = gc * (.42 + .26 * hl); deep = gc * .24; base = mix(base, vec3(.075, .075, .10), ld); shade = mix(shade, vec3(.035, .035, .05), ld); deep = mix(deep, vec3(.018, .018, .028), ld); specMul = 1. - ld * .6; add = (gc * 1.25 + .06) * uLit * (1. - ld) * (.55 + .75 * hl) * mix(1., .42, smoothstep(.45, .8, lm)) * uP.y; }
  else if (uK < 7.5) { float pr = dot(N, V); base = mix(mix(vec3(.62, .86, 1.), vec3(1., .80, .92), smoothstep(-.2, .6, N.x)), vec3(1.), smoothstep(.55, .9, pr)); shade = deep = base * .9; add = uE * (.05 + .55 * uLit); }
  else if (uK < 8.5) { /* sailcloth: thin, stitched, and the light comes through it */
    occ = mix(.62, 1., vC.r); vec2 g = abs(fract(vUv * vec2(9., 9.)) - .5); float m = min(min(vUv.x, 1. - vUv.x), min(vUv.y, 1. - vUv.y)), sm = 1. - smoothstep(0., .035, m), st = step(.45, fract((vUv.x + vUv.y) * 38.)) * smoothstep(.030, .036, m) * (1. - smoothstep(.044, .050, m)), th = max(dot(-N, uKey), 0.); base *= .95 + .07 * fb(vUv * vec2(60., 70.) + vR.xy * 20.); base = mix(base, base * .86, sm); base *= 1. - .30 * st; shade = mix(shade, base * .86, .35 * smoothstep(.1, .7, th)); add = uE * uLit * (.05 + .10 * smoothstep(.35, .5, max(g.x, g.y))); }
  else if (uK < 9.5) { occ = mix(.6, 1., vC.r); float s = step(.35, fract(vUv.y * 46.)); base = mix(base * .62, base, s); }
  else if (uK < 10.5) { occ = mix(.6, 1., vC.r); base = mix(vec3(1.), base, smoothstep(0., .30, vUv.y)); }
  else if (uK < 11.5) { occ = mix(.40, 1., vC.r); float hm = fb(vR.xy * 28. + vR.z * 28.), hs = 1. - smoothstep(.02, .10, web(vR.xy * 24. + vR.z * 20.)); base *= .84 + .26 * hm; base = mix(base, base * .80, hs * .5); } /* basalt */
  else if (uK < 12.5) { occ = mix(.42, 1., vC.r); float v = vUv.y, rg = abs(fract(v * 7. + .10 * fb(vR.xy * 30.)) - .5), rl = 1. - smoothstep(.06, .16, rg), k = smoothstep(.50, .98, v) * .72, y = 1. - smoothstep(.05, .13, abs(fract(vUv.x * 18.) - .5)), sm = 1. - smoothstep(.02, .20, v); base *= .84 + .22 * fb(vR.xy * 36. + vR.z * 30.); base *= 1. - .24 * rl; base = mix(base, vec3(.76, .52, .24), k); shade = mix(shade, vec3(.42, .26, .15), k); base *= 1. - .12 * y * step(.3, v); add = uE * uLit * (sm * .85 + rl * .16 * smoothstep(.2, .6, v)); } /* a plate of shell, with its rings */
  else if (uK < 13.5) { occ = mix(.42, 1., vC.r); float hs = web(vR.xy * vec2(48., 44.) + vR.z * 42.); base *= .86 + .18 * smoothstep(.02, .16, hs); base = mix(base * .62, base, smoothstep(0., .07, hs)); }
  else if (uK < 14.5) { float gr = fb(vec2(vUv.x * 5., vUv.y * 22.) + vR.x * 6.), eg = max(abs(vUv.x - .5), abs(vUv.y - .5)) * 2.; base *= .86 + .24 * gr; base = mix(base, base * .66, smoothstep(.72, .98, eg) * .7); }
  else if (uK < 15.5) { occ = mix(.42, 1., vC.r); float pt = smoothstep(.46, .68, fb(vR.xy * 13. + vR.z * 13.)); base = mix(base, vec3(.62, .38, .24), pt * .55); shade = mix(shade, vec3(.32, .18, .14), pt * .55); base *= mix(1., .90 + .18 * fb(vR.xy * 40. + vR.z * 30.), uP.x); } /* bronze that has been in the sea */
  else if (uK < 16.5) { base = mix(base, vec3(1., .96, .80), smoothstep(.45, .95, vUv.y) * .8); shade = deep = base * .9; add = uE * (.12 + .65 * uLit); }
  else if (uK < 17.5) { base *= .92 + .14 * fb(vR.xy * vec2(60., 80.) + vR.z * 30.); float bd = smoothstep(.86, .865, vUv.y) * (1. - smoothstep(.93, .935, vUv.y)); base = mix(base, vec3(.70, .48, .28), bd * .9); shade = mix(shade, vec3(.38, .24, .17), bd * .9); }
  else if (uK < 18.5) { float f = fb(vec2(vUv.x * 4., vUv.y * 30.)); base *= .88 + .24 * f; float st = smoothstep(.86, .87, vUv.y) * (1. - smoothstep(.90, .91, vUv.y)); base = mix(base, vec3(.86, .60, .34), st * .9); }
  else { base *= .92 + .14 * fb(vR.xy * vec2(70., 90.) + vR.z * 30.); float f = fract(vUv.x * 9.); base *= 1. - .16 * smoothstep(.485, .495, f) * (1. - smoothstep(.505, .515, f)); }
  ${Drawn.COAT}`);

/* ---- paint ---- */
Object.assign(Drawn.PAINT, {
  samay: I => ({
    body: ['solid', { k: 6, base: '#efe4cf', shade: '#ab9a92', deep: '#665a66', lite: '#ffffff', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.567, 0.359, 0.246], b: [.60, .43, .47], p: [0.6, 0, 0.672, 0] }],
    suit: ['solid', { base: '#efe4cf', shade: '#ab9a92', deep: '#665a66', lite: '#ffffff', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [1, 0, 0, 0], base: '#a9a5a8', shade: '#e2dfe0', e: [1.25, 0.66, 0.2], th: .42, soft: .010, term: .36, lite: '#f3c39a', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#b4b0b6', shade: '#73707e', deep: '#3c3a48', lite: '#ffffff', a: '#dcd9dd', b: [1, 1, 1], e: [1.25, 0.66, 0.2], p: [0, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    cl: ['four', { k: 1, base: '#322a5c', shade: '#1e183c', deep: '#100c23', inner: '#d9694a', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [1.25, 0.66, 0.2] }],
    sh: ['four', { k: 0, base: '#f1e8d6', shade: '#b3a49c', deep: '#6d616c', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [70, 90, 0, 0] }],
    pb: ['solid', { base: '#c98f3f', shade: '#7e5026', deep: '#3f2417', lite: '#fff0c6', spec: 1, gloss: 34, refl: 0.46, hz: 0.45, occ: [.6, 1] }],
    tr: ['solid', { base: '#b27d3a', shade: '#6b4322', deep: '#362015', lite: '#ffe9ba', spec: 1, gloss: 26, refl: 0.42, hz: 0.5, occ: [.6, 1] }],
    pa: ['four', { k: 2, base: '#dc9572', shade: '#9d5a4b', deep: '#59313a', spec: 0.1, gloss: 16, rim: 0.45, occ: [.45, 1], e: [1.25, 0.66, 0.2] }],
    gm: ['four', { k: 3, base: '#ffb24a', shade: '#f0902a', deep: '#b86418', shadow: 0, rim: 0, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [0.06, 0.75, 0, 0] }],
    gs: ['four', { k: 4, base: '#dfe9ea', shade: '#9fb0b8', deep: '#6c7c88', lite: '#ffffff', spec: 1, gloss: 60, refl: 0.5, occ: [.45, 1], e: [1.25, 0.66, 0.2] }],
    le: ['four', { k: 0, base: '#5a3428', shade: '#33201d', deep: '#1b1214', spec: 0.5, gloss: 26, refl: 0.18, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [50, 50, 0, 0] }],
    l2: ['solid', { base: '#2a1c1e', shade: '#181113', deep: '#0d0a0c', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    tu: ['four', { k: 0, base: '#e2d5bd', shade: '#a19184', deep: '#635662', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [70, 90, 0, 0] }],
    ca: ['four', { k: 0, base: '#eee3cb', shade: '#b3a18f', deep: '#6e5f5a', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [70, 90, 0, 0] }],
    cb: ['four', { k: 0, base: '#cf835f', shade: '#8f4d3d', deep: '#4f2a2b', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [70, 90, 0, 0] }],
    cd: ['four', { k: 18, base: '#443a80', shade: '#281f52', deep: '#15102e', inner: '#15102e', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [1.25, 0.66, 0.2] }],
    br: ['solid', { base: '#c39a55', shade: '#785730', deep: '#3f2c1c', lite: '#fff2d0', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le2: ['four', { k: 0, base: '#7c4c33', shade: '#48291f', deep: '#281716', spec: 0.5, gloss: 24, refl: 0.16, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [50, 50, 0, 0] }],
    l3: ['solid', { base: '#38261f', shade: '#201617', deep: '#120d0e', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    gd: ['solid', { base: '#ffcf80', shade: '#e8a850', deep: '#b87830', shadow: 0, rim: 0, occ: [.6, 1], k: 5, e: [.12, .08, .02] }],
    tu2: ['four', { k: 0, base: '#8b7f86', shade: '#554c5b', deep: '#302a38', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [70, 90, 0, 0] }],
    W_a: ['four', { k: 5, base: '#4a4553', shade: '#25212d', deep: '#110e17', lite: '#f4ead8', spec: 0.85, gloss: 60, refl: 0.55, hz: 0.5, occ: [.45, 1], e: [1.25, 0.66, 0.2] }],
    W_b: ['solid', { base: '#c98f3f', shade: '#7e5026', deep: '#3f2417', lite: '#fff0c6', spec: 0.85, gloss: 46, refl: 0.46, hz: 0.5, occ: [.6, 1] }],
    W_g: ['solid', { base: '#3a2430', shade: '#22161f', deep: '#130c13', spec: 0.3, gloss: 20, occ: [.6, 1] }],
    W_c: ['solid', { base: '#d9694a', shade: '#93402f', deep: '#4e2222', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    W_e: ['four', { k: 3, base: '#ffe3a6', shade: '#f3b85a', deep: '#c08030', shadow: 0, rim: 0, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [0.1, 0.55, 0, 0] }],
    W_l: ['four', { k: 3, base: '#ffb24a', shade: '#f0902a', deep: '#b86418', shadow: 0, rim: 0, occ: [.45, 1], e: [1.25, 0.66, 0.2], p: [0.12, 0.6, 0, 0] }],
    W_h: ['solid', { base: '#6b3f26', shade: '#3f2419', deep: '#211412', lite: '#ffe0b0', spec: 0.85, gloss: 40, refl: 0.4, hz: 0.5, occ: [.6, 1] }],
  }),
  caspar: I => ({
    body: ['solid', { k: 6, base: '#22222b', shade: '#121219', deep: '#08080d', lite: '#a9b4c8', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.762, 0.62, 0.557], b: [.60, .43, .47], p: [0.6, 0, 0, 0] }],
    suit: ['solid', { base: '#22222b', shade: '#121219', deep: '#08080d', lite: '#a9b4c8', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [1.1, 1.16, 1.25], th: .42, soft: .010, term: .36, lite: '#fff0e4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#20212b', shade: '#101119', deep: '#07070c', lite: '#8fb0c4', a: '#2b2f3c', b: [.90, .92, .95], e: [1.1, 1.16, 1.25], p: [1, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    gl: ['four', { k: 6, base: '#335577', shade: '#223355', deep: '#112233', lite: '#ffffff', spec: 0.5, gloss: 50, refl: 0.3, hz: 0.25, rim: 0.6, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [0, 0.42, 0, 0] }],
    gk: ['four', { k: 6, base: '#335577', shade: '#223355', deep: '#112233', lite: '#ffffff', inner: '#1a1b24', spec: 0.9, gloss: 50, refl: 0.3, hz: 0.25, rim: 0.6, side: 1, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [1, 0.5, 0, 0] }],
    gp: ['four', { k: 6, base: '#335577', shade: '#223355', deep: '#112233', lite: '#ffffff', spec: 0.2, gloss: 50, refl: 0.12, hz: 0.25, shadow: 0, rim: 0.6, side: 1, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [2, 1, 0, 0] }],
    gf: ['four', { k: 6, base: '#335577', shade: '#223355', deep: '#112233', lite: '#ffffff', refl: 0.1, hz: 0.1, shadow: 0, rim: 0.6, side: 1, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [3, 1, 0, 0] }],
    ld: ['solid', { base: '#2b2c36', shade: '#15151c', deep: '#08080c', lite: '#d8e2f0', spec: 0.9, gloss: 30, refl: 0.4, hz: 0.5, occ: [.6, 1] }],
    ld2: ['solid', { base: '#363844', shade: '#1b1c25', deep: '#0a0a10', lite: '#e4ecf8', spec: 0.5, gloss: 44, refl: 0.16, hz: 0.3, occ: [.6, 1] }],
    tr: ['solid', { base: '#e9edf4', shade: '#a3abbd', deep: '#565d72', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.3, hz: 0.5, occ: [.6, 1] }],
    cl: ['four', { k: 0, base: '#1f2029', shade: '#11121a', deep: '#07070c', spec: 0.3, gloss: 24, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [70, 90, 0, 0] }],
    tu: ['four', { k: 0, base: '#23242e', shade: '#13141c', deep: '#08080d', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [70, 90, 0, 0] }],
    bt: ['solid', { base: '#1c1c24', shade: '#0f0f15', deep: '#060609', spec: 0.8, gloss: 50, refl: 0.25, occ: [.6, 1] }],
    gm: ['four', { k: 3, base: '#fffdf2', shade: '#dfe6f4', deep: '#a9b4cc', shadow: 0, rim: 0, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [0, 0.55, 0, 0] }],
    ca: ['four', { k: 0, base: '#a9adb2', shade: '#6f727e', deep: '#41434f', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [70, 90, 0, 0] }],
    le: ['four', { k: 0, base: '#6b4a3b', shade: '#3f2b26', deep: '#231819', spec: 0.5, gloss: 24, refl: 0.16, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [50, 50, 0, 0] }],
    l3: ['solid', { base: '#38292a', shade: '#1f1719', deep: '#110d0f', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    br: ['solid', { base: '#b79a68', shade: '#6f5840', deep: '#3a2d25', lite: '#fff4d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    gd: ['solid', { base: '#8fd0c4', shade: '#4f8f8e', deep: '#2b5560', lite: '#ffffff', spec: 1, gloss: 60, refl: 0.6, rim: 0.6, occ: [.6, 1] }],
    tu2: ['four', { k: 0, base: '#4c4f5e', shade: '#2d2f3b', deep: '#17181f', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [70, 90, 0, 0] }],
    b2: ['solid', { base: '#4a3835', shade: '#2a2021', deep: '#161113', spec: 0.5, gloss: 24, occ: [.6, 1] }],
    W_a: ['solid', { base: '#30313c', shade: '#17181f', deep: '#09090d', lite: '#e4ecf8', spec: 0.85, gloss: 50, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    W_b: ['solid', { base: '#a7adba', shade: '#5c6170', deep: '#2b2e3a', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    W_g: ['solid', { base: '#8a2f3c', shade: '#511c27', deep: '#2a1018', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    W_e: ['four', { k: 3, base: '#ffffff', shade: '#e8eefc', deep: '#c0cce4', shadow: 0, rim: 0, occ: [.45, 1], e: [1.1, 1.16, 1.25], p: [0, 0.4, 0, 0] }],
    W_l: ['four', { k: 7, base: '#ffffff', shade: '#dcecff', deep: '#b0c4e8', lite: '#ffffff', spec: 1, gloss: 40, shadow: 0, rim: 0.5, occ: [.45, 1], e: [1.1, 1.16, 1.25] }],
  }),
  tavi: I => ({
    body: ['solid', { k: 6, base: '#1b4a55', shade: '#0f2b35', deep: '#071820', lite: '#a8d8d6', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.698, 0.459, 0.308], b: [.60, .43, .47], p: [0.598, 0, 0, 0] }],
    suit: ['solid', { base: '#1b4a55', shade: '#0f2b35', deep: '#071820', lite: '#a8d8d6', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [0.2, 1.05, 1], th: .42, soft: .010, term: .36, lite: '#ffdcb4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#c65f2b', shade: '#7c3420', deep: '#40191a', lite: '#ffc988', a: '#f0ac68', b: [.98, .80, .55], e: [0.2, 1.05, 1], p: [2, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    ca_: ['four', { k: 8, base: '#f6f1e4', shade: '#b9b2b6', deep: '#6f6e80', inner: '#b9b2b6', spec: 0.08, gloss: 14, rim: 0.7, side: 1, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    or: ['four', { k: 8, base: '#f5812e', shade: '#b64a26', deep: '#642423', inner: '#b64a26', spec: 0.08, gloss: 14, rim: 0.7, side: 1, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    tq: ['four', { k: 8, base: '#25bdb6', shade: '#127a80', deep: '#0a4450', inner: '#127a80', spec: 0.08, gloss: 14, rim: 0.7, side: 1, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    sp: ['solid', { base: '#33505a', shade: '#1b2f38', deep: '#0c181e', lite: '#d6f4f0', spec: 0.8, gloss: 30, refl: 0.25, hz: 0.5, occ: [.6, 1] }],
    tr: ['four', { k: 9, base: '#e0a05c', shade: '#96603c', deep: '#4c2d26', spec: 0.3, gloss: 24, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    cl2: ['four', { k: 0, base: '#1f5965', shade: '#11323d', deep: '#081c24', spec: 0.25, gloss: 26, occ: [.45, 1], e: [0.2, 1.05, 1], p: [70, 90, 0, 0] }],
    le: ['four', { k: 0, base: '#6a4a38', shade: '#3e2b26', deep: '#211718', spec: 0.5, gloss: 26, refl: 0.14, occ: [.45, 1], e: [0.2, 1.05, 1], p: [50, 50, 0, 0] }],
    l2: ['solid', { base: '#2a2224', shade: '#181315', deep: '#0d0a0b', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    gm: ['four', { k: 3, base: '#8ffcf0', shade: '#3ed8cc', deep: '#1a9a94', shadow: 0, rim: 0, occ: [.45, 1], e: [0.2, 1.05, 1], p: [0.05, 0.65, 0, 0] }],
    ca: ['four', { k: 19, base: '#efe8d8', shade: '#b0a7a2', deep: '#6b6470', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    cb: ['four', { k: 0, base: '#2b8f92', shade: '#195a62', deep: '#0d333c', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.2, 1.05, 1], p: [70, 90, 0, 0] }],
    cc: ['four', { k: 0, base: '#ee7c30', shade: '#a84728', deep: '#5a2224', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.2, 1.05, 1], p: [70, 90, 0, 0] }],
    cd: ['four', { k: 0, base: '#25bdb6', shade: '#127a80', deep: '#0a4450', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.2, 1.05, 1], p: [70, 90, 0, 0] }],
    br: ['solid', { base: '#c0b8a8', shade: '#6e6a68', deep: '#36353a', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le3: ['four', { k: 0, base: '#7b553c', shade: '#48302a', deep: '#261a1a', spec: 0.5, gloss: 24, refl: 0.12, occ: [.45, 1], e: [0.2, 1.05, 1], p: [50, 50, 0, 0] }],
    or2: ['solid', { base: '#e2a45c', shade: '#94603a', deep: '#4c2e26', spec: 0.4, gloss: 26, occ: [.6, 1] }],
    cr: ['solid', { base: '#f2ead8', shade: '#aea49c', deep: '#6a626c', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    tu2: ['four', { k: 0, base: '#2f7f86', shade: '#1b4f5a', deep: '#0e2c36', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.2, 1.05, 1], p: [70, 90, 0, 0] }],
    b2: ['solid', { base: '#8a5f42', shade: '#523628', deep: '#2c1d1b', spec: 0.45, gloss: 24, occ: [.6, 1] }],
    l3: ['solid', { base: '#3a2a26', shade: '#211817', deep: '#120e0e', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    W_a: ['four', { k: 10, base: '#dfe9e8', shade: '#7f979c', deep: '#3a4e56', lite: '#ffffff', spec: 0.85, gloss: 60, refl: 0.5, hz: 0.5, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    W_b: ['solid', { base: '#d59a54', shade: '#875a36', deep: '#442b22', lite: '#fff0d0', spec: 0.85, gloss: 46, refl: 0.4, hz: 0.5, occ: [.6, 1] }],
    W_g: ['solid', { base: '#5b4034', shade: '#362624', deep: '#1c1416', spec: 0.4, gloss: 30, occ: [.6, 1] }],
    W_c: ['solid', { base: '#25bdb6', shade: '#127a80', deep: '#0a4450', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    W_e: ['four', { k: 3, base: '#c8fff8', shade: '#74e6dc', deep: '#38b4ac', shadow: 0, rim: 0, occ: [.45, 1], e: [0.2, 1.05, 1], p: [0.08, 0.5, 0, 0] }],
    W_l: ['four', { k: 3, base: '#8ffcf0', shade: '#3ed8cc', deep: '#1a9a94', shadow: 0, rim: 0, occ: [.45, 1], e: [0.2, 1.05, 1], p: [0.12, 0.55, 0, 0] }],
    W_s: ['four', { k: 8, base: '#f6f1e4', shade: '#b9b2b6', deep: '#6f6e80', inner: '#b9b2b6', spec: 0.08, gloss: 14, rim: 0.7, side: 1, occ: [.45, 1], e: [0.2, 1.05, 1] }],
    W_p: ['four', { k: 8, base: '#f5812e', shade: '#b64a26', deep: '#642423', inner: '#b64a26', spec: 0.08, gloss: 14, rim: 0.7, side: 1, occ: [.45, 1], e: [0.2, 1.05, 1] }],
  }),
  hedda: I => ({
    body: ['solid', { k: 6, base: '#2b302d', shade: '#171b1a', deep: '#0b0e0e', lite: '#9aa89c', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.637, 0.418, 0.29], b: [.60, .43, .47], p: [0.45, 0, 0, 0] }],
    suit: ['solid', { base: '#2b302d', shade: '#171b1a', deep: '#0b0e0e', lite: '#9aa89c', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [1.12, 0.7, 0.14], th: .42, soft: .010, term: .36, lite: '#ffd6b0', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#3c2821', shade: '#22161a', deep: '#120c11', lite: '#a98468', a: '#54382c', b: [.72, .70, .70], e: [1.12, 0.7, 0.14], p: [1, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    sk: ['four', { k: 13, base: '#3d423b', shade: '#232825', deep: '#121615', spec: 0.2, gloss: 18, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    pl: ['four', { k: 14, base: '#cfa565', shade: '#8a6340', deep: '#4b3228', lite: '#fff0cc', spec: 0.45, gloss: 26, refl: 0.16, hz: 0.2, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    pa: ['four', { k: 11, base: '#4a524c', shade: '#282e2b', deep: '#131716', lite: '#d2dccf', spec: 0.55, gloss: 46, refl: 0.2, hz: 0.35, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    pb: ['four', { k: 15, base: '#5fa693', shade: '#33665f', deep: '#193532', lite: '#e6fff2', spec: 0.9, gloss: 36, refl: 0.34, hz: 0.4, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [1, 0, 0, 0] }],
    tr: ['solid', { base: '#a8744a', shade: '#64402e', deep: '#33201b', lite: '#ffe2c0', spec: 0.9, gloss: 26, refl: 0.36, hz: 0.5, occ: [.6, 1] }],
    sh: ['four', { k: 12, base: '#57604f', shade: '#2e352e', deep: '#151a17', lite: '#eef2d8', spec: 0.7, gloss: 40, refl: 0.22, hz: 0.35, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    sh2: ['four', { k: 11, base: '#2f3531', shade: '#1a1e1c', deep: '#0c0f0e', lite: '#a9b6a6', spec: 0.3, gloss: 46, refl: 0.12, hz: 0.5, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    gm: ['four', { k: 3, base: '#ffc24a', shade: '#f09a24', deep: '#b46a14', shadow: 0, rim: 0, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [0.02, 0.75, 0, 0] }],
    ey: ['four', { k: 16, base: '#ffc24a', shade: '#f09a24', deep: '#b46a14', shadow: 0, rim: 0.4, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    le: ['four', { k: 0, base: '#5a4030', shade: '#35251f', deep: '#1c1312', spec: 0.5, gloss: 26, refl: 0.16, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [50, 50, 0, 0] }],
    cl: ['four', { k: 17, base: '#3a4a42', shade: '#202b28', deep: '#0f1615', inner: '#7a4a30', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    ca: ['four', { k: 0, base: '#e6dcc8', shade: '#a89c92', deep: '#665d64', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [70, 90, 0, 0] }],
    cb: ['four', { k: 0, base: '#7c8a63', shade: '#4b573f', deep: '#272f26', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [70, 90, 0, 0] }],
    cc: ['four', { k: 0, base: '#9aa57c', shade: '#5f6b4e', deep: '#343d30', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [70, 90, 0, 0] }],
    br: ['solid', { base: '#b98d5c', shade: '#73513a', deep: '#3a281f', lite: '#fff0d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le2: ['solid', { base: '#87583a', shade: '#4f3227', deep: '#291a17', spec: 0.5, gloss: 24, refl: 0.14, occ: [.6, 1] }],
    l3: ['solid', { base: '#38291f', shade: '#201713', deep: '#120d0c', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    wd: ['solid', { base: '#b98a56', shade: '#755136', deep: '#3e2a21', spec: 0.2, gloss: 14, occ: [.6, 1] }],
    wd2: ['four', { k: 11, base: '#7b7f80', shade: '#45494c', deep: '#222528', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.3, hz: 0.5, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    sd: ['solid', { base: '#57604f', shade: '#2e352e', deep: '#151a17', lite: '#eef2d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    gd: ['solid', { base: '#ffc24a', shade: '#e09a34', deep: '#a4661c', shadow: 0, rim: 0, occ: [.6, 1], k: 5, e: [.12, .08, .02] }],
    tu2: ['four', { k: 0, base: '#6d5c4a', shade: '#42372f', deep: '#231d1b', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [70, 90, 0, 0] }],
    b2: ['solid', { base: '#6b4b35', shade: '#3e2b22', deep: '#211714', spec: 0.45, gloss: 24, occ: [.6, 1] }],
    Ssh: ['four', { k: 12, base: '#57604f', shade: '#2e352e', deep: '#151a17', lite: '#eef2d8', spec: 0.7, gloss: 40, refl: 0.24, hz: 0.35, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    Ss2: ['four', { k: 11, base: '#2f3531', shade: '#1a1e1c', deep: '#0c0f0e', lite: '#a9b6a6', spec: 0.3, gloss: 46, refl: 0.12, hz: 0.5, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    Ssk: ['solid', { base: '#3a2c22', shade: '#201814', deep: '#110d0c', spec: 0.3, gloss: 18, occ: [.6, 1] }],
    Spa: ['four', { k: 11, base: '#4a524c', shade: '#282e2b', deep: '#131716', lite: '#d2dccf', spec: 0.55, gloss: 46, refl: 0.2, hz: 0.35, occ: [.45, 1], e: [1.12, 0.7, 0.14] }],
    Spb: ['four', { k: 15, base: '#5fa693', shade: '#33665f', deep: '#193532', lite: '#e6fff2', spec: 0.9, gloss: 36, refl: 0.34, hz: 0.4, occ: [.45, 1], e: [1.12, 0.7, 0.14], p: [0, 0, 0, 0] }],
    Str: ['solid', { base: '#a8744a', shade: '#64402e', deep: '#33201b', lite: '#ffe2c0', spec: 0.9, gloss: 26, refl: 0.36, hz: 0.5, occ: [.6, 1] }],
  }),
});
Object.assign(Drawn.LINES, {
  samay: { body: ['#120d18', .9], suit: ['#120d18', .9], face: ['#2a130c', 1], hair: ['#17151c', 1], cl: ['#0e0a1c', 1.1], sh: ['#120d18', 1], pb: ['#24110a', 0.9], tr: ['#24110a', 0.7], pa: ['#2a1016', 1.1], le: ['#120d18', 1], l2: ['#120d18', 1], tu: ['#120d18', 1], ca: ['#120d18', 1], cb: ['#120d18', 1], cd: ['#120d18', 1], br: ['#120d18', 0.7], le2: ['#120d18', 1], l3: ['#120d18', 1], tu2: ['#120d18', 1], W_a: ['#120d18', 1.1], W_b: ['#120d18', 1], W_g: ['#120d18', 0.6], W_h: ['#120d18', 1] },
  caspar: { body: ['#07070b', .9], suit: ['#07070b', .9], face: ['#331a20', 1], hair: ['#050508', 1], gl: ['#07070b', 1.1], gk: ['#07070b', 1.1], ld: ['#050508', 0.8], ld2: ['#050508', 1], tr: ['#07070b', 1], cl: ['#07070b', 1], tu: ['#07070b', 1], bt: ['#07070b', 1], ca: ['#07070b', 1], le: ['#07070b', 1], l3: ['#07070b', 1], br: ['#07070b', 0.7], tu2: ['#07070b', 1], b2: ['#07070b', 1], W_a: ['#07070b', 1], W_b: ['#07070b', 1] },
  tavi: { body: ['#07151a', .9], suit: ['#07151a', .9], face: ['#33160d', 1], hair: ['#200e09', 1], ca_: ['#07151a', 1], or: ['#07151a', 1], tq: ['#07151a', 0.9], sp: ['#07151a', 0.6], cl2: ['#07151a', 1], le: ['#07151a', 1], l2: ['#07151a', 1], ca: ['#07151a', 1], cb: ['#07151a', 1], cc: ['#07151a', 1], cd: ['#07151a', 1], br: ['#07151a', 0.7], le3: ['#07151a', 1], or2: ['#07151a', 1], cr: ['#07151a', 1], tu2: ['#07151a', 1], b2: ['#07151a', 1], l3: ['#07151a', 1], W_a: ['#07151a', 1], W_b: ['#07151a', 1], W_g: ['#07151a', 0.7], W_s: ['#07151a', 0.8], W_p: ['#07151a', 0.8] },
  hedda: { body: ['#080b0a', .9], suit: ['#080b0a', .9], face: ['#2c130d', 1], hair: ['#0e0a09', 1], sk: ['#080b0a', 1], pl: ['#1c100a', 1.1], pa: ['#080b0a', 1.2], pb: ['#0a1412', 1], tr: ['#080b0a', 0.7], sh: ['#080b0a', 1.2], sh2: ['#080b0a', 1.1], le: ['#080b0a', 1], cl: ['#080b0a', 1.1], ca: ['#080b0a', 1], cb: ['#080b0a', 1], cc: ['#080b0a', 1], br: ['#080b0a', 0.7], le2: ['#080b0a', 1], l3: ['#080b0a', 1], wd: ['#080b0a', 1], wd2: ['#080b0a', 1], sd: ['#080b0a', 1], tu2: ['#080b0a', 1], b2: ['#080b0a', 1], Ssh: ['#080b0a', 1.3], Ss2: ['#080b0a', 1.2], Ssk: ['#080b0a', 1], Spa: ['#080b0a', 1.2], Spb: ['#0a1412', 1.1], Str: ['#080b0a', 0.8] },
});
Object.assign(Drawn.LOOK, {
  samay: { nk: [1.64, 1.625], up: 0.037, brow: 1.728, hot: [1.5, 1.143, 0.818], form: [1.445, 0.807, 0.306], dis: [1.125, 0.594, 0.18], push: .030, suit: [['#efe4cf','#ab9a92','#665a66'], ['#e9dcc2','#a99785','#655749']], calm: 0, tips: .10, lit: .30 },
  caspar: { nk: [1.69, 1.665], up: 0.037, brow: 1.795, hot: [1.5, 1.5, 1.417], form: [1.445, 1.402, 1.232], dis: [0.99, 1.044, 1.125], push: .030, suit: [['#22222b','#121219','#08080d'], ['#d9d6cf','#9a97a0','#5a5766']], calm: 0, tips: .10, lit: .30 },
  tavi: { nk: [1.517, 1.513], up: 0.033, brow: 1.635, hot: [0.84, 1.5, 1.445], form: [0.34, 1.36, 1.275], dis: [0.18, 0.945, 0.9], push: .030, suit: [['#1b4a55','#0f2b35','#071820'], ['#ece4d2','#aaa198','#665f6a']], calm: 0, tips: .10, lit: .30 },
  hedda: { nk: [1.545, 1.54], up: 0.031, brow: 1.660, hot: [1.5, 1.198, 0.785], form: [1.36, 0.892, 0.255], dis: [1.008, 0.63, 0.126], push: .030, suit: [['#2b302d','#171b1a','#0b0e0e'], ['#e4dcca','#a49a92','#625a62']], calm: 0, tips: .10, lit: .30, hood: 1 },
});

/* ---- what moves on its own: asked once per picture, after the pose ---- */
const OWN = {
  /* the dial on his forearm turns once a minute, and the other way when he wants it to */
  samay(I, dt) { const b = I.by.Dial; if (!b) return; I.dialA = (I.dialA || 0) + dt * (I.dialW === undefined ? 0.35 : I.dialW); b.rotation.set(0, I.dialA, 0); },
  /* nine panes, from folded to open. I.fan: how far they should be open */
  caspar(I, dt) {
    const g = I.fan === undefined ? 0.92 : I.fan; I.fanK = settle(I.fanK === undefined ? g : I.fanK, g, dt, I.fanS || 5); I.fanT = (I.fanT || 0) + dt; const t = I.fanT;
    for (let i = 0; i < 9; i++) { const b = I.by['Fan' + (i + 1)]; if (!b) return; const s = i - 4, an = s * 26, side = s < 0 ? -1 : 1, shut = side * (180 - (4 - Math.abs(s)) * 3.4), kk = clamp(I.fanK * 1.55 - Math.abs(s) * 0.13), e = kk * kk * (3 - 2 * kk) + 0.10 * Math.sin(Math.PI * kk) * (kk > 0.5 ? 1 : 0), to = mix(shut, an, e); b.rotation.set(0.10 * (1 - e) + 0.018 * Math.sin(t * 1.3 + i), 0, (an - to) * Math.PI / 180 + 0.012 * Math.sin(t * 1.7 + i * 1.3)); b.scale.setScalar(mix(0.80, 1, e)); }
  },
  /* the pinwheel on the vane, and the kite on her back */
  tavi(I, dt) { const p = I.by.Pin, b = I.by.Kite; I.pinV = settle(I.pinV === undefined ? 2.4 : I.pinV, I.pinW === undefined ? 2.4 : I.pinW, dt, 4); I.pinA = (I.pinA || 0) + dt * I.pinV; if (p) p.rotation.set(0, 0, I.pinA); const g = I.kite === undefined ? 1 : I.kite; I.kiteK = settle(I.kiteK === undefined ? g : I.kiteK, g, dt, 9); I.kiteT = (I.kiteT || 0) + dt; if (b) { b.scale.setScalar(Math.max(I.kiteK, 1e-3)); b.rotation.set((I.kiteX || 0) + 0.03 * Math.sin(I.kiteT * 1.1), 0, (I.kiteZ || 0) + 0.02 * Math.sin(I.kiteT * 1.7)); } },
  /* the two halves on her arms */
  hedda(I, dt) { const M = I.meshes, L = I.lines, hair = I.worn > 0.5 || I.u.uForm.value < 0.82; /* her hair can be seen until the helmet is there */ if (M.hair && M.hair.visible !== hair) { M.hair.visible = hair; if (L.hair) L.hair.visible = hair; } const g = I.half === undefined ? 1 : I.half; I.halfK = settle(I.halfK === undefined ? g : I.halfK, g, dt, 9); for (const n of ['Half_L', 'Half_R']) if (I.by[n]) I.by[n].scale.setScalar(Math.max(I.halfK, 1e-3)); },
};
{ const was = Rig3D.make; Rig3D.make = function (a) { const I = was.apply(this, arguments); if (I && OWN[a.id]) { I.own = dt => OWN[a.id](I, dt); I.own(0); } return I; }; }
