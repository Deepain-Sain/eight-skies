/* ------------------------------------------------------------------
   The five of the glasshouse in the snow: Liana Okoro grows things,
   Ottilie Siegel seals things, Aeshna Rao cleans the windows, Ambrose
   Harz keeps things and Marisol Fragua makes them out of glass. How
   they are painted, and the parts of them that move on their own:
   four wings, six candles, a window in the chest, a glowing gather.
     garden   woven cane, leaves, petals, bark, garden clothes
     wax      sealing wax, candles, pewter, a notary's suit
     insect   beetle shell, veined wings, eyes with many lenses
     resin    bark, roots, amber with things in it, an old man's coat
     melt     slices of patterned cane, coloured glass, glass that runs
------------------------------------------------------------------- */
const GLASS5 = ['ambrose', 'liana', 'ottilie', 'marisol', 'aeshna'];
{ const FUN = 'uniform float uDis, uLit, uUpY, uMask, uBars, uNk, uBare; uniform vec3 uDisC;';
const BMP = `
  vec3 bump_(vec3 n, float h_, float k_) { vec3 dx = dFdx(vW), dy = dFdy(vW); float hx = dFdx(h_), hy = dFdy(h_); vec3 r1 = cross(dy, n), r2 = cross(n, dx); float dt = dot(dx, r1); vec3 gg = sign(dt) * (hx * r1 + hy * r2); return normalize(abs(dt) * n - k_ * gg + vec3(0., 1e-12, 0.)); }`;
/* skin where no suit covers it: the same for everybody (see 'solid') */
const SKIN = `float sk = max(smoothstep(uNk, uNk + .0008, vR.y), uBare * step(uP.x, abs(vR.x))); base = mix(base, uA, sk); shade = mix(shade, uA * uB, sk); deep = mix(deep, uA * uB * .70, sk); specMul = 1. - sk;`;
Drawn.group('garden', FUN + BMP + `
  vec3 cane_(vec2 p) { vec2 i = floor(p), f = fract(p) - .5; float od = mod(i.x + i.y, 2.), ac = od < .5 ? f.y : f.x, al = od < .5 ? f.x : f.y, s3 = abs(fract(ac * 3.) - .5) * 2., g = smoothstep(.36, .50, abs(ac)), hh = cos(al * 3.) * (1. - .45 * s3 * s3) * (1. - g); return vec3(hh, max(g, smoothstep(.80, 1., s3) * .55), h2(i + od * 3.)); }`, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { vec2 cq = vUv * 14.; float fw = max(fwidth(cq.x), fwidth(cq.y)); vec3 cc = cane_(cq); float ld = 1. - smoothstep(.30, .75, fw), tn = .92 + .16 * cc.z; base *= mix(.86, .52 + .52 * cc.x, ld) * tn; shade *= mix(.86, .55 + .48 * cc.x, ld) * tn; base = mix(base, deep * .62, cc.y * .80 * ld); shade = mix(shade, deep * .5, cc.y * .80 * ld); N = bump_(N, cc.x, .0040 * ld); specMul = (1. - cc.y) * .8; add = uE * uLit * cc.y * ld * .30; } /* woven cane; something green lives behind it */
  else if (uK < 1.5) { occ = mix(.55, 1., vC.r); float t = abs(fract((vR.x + vR.y * 1.1 + vR.z) * uP.x) - .5); base *= .82 + .24 * smoothstep(.06, .34, t); }
  else if (uK < 2.5) { occ = mix(.6, 1., vC.r); base *= .88 + .2 * fb(vR.xy * 40.); add = uE * uLit * uP.x; }
  else if (uK < 3.5) { float lm = abs(vUv.x - .5) * 2., lq = vUv.y * uP.x - lm * 3.6, lv = abs(fract(lq) - .5), vn_ = smoothstep(.36, .49, lv) * smoothstep(.02, .16, lm), lt = fb(vR.xy * vec2(26., 20.) + vR.z * 18.); base *= .86 + .26 * lt; base = mix(base, base * 1.34 + vec3(.03, .05, 0.), vn_ * .62); shade = mix(shade, shade * 1.30, vn_ * .5); base = mix(base, base * 1.22, (1. - smoothstep(.05, .24, lm)) * .6); base = mix(base, vec3(.78, .80, .36), smoothstep(.90, 1., lm) * .55); base = mix(base, vec3(.62, .46, .22), smoothstep(.86, 1., vUv.y) * .55); float tl = (1. - smoothstep(-.65, .05, dot(N, uKey))) * smoothstep(-.35, .75, dot(-V, uKey) + .35); add = vec3(.30, .42, .06) * tl * (.55 + .45 * lt) + uE * uLit * (vn_ * .10 + (1. - smoothstep(.02, .12, lm)) * .12); } /* a leaf lets some light through */
  else if (uK < 4.5) { occ = mix(.55, 1., vC.r); float r5 = abs(fract(vUv.x) - .5) * 2., ry = (1. - smoothstep(.05, .17 + .10 * (1. - vUv.y), r5)) * (1. - smoothstep(.45, 1.02, vUv.y)), th = 1. - smoothstep(.06, .34, vUv.y); base = mix(base, vec3(.60, .80, .44), ry * .80); shade = mix(shade, vec3(.50, .68, .46), ry * .7); base = mix(base, vec3(.98, .93, .50), th * .85); shade = mix(shade, vec3(.66, .66, .30), th * .8); base *= .95 + .07 * vn(vec2(vUv.x * 24., vUv.y * 4.)); add = vec3(.55, .70, .42) * uLit * (.02 + .30 * th + .10 * ry); } /* a flower that opens at night: it holds */
  else if (uK < 5.5) { occ = mix(.5, 1., vC.r); float fe = abs(vUv.x - .5) * 2., yl = max(smoothstep(.62, .95, fe + .10 * vn(vUv * vec2(6., 30.))), 1. - smoothstep(.08, .46, vUv.y)); base = mix(base, vec3(1., .76, .20), yl); shade = mix(shade, vec3(.80, .40, .14), yl); deep = mix(deep, vec3(.46, .17, .10), yl); base *= .90 + .14 * vn(vec2(vUv.x * 22., vUv.y * 5.)); add = vec3(1.1, .36, .08) * uLit * (.08 + .20 * yl); } /* a red lily: it burns */
  else if (uK < 6.5) { occ = mix(.6, 1., vC.r); add = vec3(1., .6, .15) * uLit * .15; }
  else if (uK < 7.5) { float bk = fb(vec2((vR.x + vR.z * .7) * 52., vR.y * 13.)), bg = smoothstep(.30, .52, bk); base *= .62 + .52 * bg; shade *= .66 + .44 * bg; N = bump_(N, bk, .0040); }
  else if (uK < 8.5) { float ln = vn(vec2((vR.x + vR.z * .6) * 320., vR.y * 60.)) * .5 + vn(vec2((vR.x + vR.z * .6) * 60., vR.y * 320.)) * .5; base *= .93 + .11 * ln; }
  else if (uK < 9.5) { float tw = abs(fract((vR.x + vR.z * .7 + vR.y) * uP.x) - .5); base *= .93 + .12 * smoothstep(.1, .4, tw); base *= .94 + .12 * fb(vR.xy * 14.); }
  else if (uK < 10.5) { base *= .90 + .18 * fb(vR.xy * 42. + vR.z * 30.); }
  else if (uK < 11.5) { vec2 hq = vec2(vUv.x * 30., (vR.y - uUpY - 1.50) * 46.), hi = floor(hq), hf = fract(hq) - .5; float od = mod(hi.x + hi.y, 2.), dm = abs(hf.x) + abs(hf.y), p1 = od < .5 ? 1. - smoothstep(.05, .09, abs(dm - .32)) + 1. - smoothstep(.10, .15, dm) : 1. - smoothstep(.04, .08, abs(length(hf) - .24)); base = mix(base, od < .5 ? vec3(.16, .30, .28) : vec3(.93, .88, .74), clamp(p1, 0., 1.) * .92); shade = mix(shade, od < .5 ? vec3(.08, .17, .18) : vec3(.60, .52, .46), clamp(p1, 0., 1.) * .9); } /* a printed headscarf */
  else if (uK < 12.5) { occ = mix(.6, 1., vC.r); float wk = fb(vec2(vUv.x * 7., vR.z * 40. + vR.x * 8.)); base *= .72 + .44 * wk; N = bump_(N, wk, .0016); add = uE * uLit * smoothstep(.62, .75, wk) * .25; }
  else if (uK < 13.5) { add = uE * (.05 + .70 * uLit); }
  else { float ed = pow(1. - max(dot(N, V), 0.), 1.8); alpha = .16 + .70 * ed; }
  ${Drawn.COAT}`);
Drawn.group('wax', FUN + BMP, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { if (!gl_FrontFacing) rk = .35; occ = mix(.40, 1., vC.r); float wf = fb(vec2((vR.x + vR.z * .8) * 24., vR.y * 5.5)), wg = fb(vR.xy * vec2(46., 30.) + vR.z * 33.); N = normalize(N + vec3((wf - .5) * .55, (wg - .5) * .16, (wg - .5) * .36)); base *= .88 + .22 * wf; float wr = pow(1. - max(dot(N, V), 0.), 2.2), tl = 1. - smoothstep(-.60, .10, dot(N, uKey)); shade = mix(shade, shade * 1.35 + vec3(.10, 0., .01), wr * .7); shade += vec3(.12, .008, .010) * (1. - tl); add = uE * uLit * (.05 + .16 * wr); } /* sealing wax, poured and set */
  else if (uK < 1.5) { occ = mix(.45, 1., vC.r); float bt = fb(vR.xy * 60. + vR.z * 50.), tk = smoothstep(.25, .45, abs(fract(vUv.x * 24.) - .5)) * step(.70, vUv.y) * step(vUv.y, .80); base *= .90 + .18 * bt; base *= 1. - .25 * tk; add = uE * uLit * (.06 + .22 * (1. - smoothstep(0., .62, vUv.y))); } /* the seal itself */
  else if (uK < 2.5) { base *= .80 + .45 * fb(vR.xy * 160.); add = vec3(1., .66, .2) * uLit * .12; }
  else if (uK < 3.5) { occ = mix(.55, 1., vC.r); add = vec3(1.1, .52, .16) * uLit * smoothstep(.45, 1., vUv.y) * .30; }
  else if (uK < 4.5) { occ = mix(.4, 1., vC.r); base *= .86 + .22 * fb(vR.xy * 60. + vR.z * 40.); }
  else if (uK < 5.5) { float cy = vUv.y, cn = vn(vec2(vUv.x * 4., cy * 3. - uTime * 6.)), rx = abs(vR.x) - .156, ci = (rx < -.013 ? 0. : rx > .015 ? 2. : 1.) * 2. + (vR.x > 0. ? 0. : 1.); if (ci > uBars + .5) discard; base = mix(vec3(.45, .60, 1.1), vec3(1.5, .95, .36), smoothstep(.02, .22, cy)); base = mix(base, vec3(1.7, 1.5, 1.), smoothstep(.12, .40, cy) * (1. - smoothstep(.55, .95, cy))); shade = deep = base; add = base * (.25 + .35 * uLit) * (.85 + .3 * cn); } /* six flames: what she has left */
  else if (uK < 6.5) { occ = mix(.6, 1., vC.r); base *= .90 + .18 * vn(vec2(vUv.x * 3., vUv.y * 12.)); base = mix(base, vec3(.92, .72, .36), (1. - smoothstep(.03, .05, abs(abs(vUv.x - .5) - .36))) * .8); }
  else if (uK < 7.5) { base *= .94 + .09 * vn(vec2(vUv.x * 26., vUv.y * 6.)); }
  else if (uK < 8.5) { float hq = (vR.x + vR.z * .7) * 110., vq = vR.y * 110., hb = abs(fract((hq + vq) * .5) - .5), h3 = abs(fract((hq - vq) * .5) - .5), hc = step(.5, fract(vq * .125)); base *= .95 + .09 * smoothstep(.1, .4, mix(hb, h3, hc)); } /* herringbone */
  else if (uK < 9.5) { vec2 wq = vec2((vR.x + vR.z * .3) * 34., vR.y * 34.), wf = abs(fract(wq) - .5); float pd = length(vec2(wf.x, wf.y * .72)) - .20, pv = 1. - smoothstep(0., .05, abs(pd)); base = mix(base, vec3(.88, .62, .36), pv * .55 + .30 * step(pd, -.12)); }
  else if (uK < 10.5) { base *= .95 + .09 * smoothstep(.1, .4, abs(fract(((vR.x + vR.z * .7) * 110. + vR.y * 110.) * .5) - .5)); }
  else if (uK < 11.5) { base *= .90 + .18 * fb(vR.xy * 44. + vR.z * 30.); }
  else if (uK < 12.5) { occ = mix(.5, 1., vC.r); base *= 1. - .18 * step(.6, fract(vR.y * 260.)); }
  else if (uK < 13.5) { occ = mix(.6, 1., vC.r); base *= .80 + .35 * vn(vec2(vUv.x * 14., vUv.y * 70.)); }
  else if (uK < 14.5) { occ = mix(.6, 1., vC.r); base *= .90 + .16 * fb(vR.xy * 60. + vR.z * 50.); }
  else if (uK < 15.5) { float mg = smoothstep(.2, .45, abs(fract(vUv.y * 11.) - .5)); base *= .80 + .3 * mg; add = uE * uLit * (.45 + .55 * mg); } /* the face of the press */
  else if (uK < 16.5) { ${SKIN} float hw = step(.645, abs(vR.x)) * (1. - uBare); base = mix(base, vec3(.71, .07, .16), hw); shade = mix(shade, vec3(.41, .035, .13), hw); deep = mix(deep, vec3(.20, .02, .09), hw); specMul = mix(specMul, 1.6, hw); } /* her hands have been in it for twenty years */
  else { occ = mix(.6, 1., vC.r); add = vec3(1.1, .62, .16) * uLit * .12; }
  ${Drawn.COAT}`);
Drawn.group('insect', FUN + BMP + `
  float cell_(vec2 p, out float id) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); float r1 = h2(i + o), r2 = h2(i + o + 17.3), d = length(o + vec2(r1, r2) * .75 + .12 - f); if (d < a) { b = a; a = d; id = r1; } else if (d < b) b = d; } return b - a; }
  float hex_(vec2 p, out vec2 c) { vec2 s = vec2(1., 1.7320508), a = mod(p, s) - s * .5, b = mod(p - s * .5, s) - s * .5; c = dot(a, a) < dot(b, b) ? a : b; vec2 q = abs(c); return .5 - max(dot(q, normalize(s)), q.x); }`, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { occ = mix(.40, 1., vC.r); float iq = pow(1. - max(dot(N, V), 0.), 1.4), n1 = fb(vR.xy * vec2(18., 14.) + vR.z * 12.); vec3 ir = mix(vec3(.10, .62, .52), vec3(.22, .26, .78), smoothstep(.15, .85, iq + .35 * (n1 - .5))); ir = mix(ir, vec3(.52, .24, .70), smoothstep(.72, 1.05, iq)); base = mix(base, ir, .42 * smoothstep(.12, .7, iq)); shade = mix(shade, ir * .42, .50 * smoothstep(.1, .7, iq)); base *= .92 + .16 * n1; base *= 1. - .12 * smoothstep(.60, .72, vn(vR.xy * 150. + vR.z * 90.)); add = uE * uLit * .04 * iq; } /* a shell that changes colour with the angle */
  else if (uK < 1.5) { occ = mix(.6, 1., vC.r); add = uE * uLit * uP.x; }
  else if (uK < 2.5) { occ = 1.; float wx = clamp(vUv.x, 0., 1.), wy = vUv.y, wd = mix(.030, .15, smoothstep(0., .30, wx)) * (1. - .55 * smoothstep(.72, 1., wx)), wn = wy / wd, ln = 1.; for (int k = 0; k < 5; k++) { float kk = (float(k) - 3.2) * .30, dv = abs(wn - kk * (1. + .35 * sin(wx * 3. + float(k)))); ln = min(ln, dv * wd); }
    float fw = max(fwidth(wx), fwidth(wy)), v1 = 1. - smoothstep(.0014, .0014 + fw * 1.5 + .0006, ln), id = 0., ce = cell_(vec2(wx * 34., wy * 42.), id), v2_ = (1. - smoothstep(.03, .03 + fw * 50. + .02, ce)) * (1. - smoothstep(.02, .06, fw)), vv = max(v1, v2_ * .75); vv = max(vv, step(.86, wx) * step(wx, .925) * step(0., wy) * .95); float fz = pow(1. - abs(dot(N, V)), 1.2); vec3 ri = mix(vec3(.55, .95, 1.), vec3(.70, .66, 1.), .5 + .5 * sin(wx * 9. + wy * 26. + fz * 5. + id * .8)); base = mix(base, ri, .55); shade = mix(shade, ri * .62, .5); base = mix(base, vec3(.05, .20, .30), vv); shade = mix(shade, vec3(.03, .10, .18), vv); deep = mix(deep, vec3(.02, .05, .10), vv); specMul = 1. - vv; float eg = 1. - smoothstep(0., .35, vC.g); alpha = mix(.20 + .26 * fz + .10 * step(.80, id), .92, vv); add = uE * uLit * (.06 * fz + .30 * eg * (1. - vv) + .06 * vv); alpha = max(alpha, eg * .40 * uLit) * uMask; } /* long veins fan out from the root, a fine net between them, one dark mark near the tip */
  else if (uK < 3.5) { base = mix(vec3(.12, .32, .46), base, .25 + .75 * min(uLit, 1.)); shade = deep = base * .85; add = uE * (.05 + .75 * uLit) * smoothstep(0., .25, vUv.y); }
  else if (uK < 4.5) { occ = mix(.6, 1., vC.r); vec2 hc; float hx = hex_(vUv * 13., hc), he = smoothstep(.02, .09, hx), gy = vUv.y; vec3 g0 = mix(vec3(.10, .10, .42), vec3(.06, .52, .72), smoothstep(.05, .62, gy)); g0 = mix(g0, vec3(.45, .95, .80), smoothstep(.60, .98, gy)); base = g0 * (.62 + .45 * he); shade = g0 * .48 * (.62 + .45 * he); deep = g0 * .26; N = bump_(N, min(hx, .16), .0060); base += vec3(.20, .30, .34) * (1. - smoothstep(.10, .30, length(hc - vec2(.10, .12)))) * he; float pp = 1. - smoothstep(.10, .30, length(vUv - vec2(.5 + V.x * .22, .44 + V.y * .20))); base = mix(base, vec3(.02, .03, .10), pp * .75); add = uE * uLit * (.10 + .42 * he * smoothstep(.15, .9, gy)); } /* an eye of many lenses looks everywhere at once */
  else if (uK < 5.5) { base = mix(vec3(.08, .28, .44), base, .25 + .75 * min(uLit, 1.)); shade = deep = base * .85; add = uE * (.04 + .62 * uLit); }
  else if (uK < 6.5) { base *= .95 + .08 * fb(vR.xy * vec2(60., 40.)); }
  else if (uK < 7.5) { float tw = abs(fract((vR.x + vR.z * .7 - vR.y) * 140.) - .5), wt = smoothstep(.60, .66, fb(vR.xy * vec2(9., 7.) + 3.)); base *= .93 + .12 * smoothstep(.1, .4, tw); base *= .94 + .12 * fb(vR.xy * 13.); base = mix(base, base * .72, wt * .5); } /* an overall with splashes on it */
  else if (uK < 8.5) { occ = mix(.45, 1., vC.r); base *= .88 + .24 * (abs(fract(vUv.y * 60.) - .5) * .5 + abs(fract(vUv.x * 14.) - .5) * .5); }
  else if (uK < 9.5) { occ = mix(.5, 1., vC.r); float rs = step(.80, fract((vR.x + vR.y + vR.z) * 26.)); base = mix(base, vec3(.95, .92, .84), rs * .9); shade = mix(shade, vec3(.62, .58, .60), rs * .9); }
  else { base *= .80 + .3 * smoothstep(.1, .35, abs(fract(vUv.y * 9.) - .5)); }
  ${Drawn.COAT}`);
/* light goes in, swirls, and small things hang at two depths */
const AMB = `
  vec4 amb_(vec3 p, vec3 n, vec3 v) { vec3 rd = refract(-v, n, .68), a = p + rd * .030, b = p + rd * .075; float s1 = fb(a.xy * vec2(16., 13.) + a.z * 14.), s2 = fb(b.xy * vec2(27., 22.) - b.z * 19. + 3.); vec2 q = a.xy * 46. + a.z * 31., i = floor(q), f = fract(q) - .5; float r = h2(i); vec2 o = (vec2(h2(i + 3.), h2(i + 7.)) - .5) * .6; float bu = r > .72 ? length(f - o) / (.10 + .16 * h2(i + 11.)) : 9., sp = (b.x * .8 + b.z * .6) * 58. + b.y * 33., cr = 1. - smoothstep(0., .05, web(vec2(sp * .25, b.y * 17. + b.z * 9.))); return vec4(s1, s2, bu, cr); }`;
Drawn.group('resin', FUN + BMP + AMB, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { vec2 bp = vec2((vR.x + vR.z * .75) * 30., vR.y * 7.5); float wa = fb(bp * .45) * 1.6, bd = fb(vec2(bp.x + wa, bp.y * .8)), rd = 1. - smoothstep(.05, .24, abs(fract(bp.x * .42 + wa * .8) - .5)), fi = fb(vec2(bp.x * 4.2, bp.y * 1.2)), hb = bd * .7 + fi * .3 - rd * .55, mo = smoothstep(.56, .72, fb(vR.xy * vec2(11., 9.) + vR.z * 8.)) * (1. - vC.r * .6); base *= .60 + .62 * bd * (.7 + .6 * fi); shade *= .68 + .52 * bd; base = mix(base, deep * .8, rd * .85); shade = mix(shade, deep * .6, rd * .85); base = mix(base, vec3(.42, .46, .22), mo * .55); shade = mix(shade, vec3(.20, .25, .14), mo * .55); N = bump_(N, hb, .0070); add = uE * uLit * rd * .10 * smoothstep(.5, .8, fb(vR.xy * 5. + uTime * .1)); } /* old bark, moss in the hollows, light in the cracks */
  else if (uK < 1.5) { occ = mix(.45, 1., vC.r); float rk_ = fb(vec2(vUv.x * 6., (vR.x + vR.y + vR.z) * 36.)); base *= .70 + .46 * rk_; N = bump_(N, rk_, .0030); }
  else if (uK < 2.5) { float bq = vn(vec2((vR.x + vR.z * .7) * 230., vR.y * 34.)); base *= .84 + .26 * bq; shade *= .88 + .2 * bq; }
  else if (uK < 3.5) { occ = mix(.55, 1., vC.r); vec4 aq = amb_(vR, N, V); float ed = pow(1. - max(dot(N, V), 0.), 1.7), bk = smoothstep(-.10, .75, dot(-N, uKey) * .6 + .35), tq = aq.x * .62 + aq.y * .38; vec3 c0 = vec3(.36, .12, .02), c1_ = vec3(.80, .40, .06), c2_ = vec3(1., .70, .24), cc = mix(c0, c1_, smoothstep(.26, .52, tq)); cc = mix(cc, c2_, smoothstep(.52, .78, tq)); cc = mix(cc, c2_, ed * .45); base = cc * uP.x * 1.02; shade = mix(cc * .58, c1_ * .80, bk * .55) * uP.x; deep = cc * .34; float bu = (1. - smoothstep(.80, 1., aq.z)) * smoothstep(.35, .75, aq.z), bi = 1. - smoothstep(.6, .85, aq.z), cr = aq.w * smoothstep(.45, .7, aq.y); base = mix(base, vec3(1.25, 1.08, .66), bu * .7); shade = mix(shade, vec3(.98, .70, .30), bu * .6); base *= 1. - .18 * bi; base = mix(base, vec3(1.2, 1., .58), cr * .35); add = uE * uLit * (.02 + .10 * ed + .16 * smoothstep(.55, .85, tq) + .05 * bk); } /* amber: bubbles and cracks deep inside, the far side glows */
  else if (uK < 4.5) { float ed = pow(1. - max(dot(N, V), 0.), 1.6), bb = fb(vR.xy * vec2(30., 24.)); alpha = .16 + .62 * ed + .10 * bb; add = uE * uLit * (.05 + .35 * ed); }
  else if (uK < 5.5) { float rr = length(vUv - .5) * 2., sw = fb(vUv * vec2(4., 5.) + vec2(0., fb(vUv * 3.))); base = mix(vec3(1., .72, .22), vec3(.72, .34, .06), smoothstep(.1, .95, rr + .3 * (sw - .5))); shade = base * .68; deep = base * .42; add = uE * uLit * (.10 + .50 * (1. - smoothstep(0., .8, rr))); }
  else if (uK < 6.5) { float w = smoothstep(.36, .48, abs(fract(vUv.y * 9. + abs(vUv.x - .5) * 3.) - .5)); base = mix(base, vec3(.30, .16, .05), max(w * .8, smoothstep(.40, .48, abs(vUv.x - .5)))); shade = deep = base * .8; alpha = .55 + .4 * w; }
  else if (uK < 7.5) { float ed = pow(1. - max(dot(N, V), 0.), 1.5); base = mix(base, vec3(1., .87, .48), ed * .6); shade = mix(shade, vec3(.95, .52, .14), ed * .6 * uP.y); add = uE * uLit * (.02 + .12 * ed) * uP.x + vec3(.5, .24, .04) * ed * .4 * (1. - uP.y); }
  else if (uK < 8.5) { float ve = pow(1. - max(dot(N, V), 0.), 1.8); base = mix(base, vec3(.42, .72, .54), ve * .55); base *= .93 + .12 * fb(vR.xy * 30.); } /* velvet */
  else if (uK < 9.5) { float hq = (vR.x + vR.z * .7) * 84., vq = vR.y * 84., hb = abs(fract((hq + vq) * .5) - .5), h3 = abs(fract((hq - vq) * .5) - .5), hc = step(.5, fract(hq * .083)); base *= .96 + .055 * smoothstep(.1, .4, mix(hb, h3, hc)); }
  else if (uK < 10.5) { base *= .92 + .14 * fb(vR.xy * 30.); }
  else if (uK < 11.5) { float dq = length(abs(fract(vUv * vec2(5., 12.)) - .5)); base = mix(base, vec3(.90, .70, .36), (1. - smoothstep(.10, .14, dq)) * .9); }
  else if (uK < 12.5) { base = mix(base, base * 1.35, smoothstep(.42, .48, abs(fract((vR.x + vR.z * .55) * 34.) - .5)) * .6); }
  else if (uK < 13.5) { occ = mix(.6, 1., vC.r); base *= .80 + .34 * vn(vec2(vUv.x * 12., vUv.y * 60.)); }
  else { alpha = .34; }
  ${Drawn.COAT}`);
Drawn.group('melt', FUN + BMP + AMB + `
  vec3 mil_(vec2 p, out float e, out float ht) { vec2 i = floor(p), f = fract(p), c = vec2(0.), g = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), q = o + vec2(h2(i + o), h2(i + o + 17.3)) * .34 + .33 - f; float d = dot(q, q); if (d < a) { b = a; a = d; c = q; g = i + o; } else if (d < b) b = d; } e = sqrt(b) - sqrt(a); float r = length(c), an = atan(c.y, c.x + 1e-5) + h2(g + 3.) * 6.28, id = h2(g + 31.), n = id < .35 ? 6. : (id < .7 ? 8. : 5.), pet = .5 + .5 * cos(an * n);
    vec3 k0 = id < .25 ? vec3(.93, .28, .12) : (id < .5 ? vec3(.98, .68, .16) : (id < .75 ? vec3(.12, .66, .66) : vec3(.94, .90, .82))), k1 = id < .5 ? vec3(.95, .92, .84) : vec3(.90, .24, .14), bg = id < .5 ? vec3(.05, .12, .46) : vec3(.06, .20, .62), o_ = bg; o_ = mix(o_, k0, step(r, .36 * (.70 + .30 * pet))); o_ = mix(o_, bg * .7, step(r, .24 * (.75 + .25 * pet))); o_ = mix(o_, k1, step(r, .17)); o_ = mix(o_, k0 * .7, step(r, .085)); ht = 1. - smoothstep(0., .42, r); return o_; }`, `occ = mix(uOcc.x, 1., vC.r);
  if (uK < .5) { occ = mix(.45, 1., vC.r); float e = 0., ht = 0.; vec2 mq = vUv * 7.; vec3 mc = mil_(mq, e, ht); float fw = max(fwidth(mq.x), fwidth(mq.y)), ld = 1. - smoothstep(.25, .80, fw), ed = pow(1. - max(dot(N, V), 0.), 1.7), sl = smoothstep(.02, .12, e); mc = mix(vec3(.16, .26, .56), mc, ld * .9 + .1); base = mix(vec3(.03, .07, .30), mc, .35 + .65 * sl); base = mix(base, vec3(.42, .66, 1.1), ed * .40); shade = base * vec3(.46, .48, .62); deep = base * vec3(.24, .24, .40); N = bump_(N, ht, .0022 * ld); add = uE * uLit * (1. - sl) * ld * .16; } /* slices of patterned glass cane, melted side by side */
  else if (uK < 1.5) { occ = mix(.55, 1., vC.r); vec4 aq = amb_(vR, N, V); vec3 gc = uBase; float ed = pow(1. - max(dot(N, V), 0.), 1.7), bk = smoothstep(-.10, .75, dot(-N, uKey) * .6 + .35), tq = aq.x * .6 + aq.y * .4, bu = (1. - smoothstep(.80, 1., aq.z)) * smoothstep(.35, .75, aq.z); vec3 cc = mix(uA, uB, smoothstep(.24, .62, tq)); cc = mix(cc, gc, ed * .62); base = cc; shade = mix(cc * .55, uB * .80, bk * .6); deep = cc * .34; base = mix(base, gc, bu * .8); shade = mix(shade, gc * .7, bu * .6); add = uE * uLit * .10 * ed + uB * uLit * bk * .10; } /* thick coloured glass: dark where it is deep, light at the rim */
  else if (uK < 2.5) { float hn = vn(vec2(vUv.x * 2., (vR.x + vR.y + vR.z) * 26. - uTime * .6)); vec3 hc = mix(vec3(1., .24, .05), vec3(1.4, .72, .18), smoothstep(.25, .7, hn)); hc = mix(vec3(.30, .10, .09), hc, .12 + .88 * min(uLit, 1.)); base = hc; shade = deep = hc * .82; add = hc * uLit * .34; } /* what is still hot */
  else if (uK < 3.5) { float ed = pow(1. - max(dot(N, V), 0.), 1.4); base = mix(vec3(1.4, 1.05, .45), vec3(1., .36, .06), ed); base = mix(vec3(.42, .18, .10), base, .25 + .75 * min(uLit, 1.)); shade = deep = base * .8; add = base * uLit * .35; }
  else if (uK < 4.5) { occ = mix(.5, 1., vC.r); float bs = 1. - smoothstep(.10, .13, abs(fract(vUv.y * 3. + .12 * sin(vUv.x * 37.7)) - .5)); base = mix(base, uB, bs * .92); shade = mix(shade, uB * .6, bs * .9); } /* beads, each with a stripe */
  else if (uK < 5.5) { float mn = fb(vec2(vUv.x * 3., vUv.y * 9. - uTime * .9)); vec3 mc = mix(vec3(.85, .14, .03), vec3(1.3, .50, .08), smoothstep(.28, .50, mn)); mc = mix(mc, vec3(1.5, 1.1, .45), smoothstep(.52, .70, mn) * (1. - vUv.y * .6)); mc = mix(vec3(.22, .08, .09) + mc * .2, mc, .2 + .8 * min(uLit, 1.)); base = mc; shade = deep = mc * .84; add = mc * uLit * .28; } /* glass that runs */
  else if (uK < 6.5) { float ln = vn(vec2((vR.x + vR.z * .6) * 280., vR.y * 50.)) * .5 + vn(vec2((vR.x + vR.z * .6) * 50., vR.y * 280.)) * .5; base *= .88 + .22 * ln; }
  else if (uK < 7.5) { float bn = fb(vR.xy * vec2(26., 22.)), sc = smoothstep(.66, .74, fb(vR.xy * vec2(15., 13.) + 7.)); base *= .84 + .30 * bn; base = mix(base, base * .52, sc * .8); shade = mix(shade, shade * .6, sc * .8); } /* a leather apron with burns in it */
  else if (uK < 8.5) { float cr = fb(vec2(vR.x * 46., vR.y * 46. + vR.z * 50.)); base *= .76 + .46 * cr; shade *= .80 + .4 * cr; }
  else if (uK < 9.5) { base *= .88 + .22 * fb(vR.xy * 42. + vR.z * 30.); }
  else if (uK < 10.5) { vec2 dq = vec2(vUv.x * 44., (vR.y - uUpY - 1.5) * 62.), df = fract(dq + vec2(step(1., mod(floor(dq.y), 2.)) * .5, 0.)) - .5; float d1 = 1. - smoothstep(.17, .22, length(df)); base = mix(base, vec3(.98, .92, .80), d1); shade = mix(shade, vec3(.64, .56, .52), d1); }
  else if (uK < 11.5) { float cw = vn(vec2((vR.x + vR.z * .6) * 240., vR.y * 240.)), sc = smoothstep(.68, .78, fb(vR.xy * vec2(13., 10.) + 2.)); base *= .90 + .18 * cw; base = mix(base, base * .68, sc * .7); }
  else if (uK < 12.5) { occ = mix(.6, 1., vC.r); base *= .86 + .24 * vn(vec2(vUv.x * 12., vUv.y * 40.)); }
  else if (uK < 13.5) { float gn = fb(vec2(vUv.x * 5. + uTime * .5, vUv.y * 4. - uTime * .2)), ge = pow(max(dot(N, V), 0.), 1.2); vec3 gc = mix(vec3(1.05, .26, .04), vec3(1.5, .86, .22), smoothstep(.25, .75, ge * .7 + gn * .4)); gc = mix(gc, vec3(1.7, 1.45, .90), smoothstep(.70, 1., ge * .75 + gn * .35)); gc = mix(vec3(.36, .13, .10) + gc * .12, gc, .15 + .85 * min(uLit, 1.)); base = gc; shade = deep = gc * .9; add = gc * uLit * .35; } /* the gather at the end of the pipe */
  else if (uK < 14.5) { ${SKIN} float hw = smoothstep(.150, .158, abs(vR.x)) * smoothstep(1.36, 1.38, vR.y - uUpY) * (1. - uBare), ml = fb(vec2(abs(vR.x) * 9. - uTime * .22, vR.y * 13. + vR.z * 15.)) * .65 + fb(vec2(abs(vR.x) * 22. - uTime * .30, vR.y * 24. + vR.z * 26.) + 4.) * .35; vec3 mc = mix(vec3(.72, .10, .02), vec3(1.25, .42, .05), smoothstep(.28, .48, ml)); mc = mix(mc, vec3(1.45, .98, .36), smoothstep(.50, .66, ml)); mc = mix(vec3(.20, .09, .10) + mc * .22, mc, .25 + .75 * min(uLit, 1.)); base = mix(base, mc, hw); shade = mix(shade, mc * .86, hw); deep = mix(deep, mc * .66, hw); add += mc * uLit * .26 * hw; specMul = mix(specMul, 1.4, hw); } /* arms of melted glass */
  else if (uK < 15.5) { occ = mix(.6, 1., vC.r); base *= .90 + .16 * fb(vec2(vR.x * 60., vR.z * 60. + vR.y * 60.)); }
  else { occ = mix(.55, 1., vC.r); float t = abs(fract((vR.x + vR.y * 1.1 + vR.z) * uP.x) - .5); base *= .82 + .24 * smoothstep(.06, .34, t); }
  ${Drawn.COAT}`); }

/* ---- paint ---- */
Object.assign(Drawn.PAINT, {
  liana: I => ({
    body: ['solid', { k: 6, base: '#21402e', shade: '#122a22', deep: '#081611', lite: '#a8d8a0', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.452, 0.248, 0.163], b: [.58,.42,.46], e: [0.5, 1.18, 0.34], p: [0.455, 0, 0, 0] }],
    suit: ['solid', { base: '#21402e', shade: '#122a22', deep: '#081611', lite: '#a8d8a0', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.58,.42,.46], p: [0, 0, 0, 0], e: [0.5, 1.18, 0.34], th: .42, soft: .010, term: .36, lite: '#e2a67e', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#33211a', shade: '#1b110f', deep: '#0b0707', lite: '#c79a74', a: '#5a3a28', b: [1, 1, 1], e: [0.5, 1.18, 0.34], p: [5, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    sh: ['garden', { k: 8, base: '#f2ead8', shade: '#b3a89e', deep: '#6f6670', inner: '#a59a92', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    du: ['garden', { k: 9, base: '#5a7442', shade: '#384c34', deep: '#222f26', spec: 0.1, gloss: 14, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [150, 0, 0, 0] }],
    dt: ['solid', { base: '#8ea166', shade: '#5c7048', deep: '#33422f', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    br: ['solid', { base: '#d8b064', shade: '#87652f', deep: '#44311a', lite: '#fff6d4', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    le2: ['garden', { k: 10, base: '#8e5a38', shade: '#573426', deep: '#2c1a17', spec: 0.35, gloss: 20, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    rd: ['solid', { base: '#c8442f', shade: '#7c2626', deep: '#3e1218', spec: 0.6, gloss: 30, occ: [.6, 1] }],
    gj: ['garden', { k: 14, base: '#dff4ee', shade: '#a8d0cc', deep: '#74a4a8', lite: '#ffffff', spec: 1, gloss: 50, refl: 0.6, rim: 1.4, clear: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    b2: ['garden', { k: 10, base: '#7c4c34', shade: '#4b2c25', deep: '#261615', spec: 0.45, gloss: 22, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    rp: ['solid', { base: '#d6c4a0', shade: '#8f7c68', deep: '#54464a', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    hs: ['garden', { k: 11, base: '#e0a032', shade: '#a0662a', deep: '#58351f', inner: '#58351f', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    Dgr: ['garden', { k: 2, base: '#6b9c45', shade: '#37632f', deep: '#1b3a22', lite: '#e6ffb8', spec: 0.5, gloss: 30, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.1, 0, 0, 0] }],
    Dso: ['solid', { base: '#33241e', shade: '#1d1412', deep: '#0d0909', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    Dlf: ['garden', { k: 3, base: '#2f7f49', shade: '#174f3c', deep: '#0b2d26', lite: '#e4ffc0', inner: '#3c8a54', spec: 0.55, gloss: 26, refl: 0.12, rim: 0.9, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [20, 0, 0, 0] }],
    Dlv: ['garden', { k: 2, base: '#bfe07a', shade: '#74a552', deep: '#3f6b38', lite: '#ffffff', occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.14, 0, 0, 0] }],
    cn: ['garden', { k: 0, base: '#d9ab66', shade: '#8c5c36', deep: '#452a1c', lite: '#fff0c8', spec: 0.45, gloss: 26, refl: 0.1, rim: 0.9, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    cr: ['garden', { k: 1, base: '#b9803f', shade: '#744926', deep: '#3a2316', lite: '#ffe6b0', spec: 0.4, gloss: 22, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [150, 0, 0, 0] }],
    gr: ['garden', { k: 2, base: '#6b9c45', shade: '#37632f', deep: '#1b3a22', lite: '#e6ffb8', spec: 0.5, gloss: 30, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.1, 0, 0, 0] }],
    lf: ['garden', { k: 3, base: '#2f7f49', shade: '#174f3c', deep: '#0b2d26', lite: '#e4ffc0', inner: '#3c8a54', spec: 0.55, gloss: 26, refl: 0.12, rim: 0.9, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [20, 0, 0, 0] }],
    lg: ['garden', { k: 3, base: '#6a9f42', shade: '#326634', deep: '#183b25', lite: '#f0ffc4', inner: '#6aa44a', spec: 0.5, gloss: 26, refl: 0.1, rim: 0.9, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [20, 0, 0, 0] }],
    lv: ['garden', { k: 2, base: '#bfe07a', shade: '#74a552', deep: '#3f6b38', lite: '#ffffff', occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.14, 0, 0, 0] }],
    le: ['garden', { k: 2, base: '#b4cf6e', shade: '#6d9450', deep: '#3a5c34', lite: '#ffffff', occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0, 0, 0, 0] }],
    lb: ['garden', { k: 3, base: '#226b48', shade: '#11433a', deep: '#082523', lite: '#d8ffc8', inner: '#3f9a58', spec: 0.6, gloss: 26, refl: 0.14, rim: 1, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [46, 0, 0, 0] }],
    mf: ['garden', { k: 4, base: '#e9ebe4', shade: '#a9bad2', deep: '#7085ae', lite: '#ffffff', inner: '#cfe0d2', spec: 0.3, gloss: 24, rim: 1.1, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    fl: ['garden', { k: 5, base: '#e8372a', shade: '#96202e', deep: '#4e1024', lite: '#ffe6b0', inner: '#e8902c', spec: 0.4, gloss: 22, rim: 1.1, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    an: ['garden', { k: 6, base: '#f0a83c', shade: '#a5622a', deep: '#5e3018', lite: '#fff0c0', spec: 0.3, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    go: ['solid', { base: '#dca746', shade: '#87591f', deep: '#432b12', lite: '#fff4cc', spec: 0.85, gloss: 46, refl: 0.4, hz: 0.4, occ: [.6, 1] }],
    bk: ['garden', { k: 7, base: '#6d4c36', shade: '#412b25', deep: '#211617', lite: '#ffd8b0', spec: 0.25, gloss: 16, refl: 0.06, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    so: ['solid', { base: '#33241e', shade: '#1d1412', deep: '#0d0909', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    W_b: ['garden', { k: 12, base: '#7a5334', shade: '#472e22', deep: '#231614', lite: '#ffe0b0', spec: 0.4, gloss: 20, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    W_s: ['garden', { k: 13, base: '#d4ff9a', shade: '#8cd05a', deep: '#5a9a3c', shadow: 0, rim: 0, occ: [.42, 1], e: [0.5, 1.18, 0.34] }],
    W_g: ['garden', { k: 2, base: '#6b9c45', shade: '#37632f', deep: '#1b3a22', lite: '#e6ffb8', spec: 0.5, gloss: 30, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.1, 0, 0, 0] }],
    W_l: ['garden', { k: 3, base: '#2f7f49', shade: '#174f3c', deep: '#0b2d26', lite: '#e4ffc0', inner: '#3c8a54', spec: 0.55, gloss: 26, refl: 0.12, rim: 0.9, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [20, 0, 0, 0] }],
    W_v: ['garden', { k: 2, base: '#bfe07a', shade: '#74a552', deep: '#3f6b38', lite: '#ffffff', occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [0.14, 0, 0, 0] }],
    W_n: ['garden', { k: 3, base: '#6a9f42', shade: '#326634', deep: '#183b25', lite: '#f0ffc4', inner: '#6aa44a', spec: 0.5, gloss: 26, refl: 0.1, rim: 0.9, side: 1, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [20, 0, 0, 0] }],
    W_c: ['garden', { k: 1, base: '#b9803f', shade: '#744926', deep: '#3a2316', lite: '#ffe6b0', spec: 0.4, gloss: 22, occ: [.42, 1], e: [0.5, 1.18, 0.34], p: [150, 0, 0, 0] }],
  }),
  ottilie: I => ({
    body: ['wax', { k: 16, base: '#3a1830', shade: '#220c20', deep: '#110612', lite: '#c08aa8', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.789, 0.607, 0.515], b: [.60, .43, .47], e: [1.3, 0.3, 0.26], p: [0.64, 0, 0, 0] }],
    suit: ['solid', { base: '#3a1830', shade: '#220c20', deep: '#110612', lite: '#c08aa8', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [1.3, 0.3, 0.26], th: .42, soft: .010, term: .36, lite: '#fff0e4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#5a1a2a', shade: '#330d1c', deep: '#180610', lite: '#e88a7c', a: '#7c2a34', b: [1, 1, 1], e: [1.3, 0.3, 0.26], p: [0, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    sh: ['solid', { base: '#f3ece0', shade: '#b5a9a8', deep: '#6f6674', inner: '#a8a0a0', spec: 0.1, gloss: 14, side: 1, occ: [.6, 1] }],
    ws: ['wax', { k: 9, base: '#8c3a48', shade: '#54202f', deep: '#2a101c', spec: 0.3, gloss: 22, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    br: ['solid', { base: '#dcb260', shade: '#8a642c', deep: '#46301a', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    jk: ['wax', { k: 8, base: '#57304f', shade: '#341b34', deep: '#1a0d1e', spec: 0.16, gloss: 16, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    jt: ['solid', { base: '#6f4060', shade: '#44233f', deep: '#221024', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    lp: ['solid', { base: '#63395a', shade: '#3c203a', deep: '#1e1022', inner: '#1e1022', spec: 0.3, gloss: 18, side: 1, occ: [.6, 1] }],
    as: ['wax', { k: 7, base: '#f7efdf', shade: '#b9a9a4', deep: '#756a74', lite: '#ffffff', inner: '#c8bcb4', spec: 0.45, gloss: 22, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    sl2: ['solid', { base: '#c2283a', shade: '#741428', deep: '#3a0a1a', inner: '#3a0a1a', spec: 0.1, gloss: 14, side: 1, occ: [.6, 1] }],
    bt2: ['solid', { base: '#2a1a20', shade: '#160d12', deep: '#0a0508', spec: 0.6, gloss: 14, occ: [.6, 1] }],
    tr2: ['wax', { k: 10, base: '#4d2b47', shade: '#2e1830', deep: '#170b1c', spec: 0.1, gloss: 14, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    b3: ['solid', { base: '#4a1c26', shade: '#290e18', deep: '#13060c', lite: '#ffd8d0', spec: 1, gloss: 50, refl: 0.35, occ: [.6, 1] }],
    sa: ['wax', { k: 11, base: '#7c3f2c', shade: '#4a2420', deep: '#241213', spec: 0.45, gloss: 24, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    sb: ['solid', { base: '#5e2e22', shade: '#381a18', deep: '#1b0c0e', spec: 0.4, gloss: 14, occ: [.6, 1] }],
    pp: ['wax', { k: 12, base: '#f4ead0', shade: '#b8a48e', deep: '#76645e', spec: 0.1, gloss: 14, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    pe: ['solid', { base: '#f6efe8', shade: '#bdb0bc', deep: '#81768c', lite: '#ffffff', spec: 1, gloss: 40, refl: 0.4, occ: [.6, 1] }],
    Dbs2: ['solid', { base: '#211418', shade: '#120a0e', deep: '#080406', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    Dsl: ['wax', { k: 1, base: '#e2342e', shade: '#97162a', deep: '#4c0a20', lite: '#fff0e0', inner: '#5a0a20', spec: 1, gloss: 40, refl: 0.26, rim: 1.1, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    Dgo: ['wax', { k: 17, base: '#e8b64c', shade: '#97662a', deep: '#4a3014', lite: '#fff8d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.4, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    wx: ['wax', { k: 0, base: '#b51229', shade: '#690921', deep: '#330518', lite: '#ffd2c4', inner: '#4a081a', spec: 0.85, gloss: 60, refl: 0.16, hz: 0.22, rim: 1.1, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    wd: ['wax', { k: 0, base: '#7a0d26', shade: '#46071c', deep: '#220414', lite: '#ffb8b0', inner: '#320614', spec: 0.8, gloss: 54, refl: 0.14, hz: 0.25, rim: 1, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    sl: ['wax', { k: 1, base: '#e2342e', shade: '#97162a', deep: '#4c0a20', lite: '#fff0e0', inner: '#5a0a20', spec: 1, gloss: 40, refl: 0.26, rim: 1.1, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    go: ['wax', { k: 17, base: '#e8b64c', shade: '#97662a', deep: '#4a3014', lite: '#fff8d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.4, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    gl: ['wax', { k: 2, base: '#f4cc66', shade: '#b07c30', deep: '#5a3a18', lite: '#fffce6', inner: '#5a3a18', spec: 0.85, gloss: 46, refl: 0.6, hz: 0.5, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    cw: ['wax', { k: 3, base: '#f3e3c0', shade: '#c79f7e', deep: '#7f5850', lite: '#ffffff', spec: 0.6, gloss: 30, rim: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    pw: ['wax', { k: 4, base: '#a9aeb6', shade: '#646a78', deep: '#32364a', lite: '#ffffff', spec: 0.9, gloss: 30, refl: 0.42, hz: 0.5, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    wk: ['solid', { base: '#2a1c1a', shade: '#160e0e', deep: '#0a0606', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    cf: ['wax', { k: 5, base: '#ffd070', shade: '#ffa040', deep: '#ff7020', shadow: 0, rim: 0, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    bt: ['solid', { base: '#33202c', shade: '#1c1019', deep: '#0c060c', lite: '#ffe0e8', spec: 1, gloss: 56, refl: 0.4, hz: 0.3, occ: [.6, 1] }],
    bs2: ['solid', { base: '#211418', shade: '#120a0e', deep: '#080406', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    rb: ['wax', { k: 6, base: '#a01c30', shade: '#5e0f24', deep: '#300816', lite: '#ffc8c0', inner: '#701428', spec: 0.5, gloss: 20, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    W_e: ['wax', { k: 13, base: '#33242a', shade: '#1a1118', deep: '#0a060a', lite: '#ffe0d8', spec: 1, gloss: 50, refl: 0.34, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    W_a: ['wax', { k: 14, base: '#c39243', shade: '#7a5024', deep: '#3a2412', lite: '#fff2c4', spec: 0.85, gloss: 46, refl: 0.34, hz: 0.5, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    W_m: ['wax', { k: 15, base: '#a8702c', shade: '#6a401c', deep: '#341c10', lite: '#fff0c8', spec: 0.8, gloss: 30, refl: 0.3, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
    W_x: ['wax', { k: 0, base: '#b51229', shade: '#690921', deep: '#330518', lite: '#ffd2c4', inner: '#4a081a', spec: 0.85, gloss: 60, refl: 0.16, hz: 0.22, rim: 1.1, side: 1, occ: [.42, 1], e: [1.3, 0.3, 0.26] }],
  }),
  aeshna: I => ({
    body: ['solid', { k: 6, base: '#1d3040', shade: '#0f1c2a', deep: '#070d16', lite: '#8fd8f0', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.61, 0.381, 0.261], b: [.60, .43, .47], e: [0.3, 0.78, 1.35], p: [0.41, 0, 0, 0] }],
    suit: ['solid', { base: '#1d3040', shade: '#0f1c2a', deep: '#070d16', lite: '#8fd8f0', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [0.3, 0.78, 1.35], th: .42, soft: .010, term: .36, lite: '#ffd9b4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#1b1d22', shade: '#0e1015', deep: '#06070a', lite: '#8fb4c8', a: '#2a3038', b: [1, 1, 1], e: [0.3, 0.78, 1.35], p: [6, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    ts: ['insect', { k: 6, base: '#f2f1ec', shade: '#b3b2bc', deep: '#6d6c7c', inner: '#a8a8b0', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    cv: ['insect', { k: 7, base: '#2f8f8c', shade: '#1d5b62', deep: '#0f3040', inner: '#16424a', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    cw: ['solid', { base: '#d8efe8', shade: '#92b4b4', deep: '#506c78', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    hn: ['insect', { k: 8, base: '#ef7f2c', shade: '#a6481e', deep: '#5c2316', spec: 0.2, gloss: 14, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    hs: ['solid', { base: '#ffd38a', shade: '#c08444', deep: '#6e4426', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    mt: ['solid', { base: '#c4d0da', shade: '#76849a', deep: '#38435a', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    ro: ['insect', { k: 9, base: '#e6483c', shade: '#96242c', deep: '#4c0f1c', spec: 0.1, gloss: 14, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    hd: ['solid', { base: '#f0c23a', shade: '#a87626', deep: '#5c3c1a', spec: 0.6, gloss: 30, occ: [.6, 1] }],
    cd2: ['solid', { base: '#20262c', shade: '#12161b', deep: '#080a0d', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    gl: ['solid', { base: '#39434f', shade: '#212933', deep: '#10151c', spec: 0.3, gloss: 14, occ: [.6, 1] }],
    sn: ['solid', { base: '#b9c2c2', shade: '#77828c', deep: '#444e5c', spec: 0.35, gloss: 20, occ: [.6, 1] }],
    so: ['solid', { base: '#23292f', shade: '#141a1f', deep: '#090c10', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    so2: ['solid', { base: '#ef7f2c', shade: '#a6481e', deep: '#5c2316', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    kp: ['insect', { k: 10, base: '#2c343c', shade: '#191f26', deep: '#0c1014', spec: 0.6, gloss: 28, refl: 0.1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    cv2: ['solid', { base: '#2f8f8c', shade: '#1d5b62', deep: '#0f3040', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    ch: ['insect', { k: 0, base: '#155c6a', shade: '#0c3646', deep: '#06182a', lite: '#dcfdff', inner: '#0a1a28', spec: 1, gloss: 54, refl: 0.36, hz: 0.35, rim: 1.2, side: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    cc: ['insect', { k: 0, base: '#1b3f6c', shade: '#0f2446', deep: '#071128', lite: '#d6f0ff', inner: '#0a1424', spec: 1, gloss: 54, refl: 0.34, hz: 0.35, rim: 1.2, side: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    cb: ['insect', { k: 1, base: '#3fa2d8', shade: '#1b629e', deep: '#0d3266', lite: '#ffffff', spec: 0.8, gloss: 34, refl: 0.2, rim: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35], p: [0.13, 0, 0, 0] }],
    cd: ['solid', { base: '#25323c', shade: '#141d26', deep: '#090e14', lite: '#a8d4e4', spec: 0.5, gloss: 26, refl: 0.1, occ: [.6, 1] }],
    bl: ['solid', { base: '#16222c', shade: '#0c141b', deep: '#05080c', lite: '#8fd0e8', spec: 0.3, occ: [.6, 1] }],
    wg: ['insect', { k: 2, base: '#c8f1ff', shade: '#8ccdf0', deep: '#5a9cd4', lite: '#ffffff', spec: 0.9, gloss: 40, refl: 0.34, shadow: 0.4, rim: 1.3, side: 1, clear: 1, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    We: ['insect', { k: 3, base: '#e6fbff', shade: '#9edcf8', deep: '#5ab0e4', lite: '#ffffff', shadow: 0, rim: 0, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    Wv: ['solid', { base: '#12303f', shade: '#0a1c28', deep: '#060f16', occ: [.6, 1] }],
    ey: ['insect', { k: 4, base: '#2ca6c8', shade: '#1a5a96', deep: '#101f5a', lite: '#f2ffff', spec: 1, gloss: 70, refl: 0.42, hz: 0.3, rim: 1.4, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
    gm: ['insect', { k: 5, base: '#a4ecff', shade: '#5cb8ee', deep: '#2f7fc8', shadow: 0, rim: 0, occ: [.42, 1], e: [0.3, 0.78, 1.35] }],
  }),
  ambrose: I => ({
    body: ['solid', { k: 6, base: '#3a2a20', shade: '#221813', deep: '#110c0a', lite: '#c09868', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.685, 0.477, 0.349], b: [.60, .43, .47], e: [1.3, 0.74, 0.18], p: [0.8, 0, 0, 0] }],
    suit: ['solid', { base: '#3a2a20', shade: '#221813', deep: '#110c0a', lite: '#c09868', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [1, 0, 0, 0], base: '#a88a5c', shade: '#e8d6ae', e: [1.3, 0.74, 0.18], th: .42, soft: .010, term: .36, lite: '#ffe4c4', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#d8c49a', shade: '#9a7f5e', deep: '#5a4638', lite: '#fff8e4', a: '#eadcb8', b: [1, 1, 1], e: [1.3, 0.74, 0.18], p: [7, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    sh: ['solid', { base: '#f2ebdc', shade: '#b2a69e', deep: '#6c6268', inner: '#a39a96', spec: 0.1, gloss: 14, side: 1, occ: [.6, 1] }],
    vl: ['resin', { k: 8, base: '#2f5a46', shade: '#1a372e', deep: '#0c1c1a', spec: 0.25, gloss: 10, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    vt: ['solid', { base: '#c49a4e', shade: '#80602f', deep: '#43301b', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    am2: ['resin', { k: 7, base: '#f8a92c', shade: '#b4601a', deep: '#66300e', lite: '#fffdf0', spec: 1, gloss: 60, refl: 0.45, rim: 1.4, occ: [.42, 1], e: [1.3, 0.74, 0.18], p: [0, 0, 0, 0] }],
    br: ['solid', { base: '#d4aa58', shade: '#86622c', deep: '#42301a', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    ct: ['resin', { k: 9, base: '#a87632', shade: '#6e4a28', deep: '#3b291d', inner: '#40301f', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    cl: ['resin', { k: 10, base: '#6e3e26', shade: '#432519', deep: '#21130f', inner: '#21130f', spec: 0.2, gloss: 14, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    ct2: ['solid', { base: '#a06c28', shade: '#684422', deep: '#38261a', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    tie: ['resin', { k: 11, base: '#8a2e2a', shade: '#521a1e', deep: '#290c12', lite: '#ffd0b8', inner: '#521a1e', spec: 0.5, gloss: 20, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    lp: ['resin', { k: 14, base: '#e8fbff', shade: '#b8dce8', deep: '#7aa4b8', lite: '#ffffff', spec: 1, gloss: 50, refl: 0.7, rim: 1.4, clear: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    co: ['solid', { base: '#2a1a16', shade: '#160d0b', deep: '#0a0605', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    tr3: ['resin', { k: 12, base: '#5c4a3e', shade: '#3a2e2a', deep: '#1e1818', spec: 0.1, gloss: 14, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    b4: ['solid', { base: '#4a2c20', shade: '#2a1814', deep: '#140b0a', lite: '#ffe0c4', spec: 1, gloss: 44, refl: 0.3, occ: [.6, 1] }],
    so2: ['solid', { base: '#1e1412', shade: '#100a09', deep: '#080505', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    bk: ['resin', { k: 0, base: '#7d5d43', shade: '#4a3429', deep: '#251916', lite: '#ffdcb4', inner: '#2a1c17', spec: 0.22, gloss: 14, refl: 0.04, rim: 0.9, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    rt: ['resin', { k: 1, base: '#5e4434', shade: '#38281f', deep: '#1b1311', lite: '#ffd8ac', spec: 0.25, gloss: 16, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    aw: ['resin', { k: 4, base: '#ffc24a', shade: '#e08a24', deep: '#a85414', lite: '#fffdf0', spec: 1, gloss: 60, refl: 0.55, rim: 1.6, clear: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    ab: ['resin', { k: 5, base: '#e88f1e', shade: '#a8560e', deep: '#5a2808', lite: '#ffe8a0', spec: 0.2, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    in: ['solid', { base: '#3a2210', shade: '#22130a', deep: '#100805', lite: '#ffd890', spec: 0.8, gloss: 30, occ: [.6, 1] }],
    iw: ['resin', { k: 6, base: '#ffe6a8', shade: '#d8a048', deep: '#8a5418', lite: '#ffffff', side: 1, clear: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    am: ['resin', { k: 3, base: '#f2a42c', shade: '#a85a14', deep: '#5a2a0c', lite: '#fffbe0', inner: '#6a320c', spec: 1, gloss: 40, refl: 0.3, hz: 0.2, rim: 1.3, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18], p: [1, 0, 0, 0] }],
    ad: ['resin', { k: 3, base: '#c87418', shade: '#82400e', deep: '#421c08', lite: '#fff0c0', inner: '#4a2008', spec: 1, gloss: 40, refl: 0.28, hz: 0.2, rim: 1.3, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18], p: [0.72, 0, 0, 0] }],
    rs: ['resin', { k: 7, base: '#e8962a', shade: '#a35412', deep: '#5a290a', lite: '#fffdf0', spec: 1, gloss: 60, refl: 0.3, rim: 1.5, occ: [.42, 1], e: [1.3, 0.74, 0.18], p: [1, 1, 0, 0] }],
    go: ['solid', { base: '#d9a848', shade: '#8c622a', deep: '#472e16', lite: '#fff6d0', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    bc: ['resin', { k: 2, base: '#4c382c', shade: '#2c201b', deep: '#150f0e', lite: '#e8c090', inner: '#1c1412', spec: 0.06, gloss: 10, side: 1, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    so: ['solid', { base: '#2a1d17', shade: '#17100d', deep: '#0b0807', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    cw2: ['resin', { k: 13, base: '#4a2a1c', shade: '#291712', deep: '#130a09', lite: '#ffe0c0', spec: 1, gloss: 44, refl: 0.3, occ: [.42, 1], e: [1.3, 0.74, 0.18] }],
    Wbr: ['solid', { base: '#d4aa58', shade: '#86622c', deep: '#42301a', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.6, 1] }],
    Wam2: ['resin', { k: 7, base: '#f8a92c', shade: '#b4601a', deep: '#66300e', lite: '#fffdf0', spec: 1, gloss: 60, refl: 0.45, rim: 1.4, occ: [.42, 1], e: [1.3, 0.74, 0.18], p: [0, 0, 0, 0] }],
  }),
  marisol: I => ({
    body: ['melt', { k: 14, base: '#3a2624', shade: '#231515', deep: '#120b0c', lite: '#e09a70', spec: .3, gloss: 30, refl: .08, occ: [0, 1], a: [0.698, 0.465, 0.332], b: [.60, .43, .47], e: [1.4, 0.52, 0.14], p: [0.47, 0, 0, 0] }],
    suit: ['solid', { base: '#3a2624', shade: '#231515', deep: '#120b0c', lite: '#e09a70', spec: .3, gloss: 30, refl: .08, occ: [0, 1] }],
    face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [0, 0, 0, 0], e: [1.4, 0.52, 0.14], th: .42, soft: .010, term: .36, lite: '#ffdcb8', rim: .7 }],
    ...Drawn.EYES(I, [.10, .30, 0, 0]),
    hair: ['hair', { k: 2, base: '#1e1614', shade: '#110c0b', deep: '#070505', lite: '#b98a6a', a: '#2c1e1a', b: [1, 1, 1], e: [1.4, 0.52, 0.14], p: [8, 0, 0, 0], th: .47, soft: .016, side: 1, rim: .9 }],
    sh: ['melt', { k: 6, base: '#3c5f86', shade: '#253c5e', deep: '#131f38', inner: '#1a2944', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    st2: ['solid', { base: '#e9c07a', shade: '#a4743e', deep: '#5a3a24', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    ap: ['melt', { k: 7, base: '#8c5534', shade: '#583125', deep: '#2d1917', inner: '#3a211b', spec: 0.32, gloss: 18, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    as: ['solid', { base: '#5e3624', shade: '#381f19', deep: '#1c100e', spec: 0.4, gloss: 22, occ: [.6, 1] }],
    ap2: ['solid', { base: '#9c6240', shade: '#633a2b', deep: '#33201b', spec: 0.3, gloss: 14, occ: [.6, 1] }],
    wd3: ['solid', { base: '#d8a860', shade: '#8e6236', deep: '#4c3220', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    sl: ['melt', { k: 15, base: '#b9c2cc', shade: '#6c7888', deep: '#333c4c', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    tr4: ['melt', { k: 11, base: '#5b5650', shade: '#38342f', deep: '#1c1a1a', spec: 0.1, gloss: 14, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    cl2: ['melt', { k: 9, base: '#6a4028', shade: '#40251c', deep: '#201310', spec: 0.5, gloss: 24, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    so: ['solid', { base: '#b98a54', shade: '#765232', deep: '#3e2a1e', spec: 0.1, gloss: 14, occ: [.6, 1] }],
    al: ['melt', { k: 8, base: '#c6ccd4', shade: '#7a8494', deep: '#3c4452', lite: '#ffffff', spec: 0.8, gloss: 20, refl: 0.45, hz: 0.5, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    gv: ['melt', { k: 9, base: '#b8793c', shade: '#784a2a', deep: '#40271b', spec: 0.25, gloss: 14, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    bn: ['melt', { k: 10, base: '#d8472e', shade: '#8a2426', deep: '#470f18', inner: '#470f18', spec: 0.1, gloss: 14, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    gf2: ['solid', { base: '#4a4440', shade: '#292523', deep: '#131111', lite: '#ffe8d0', spec: 0.85, gloss: 46, refl: 0.3, hz: 0.5, occ: [.6, 1] }],
    gl2: ['solid', { base: '#1c3f8a', shade: '#10265a', deep: '#070f2c', lite: '#e4f2ff', spec: 1, gloss: 60, refl: 0.7, rim: 1.4, occ: [.6, 1] }],
    Dbr: ['solid', { base: '#d2a552', shade: '#84602a', deep: '#402b18', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.42, hz: 0.5, occ: [.6, 1] }],
    Db1: ['melt', { k: 4, base: '#e8432c', shade: '#94202a', deep: '#4a0e1c', lite: '#ffffff', spec: 1, gloss: 44, refl: 0.4, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14], b: [.98, .92, .80] }],
    Db2: ['melt', { k: 4, base: '#24a6b0', shade: '#145e74', deep: '#0a2e42', lite: '#ffffff', spec: 1, gloss: 44, refl: 0.4, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14], b: [1, .78, .30] }],
    mm: ['melt', { k: 0, base: '#1b3fae', shade: '#10246e', deep: '#080f38', lite: '#eaf4ff', inner: '#0a1230', spec: 1, gloss: 60, refl: 0.34, hz: 0.3, rim: 1.3, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    cg: ['melt', { k: 1, shade: '#0f2874', deep: '#070f3a', lite: '#eaf4ff', inner: '#0a1230', spec: 1, gloss: 60, refl: 0.4, hz: 0.3, rim: 1.4, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14], base: [0.42, 0.72, 1.15], a: [0.05, 0.13, 0.52], b: [0.1, 0.32, 0.92] }],
    aq: ['melt', { k: 1, shade: '#1c6a86', deep: '#0c3450', lite: '#f0ffff', inner: '#0c2c40', spec: 1, gloss: 60, refl: 0.4, hz: 0.3, rim: 1.4, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14], base: [0.62, 1.05, 1.02], a: [0.04, 0.3, 0.4], b: [0.14, 0.62, 0.68] }],
    he: ['melt', { k: 2, base: '#ff9a3c', shade: '#f0601c', deep: '#b02c0c', lite: '#fff4d0', shadow: 0, rim: 0, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    lt: ['melt', { k: 9, base: '#4a2e28', shade: '#2c1a1a', deep: '#160d0f', spec: 0.45, gloss: 22, refl: 0.08, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    g1: ['melt', { k: 1, shade: '#1b6a72', deep: '#0b3444', lite: '#f4ffff', spec: 1, gloss: 70, refl: 0.55, hz: 0.3, rim: 1.6, occ: [.42, 1], e: [1.4, 0.52, 0.14], base: [0.66, 1.1, 0.92], a: [0.03, 0.28, 0.3], b: [0.12, 0.62, 0.54] }],
    g2: ['melt', { k: 1, shade: '#a8481a', deep: '#5a1c10', lite: '#fffbe8', spec: 1, gloss: 70, refl: 0.5, hz: 0.3, rim: 1.6, occ: [.42, 1], e: [1.4, 0.52, 0.14], base: [1.2, 0.9, 0.42], a: [0.46, 0.12, 0.03], b: [0.95, 0.44, 0.08] }],
    g3: ['melt', { k: 1, shade: '#1d2f86', deep: '#0c1444', lite: '#f4f8ff', spec: 1, gloss: 70, refl: 0.5, hz: 0.3, rim: 1.6, occ: [.42, 1], e: [1.4, 0.52, 0.14], base: [0.6, 0.82, 1.15], a: [0.05, 0.12, 0.46], b: [0.16, 0.36, 0.9] }],
    gd: ['melt', { k: 3, base: '#ffb050', shade: '#f07024', deep: '#b03a10', lite: '#fffbe8', spec: 1, gloss: 60, refl: 0.3, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    br: ['solid', { base: '#d2a552', shade: '#84602a', deep: '#402b18', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.42, hz: 0.5, occ: [.6, 1] }],
    b1: ['melt', { k: 4, base: '#e8432c', shade: '#94202a', deep: '#4a0e1c', lite: '#ffffff', spec: 1, gloss: 44, refl: 0.4, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14], b: [.98, .92, .80] }],
    b2: ['melt', { k: 4, base: '#24a6b0', shade: '#145e74', deep: '#0a2e42', lite: '#ffffff', spec: 1, gloss: 44, refl: 0.4, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14], b: [1, .78, .30] }],
    b3: ['melt', { k: 4, base: '#f4efe2', shade: '#a9a2b2', deep: '#645c74', lite: '#ffffff', spec: 1, gloss: 44, refl: 0.4, rim: 1.2, occ: [.42, 1], e: [1.4, 0.52, 0.14], b: [.14, .30, .84] }],
    rp: ['melt', { k: 16, base: '#caa877', shade: '#866446', deep: '#4a3429', spec: 0.1, gloss: 14, occ: [.42, 1], e: [1.4, 0.52, 0.14], p: [170, 0, 0, 0] }],
    mo: ['melt', { k: 5, base: '#ff8a30', shade: '#f0561a', deep: '#a8240a', lite: '#fff4d0', shadow: 0, rim: 0.4, side: 1, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    W_w: ['melt', { k: 12, base: '#7c4c30', shade: '#4a2c21', deep: '#241613', spec: 0.4, gloss: 20, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    W_g: ['melt', { k: 13, base: '#ffb84a', shade: '#ff8a26', deep: '#e05410', lite: '#fffbe8', shadow: 0, rim: 0, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    W_s: ['melt', { k: 15, base: '#b9c2cc', shade: '#6c7888', deep: '#333c4c', lite: '#ffffff', spec: 0.85, gloss: 46, refl: 0.5, hz: 0.5, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
    W_b: ['solid', { base: '#d2a552', shade: '#84602a', deep: '#402b18', lite: '#fff6d8', spec: 0.85, gloss: 46, refl: 0.42, hz: 0.5, occ: [.6, 1] }],
    W_h: ['melt', { k: 2, base: '#ff9a3c', shade: '#f0601c', deep: '#b02c0c', lite: '#fff4d0', shadow: 0, rim: 0, occ: [.42, 1], e: [1.4, 0.52, 0.14] }],
  }),
});
Object.assign(Drawn.LINES, {
  liana: { body: ['#0c1a12', .9], suit: ['#0c1a12', .9], face: ['#1c0b07', 1], hair: ['#0e0806', 1], sh: ['#3a3034', 1.1], du: ['#10180f', 1.1], dt: ['#10180f', 0.8], br: ['#1c1208', 0.6], le2: ['#160b08', 1], rd: ['#0c1a12', 0.8], b2: ['#140a08', 1.1], rp: ['#0c1a12', 0.6], hs: ['#2a1408', 1], Dgr: ['#0c1a10', 0.7], Dso: ['#0c1a12', 1], Dlf: ['#071a12', 0.85], cn: ['#24140c', 1], cr: ['#24140c', 0.6], gr: ['#0c1a10', 0.7], lf: ['#071a12', 0.85], lg: ['#0a1e10', 0.85], le: ['#0a1e10', 0.4], lb: ['#071a14', 0.9], mf: ['#1c3040', 0.85], fl: ['#2a0810', 0.85], an: ['#2a1408', 0.5], go: ['#1c0f06', 0.6], bk: ['#120a08', 1], so: ['#0c1a12', 1], W_b: ['#120a08', 0.9], W_g: ['#0c1a10', 0.7], W_l: ['#071a12', 0.85], W_n: ['#0a1e10', 0.85], W_c: ['#24140c', 0.6] },
  ottilie: { body: ['#18060e', .9], suit: ['#18060e', .9], face: ['#38121a', 1], hair: ['#12060a', 1], sh: ['#3a3034', 1.1], ws: ['#1a0810', 1], br: ['#1c1006', 0.6], jk: ['#12060f', 1.1], jt: ['#12060f', 0.7], lp: ['#12060f', 1], as: ['#3a2c30', 1], sl2: ['#18060e', 0.8], bt2: ['#18060e', 1], tr2: ['#12060f', 1.1], b3: ['#0a0306', 1], sa: ['#150807', 1.1], sb: ['#150807', 0.9], pp: ['#18060e', 0.8], pe: ['#18060e', 0.6], Dbs2: ['#18060e', 1], Dsl: ['#22040f', 0.9], Dgo: ['#2a1006', 0.5], wx: ['#22040f', 1], wd: ['#1c030d', 1], sl: ['#22040f', 0.9], go: ['#2a1006', 0.5], cw: ['#3a1a18', 0.8], pw: ['#14121c', 0.9], bt: ['#050207', 1], bs2: ['#18060e', 1], rb: ['#1c030d', 0.8], W_e: ['#050205', 1], W_a: ['#22100a', 0.8], W_x: ['#22040f', 1] },
  aeshna: { body: ['#04101c', .9], suit: ['#04101c', .9], face: ['#2c140e', 1], hair: ['#05080c', 1], ts: ['#30323e', 1.1], cv: ['#06161c', 1.1], cw: ['#04101c', 0.6], hn: ['#1e0a06', 0.95], hs: ['#1e0a06', 0.6], mt: ['#0a1018', 0.7], ro: ['#1e060a', 0.7], hd: ['#04101c', 1], cd2: ['#04101c', 0.6], gl: ['#04070a', 1], sn: ['#141a22', 1.1], so: ['#04101c', 1], so2: ['#04101c', 0.5], kp: ['#04070a', 1], cv2: ['#04101c', 0.6], ch: ['#03101a', 1.05], cc: ['#030c1a', 1.05], cb: ['#04122a', 0.5], cd: ['#02060a', 0.9], ey: ['#030c1a', 1] },
  ambrose: { body: ['#140c07', .9], suit: ['#140c07', .9], face: ['#341a10', 1], hair: ['#1c120a', 1], sh: ['#3a3034', 1.1], vl: ['#050c0a', 1.1], vt: ['#140c07', 0.6], am2: ['#2a1004', 0.7], br: ['#1c1006', 0.6], ct: ['#1e1008', 1.15], cl: ['#120906', 1.1], ct2: ['#1e1008', 0.7], tie: ['#160608', 1], tr3: ['#0e0908', 1.1], b4: ['#080403', 1], so2: ['#140c07', 1], bk: ['#0e0806', 1.1], rt: ['#0e0806', 0.9], aw: ['#2a1004', 0.8], in: ['#0a0402', 0.5], am: ['#2a1004', 0.9], ad: ['#240c04', 0.9], rs: ['#2a1004', 0.7], go: ['#1c0f06', 0.5], bc: ['#0a0605', 1.1], so: ['#140c07', 1], cw2: ['#080403', 1], Wbr: ['#1c1006', 0.6], Wam2: ['#2a1004', 0.7] },
  marisol: { body: ['#16090a', .9], suit: ['#16090a', .9], face: ['#38160e', 1], hair: ['#0c0808', 1], sh: ['#080e1c', 1.1], st2: ['#16090a', 0.4], ap: ['#120806', 1.15], as: ['#100706', 0.9], ap2: ['#120806', 1], wd3: ['#16090a', 1], sl: ['#0c1018', 0.8], tr4: ['#0a0909', 1.1], cl2: ['#100806', 1.1], so: ['#16090a', 1], al: ['#12161e', 1.1], gv: ['#160b07', 1], bn: ['#1e0608', 1], gf2: ['#16090a', 0.6], gl2: ['#050814', 0.6], Dbr: ['#1c1006', 0.7], Db1: ['#200608', 0.8], Db2: ['#04121a', 0.8], mm: ['#060818', 1.05], cg: ['#060818', 1.05], aq: ['#041018', 1.05], lt: ['#0a0506', 1], g1: ['#04141a', 1], g2: ['#240a06', 1], g3: ['#060818', 1], gd: ['#240a06', 0.8], br: ['#1c1006', 0.7], b1: ['#200608', 0.8], b2: ['#04121a', 0.8], b3: ['#1c1820', 0.8], rp: ['#1c100a', 0.6], mo: ['#5a1206', 0.7], W_w: ['#120806', 0.9], W_g: ['#5a1206', 0.8], W_s: ['#0c1018', 0.8], W_b: ['#1c1006', 0.7] },
});
Object.assign(Drawn.LOOK, {
  liana: { nk: [1.545, 1.54], up: 0.033, brow: 1.665, hot: [1.115, 1.445, 0.923], form: [0.765, 1.275, 0.468], dis: [0.45, 1.062, 0.306], push: .030, suit: [['#21402e','#122a22','#081611'], ['#efe6d2','#ada296','#6c6468']], calm: 0, tips: 0.45, lit: 0.4 },
  ottilie: { nk: [1.535, 1.53], up: 0.061, brow: 1.658, hot: [1.5, 0.961, 0.851], form: [1.445, 0.527, 0.357], dis: [1.17, 0.27, 0.234], push: .030, suit: [['#3a1830','#220c20','#110612'], ['#f0e8dc','#aaa0a4','#665c6a']], calm: 0, tips: 0.1, lit: 0.45, top: 0.7 },
  aeshna: { nk: [1.415, 1.4], up: 0.029, brow: 1.524, hot: [0.95, 1.28, 1.5], form: [0.51, 1.02, 1.445], dis: [0.27, 0.702, 1.215], push: .030, suit: [['#1d3040','#0f1c2a','#070d16'], ['#b57b58','#7c4c40','#4a2c2c']], calm: 0, tips: 0.3, lit: 0.4 },
  ambrose: { nk: [1.68, 1.665], up: 0.033, brow: 1.791, hot: [1.5, 1.252, 0.851], form: [1.445, 0.977, 0.357], dis: [1.17, 0.666, 0.162], push: .030, suit: [['#3a2a20','#221813','#110c0a'], ['#efe6d6','#a89e98','#665e64']], calm: 0, tips: 0.5, lit: 0.45 },
  marisol: { nk: [1.56, 1.5], up: 0.035, brow: 1.676, hot: [1.5, 1.143, 0.84], form: [1.53, 0.807, 0.34], dis: [1.26, 0.468, 0.126], push: .030, suit: [['#3a2624','#231515','#120b0c'], ['#cf9670','#8e5a48','#543030']], calm: 0, tips: 0.85, lit: 0.55 },
});

/* ---- the light from behind falls through a wing, a window, a pair of glasses: see-through parts ---- */
/* ---- a wing that beats too fast to see: a pale sector in its place ---- */
const Whirr = (() => {
  const T = THREE, { L, INK, NOISE } = Drawn;
  return class {
    constructor(I) {
      this.I = I; const up = I.by.spine_03, n = 24, g = new T.BufferGeometry(), P = [], A = [], X = []; for (let i = 0; i < n; i++) for (const [a, r] of [[i, 0], [i, 1], [i + 1, 1], [i, 0], [i + 1, 1], [i + 1, 0]]) { P.push(a / n * 2 - 1, r, 0); } g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.boundingSphere = new T.Sphere(V(0, 0, 0), 3);
      this.fans = ['L1', 'L2', 'R1', 'R2'].map((k, i) => { const u = { uPaint: L.uPaint, uTime: L.uTime, al: { value: 0 }, wide: { value: 0.6 }, len: { value: i % 2 ? 0.98 : 1.06 }, ax: { value: V(1, 0, 0) }, ay: { value: V(0, 1, 0) }, ph: { value: i * 2.1 } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `uniform float wide, len; uniform vec3 ax, ay; varying vec2 q; void main() { float a = position.x * wide, r = mix(.10, len, position.y); q = vec2(position.x, position.y); vec3 p = (ax * cos(a) + ay * sin(a)) * r; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
        fragmentShader: `uniform float al, ph; uniform float uTime; varying vec2 q; ${INK}${NOISE} void main() { float e = 1. - smoothstep(.55, 1., abs(q.x)), r = smoothstep(.02, .22, q.y) * (1. - smoothstep(.86, 1., q.y)), s = .5 + .5 * sin(q.x * 26. + ph + uTime * 21.), rim = smoothstep(.80, .93, q.y) * (1. - smoothstep(.96, 1., q.y)); vec3 c = mix(vec3(.50, .84, .98), vec3(.80, .92, 1.), s) * (.75 + .5 * rim); float a = al * e * r * (.17 + .10 * s + .22 * rim); if (a < .004) discard; gl_FragColor = vec4(ink(c), a); }` })); m.frustumCulled = false; m.renderOrder = 6; m.position.copy(I.rest[I.bones.indexOf(I.by['Wing' + k])]); up.add(m); return { m, u, k, s: k[0] === 'L' ? 1 : -1 }; });
    }
    drop() { this.fans[0].m.geometry.dispose(); for (const f of this.fans) { f.m.material.dispose(); f.m.parent && f.m.parent.remove(f.m); } }
  };
})();
const WING = { L1: [.84, .50, -.24], L2: [.93, -.16, -.34], R1: [-.84, .50, -.24], R2: [-.93, -.16, -.34] }, WFOLD = { L1: [.20, -.30, -.93], L2: [.12, -.52, -.85], R1: [-.20, -.30, -.93], R2: [-.12, -.52, -.85] };
const wingTurn = (() => { const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), D = Math.PI / 180, x0 = V(), x1 = V(), x = V();
  /* open 0: folded back along the tail, 1: spread. beat: how far up, in degrees, front and back pair */
  return (b, k, open, beat, sweep) => { const sg = k[0] === 'L' ? 1 : -1, e = open * open * (3 - 2 * open), front = k[1] === '1'; x0.set(...WING[k]).normalize(); x1.set(...WFOLD[k]).normalize(); x.copy(x1).lerp(x0, e); if (e > 0 && e < 1) x.add(V(sg * .8, .5, -.2).multiplyScalar(Math.sin(Math.PI * e) * .6)); x.normalize(); qa.setFromUnitVectors(x0, x); qb.setFromAxisAngle(x, (1 - e) * sg * (front ? -62 : -48) * D); qa.premultiply(qb); qb.setFromAxisAngle(V(0, 0, 1), (front ? beat[0] : beat[1]) * D * sg * e); qa.premultiply(qb); qb.setFromAxisAngle(V(0, 1, 0), -sweep * D * sg * e); qa.premultiply(qb); b.quaternion.copy(qa); };
})();

/* ---- what moves on its own: asked once per picture, after the pose ---- */
Object.assign(OWN, {
  /* I.wing: 0 folded, 1 spread. I.buzz: 0 they glide, 1 they beat too fast to see. I.blade: the blades on her arms */
  aeshna(I, dt) {
    if (!I.whirr) { I.whirr = new Whirr(I); I.wk = 1; I.bz = 0; I.bk = 1; I.wt = I.seed || 0; } const w = I.wing === undefined ? 1 : I.wing, z = I.buzz === undefined ? 0.25 : I.buzz; I.wk = settle(I.wk, w, dt, 7); I.bz = settle(I.bz, z, dt, 6); I.bk = settle(I.bk, I.blade === undefined ? 1 : I.blade, dt, 9); I.wt += dt * (2.0 + 26 * I.bz * I.bz);
    const on_ = I.worn < 0.5 && I.u.uForm.value > 0.9, a = 5 + 13 * I.bz * (1 - 0.35 * I.bz), t = I.wt, B0 = a * Math.sin(t * 1.9) + 3, B1 = a * Math.sin(t * 1.9 + 1.5) - 2; for (const k in WING) wingTurn(I.by['Wing' + k], k, clamp(I.wk), [B0, B1], I.sweep || 0);
    const f = clamp((I.bz - 0.30) / 0.45); I.u.uMask.value = 1 - 0.62 * f; for (const x of I.whirr.fans) { const ok = on_ && f > 0.01 && I.wk > 0.5; x.m.visible = ok; if (!ok) continue; x.u.al.value = f * 0.72; x.u.wide.value = x.k[1] === '1' ? 0.62 : 0.54; const d = V(...WING[x.k]).normalize(); x.u.ax.value.copy(d); x.u.ay.value.set(-d.y * x.s, d.x * x.s, 0); }
    for (const n of ['Edge_L', 'Edge_R']) if (I.by[n]) I.by[n].scale.setScalar(Math.max(I.bk, 1e-3));
  },
  /* I.flames: how many of her six candles burn */
  ottilie(I) { I.u.uBars.value = (I.flames === undefined ? 6 : I.flames) - 1; },
  /* I.pull: the hand that holds the string of the bow */
  liana(I) { const n = I.by.Nock; if (!n) return; if (!I.nock0) I.nock0 = n.position.clone(); const k = I.pull || 0; if (k < 0.01) { n.position.copy(I.nock0); return; } const h = I.by.hand_l, p = I.by.prop; p.updateWorldMatrix(true, false); h.updateWorldMatrix(true, false); const q = h.localToWorld(V(0.075, -0.02, 0.03)); p.worldToLocal(q); n.position.copy(I.nock0).lerp(q, k); },
  /* I.gather: how much hot glass hangs on the pipe */
  marisol(I, dt) { const g = I.by.Gather; if (!g) return; I.gk = settle(I.gk === undefined ? 1 : I.gk, I.gather === undefined ? 1 : I.gather, dt, 5); g.scale.setScalar(Math.max(I.gk, 1e-3)); },
});
