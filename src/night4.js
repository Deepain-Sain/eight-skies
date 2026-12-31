/* ------------------------------------------------------------------
   The four of the long night: Rook Corvell carries the post after dark,
   Noor Kalam writes with a blade, Kiran Quell is two people in one body
   and Lode decides how heavy things are. How they are painted, and the
   parts of them that move on their own: a second soul behind Kiran,
   plumb weights that always know where down is, a ring of iron bars.
     shade    brushed graphite with veins of light, feathers, plum iron
     weight   hammered iron, bronze, millstone; lacquer, paper and ink
------------------------------------------------------------------- */
const NIGHT4 = ['kiran', 'noor', 'rook', 'lode'];
{ const FUN = 'uniform float uDis, uLit, uUpY, uMask, uBars, uInk, uBig; uniform vec3 uDisC;';
Drawn.group('shade', FUN, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { float br = vn(vec2(vR.x * 30. + vR.z * 30., vR.y * 190.)), vw = web(vR.xy * vec2(10., 8.) + vec2(vR.z * 7., vR.z * 5.)), vk = (1. - smoothstep(.010, .034, vw)) * smoothstep(.40, .60, fb(vR.xy * 3.6 + vR.z * 3.)), pu = .72 + .28 * sin(uTime * 3.2 + vR.y * 7.); base *= .93 + .13 * br; add = uE * vk * uLit * pu * 1.05; base = mix(base, uE * .25 + base, vk * min(uLit, 1.) * .6); } /* graphite; its veins only wake with the second soul */
  else if (uK < 1.5) { add = uE * (uP.x + uP.y * uLit); }
  else if (uK < 2.5) { float on_ = step(vC.g * 5. - .5, uBars); base = mix(vec3(.10, .115, .10), base, on_); shade = mix(vec3(.05, .06, .05), shade, on_); deep = mix(vec3(.03), deep, on_); add = uE * (.35 + .50 * uLit) * on_; } /* five bars of light: how long he has */
  else if (uK < 3.5) { base *= .93 + .12 * fb(vR.xy * vec2(50., 80.)); float ed = smoothstep(.900, .915, vUv.y) * (1. - smoothstep(.935, .95, vUv.y)); if (!gl_FrontFacing) { base = mix(vec3(.10, .13, .05), vec3(.62, .84, .14), smoothstep(.10, .95, vUv.y)); shade = base * .62; deep = base * .38; specMul = 0.; } base = mix(base, uE * .8, ed * .9); shade = mix(shade, uE * .45, ed * .9); } /* coat tails, lined with lime */
  else if (uK < 4.5) { base *= .95 + .08 * fb(vR.xy * vec2(60., 90.)); float w = smoothstep(.18, .85, vUv.y) * uMask; base = mix(base, vec3(.15, .16, .19), w); shade = mix(shade, vec3(.08, .085, .11), w); deep = mix(deep, vec3(.04, .045, .06), w); add = uE * w * smoothstep(.86, 1., vUv.y) * .8; } /* half a cape, torn */
  else if (uK < 5.5) { occ = mix(.6, 1., vC.r); float bz = vn(vec2(vUv.x * 8., vUv.y * 120.)), bv = smoothstep(0., .10, vUv.y); base *= .92 + .14 * bz; base = mix(vec3(.72, .77, .74), base, bv); shade = mix(vec3(.40, .44, .44), shade, bv); }
  else if (uK < 6.5) { base *= .89 + .20 * fb(vR.xy * vec2(26., 40.) + vR.z * 24.); float ir = pow(1. - abs(dot(N, V)), 1.6); base = mix(base, uP.xyz, ir * uP.w); } /* plum iron that turns copper at its edges */
  else if (uK < 7.5) { add = uE * (.12 + .70 * uLit); base = mix(vec3(.42, .17, .15), base, .35 + .65 * min(uLit, 1.)); shade = deep = base * .8; }
  else if (uK < 8.5) { base = mix(base, vec3(1., .93, .80), smoothstep(.35, .95, vUv.y) * .85); shade = deep = base * .92; add = uE * (.30 + .55 * uLit); } /* lenses */
  else if (uK < 9.5) { float q = vUv.x, b = abs(vUv.y - .5) * 2., ir = pow(1. - abs(dot(N, V)), 1.4), two = step(.5, uP.x), br = abs(fract(q * mix(15., 13., two) + b * 1.9) - .5), rib = 1. - smoothstep(.04, .09, b), tp = smoothstep(.80, 1., q) * (1. - two); base = mix(base, mix(vec3(.56, .28, .36), vec3(.70, .38, .42), two), ir * .52 * q); base *= 1. - .23 * (1. - smoothstep(.05, .12, br)) * step(.10, b); base = mix(base, mix(vec3(.72, .46, .44), vec3(.80, .55, .50), two), rib * .52); base = mix(base, vec3(.86, .46, .38), tp * .55); shade = mix(shade, vec3(.42, .18, .20), tp * .5); add = uE * uLit * mix(smoothstep(.72, 1., q) * .55, smoothstep(.82, 1., q) * .35, two); } /* feathers */
  else if (uK < 10.5) { float q = vUv.x, b = abs(vUv.y - .5) * 2., eg = smoothstep(.62, .80, b); occ = mix(.5, 1., vC.r); base = mix(base, vec3(.86, .50, .42), eg * .8); shade = mix(shade, vec3(.42, .20, .20), eg * .8); add = uE * uLit * (eg * .45 + smoothstep(.70, 1., q) * .5); } /* five long ones that cut */
  else if (uK < 11.5) { float rw = vUv.y * 11., fr = floor(rw), cx = abs(fract(vUv.x * 6. + .5 * mod(fr, 2.)) - .5) * 2., sc = smoothstep(0., .10, abs(fract(rw) - (1. - cx * cx * .55))); base *= .92 + .16 * fb(vec2(vUv.x * 30., vUv.y * 26.)); base = mix(base * .52, base, sc); base = mix(base, vec3(.40, .20, .27), smoothstep(.72, 1., vUv.y) * .7); add = uE * uLit * smoothstep(.90, 1., vUv.y) * .5; } /* a cloak of them */
  else { float s3 = step(.5, fract(vUv.y * 24.)); base = mix(base, vec3(.80, .38, .30), s3 * step(.72, fract(vUv.y * 6.)) * .9); base *= .95 + .1 * fb(vR.xy * vec2(70., 90.)); } /* a striped scarf */
  ${Drawn.COAT}`);
Drawn.group('weight', FUN, `occ = mix(uOcc.x, 1., vC.r); vec3 w3 = vec3(vR.x, vR.y - uUpY, vR.z) / uBig;
  if (uK < .5) { float hm = fb(w3.xy * 30. + w3.z * 30.), hs = 1. - smoothstep(.02, .10, web(w3.xy * 26. + w3.z * 22.)), rs = smoothstep(.56, .74, fb(w3.xy * 6. + w3.z * 7. + 3.)) * uP.x; base *= .84 + .27 * hm; base = mix(base, base * .78, hs * .5 * uP.x); base = mix(base, vec3(.40, .24, .17), rs * .45); shade = mix(shade, vec3(.17, .09, .075), rs * .5); } /* hammered iron, with rust in it */
  else if (uK < 1.5) { float pt = smoothstep(.54, .72, fb(w3.xy * 9. + w3.z * 9.)); base = mix(base, vec3(.42, .36, .24), pt * .45); base *= .90 + .18 * fb(w3.xy * 40. + w3.z * 30.); } /* old bronze */
  else if (uK < 2.5) { float fl = fb(vec2(w3.x * 18., w3.y * 14. - uTime * 1.2) + w3.z * 9.); add = uE * (.25 + .35 * uLit + .35 * fl); }
  else if (uK < 3.5) { occ = mix(.35, 1., vC.r); float sl = fract(vUv.x * 8.), gr = abs(fract(sl * 5. + vUv.y * 1.6) - .5), gv = (1. - smoothstep(.10, .18, gr)) * step(.62, vUv.y) * step(vUv.y, .80); gv = max(gv, (1. - smoothstep(.02, .05, min(sl, 1. - sl))) * step(.62, vUv.y)); base *= .80 + .34 * fb(w3.xy * 34. + w3.z * 34.); base = mix(base, base * .42, gv); shade = mix(shade, shade * .5, gv); } /* a millstone, with its furrows */
  else if (uK < 4.5) { occ = mix(.38, 1., vC.r); if (!gl_FrontFacing) { base = vec3(.165, .078, .125); shade = base * .62; deep = base * .38; specMul = 0.; } else { float q = vUv.y, bd = smoothstep(.845, .850, q) * (1. - smoothstep(.945, .95, q)); base *= .86 + .20 * fb(vec2(vUv.x * 80., q * 6.)); vec2 g = vec2(fract(vUv.x * 36.) - .5, (q - .8975) * 10.); float dm = abs(g.x) + abs(g.y), pt = (1. - smoothstep(.03, .06, abs(dm - .36))) + (1. - smoothstep(.08, .11, dm)), l2 = (1. - smoothstep(.002, .004, abs(q - .852))) + (1. - smoothstep(.002, .004, abs(q - .943))), br = clamp(bd * pt + l2, 0., 1.) * .95; base = mix(base, vec3(.66, .44, .24), br); shade = mix(shade, vec3(.36, .21, .14), br); float st = 1. - smoothstep(.02, .04, abs(fract(vUv.x * 18.) - .5)); base = mix(base, base * 1.35, st * .5 * step(q, .83)); } } /* a robe like a bell */
  else if (uK < 5.5) { float s1 = vn(vec2(vUv.x * 14., vUv.y * 3.)), s2 = vn(vec2(vUv.x * 30., vUv.y * 5. + 3.)), d = 1. - .26 * smoothstep(.55, .65, s1); base *= d; shade *= d; base = mix(base, vec3(.52, .47, .49), smoothstep(.70, .76, s2) * .6); } /* a braided beard */
  else if (uK < 6.5) { occ = mix(.42, 1., vC.r); float gr = fb(vec2(vUv.x * 7., vUv.y * 1.6) + vR.x * 9.), wk = smoothstep(.62, .70, fb(vR.xy * vec2(5., 9.) + vR.z * 6.)); base *= .88 + .24 * gr; base = mix(base, vec3(.16, .19, .36), wk * .5); } /* black lacquer slats */
  else if (uK < 7.5) { float ik = smoothstep(.52, .60, fb(vR.xy * vec2(9., 14.) + vR.z * 8.)) * .9; base = mix(base, vec3(.14, .15, .22), ik); shade = mix(shade, vec3(.07, .075, .12), ik); deep = mix(deep, vec3(.03, .03, .06), ik); }
  else if (uK < 8.5) { occ = mix(.6, 1., vC.r); float tw = abs(fract(vUv.y * 26. + vUv.x * 2.) - .5); base *= 1. - .25 * smoothstep(.30, .45, tw); add = uE * uLit * .25; } /* blue cord */
  else if (uK < 9.5) { add = uE * uLit * .65; base = mix(vec3(.12, .14, .26), base, .25 + .75 * min(uLit, 1.)); shade = deep = base * .8; }
  else if (uK < 10.5) { base *= .95 + .08 * fb(vR.xy * vec2(70., 90.) + vR.z * 30.); float hy = (1.02 - w3.y) / .86, an = atan(vR.x, vR.z), wv = fb(vec2(an * 3.2, vR.y * 5.)) * .42 + fb(vec2(an * 13., vR.y * 3.)) * .18, ink_ = smoothstep(.42, .86, hy + wv - .22), eg = smoothstep(.36, .42, hy + wv - .22) * (1. - smoothstep(.42, .54, hy + wv - .22)); if (!gl_FrontFacing) { base = mix(vec3(.79, .74, .66), vec3(.10, .105, .17), ink_); shade = base * .62; deep = base * .38; specMul = 0.; } else { base = mix(base, vec3(.34, .36, .46), eg * .45); shade = mix(shade, vec3(.22, .23, .33), eg * .45); base = mix(base, vec3(.105, .11, .17), ink_); shade = mix(shade, vec3(.05, .053, .09), ink_); deep = mix(deep, vec3(.02, .02, .04), ink_); } } /* a white coat that has stood in ink */
  else if (uK < 11.5) { float f = abs(fract(vUv.x * 3. + .12 * sin(vUv.y * 21.)) - .5); base *= 1. - .22 * (1. - smoothstep(.05, .14, f)); }
  else if (uK < 12.5) { float f = fb(vec2(vUv.x * 3., vUv.y * 30.)), dry = smoothstep(.55, .95, vUv.y) * uInk; base *= .88 + .24 * f; base = mix(base, vec3(.055, .06, .10), uInk * .8); shade = mix(shade, vec3(.03, .03, .055), uInk * .8); add = uE * dry * .25 * smoothstep(.55, .7, f); } /* a headscarf that turns to ink */
  else if (uK < 13.5) { base *= .90 + .20 * fb(vec2(vUv.x * 3., vUv.y * 30.)); }
  else if (uK < 14.5) { occ = mix(.6, 1., vC.r); float bv = smoothstep(0., .13, vUv.y), wt = smoothstep(.60, .78, vUv.x + .10 * fb(vec2(vUv.y * 5., vUv.x * 9.))), ws = smoothstep(.55, .72, fb(vec2(vUv.x * 22., vUv.y * 2.6))); base = mix(vec3(.80, .84, .94), base, bv); shade = mix(vec3(.45, .48, .62), shade, bv); base = mix(base, vec3(.03, .032, .055), wt * .95); shade = mix(shade, vec3(.015, .016, .03), wt * .95); base = mix(base, vec3(.19, .22, .36), ws * bv * (1. - wt) * .7); } /* a nib as long as a man */
  else { add = uE * (uP.x + uP.y * uLit); }
  ${Drawn.COAT}`); }

/* ---- paint ---- */
Object.assign(Drawn.PAINT, {
  kiran: I => ({
    body: ['solid', { k: 6, base: '#262930', shade: '#14161c', deep: '#090a0e', lite: '#8f9a92', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.594, 0.366, 0.237], b: [.65, .51, .55], p: [0.44, 0, 0, 0] }],
    suit: ['solid', { base: '#262930', shade: '#14161c', deep: '#090a0e', lite: '#8f9a92', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.65, .51, .55], p: [0, 0, 0, 0], e: [0.74, 1.05, 0.2], th: .42, soft: .010, term: .36, lite: '#ffd9b4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#5c3828', shade: '#351e1b', deep: '#1c0f12', lite: '#dca47a', a: '#7a4c33', b: [1, 1, 1], e: [0.74, 1.05, 0.2], p: [3, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    pa: ['shade', { k: 0, base: '#1f2229', shade: '#0f1117', deep: '#05060a', lite: '#a4b2a8', spec: 0.7, gloss: 46, refl: 0.26, hz: 0.3, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    pb: ['shade', { k: 0, base: '#383c45', shade: '#1c1f27', deep: '#0b0d13', lite: '#bac6bb', spec: 0.7, gloss: 46, refl: 0.3, hz: 0.3, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    mk: ['shade', { k: 0, base: '#2f333b', shade: '#171920', deep: '#090a0e', lite: '#c3d0c0', spec: 0.85, gloss: 60, refl: 0.34, hz: 0.5, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    tr: ['solid', { base: '#5d6463', shade: '#31363a', deep: '#15181c', lite: '#d3dcd2', spec: 0.9, gloss: 26, refl: 0.35, hz: 0.5, occ: [.6, 1] }],
    mkt: ['solid', { base: '#5d6463', shade: '#31363a', deep: '#15181c', lite: '#d3dcd2', spec: 0.9, gloss: 26, refl: 0.35, hz: 0.5, occ: [.6, 1] }],
    mkg: ['shade', { k: 1, base: '#c8ff3a', shade: '#a4e01c', deep: '#7fb80e', shadow: 0, rim: 0, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [0.35, 0.5, 0, 0] }],
    gm: ['shade', { k: 1, base: '#c8ff3a', shade: '#a4e01c', deep: '#7fb80e', shadow: 0, rim: 0, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [0.35, 0.5, 0, 0] }],
    g5: ['shade', { k: 2, base: '#c8ff3a', shade: '#a4e01c', deep: '#7fb80e', shadow: 0, rim: 0, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    cl: ['shade', { k: 3, base: '#24272f', shade: '#12141a', deep: '#08090d', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    cr: ['shade', { k: 4, base: '#ddd5c4', shade: '#a2968f', deep: '#625a62', spec: 0.1, gloss: 14, rim: 0.55, side: 1, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    ca: ['four', { k: 0, base: '#7a7c4e', shade: '#4a4c38', deep: '#292b26', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [70, 90, 0, 0] }],
    cb: ['four', { k: 0, base: '#ddcfb2', shade: '#a08f7e', deep: '#63534f', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [70, 90, 0, 0] }],
    cc: ['four', { k: 0, base: '#b8613c', shade: '#743528', deep: '#40201c', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [70, 90, 0, 0] }],
    le: ['solid', { base: '#7a5236', shade: '#482e24', deep: '#281a17', spec: 0.5, gloss: 24, refl: 0.16, occ: [.6, 1] }],
    l2: ['solid', { base: '#352a28', shade: '#1f1918', deep: '#110e0e', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    tu: ['four', { k: 0, base: '#8b7a66', shade: '#574a48', deep: '#33292e', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [70, 90, 0, 0] }],
    br: ['solid', { base: '#a3a59c', shade: '#5c5f5a', deep: '#2c2e2e', lite: '#ffffff', spec: 1, gloss: 30, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    W_a: ['shade', { k: 5, base: '#454a53', shade: '#22252d', deep: '#0e0f14', lite: '#f2f8ee', spec: 0.85, gloss: 46, refl: 0.55, hz: 0.5, occ: [.45, 1], e: [0.74, 1.05, 0.2] }],
    W_b: ['solid', { base: '#6b7178', shade: '#393d45', deep: '#1b1d23', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    W_g: ['solid', { base: '#3a2d28', shade: '#211a19', deep: '#120e0e', spec: 0.3, gloss: 20, occ: [.6, 1] }],
    W_e: ['shade', { k: 1, base: '#d6ff60', shade: '#b2ee28', deep: '#90cc14', shadow: 0, rim: 0, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [0.55, 0, 0, 0] }],
    W_l: ['shade', { k: 1, base: '#c8ff3a', shade: '#a4e01c', deep: '#7fb80e', shadow: 0, rim: 0, occ: [.45, 1], e: [0.74, 1.05, 0.2], p: [0.45, 0.4, 0, 0] }],
  }),
  rook: I => ({
    body: ['solid', { k: 6, base: '#282130', shade: '#15111b', deep: '#0a080e', lite: '#a08caa', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.671, 0.477, 0.355], b: [.65, .51, .55], p: [0.8, 0, 0, 0] }],
    suit: ['solid', { base: '#282130', shade: '#15111b', deep: '#0a080e', lite: '#a08caa', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.65, .51, .55], p: [1, 0, 0, 0], base: '#4a464c', shade: '#7d7a80', e: [1.15, 0.42, 0.24], th: .42, soft: .010, term: .36, lite: '#ffe2c6', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#6d6b74', shade: '#3a3943', deep: '#1e1e26', lite: '#e6e4ee', a: '#8f8d98', b: [1, 1, 1], e: [1.15, 0.42, 0.24], p: [4, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    pa: ['shade', { k: 6, base: '#3a2a44', shade: '#1e1526', deep: '#0d0911', lite: '#d8bcd4', spec: 0.7, gloss: 46, refl: 0.3, hz: 0.35, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [0.5, 0.26, 0.34, 0.45] }],
    pb: ['shade', { k: 6, base: '#584060', shade: '#2f2036', deep: '#160f1b', lite: '#f0d4e4', spec: 0.8, gloss: 46, refl: 0.34, hz: 0.35, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [0.66, 0.36, 0.4, 0.45] }],
    tr: ['solid', { base: '#c08a76', shade: '#7a4c48', deep: '#3f2429', lite: '#ffe6d8', spec: 1, gloss: 26, refl: 0.42, hz: 0.5, occ: [.6, 1] }],
    gm: ['shade', { k: 7, base: '#ff8a5e', shade: '#f0603a', deep: '#c03a20', shadow: 0, rim: 0, occ: [.45, 1], e: [1.15, 0.42, 0.24] }],
    ey: ['shade', { k: 8, base: '#ff9466', shade: '#ff6c40', deep: '#d84424', shadow: 0, rim: 0.4, occ: [.45, 1], e: [1.15, 0.42, 0.24] }],
    fe: ['shade', { k: 9, base: '#33233e', shade: '#1a1122', deep: '#0b0710', lite: '#d9b4c8', spec: 0.35, gloss: 20, refl: 0.12, side: 1, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [0, 0, 0, 0] }],
    f2: ['shade', { k: 9, base: '#4b3558', shade: '#271b31', deep: '#120c18', lite: '#ecc8d8', spec: 0.35, gloss: 20, refl: 0.12, side: 1, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [1, 0, 0, 0] }],
    f3: ['shade', { k: 10, base: '#2a1c33', shade: '#150d1b', deep: '#08050b', lite: '#ffd8cc', spec: 0.9, gloss: 40, refl: 0.4, side: 1, occ: [.45, 1], e: [1.15, 0.42, 0.24] }],
    hd: ['solid', { base: '#251a2e', shade: '#130d18', deep: '#08060b', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    s2: ['four', { k: 0, base: '#241d2b', shade: '#130f18', deep: '#08070b', spec: 0.35, gloss: 20, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [70, 90, 0, 0] }],
    ck: ['shade', { k: 11, base: '#2c2036', shade: '#170f1e', deep: '#0a070e', inner: '#4a1f26', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [1.15, 0.42, 0.24] }],
    ca: ['four', { k: 0, base: '#5b3f5c', shade: '#352338', deep: '#1a111d', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [70, 90, 0, 0] }],
    cb: ['four', { k: 0, base: '#b9b2b4', shade: '#7d7480', deep: '#4a4450', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [70, 90, 0, 0] }],
    cc: ['four', { k: 0, base: '#3f2b42', shade: '#241826', deep: '#120c14', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [70, 90, 0, 0] }],
    cd: ['shade', { k: 12, base: '#a9a2a8', shade: '#6c6570', deep: '#3e3944', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.15, 0.42, 0.24] }],
    br: ['solid', { base: '#b98a5c', shade: '#74503a', deep: '#3c271f', lite: '#fff0d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le: ['four', { k: 0, base: '#5a3a30', shade: '#352221', deep: '#1c1214', spec: 0.5, gloss: 24, refl: 0.16, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [50, 50, 0, 0] }],
    l2: ['solid', { base: '#2c2224', shade: '#181214', deep: '#0c090b', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    tu: ['four', { k: 0, base: '#4b4754', shade: '#2b2833', deep: '#17151c', spec: 0.1, gloss: 14, occ: [.45, 1], e: [1.15, 0.42, 0.24], p: [70, 90, 0, 0] }],
  }),
  lode: I => ({
    body: ['solid', { k: 6, base: '#2b2428', shade: '#171217', deep: '#0a080b', lite: '#a88f86', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.411, 0.279, 0.231], b: [.65, .51, .55], p: [0.865, 0, 0.264, 0] }],
    suit: ['solid', { base: '#2b2428', shade: '#171217', deep: '#0a080b', lite: '#a88f86', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.65, .51, .55], p: [1, 0, 0, 0], base: '#2c2628', shade: '#4a4246', e: [0.62, 0.4, 1.25], th: .42, soft: .010, term: .36, lite: '#e8b898', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    pa: ['weight', { k: 0, base: '#4a4448', shade: '#262227', deep: '#110f13', lite: '#e0cfc0', spec: 0.6, gloss: 46, refl: 0.22, hz: 0.35, occ: [.45, 1], e: [0.62, 0.4, 1.25], p: [1, 0, 0, 0] }],
    pc: ['weight', { k: 0, base: '#5f4a42', shade: '#33262a', deep: '#171114', lite: '#f0cdb0', spec: 0.6, gloss: 46, refl: 0.22, hz: 0.35, occ: [.45, 1], e: [0.62, 0.4, 1.25], p: [0, 0, 0, 0] }],
    pb: ['weight', { k: 1, base: '#b5813f', shade: '#6e4526', deep: '#371f16', lite: '#ffe7b8', spec: 0.9, gloss: 34, refl: 0.42, hz: 0.45, occ: [.45, 1], e: [0.62, 0.4, 1.25] }],
    tr: ['solid', { base: '#cf9a52', shade: '#85572c', deep: '#44271a', lite: '#fff0cc', spec: 1, gloss: 26, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    gm: ['weight', { k: 2, base: '#a884ff', shade: '#8a5cff', deep: '#6a3ce0', shadow: 0, rim: 0, occ: [.45, 1], e: [0.62, 0.4, 1.25] }],
    ms: ['weight', { k: 3, base: '#6b6266', shade: '#3a3439', deep: '#1b181c', lite: '#e4d6cc', spec: 0.12, gloss: 12, occ: [.45, 1], e: [0.62, 0.4, 1.25] }],
    cl: ['weight', { k: 4, base: '#4a2436', shade: '#28121f', deep: '#120810', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [0.62, 0.4, 1.25] }],
    bd: ['weight', { k: 5, base: '#5a5054', shade: '#2f282d', deep: '#171317', lite: '#cfc0c0', spec: 0.1, gloss: 10, rim: 0.8, occ: [.45, 1], e: [0.62, 0.4, 1.25] }],
  }),
  noor: I => ({
    body: ['solid', { k: 6, base: '#23242f', shade: '#13141d', deep: '#090a10', lite: '#8c94b0', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.465, 0.279, 0.189], b: [.65, .51, .55], p: [0.6, 0, 0, 0] }],
    suit: ['solid', { base: '#23242f', shade: '#13141d', deep: '#090a10', lite: '#8c94b0', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.65, .51, .55], p: [0, 0, 0, 0], e: [0.26, 0.4, 1.15], th: .42, soft: .010, term: .36, lite: '#f2c39c', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    pa: ['weight', { k: 6, base: '#22232e', shade: '#11121b', deep: '#07070c', lite: '#b9c6ec', spec: 0.9, gloss: 70, refl: 0.4, hz: 0.35, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    pb: ['weight', { k: 7, base: '#ece4d2', shade: '#a59aa2', deep: '#5f5872', lite: '#ffffff', spec: 0.7, gloss: 50, refl: 0.22, hz: 0.3, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    tr: ['solid', { base: '#7c86a8', shade: '#434a66', deep: '#20243a', lite: '#f0f4ff', spec: 1, gloss: 26, refl: 0.35, hz: 0.5, occ: [.6, 1] }],
    gm2: ['weight', { k: 8, base: '#4460e8', shade: '#2a3aa0', deep: '#161e5c', lite: '#c8d4ff', spec: 0.3, gloss: 18, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    gm: ['weight', { k: 9, base: '#7f97ff', shade: '#5670f0', deep: '#3448c0', shadow: 0, rim: 0, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    s2: ['four', { k: 0, base: '#2a2b38', shade: '#171822', deep: '#0b0b12', spec: 0.35, gloss: 22, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    cl: ['weight', { k: 10, base: '#efe6d3', shade: '#b3a6a4', deep: '#70677c', spec: 0.1, gloss: 14, rim: 0.4, side: 1, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    cc: ['weight', { k: 11, base: '#3a53cf', shade: '#222f86', deep: '#111848', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    tu: ['four', { k: 0, base: '#333547', shade: '#1c1d2b', deep: '#0d0d16', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    sc: ['weight', { k: 12, base: '#33364a', shade: '#1b1d2c', deep: '#0c0d16', inner: '#0c0d16', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    scd: ['weight', { k: 13, base: '#47506e', shade: '#2a3048', deep: '#151828', inner: '#151828', spec: 0.1, gloss: 14, side: 1, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    ca: ['four', { k: 0, base: '#ece2ce', shade: '#b0a3a2', deep: '#6d6478', spec: 0.1, gloss: 14, rim: 0.45, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    cb: ['four', { k: 0, base: '#3b4574', shade: '#232a4a', deep: '#121628', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    cd: ['four', { k: 0, base: '#3f5ad6', shade: '#24328c', deep: '#121a4c', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    br: ['solid', { base: '#c4b48e', shade: '#75664e', deep: '#3b3329', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le: ['four', { k: 0, base: '#6d4a3a', shade: '#402a26', deep: '#231718', spec: 0.5, gloss: 24, refl: 0.16, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [50, 50, 0, 0] }],
    l2: ['solid', { base: '#332628', shade: '#1e1719', deep: '#100c0e', spec: 0.4, gloss: 20, occ: [.6, 1] }],
    cr: ['solid', { base: '#efe4c8', shade: '#b8a68e', deep: '#74665e', spec: 0.1, gloss: 14, side: 1, occ: [.6, 1] }],
    tu2: ['four', { k: 0, base: '#6a7089', shade: '#41455e', deep: '#242638', spec: 0.1, gloss: 14, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [70, 90, 0, 0] }],
    W_a: ['weight', { k: 14, base: '#1c1e28', shade: '#0e0f17', deep: '#06060b', lite: '#d6e0ff', spec: 0.85, gloss: 70, refl: 0.6, hz: 0.5, occ: [.45, 1], e: [0.26, 0.4, 1.15] }],
    W_b: ['solid', { base: '#a9b0c8', shade: '#5c6484', deep: '#2b304a', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    W_g: ['solid', { base: '#cdb98f', shade: '#87735a', deep: '#4a3d36', spec: 0.4, gloss: 30, occ: [.6, 1] }],
    W_c: ['solid', { base: '#3a53cf', shade: '#222f86', deep: '#111848', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    W_e: ['weight', { k: 15, base: '#dfe7ff', shade: '#a9b8f0', deep: '#7488d8', shadow: 0, rim: 0, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [0.1, 0.45, 0, 0] }],
    W_l: ['weight', { k: 15, base: '#6f8aff', shade: '#4d68f0', deep: '#3048c0', shadow: 0, rim: 0, occ: [.45, 1], e: [0.26, 0.4, 1.15], p: [0.25, 0.5, 0, 0] }],
    W_h: ['solid', { base: '#05050a', shade: '#030306', deep: '#020204', spec: 1, gloss: 80, occ: [.6, 1] }],
  }),
});
Object.assign(Drawn.LINES, {
  kiran: { body: ['#07080b', .9], suit: ['#07080b', .9], face: ['#2c140e', 1], hair: ['#1a0c08', 1], pa: ['#050608', 1.15], pb: ['#0a0b0f', 1.1], mk: ['#050608', 1], tr: ['#07080b', 0.7], mkt: ['#07080b', 0.7], cl: ['#07080b', 1.1], cr: ['#07080b', 1], ca: ['#07080b', 1], cb: ['#07080b', 1], cc: ['#07080b', 1], le: ['#07080b', 1], l2: ['#07080b', 1], tu: ['#07080b', 1], br: ['#07080b', 0.8], W_a: ['#07080b', 1.1], W_b: ['#07080b', 1], W_g: ['#07080b', 0.6] },
  rook: { body: ['#08060b', .9], suit: ['#08060b', .9], face: ['#33170f', 1], hair: ['#0c0b0f', 1], pa: ['#08060b', 1.1], pb: ['#08060b', 1.1], tr: ['#1c0b0c', 0.7], fe: ['#08060b', 1], f2: ['#08060b', 1], f3: ['#08060b', 1.1], hd: ['#08060b', 1], s2: ['#08060b', 1], ck: ['#08060b', 1.1], ca: ['#08060b', 1], cb: ['#08060b', 1], cc: ['#08060b', 1], cd: ['#08060b', 1], br: ['#08060b', 0.7], le: ['#08060b', 1], l2: ['#08060b', 1], tu: ['#08060b', 1] },
  lode: { body: ['#0a0708', .9], suit: ['#0a0708', .9], face: ['#1e0e0a', 1], pa: ['#0a0708', 1.2], pc: ['#0a0708', 1.1], pb: ['#241008', 1], tr: ['#241008', 0.7], ms: ['#0a0708', 1.2], cl: ['#0a0708', 1.2], bd: ['#0a0708', 1] },
  noor: { body: ['#07070d', .9], suit: ['#07070d', .9], face: ['#250f0c', 1], pa: ['#040408', 1], pb: ['#14121c', 1], s2: ['#07070d', 1], cl: ['#15131d', 1.1], cc: ['#07070d', 1], tu: ['#07070d', 1], sc: ['#07070d', 1.1], scd: ['#07070d', 1.1], ca: ['#07070d', 1], cb: ['#07070d', 1], cd: ['#07070d', 1], br: ['#07070d', 0.7], le: ['#07070d', 1], l2: ['#07070d', 1], cr: ['#07070d', 1], tu2: ['#07070d', 1], W_a: ['#07070d', 1.1], W_b: ['#07070d', 1], W_g: ['#07070d', 0.7] },
});
Object.assign(Drawn.LOOK, {
  kiran: { nk: [1.585, 1.545], up: 0.037, brow: 1.706, hot: [1.198, 1.445, 0.785], form: [0.892, 1.275, 0.255], dis: [0.666, 0.945, 0.18], push: .030, suit: [['#262930','#14161c','#090a0e'], ['#ddcfb2','#a08f7e','#63534f']], calm: 0, tips: .10, lit: 0.15 },
  rook: { nk: [1.635, 1.6], up: 0.037, brow: 1.761, hot: [1.5, 1.032, 0.851], form: [1.445, 0.637, 0.357], dis: [1.035, 0.378, 0.216], push: .030, suit: [['#282130','#15111b','#0a080e'], ['#282130','#15111b','#0a080e']], calm: 0.6, tips: .10, lit: 0.45, hood: 1 },
  lode: { nk: [1.98, 1.98], up: 0.044, brow: 9, hot: [1.115, 0.95, 1.5], form: [0.765, 0.51, 1.445], dis: [0.558, 0.36, 1.125], push: .030, suit: [['#2b2428','#171217','#0a080b'], ['#2b2428','#171217','#0a080b']], calm: 0, tips: .10, lit: 0.55, big: 1.32 },
  noor: { nk: [1.545, 1.53], up: 0.041, brow: 1.665, hot: [0.813, 0.923, 1.5], form: [0.297, 0.468, 1.36], dis: [0.234, 0.36, 1.035], push: .030, suit: [['#23242f','#13141d','#090a10'], ['#e6dcc8','#a99c98','#676070']], calm: 0, tips: .10, lit: 0.35 },
});

/* ---- the second soul: the same body, black, with a thin edge of light, and always a little late ---- */
const Hush = (() => {
  const T = THREE, { L, INK, NOISE } = Drawn; let mt = null, et = null;
  const VS = `
  #include <common>
  #include <skinning_pars_vertex>
  varying vec3 vN, vW, vR; void main() {
   #include <beginnormal_vertex>
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   vR = transformed;
   #include <skinning_vertex>
   vec4 w = modelMatrix * vec4(transformed, 1.); vN = normalize(mat3(modelMatrix) * objectNormal); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const own = () => ({ uPaint: L.uPaint, uTime: L.uTime, uE: { value: new T.Vector3(0.74, 1.05, 0.20) }, uAl: { value: 0 }, uHot: { value: 0 } });
  /* al: how much of him is there. He comes apart towards the feet */
  const body = u => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `varying vec3 vN, vW, vR; uniform vec3 uE; uniform float uTime, uAl, uHot; ${INK}${NOISE} void main() { float n = fb(vR.xy * vec2(6., 4.) + vR.z * 4. + vec2(0., -uTime * .5)), n2_ = fb(vR.zy * 9. + 3.), k = (vR.y * .62 - .16) + n * .75 - (1. - uAl) * 1.9; if (k < 0.) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float f = 1. - abs(dot(N, V)), rim = aa(.66, f + .16 * (n2_ - .5)), ed = 1. - smoothstep(0., .07, k); vec3 c = vec3(.006, .008, .007) + uE * (rim * .95 + ed * 1.1); gl_FragColor = vec4(ink(mix(c, vec3(1.3, 1.5, 1.1), uHot)), 1.); }` });
  const eyes = u => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: `uniform vec3 uE; uniform float uAl; ${INK} void main() { if (uAl < .55) discard; gl_FragColor = vec4(ink(uE * .5 + vec3(.95, 1.1, .7)), 1.); }` });
  return class {
    constructor(I) {
      const a = I.asset, u = this.u = own(), root = this.root = new T.Group(); this.I = I; this.k = 0; this.t = 0; this.off = V(-0.16, 0.07, -0.42); this.size = 1.14; this.late = 0.22;
      const bones = this.bones = a.bones.map(b => { const o = new T.Bone(); o.name = b.n; return o; }); a.bones.forEach((b, i) => { const p = b.p < 0 ? null : a.bones[b.p]; bones[i].position.copy(I.rest[i]); (p ? bones[b.p] : root).add(bones[i]); }); root.updateMatrixWorld(true); const sk = new T.Skeleton(bones), mb = body(u), me = eyes(u);
      for (const k of ['body', 'suit', 'face', 'hair', 'pa', 'pb', 'cl', 'cr', 'eyewhite']) { const g = a.wide[k] || a.geo[k]; if (!g) continue; const q = new T.BufferGeometry(); for (const n of ['position', 'normal', 'skinIndex', 'skinWeight']) q.setAttribute(n, g.attributes[n]); q.setIndex(g.index); q.boundingSphere = g.boundingSphere; const s = new T.SkinnedMesh(q, k === 'eyewhite' ? me : mb); s.bind(sk, new T.Matrix4()); s.frustumCulled = false; if (k === 'cl' || k === 'cr' || k === 'hair') s.material = this.thin || (this.thin = (() => { const m = body(u); m.side = T.DoubleSide; return m; })()); root.add(s); }
      I.root.add(root); root.visible = false; this.nb = bones.length; this.N = 150; this.B = Array.from({ length: this.N }, () => new Float32Array(bones.length * 4 + 8)); this.at0 = 0; this.n = 0; this.last = -9; this.lt = this.late;
    }
    /* what he does is what Kiran did a moment ago: where he stood, and how he held himself */
    note() { const e = this.B[(this.at0 + this.n) % this.N], B = this.I.bones; if (this.n < this.N) this.n++; else this.at0 = (this.at0 + 1) % this.N; let k = 8; for (let i = 0; i < this.nb; i++) { const q = B[i].quaternion; e[k++] = q.x; e[k++] = q.y; e[k++] = q.z; e[k++] = q.w; } const r = this.I.root; e[0] = this.t; e[1] = B[0].position.x; e[2] = B[0].position.y; e[3] = B[0].position.z; e[4] = r.position.x; e[5] = r.position.y; e[6] = r.position.z; e[7] = r.rotation.y; this.last = this.t; }
    /* k: how much of him there should be. this.late: how far behind he is; while it grows as fast as time goes by he stands still */
    tick(dt, goal) {
      this.t += dt; this.k = settle(this.k, goal, dt, goal > this.k ? 3.2 : 4.5); if (this.k < 0.02) { this.root.visible = false; this.n = 0; return; } this.root.visible = true;
      const want = this.want === undefined ? this.late : this.want; this.lt = want > this.lt ? Math.min(want, this.lt + dt) : Math.max(want, this.lt - dt * 1.3); if (this.t - this.last > 1 / 75 || !this.n) this.note();
      const L_ = this.B, N = this.N, T0 = this.t - this.lt; let a = this.n - 1; while (a > 0 && L_[(this.at0 + a) % N][0] > T0) a--; const A = L_[(this.at0 + a) % N], Z = L_[(this.at0 + Math.min(this.n - 1, a + 1)) % N], f = Z[0] > A[0] ? clamp((T0 - A[0]) / (Z[0] - A[0])) : 0, Q = this.q || (this.q = new T.Quaternion()); let k = 8; for (const b of this.bones) { b.quaternion.set(A[k], A[k + 1], A[k + 2], A[k + 3]); Q.set(Z[k], Z[k + 1], Z[k + 2], Z[k + 3]); b.quaternion.slerp(Q, f); k += 4; } this.bones[0].position.set(mix(A[1], Z[1], f), mix(A[2], Z[2], f), mix(A[3], Z[3], f));
      const r = this.I.root, sc = r.scale.x, y0 = r.rotation.y, d = V(mix(A[4], Z[4], f) - r.position.x, mix(A[5], Z[5], f) - r.position.y, mix(A[6], Z[6], f) - r.position.z), dy = A[7] - y0;
      if (this.eye) { const e = r.worldToLocal(this.eye.position.clone()).setY(0).normalize(), s = this.side || 1, w = V(-e.x * 0.44 - e.z * 0.22 * s, this.off.y, -e.z * 0.44 + e.x * 0.22 * s); this.off.lerp(w, 1 - Math.exp(-dt * (this.k < 0.1 ? 60 : 3.5))); }
      this.root.position.copy(d.applyAxisAngle(V(0, 1, 0), -y0).multiplyScalar(1 / sc)).add(this.off).add(V(0, 0.03 * Math.sin(this.t * 1.7), 0)); this.root.rotation.y = Math.atan2(Math.sin(dy), Math.cos(dy)); this.root.scale.setScalar(this.size); this.u.uAl.value = this.k; this.u.uHot.value = settle(this.u.uHot.value, 0, dt, 5);
    }
    drop() { const g = new Set(), m = new Set(); this.root.traverse(o => { if (o.isMesh) { g.add(o.geometry); m.add(o.material); } }); g.forEach(x => x.dispose()); m.forEach(x => x.dispose()); this.I.root.remove(this.root); }
  };
})();

/* ---- twelve iron bars that turn about Lode ---- */
const Bars = (() => {
  const T = THREE, { L, INK, NOISE } = Drawn;
  return class {
    constructor(I) {
      const n = this.n = 12, g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(0.44, 0.115, 0.075); g.index = b.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, b.attributes[k]); g.setAttribute('ia', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n }, (_, i) => i / n)), 1)); g.instanceCount = n; g.boundingSphere = new T.Sphere(V(0, 0, 0), 4);
      const u = this.u = { uPaint: L.uPaint, uKey: L.uKey, k: { value: 0 }, a: { value: 0 }, R: { value: 1.22 }, uLit: { value: 0.6 }, dis: { value: 0 } };
      this.o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: `attribute float ia; uniform float k, a, R, dis; varying vec3 vN, vW, vP; varying float vI; void main() { float s = clamp(k * 1.7 - ia * .7, 0., 1.); s = s * s * (3. - 2. * s); float w = (ia + a) * 6.2831853, wob = sin(w * 3. + ia * 40.); vec3 p = position * mix(.2, 1., s); float t = .10 * wob, c1 = cos(t), s1 = sin(t); p.xy = mat2(c1, s1, -s1, c1) * p.xy; vec3 n = normal; float cw = cos(w), sw = sin(w); mat3 M = mat3(cw, 0., -sw, 0., 1., 0., sw, 0., cw); float r = R * mix(.35, 1., s) + dis * (.4 + ia); p = M * (p + vec3(0., .03 * wob, r)); vP = position; vI = s; vec4 q = modelMatrix * vec4(p, 1.); vN = normalize(mat3(modelMatrix) * (M * n)); vW = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`,
        fragmentShader: `varying vec3 vN, vW, vP; varying float vI; uniform vec3 uKey; uniform float uLit; ${INK}${NOISE} void main() { if (vI < .02) discard; vec3 N = normalize(vN), V = normalize(cameraPosition - vW); vec2 e = vec2(.22, .0575) - abs(vP.xy); float eg = 1. - step(.011, min(e.x, e.y)), l = dot(N, uKey) * .5 + .5; vec3 c = mix(vec3(.045, .04, .06), vec3(.13, .12, .17), aa(.55, l)); c = mix(c, mix(vec3(.42, .25, .14), vec3(.86, .56, .26), aa(.5, l)), eg); float ln = (1. - smoothstep(.008, .012, abs(vP.y))) * step(abs(vP.x), .165); vec3 g = vec3(.62, .40, 1.25); c = mix(c, g * (.8 + .7 * uLit), ln); c += g * uLit * .22 * exp(-abs(vP.y) * 40.) * (1. - eg); float fr = pow(1. - abs(dot(N, V)), 2.5); c += vec3(.5, .4, .8) * fr * .35; gl_FragColor = vec4(ink(c), 1.); }` })); this.o.frustumCulled = false; this.g = new T.Group(); this.g.add(this.o); I.root.add(this.g); this.k = 0; this.t = 0; this.sp = 0.045; this.v = this.sp;
    }
    /* goal: how many are there; tilt: the back is higher than the front */
    tick(dt, goal, y = 1.30, tilt = 0.24) { this.t += dt; this.k = settle(this.k, goal, dt, goal > this.k ? 2.2 : 3.4); this.o.visible = this.k > 0.01; this.v = settle(this.v, this.spin === undefined ? this.sp : this.spin, dt, 3); this.u.a.value = (this.u.a.value + dt * this.v) % 1; if (!this.o.visible) return; this.u.k.value = this.k; this.g.position.set(0, y + 0.02 * Math.sin(this.t * 1.1), 0); this.g.rotation.set(tilt + 0.03 * Math.sin(this.t * 0.7), 0, 0.05 * Math.sin(this.t * 0.9)); }
    drop() { this.o.geometry.dispose(); this.o.material.dispose(); }
  };
})();

/* ---- what moves on its own: asked once per picture, after the pose ---- */
Object.assign(OWN, {
  /* the mask, the dark half of his hair, the five bars, and Hush behind him. I.two: is the second soul awake? */
  kiran(I, dt) {
    if (!I.mk) { I.mk = { value: 0 }; for (const k of ['mk', 'mkt', 'mkg']) { if (I.meshes[k]) I.meshes[k].material.uniforms.uForm = I.mk; if (I.lines[k]) I.lines[k].material.uniforms.uForm = I.mk; } I.maskK = I.two ? 1 : 0; }
    const g = I.worn > 0.5 ? 0 : I.two ? 1 : 0, u = I.u; I.maskK = settle(I.maskK, g, dt, g ? 3.4 : 3); const m = I.maskK, on_ = m > 0.01 && I.worn < 0.5 && u.uForm.value > 1; I.mk.value = m > 0.995 ? 9 : m * 1.25; for (const k of ['mk', 'mkt', 'mkg']) { if (I.meshes[k]) I.meshes[k].visible = on_; if (I.lines[k]) I.lines[k].visible = on_ && m > 0.6; } u.uMask.value = m; u.uBars.value = settle(u.uBars.value, I.bars === undefined ? 5 : I.bars, dt, 7);
    const h = I.hushK === undefined ? g : I.hushK; if (h > 0 && !I.hush) I.hush = new Hush(I); if (I.hush) I.hush.tick(dt, h);
  },
  /* the ring of bars. I.ring: 0 none, 1 all twelve. I.grav: where down is for his fourteen weights */
  lode(I, dt) { if (!I.barsO) I.barsO = new Bars(I); I.barsO.tick(dt, I.worn > 0.5 || I.u.uForm.value < 1 || I.ringOff ? 0 : I.ring === undefined ? 0 : I.ring, I.ringY === undefined ? 1.45 : I.ringY, I.ringT === undefined ? 0.24 : I.ringT); I.barsO.u.uLit.value = I.u.uLit.value; },
  noor(I, dt) { I.u.uInk.value = settle(I.u.uInk.value, I.inkG || 0, dt, 3); },
  /* his hair until the hood is there; and a coat of cloth hangs closer than a cloak of feathers */
  rook(I, dt) { const M = I.meshes, L = I.lines, day = I.worn > 0.5, hair = day || I.u.uForm.value < 0.82; if (M.hair && M.hair.visible !== hair) { M.hair.visible = hair; if (L.hair) L.hair.visible = hair; } if (I.ch && I.coat !== day) { I.coat = day; for (const s of I.ch) if (s.c.f) Object.assign(s.c, day ? { k: 0.55, g: 0.03, r: 0.02, fw: [0, 0] } : { k: 0.05, g: 0.50, r: 0.06, fw: [0.40, 0.10] }); } },
});
