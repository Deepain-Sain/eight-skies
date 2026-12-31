/* ------------------------------------------------------------------
   Drawn fighters: Tamsin Reef, Orin Vale and the Gaoler. They look like
   animation cels: every surface has three painted tones with a sharp
   border between them, one hard highlight, an edge of light from
   behind, and a thin coloured outline.
     ink      a painted colour becomes the light the film at the end
              turns back into that very colour
     asset    opens a file; make: one figure from it, with the same
              handles as everybody else's (see Rig3D.make)
     light    once a picture: where the light stands, seen from the lens
   All surfaces share seven programs, so that nothing has to be built in
   the middle of a fight. What a surface is made of is chosen by uK.
   Base body, face and skeleton of these three: (c) 2022 pixiv Inc.,
   VRM Public License 1.0.
------------------------------------------------------------------- */
const Drawn = (() => {
  const T = THREE, v = x => ({ value: x }), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rgb = (r, g, b) => new T.Color(r, g, b);
  /* colours are used as painted, the values one sees on the screen */
  const pc = c => (c instanceof T.Color ? c.clone() : Array.isArray(c) ? rgb(...c) : new T.Color().setStyle(c, T.LinearSRGBColorSpace));
  const L = { uKey: v(V3(0.4, 0.6, 0.7).normalize()), uKeyCol: v(rgb(1, 1, 1)), uShTint: v(rgb(1, 1, 1)), uRimDir: v(V3(-0.35, 0.35, -0.9).normalize()), uRimCol: v(rgb(1, 0.85, 0.7)), uRimAmt: v(1.15), uAmb: v(rgb(0.04, 0.05, 0.09)), uFx: v(V3(0, 1, 0)), uFxCol: v(rgb(0, 0, 0)), uShMap: v(null), uShM: v(new T.Matrix4()), uShOn: v(0), uSunD: v(V3(0, 1, 0)), uTime: Rig3D.shared.time, uPaint: v(V3(0.6, 0.6, 0.6)), uTall: v(1080) };

  /* the film in stage.js, run backwards; whiter than white glows */
  const INK = `uniform vec3 uPaint;
  vec3 ink(vec3 c) { c = max(c, 0.); vec3 o = max(c - 1.02, 0.); c = min(c / (1. + max(vec3(0.), c - .82) * .55), vec3(.955)); c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
    vec3 r = clamp(mat3(.64304, .05927, .00596, .31119, .93144, .06393, .04578, .00929, .93012) * c, 0., .97), p = .0245786 - .4329510 * r, q = .000090537 + .238081 * r, k = 1. - .983729 * r, w = (sqrt(p * p + 4. * k * q) - p) / (2. * k);
    return max(mat3(1.76474, -.14703, -.03634, -.67578, 1.16025, -.16244, -.08896, -.01322, 1.19877) * w, 0.) * uPaint + o * 1.5; } `;
  const NOISE = `
  float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
  float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fb(vec2 p) { return vn(p) * .55 + vn(p * 2.03 + 7.1) * .29 + vn(p * 4.1 + 3.7) * .16; }
  float aa(float e, float x) { float w = fwidth(x) * .75 + 1e-4; return smoothstep(e - w, e + w, x); }
  float web(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 8., b = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(h2(i + g), h2(i + g + 17.3)); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
  `;

  /* ---- the cel surface ---- */
  const VERT = `
  #include <common>
  #include <morphtarget_pars_vertex>
  #include <skinning_pars_vertex>
  attribute vec4 color; varying vec3 vN, vW, vR; varying vec2 vUv; varying vec4 vC, vS; varying float vF; uniform mat4 uShM; uniform float uForm, uFormK, uPush, uZoff;
  #ifdef OUTLINE
   uniform float uLine, uTall;
  #endif
  void main() {
   vUv = uv; vC = color;
   #include <beginnormal_vertex>
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   #include <morphtarget_vertex>
   vR = transformed; vF = 9.;
   if (uFormK > .5) { vF = uForm * 1.3 - color.b; float fa = 1. - clamp(vF / .09, 0., 1.); transformed += normal * fa * fa * uPush; } // plates arrive one after another, from a hand's width outside the body
   #include <skinning_vertex>
   vec4 w = modelMatrix * vec4(transformed, 1.); vN = normalize(mat3(modelMatrix) * objectNormal); vW = w.xyz; vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
   #ifdef OUTLINE
    float px = projectionMatrix[1][1] * uTall * .5 / max(gl_Position.w, .05); /* points of the picture for one metre, right here */ float wide = clamp(uLine * .0030 * px, .55, 2.1 * uTall / 1080.) * vC.a; vec3 vn = normalize(mat3(viewMatrix) * vN); vec2 o = normalize(vn.xy + vec2(1e-5)) * wide * 2. / uTall * gl_Position.w; o.x *= projectionMatrix[0][0] / projectionMatrix[1][1]; gl_Position.xy += o; { vec4 b = projectionMatrix * vec4(mv.xy, mv.z - .0014, 1.); gl_Position.z = b.z / b.w * gl_Position.w; }
   #endif
   if (uZoff > 0.) { vec4 b = projectionMatrix * vec4(mv.xy, mv.z + uZoff, 1.); gl_Position.z = b.z / b.w * gl_Position.w; }
   vS = uShM * vec4(w.xyz + vN * .010, 1.);
  }`;
  const FRAG = `
  #include <common>
  #include <packing>
  varying vec3 vN, vW, vR; varying vec2 vUv; varying vec4 vC, vS; varying float vF;
  uniform vec3 uKey, uKeyCol, uShTint, uRimDir, uRimCol, uAmb, uFx, uFxCol, uSunD, uBase, uShade, uDeep, uLite, uInner, uA, uB, uE, uFlash, uEdge, uWhiteC, uFormC; uniform vec4 uP, uAura; uniform vec2 uOcc; uniform float uK, uRimAmt, uHot, uSpec, uGloss, uRefl, uSoft, uTh, uTerm, uRimK, uHz, uSh, uTwo, uShOn, uTime, uFade, uClay, uHeat, uArm, uFormK; uniform highp sampler2D uShMap; ${INK}${NOISE}
  float tp(vec2 p, float z) { return step(z, unpackRGBAToDepth(textureLod(uShMap, p, 0.))); }
  float shadow() { vec3 p = vS.xyz / vS.w; if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.; float z = p.z - .0009, s = 0., W = 0.; vec2 n = vec2(textureSize(uShMap, 0)), t = p.xy * n - .5, i = floor(t), f = fract(t); for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 o = vec2(float(x), float(y)), q = max(vec2(0.), 1. - abs(o - f) * .5); float w = q.x * q.y; s += w * tp((i + o + .5) / n, z); W += w; } return s / W; }
  FUNCS
  void main() {
   if (vF < 0.) discard;
   vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW), base = uBase, shade = uShade, deep = uDeep, add = vec3(0.); float alpha = 1., occ = 1., specMul = 1., hlt = 0., rk = 1., shk = 1.;
   SURF
   if (uTwo > .5 && !gl_FrontFacing) { base = uInner; shade = uInner * .62; deep = uInner * .38; specMul = 0.; occ = min(occ, .7); add *= .3; } // the lining
   float edge = 0.; if (uFade > 0.) { float n = fb(vR.xy * vec2(5., 4.) + vR.z * 3.) * .72 + fb(vR.zy * 11. + 5.) * .28, e = n + (vR.y - .9) * -.12 - uFade; if (e < 0.) discard; edge = smoothstep(.07, 0., e); } // falling apart
   if (uClay > .5) { float y = clamp(dot(base, vec3(.3, .55, .15)) * .95 + .10 * vn(vR.xy * 40. + vR.z * 31.), 0., 1.); base = mix(vec3(.40, .22, .15), vec3(.80, .50, .36), y); shade = base * vec3(.62, .50, .48); deep = shade * .60; add = vec3(0.); hlt = 0.; specMul = 0.; }
   float nl = dot(N, uKey) * .5 + .5, sh = 1.; if (uShOn > .5) sh = mix(1., mix(1., smoothstep(.25, .75, shadow()), smoothstep(-.05, .20, dot(N, uSunD))), uSh * shk); float lit = min(nl, mix(uTh - .12, 1., sh)) * mix(.82, 1., occ);
   float c1 = smoothstep(uTh - uSoft, uTh + uSoft, lit), c2 = smoothstep(uTh - .27 - uSoft * 1.6, uTh - .27 + uSoft * 1.6, lit * mix(.7, 1., occ) + .02); vec3 col = mix(mix(deep, shade, c2), base, c1);
   col += uTerm * vec3(.30, .07, .02) * (1. - smoothstep(0., .10, abs(lit - uTh + .015))) * base; /* a warm line where light turns to shade */ col = mix(col * uShTint, col * uKeyCol, c1); col *= .93 + .14 * smoothstep(.45, 1., nl);
   vec3 H = normalize(uKey + V); float nh = max(dot(N, H), 0.), nv = max(dot(N, V), 0.); col = mix(col, mix(shade * 1.5, uLite, c1), hlt); float sp = smoothstep(.44, .56, pow(nh, uGloss)) * uSpec * specMul * mix(.25, 1., c1); col = mix(col, uLite, clamp(sp, 0., 1.));
   if (uRefl > 0.) { vec3 R = reflect(-V, N); float b = R.y + .18 * vn(vR.xy * 9.) + .1 * R.x, k = smoothstep(.17, .20, b) * (1. - smoothstep(.31, .35, b)) + .45 * smoothstep(.39, .41, b) * (1. - smoothstep(.45, .47, b)) + .85 * smoothstep(.68, .72, b); k *= specMul * (1. - step(.5, uClay)); col = mix(col, mix(shade * 1.1, uLite, c1 * .8 + .2), k * uRefl); float hz = smoothstep(-.10, -.05, b) * (1. - smoothstep(.015, .06, b)); col = mix(col, mix(deep, shade, .65), hz * uRefl * uHz); float g = (1. - smoothstep(-.2, -.12, b)) * smoothstep(-.62, -.5, b); col = mix(col, deep, g * uRefl * .55); } // bright and dark bands slide over metal
   col += uAmb * (.6 - .4 * N.y) * base * 2.; float fr = pow(1. - nv, 2.6), rm = smoothstep(.28, .40, fr * smoothstep(-.25, .55, dot(N, uRimDir)) * 1.5); col += uRimCol * uRimAmt * uRimK * rk * rm * mix(.35, 1., sh) * (.35 + .65 * base);
   vec3 fd = uFx - vW; float fl = dot(fd, fd); fd = normalize(fd); col += uFxCol * smoothstep(.42, .55, dot(N, fd) * .5 + .5) * 1.2 / (.35 + fl) * (.25 + .75 * base); // light from what they let go
   col += add; float fh = uFormK > .5 && vF < 8. ? min(exp(-vF * 11.) * 1.08, 1.) : 0.; col = mix(col, mix(uFormC, uWhiteC, step(fh, uHot)) * (.8 + .45 * fr * uRimK), clamp(max(uHot, fh), 0., 1.)); // white-hot, and cooling
   if (uHeat > 0.) col = mix(col, vec3(1.7, .82, .30), uHeat * uHeat * smoothstep(.25, .85, vn(vR.xy * 9. + vR.z * 5.) + .35 * uHeat));
   vec3 o = ink(col) + uFlash + uEdge * edge; if (uArm > .5 && uAura.a > .004) { float n = vn(vec2(vR.z * 7. + vR.x * 3., vR.y * 7. - uTime * 1.3)), m = vn(vR.xz * 14. + vec2(uTime * .9, -uTime * 1.7)); o += uAura.rgb * uAura.a * (.06 + .85 * pow(1. - nv, 2.) + .55 * smoothstep(.62, .86, n * .6 + m * .5)); } // power runs through the weapon
   gl_FragColor = vec4(o, alpha);
  }`;
  /* the coat washes away from the hem upwards */
  const COAT = 'if (uDis > 0.) { float cd = vR.y * .42 + fb(vR.xy * vec2(6., 4.) + vR.z * 3.) * .45, ck = uDis * 1.48 - .12; if (cd < ck) discard; add += uDisC * (1. - smoothstep(0., .045, cd - ck)); } ';
  const GROUP = {
    /* plates, gold, gems, blades, leather, skin */
    solid: { funcs: 'uniform float uDis, uNk, uBare; uniform vec3 uDisC;', surf: `occ = mix(uOcc.x, 1., vC.r); base *= mix(uOcc.y, 1., occ);
      if (uK < .5) { }
      else if (uK < 1.5) { base += vec3(.045, 0., .030) * N.x + vec3(-.02, .02, .01) * N.y; base = mix(base, uA, smoothstep(.40, .95, 1. - max(dot(N, V), 0.)) * .65); } /* pearl */
      else if (uK < 2.5) { vec2 sg = gl_FragCoord.xy * uP.x, si = floor(sg / 26.), sf = fract(sg / 26.) - .5, so = (vec2(h2(si), h2(si + 9.)) - .5) * .7; float hh = h2(si + 3.), sd = length(sf - so), tw = .55 + .45 * sin(uTime * 2.2 + hh * 40.), st = step(.62, hh) * (1. - smoothstep(.02, .055 + .05 * h2(si + 5.), sd)) * tw + step(.90, hh) * (1. - smoothstep(0., .05, min(abs(sf.x - so.x) * 7. + abs(sf.y - so.y), abs(sf.y - so.y) * 7. + abs(sf.x - so.x)) - .10)) * tw, nb = fb(sg * .0075 + uTime * .015);
        base = mix(base, vec3(.22, .20, .50), smoothstep(.45, .75, nb) * .55); shade = mix(shade, vec3(.115, .10, .30), smoothstep(.45, .75, nb) * .6); base = mix(base, vec3(.42, .52, .86), smoothstep(.45, .95, 1. - max(dot(N, V), 0.)) * .6); add = vec3(1., .95, .80) * st * (.55 + .45 * occ); } /* night enamel: the plates are cut out of a sky full of stars */
      else if (uK < 3.5) { float gc = smoothstep(.1, .95, vUv.y); base = mix(uA, uB, gc); add = uE * (uP.x + uP.y * gc); } /* a gem */
      else if (uK < 4.5) { float e = (1. - smoothstep(.10, uP.x, vUv.y)) * uP.w, fu = smoothstep(uP.y, uP.y + .025, vUv.y) * (1. - smoothstep(uP.y + .23, uP.y + .255, vUv.y)) * (1. - smoothstep(uP.z, uP.z + .07, vUv.x)) * .87; base = mix(base, uA, e); shade = mix(shade, uA * vec3(.52, .70, .78), e * .8); base = mix(base, uB, fu); shade = mix(shade, uB * vec3(.5, .58, .64), fu); } /* a blade, with its groove */
      else if (uK < 5.5) { add = uE; }
      else if (uK < 6.5) { float sk = max(max(smoothstep(uNk, uNk + .0008, vR.y), uBare * step(uP.x, abs(vR.x))), step(.01, uP.z) * step(uP.z, abs(vR.x))); base = mix(base, uA, sk); shade = mix(shade, uA * uB, sk); deep = mix(deep, uA * uB * .70, sk); specMul = 1. - sk; float gl = (1. - smoothstep(.0012, .0022, abs(vR.y - uNk))) * uP.y; base = mix(base, vec3(.86, .70, .43), gl); shade = mix(shade, vec3(.58, .38, .2), gl); } /* skin where no suit covers it */
      else if (uK < 7.5) { float rp = abs(fract(vUv.y * 70. + vUv.x) - .5); base *= .80 + .35 * smoothstep(.12, .3, rp); } /* rope */
      else if (uK < 8.5) { float q = vUv.y; base = mix(vec3(.11, .47, .56), vec3(.80, 1., .98), smoothstep(.1, 1., q)); shade = base * vec3(.45, .68, .76); deep = shade * .7; float vein = smoothstep(.86, .97, abs(sin(vUv.x * 22. + q * 1.4))); base = mix(base, vec3(.93, 1., 1.), vein * .45 * (1. - q * .4)); add = vec3(.05, .22, .24) * smoothstep(.75, 1., q); } /* a fin */
      else { float q = vUv.x, b = abs(vUv.y - .5) * 2.; base = mix(vec3(.86, .62, .26), vec3(1., .90, .66), smoothstep(.1, 1., q)); shade = base * vec3(.62, .50, .46); deep = shade * .62; float br = abs(fract(q * 13. + b * 1.6) - .5), ln = 1. - smoothstep(.04, .09, br); base *= 1. - .18 * ln * step(.12, b); base = mix(base, vec3(1., .96, .84), (1. - smoothstep(.05, .09, b)) * .7); } /* a metal feather */
      ${COAT}` },
    /* coats, scarves, panels, trousers */
    cloth: { funcs: 'uniform float uDis, uWind; uniform vec3 uDisC;', surf: `occ = mix(uOcc.x, 1., vC.r);
      if (uK < .5) { base *= .95 + .09 * fb(vR.xy * uP.xy); }
      else if (uK < 1.5) { float q = vUv.y, b = abs(vUv.x - .5); base = mix(vec3(.80, .86, .885), vec3(.16, .56, .65), smoothstep(.28, 1., q)); shade = mix(vec3(.55, .67, .77), vec3(.06, .31, .41), smoothstep(.2, 1., q)); deep = shade * .72; float ln = 1. - smoothstep(.006, .012, abs(b - .36)), wv = abs(fract(q * 11. + .30 * sin(vUv.x * 15.7) + .10 * sin(vUv.x * 31.)) - .5), wm = (1. - smoothstep(.035, .07, wv)) * smoothstep(.50, .62, q) * (1. - smoothstep(.93, .98, q)) * step(b, .33), ds = length((vec2(b, q) - vec2(.16, .44)) * vec2(1., 6.)); wm = max(wm * .55, (1. - smoothstep(.06, .075, ds)) * step(.045, ds)); base = mix(base, vec3(.88, .74, .47), max(ln, wm) * .9); shade = mix(shade, vec3(.6, .42, .24), ln * .9); }
      else if (uK < 2.5) { float q = vUv.y, b = abs(vUv.x - .5); base = mix(vec3(.87, .845, .79), vec3(.80, .44, .13), smoothstep(.62, .98, q)); shade = mix(vec3(.62, .57, .66), vec3(.46, .20, .12), smoothstep(.55, .98, q)); deep = shade * .66; float ln = smoothstep(.012, .006, abs(b - .38)); vec2 g = vec2(vUv.x - .5, (q - .72) * 5.2); float st = 1. - smoothstep(0., .03, min(abs(g.x) * 6. + abs(g.y), abs(g.y) * 6. + abs(g.x)) - .20), rg = smoothstep(.022, .010, abs(length(g) - .26)), m = max(ln, max(st, rg)); base = mix(base, vec3(.86, .62, .24), m * .92); shade = mix(shade, vec3(.56, .35, .16), m * .9); }
      else if (uK < 3.5) { float q = vUv.y, b = abs(vUv.x - .5); base = mix(base, vec3(1., .80, .42), smoothstep(.020, .008, abs(b - .40)) * .8); float w = smoothstep(.10, .65, q) * uWind; base = mix(base, vec3(.56, .68, .98), w); shade = mix(shade, vec3(.28, .36, .76), w); deep = mix(deep, vec3(.15, .19, .50), w); add = vec3(.05, .08, .18) * w; }
      else if (uK < 4.5) { if (vC.g < .7) { float q = vUv.y, b = abs(vUv.x - .5), st = max(smoothstep(.845, .850, q) * (1. - smoothstep(.862, .867, q)), smoothstep(.885, .890, q) * (1. - smoothstep(.935, .940, q))); st = max(st, smoothstep(.955, .960, q) * (1. - smoothstep(.966, .971, q))); float zz = step(abs(fract(vUv.x * 6.) - .5) * .045, abs(q - .912) - .004); st = max(st * (q > .88 && q < .945 ? zz : 1.), 0.); base = mix(base, vec3(.14, .17, .30), st); shade = mix(shade, vec3(.075, .09, .18), st); base = mix(base, vec3(.93, .72, .40), smoothstep(.455, .462, b) * .8); } }
      else { float fs = abs(fract(vUv.x * 3. + .12 * sin(vUv.y * 21.)) - .5); base *= 1. - .20 * (1. - smoothstep(.05, .14, fs)); }
      ${COAT}` },
    /* locks of hair: darker roots, lighter tips, one jagged band of shine; the tips light up with the power */
    hair: { funcs: 'uniform float uTip, uMask;', surf: `float id = floor(vC.g * 255. + .5); vec3 vn_ = normalize((viewMatrix * vec4(N, 0.)).xyz);
      if (uK < .5) { float q = vUv.y, st = h1(floor(vUv.x * 6.) + id * 7.), s2 = h1(floor(vUv.x * 13.) + id * 3.); occ = mix(.55, 1., vC.r); base = mix(base * vec3(.86, .80, .78), vec3(.89, .50, .23), smoothstep(.35, 1., q) * .72); base *= .94 + .10 * st; shade *= .94 + .10 * st; float a = vn_.y + .12 * (st - .5) + .05 * (s2 - .5), hl = smoothstep(.45, .465, a) * (1. - smoothstep(.555, .575, a)) * smoothstep(.10, .35, vn_.z) * step(.06, q) * step(q, .72), hs = smoothstep(.395, .405, a) * (1. - smoothstep(.42, .43, a)) * smoothstep(.15, .4, vn_.z); hlt = clamp(hl * .85 + hs * .35, 0., 1.); float lu = abs(fract(vUv.x * 3. + id * .013) - .5), dl = (1. - smoothstep(.03, .10, lu)) * smoothstep(.02, .10, q) * (1. - smoothstep(.45 + .4 * st, .75 + .4 * st, q)) * step(.2, vC.b); base *= 1. - .20 * dl; shade *= 1. - .18 * dl; float t = smoothstep(.66, 1., q + .10 * (st - .5)) * uTip; base = mix(base, vec3(.50, .95, .93), t); shade = mix(shade, vec3(.18, .62, .68), t); add = vec3(.10, .55, .55) * t * t; }
      else if (uK > 1.5) { float q = vC.b; occ = mix(.45, 1., vC.r); if (id > 250.) { float sn = vn(vec2(vUv.x * 150., vUv.y * 34.)), ed = smoothstep(0., .20, vC.b); if (ed < .92 * sn) discard; base = mix(uBase * .72, uBase * .5, smoothstep(.35, .65, sn)); shade = base * .60; deep = base * .40; specMul = 0.; } else {
        base = mix(base * .84, uA, smoothstep(.45, 1., q) * .7); base *= .90 + .2 * h1(id * 3.1); float st = vn(vec2(vUv.x * 9. + id * 3.7, vUv.y * 1.5 + id)), s2 = vn(vec2(vUv.x * 26. + id * 1.3, vUv.y * 2.4 + id)), dl = smoothstep(.60, .66, st) * .75 + smoothstep(.74, .78, s2) * .5; base *= 1. - .20 * dl; shade *= 1. - .22 * dl; float a = vn_.y + .10 * (h1(id * 7.) - .5) + .05 * sin(vUv.x * 20. + id); hlt = clamp(smoothstep(.40, .43, a) * (1. - smoothstep(.58, .62, a)) * (1. - dl * .7) * .70 * smoothstep(.1, .35, vn_.z), 0., 1.);
        if (uP.x > .5 && uP.x < 1.5 && id > 222. && id < 224.) { base = uB; shade = uB * vec3(.62, .64, .76); deep = uB * vec3(.40, .42, .55); } else if (uP.x > 1.5 && uP.x < 2.5) { float t = smoothstep(.70, 1., q); base = mix(base, uB, t * .75); shade = mix(shade, uB * vec3(.74, .58, .60), t * .7); } add = uE * uTip * smoothstep(.80, 1., q) * .35;
        if (uP.x > 2.5 && uP.x < 3.5) { float hf = smoothstep(.004, -.014, vR.x) * uMask; base = mix(base, vec3(.075, .080, .085), hf * .92); shade = mix(shade, vec3(.030, .034, .040), hf * .92); deep = mix(deep, vec3(.014, .016, .02), hf * .92); add = uE * hf * smoothstep(.55, 1., q) * 1.15; } /* one half of it belongs to somebody else */
        else if (uP.x > 3.5 && uP.x < 4.5) { float gt = smoothstep(.035, .075, abs(vR.x)) * .5 * (1. - q); base = mix(base, base * 1.35 + .05, gt); }
        else if (uP.x > 4.5 && uP.x < 5.5) { float tw = abs(fract(vUv.y * 24. + vUv.x * 1.2 + id * .37) - .5), tk = smoothstep(.06, .40, tw), gt = smoothstep(.62, 1., vUv.y) * uTip; base *= .70 + .44 * tk; shade *= .74 + .36 * tk; hlt *= smoothstep(.12, .36, tw); base = mix(base, vec3(.42, .62, .24), gt * .75); shade = mix(shade, vec3(.16, .32, .16), gt * .75); add = uE * gt * .16 * smoothstep(.2, .4, tw); } /* twisted locks that end in green */
        else if (uP.x > 5.5 && uP.x < 6.5) { float ts = step(.86, vC.g * 1.115) * step(vC.g, .95); base = mix(base, vec3(.12, .62, .66), ts * .9); shade = mix(shade, vec3(.05, .32, .42), ts * .9); deep = mix(deep, vec3(.02, .16, .26), ts * .9); } /* one dyed strand */
        else if (uP.x > 6.5 && uP.x < 7.5) { float gt = smoothstep(.55, 1., vUv.y) * uTip; base = mix(base, vec3(.98, .62, .16), gt * .7); shade = mix(shade, vec3(.62, .30, .08), gt * .7); add = uE * gt * .14; } /* tips of amber */
        else if (uP.x > 7.5) { float gt = smoothstep(.10, .95, vUv.y + .25 * (h1(id * 3.7) - .5)) * uTip, gn = vn(vec2(vUv.x * 3. + id, vUv.y * 5. - uTime * 1.3)), gk = smoothstep(.05, .45, gt); vec3 gc = mix(vec3(.95, .16, .03), vec3(1.35, .62, .10), smoothstep(.25, .65, gt + .3 * (gn - .5))); gc = mix(gc, vec3(1.5, 1.15, .50), smoothstep(.72, 1., gt + .25 * (gn - .5))); base = mix(base, gc, gk); shade = mix(shade, gc * .78, gk); deep = mix(deep, gc * .52, gk); add = gc * gk * uTip * .22; } } } /* hair that melts */
      else { float q = vC.b; occ = mix(.45, 1., vC.r); if (id > 250.) { float sn = vn(vec2(vUv.x * 150., vUv.y * 34.)), ed = smoothstep(0., .20, vC.b); if (ed < .92 * sn) discard; base = mix(vec3(.135, .12, .225), vec3(.095, .085, .165), smoothstep(.35, .65, sn)); shade = base * .60; deep = base * .40; specMul = 0.; } else { base = mix(base * .84, vec3(.27, .25, .50), smoothstep(.45, 1., q) * .7); base *= .90 + .2 * h1(id * 3.1); float tw = abs(fract(vUv.y * 17. + vUv.x) - .5), dl = 1. - smoothstep(.06, .16, tw); base *= 1. - .20 * dl; shade *= 1. - .18 * dl; float a = vn_.y + .10 * (h1(id * 7.) - .5); hlt = clamp(smoothstep(.40, .43, a) * (1. - smoothstep(.60, .64, a)) * (1. - dl) * .60 * smoothstep(.1, .35, vn_.z), 0., 1.); float t = smoothstep(.62, 1., q) * uTip; base = mix(base, vec3(1., .84, .46), t); shade = mix(shade, vec3(.80, .48, .16), t); add = vec3(.55, .36, .10) * t * t; } }` },
    /* face and eyes, from two small pictures */
    face: { funcs: 'uniform sampler2D uMap, uMask; uniform vec4 uTR; uniform float uPow, uBrow, uChin;', surf: `vec2 q = clamp(vUv, .003, .997); vec4 tx = texture2D(uMap, q * uTR.xy + uTR.zw), ty = texture2D(uMap, q * uTR.xy + uTR.zw + vec2(uK > .5 && uK < 1.5 ? .5 : 0., 0.)); float mk = texture2D(uMask, q).r;
      if (uK < .5) { rk = smoothstep(.028, .052, abs(vR.x)); shk = smoothstep(uBrow, uBrow + .029, vR.y); vec3 k = tx.rgb * uA; k = mix(k, k * vec3(.80, .76, .86), .55 * vC.b * uP.x); float bn = vn(vR.xy * vec2(520., 300.)), bs = vn(vR.xy * vec2(1100., 160.)), be = smoothstep(.40, .50, vC.g + .34 * (bn - .5)) * uP.x; k = mix(k, mix(uBase, uShade, bs * .8), be * .94); base = k; shade = k * uB; deep = k * uB * .70; float gm = mk * uPow; add = uE * gm * .62; base = mix(base, uE * .5 + .45, gm * .6); }
      else if (uK < 1.5) { tx = mix(tx, ty, uPow); base = tx.rgb * 1.06; shade = deep = tx.rgb * .82; if (tx.a < .4) discard; add = tx.rgb * uPow * (uP.x + uP.y * smoothstep(.6, 1., tx.g)); }
      else if (uK < 2.5) { base = tx.rgb * .98; shade = deep = tx.rgb * vec3(.74, .70, .78); }
      else if (uK < 3.5) { base = shade = deep = vec3(1.06); if (tx.a < .4) discard; }
      else if (uK < 4.5) { base = tx.rgb; shade = deep = tx.rgb * .8; shk = 0.; }
      else if (uK < 5.5) { base = shade = deep = vC.rgb; }
      else { }` },
    /* the Gaoler: black iron with cracks of ember, a torn robe, fire behind bars */
    gaol: { funcs: 'uniform float uCrack, uEm;', surf: `if (uK < .5) { occ = mix(.45, 1., vC.r); base *= .86 + .26 * fb(vR.xy * vec2(26., 40.) + vR.z * 20.); float w1 = web(vR.xy * vec2(11., 9.) + vR.z * 6.), ck = (1. - smoothstep(.012, .045, w1)) * smoothstep(.42, .66, fb(vR.xy * 4. + vR.z * 3.)); add = vec3(1.5, .34, .14) * ck * uCrack; }
      else if (uK < 1.5) { }
      else if (uK < 2.5) { occ = mix(.4, 1., vC.r); float q = vUv.y; base *= .86 + .22 * fb(vec2(vUv.x * 60., vUv.y * 5.)); base = mix(base, vec3(.12, .05, .08), smoothstep(.55, 1., q)); shade = mix(shade, vec3(.06, .025, .045), smoothstep(.55, 1., q)); float ln = abs(fract(vUv.x * 12.) - .5); base = mix(base, vec3(.40, .24, .20), (1. - smoothstep(.02, .035, ln)) * (1. - smoothstep(.5, .75, q)) * .7); }
      else if (uK < 3.5) { float fm = fb(vec2(vR.x * 14.3, vR.y * 11.6 - uTime * 1.5) + vR.z * 8.), g2 = smoothstep(.36, .72, fm + .18 * (1.35 - abs(vR.y / 1.12 - 1.36) * 7.) - .10); base = shade = deep = vec3(.10, .018, .018); add = mix(vec3(.55, .06, .03), vec3(1.5, .62, .20), smoothstep(.35, 1., g2)) * g2 * uEm; }
      else { float f1 = 1. - abs(dot(N, V)), fm = fb(vec2(vUv.x * 3., vUv.y * 4. + uTime * 1.8)); base = shade = deep = vec3(.75, .16, .05) * min(uEm, 1.); add = mix(vec3(1.25, .95, .60), vec3(1., .22, .06), smoothstep(.25, .85, f1 + .5 * (fm - .5))) * (.55 + .55 * uEm) * min(uEm * 1.5, 1.); }` },
  };
  const FR = {}, group = (n, funcs, surf) => { FR[n] = FRAG.replace('FUNCS', funcs).replace('SURF', surf); }; for (const g in GROUP) group(g, GROUP[g].funcs, GROUP[g].surf);
  const LFRAG = `varying float vF; varying vec3 vR; uniform vec3 uCol, uWhiteC; uniform float uHot, uFade, uClay; ${INK}${NOISE} void main() { if (vF < 0.) discard; if (uFade > 0.) { float n = fb(vR.xy * vec2(5., 4.) + vR.z * 3.) * .72 + fb(vR.zy * 11. + 5.) * .28; if (n + (vR.y - .9) * -.12 - uFade < .03) discard; } gl_FragColor = vec4(ink(mix(mix(uCol, vec3(.20, .09, .06), step(.5, uClay)), uWhiteC * .62, uHot)), 1.); }`;
  const none = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })(), far = (() => { const t = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })(); L.uShMap.value = far;

  /* one surface. o: tones and numbers; f: what the whole figure shares */
  function cel(group, f, o = {}) {
    const u = { ...L, uK: v(o.k || 0), uBase: v(pc(o.base || '#cccccc')), uShade: v(pc(o.shade || '#888899')), uDeep: v(pc(o.deep || o.shade || '#666677')), uLite: v(pc(o.lite || '#ffffff')), uInner: v(pc(o.inner || '#334455')), uTwo: v(o.inner ? 1 : 0), uA: v(pc(o.a || [1, 1, 1])), uB: v(pc(o.b || [1, 1, 1])), uE: v(pc(o.e || [0, 0, 0])), uP: v(new T.Vector4(...(o.p || [0, 0, 0, 0]))), uOcc: v(new T.Vector2(...(o.occ || [1, 1]))), uSpec: v(o.spec || 0), uGloss: v(o.gloss || 40), uRefl: v(o.refl || 0), uSoft: v(o.soft || 0.018), uTh: v(o.th || 0.5), uTerm: v(o.term || 0), uRimK: v(o.rim === undefined ? 1 : o.rim), uHz: v(o.hz || 0), uSh: v(o.shadow === undefined ? 1 : o.shadow), uZoff: v(o.zoff || 0), uArm: v(o.arm ? 1 : 0), uFormK: v(o.form ? 1 : 0), uPush: v(o.push || 0.05), ...f, uHot: o.arm ? f.uHotW : f.uHotB, uAura: f.uAura, uDis: o.coat ? f.uDis : v(0) };
    if (o.map) { u.uMap = v(o.map); u.uMask = v(o.mask || none); u.uTR = v(new T.Vector4(...(o.tr || [1, 1, 0, 0]))); }
    const m = new T.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FR[group], side: o.inner || o.side ? T.DoubleSide : T.FrontSide }); if (o.clear) { m.transparent = true; m.depthWrite = false; } m.userData.spare = () => new T.MeshBasicMaterial({ color: C(o.base || '#cccccc'), transparent: !!o.clear, opacity: o.clear ? 0.4 : 1 }); return m;
  }
  const line = (f, c, w = 1, o = {}) => { const m = new T.ShaderMaterial({ uniforms: { ...L, ...f, uCol: v(pc(c)), uLine: v(w), uFormK: v(o.form ? 1 : 0), uPush: v(o.push || 0.05), uZoff: v(0), uHot: o.arm ? f.uHotW : f.uHotB }, vertexShader: VERT, fragmentShader: LFRAG, side: T.BackSide, defines: { OUTLINE: '' } }); m.userData.spare = () => new T.MeshBasicMaterial({ color: C(c), side: T.BackSide }); return m; };

  /* ---- what each of the three is painted with ---- */
  const GEMC = { k: 3, a: [.10, .62, .74], b: [.62, 1, 1], e: [.10, .55, .60], p: [.5, .8, 0, 0], spec: 1, gloss: 60 }, GEMG = { k: 3, a: [.96, .62, .18], b: [1, .97, .80], e: [.62, .42, .12], p: [.45, .9, 0, 0], spec: 1, gloss: 60 };
  const EYES = (I, bright) => ({ iris: ['face', { k: 1, map: I.eyes, tr: [.5, .6667, 0, 0], p: bright, shadow: .5, zoff: .0006, rim: 0 }], eyewhite: ['face', { k: 2, map: I.eyes, tr: [.5, .3333, 0, .6667], shadow: .6, rim: 0 }], eyelight: ['face', { k: 3, map: I.eyes, tr: [.25, .3333, .5, .6667], shadow: 0, zoff: .0015, rim: 0 }], mouth: ['face', { k: 4, map: I.eyes, tr: [.25, .3333, .75, .6667], rim: 0 }], lash: ['face', { k: 5, map: I.eyes, shadow: 0, zoff: .0029, side: 1, rim: 0 }] });
  const PAINT = {
    tamsin: I => {
      const metal = { occ: [0, .86] }, gold = { base: '#d9b06c', shade: '#976634', deep: '#55331b', lite: '#fff0cc', spec: 1, gloss: 26, refl: .6, occ: [.6, 1] }, suit = { base: '#1c6477', shade: '#0e4051', deep: '#072a38', lite: '#7fd6de', spec: .35, gloss: 34, refl: .10, occ: [0, 1] }, pearl = { k: 1, base: '#b4c6d0', shade: '#688ba5', deep: '#325873', lite: '#f4fafb', inner: '#4f7a92', a: [.62, .86, .92], spec: .85, gloss: 50, refl: .62, hz: .55, ...metal };
      return {
        body: ['solid', { ...suit, k: 6, a: [.80, .555, .40], b: [.70, .50, .50], p: [.60, 1, 0, 0] }], suit: ['solid', suit], suit2: ['solid', { base: '#15485a', shade: '#0a2e3d', deep: '#051c28', lite: '#6fc3cf', inner: '#0c2c3a', spec: .4, gloss: 30, refl: .12, occ: [0, 1] }],
        pearl: ['solid', pearl], teal: ['solid', { base: '#2a8b9e', shade: '#125468', deep: '#083547', lite: '#d6fbff', inner: '#174a5b', spec: .85, gloss: 44, refl: .60, hz: .4, ...metal }], gold: ['solid', gold], gem: ['solid', GEMC], fin: ['solid', { k: 8, lite: '#ffffff', spec: .6, gloss: 40, side: 1 }], cloth: ['cloth', { k: 1, inner: '#1f7486', occ: [.75, 1] }],
        hair: ['hair', { k: 0, base: '#b9532a', shade: '#7c2e20', deep: '#471a1a', lite: '#ffcfa0', th: .46, soft: .014, side: 1, rim: .8 }],
        W_pearl: ['solid', { ...pearl, k: 0, occ: [1, 1] }], W_gold: ['solid', { ...gold, occ: [1, 1] }], W_teal: ['solid', { base: '#1f7387', shade: '#0f4b5e', deep: '#072f3e', lite: '#d6fbff', spec: .8, gloss: 40, refl: .5 }], W_grip: ['solid', { base: '#6b3a26', shade: '#40201a', deep: '#281211', lite: '#d99a6c', spec: .25, gloss: 20 }], W_gem: ['solid', GEMC], W_blade: ['solid', { k: 4, base: '#b9ccd4', shade: '#6f93aa', deep: '#355a76', lite: '#ffffff', a: [.70, .93, .95], b: [.17, .50, .60], p: [.30, .40, .80, .8], spec: .9, gloss: 60, refl: .75, hz: .7 }], W_edge: ['solid', { k: 5, base: '#bff6f4', shade: '#8fe6ea', deep: '#62c6d2', shadow: 0, e: [.25, .62, .62] }],
        coat: ['cloth', { k: 0, p: [60, 90, 0, 0], base: '#5f6f80', shade: '#38465a', deep: '#222c3d', lite: '#cfe0e8', inner: '#a5502c', spec: .12, gloss: 14, occ: [.45, 1] }], lining: ['solid', { base: '#c0602f', shade: '#823824', deep: '#4f211a', lite: '#ffd0a0', inner: '#6e3423', spec: .2, gloss: 18, occ: [.6, 1] }], brass: ['solid', { base: '#c99a4e', shade: '#83592a', deep: '#4a2f17', lite: '#ffeec2', inner: '#5d4122', spec: 1, gloss: 30, refl: .6, hz: .4, occ: [.6, 1] }], leather: ['solid', { base: '#4a332c', shade: '#2c1e1d', deep: '#191214', lite: '#d8a888', inner: '#2c1e1d', spec: .55, gloss: 26, refl: .18, occ: [.5, 1] }], leather2: ['solid', { base: '#2b2224', shade: '#191416', deep: '#0f0c0e' }], rope: ['solid', { k: 7, base: '#c9ad7c', shade: '#8b6f48', deep: '#574329' }], scarf: ['solid', { base: '#1f8796', shade: '#0f5264', deep: '#083443', lite: '#bff4f4', spec: .15, gloss: 16, occ: [.55, 1] }],
        face: ['face', { k: 0, map: I.face, a: [1, 1, 1], b: [.70, .50, .50], th: .42, soft: .010, term: .55, lite: '#ffe2c4', rim: .7 }], brow: ['face', { k: 6, map: I.eyes, base: '#7c3417', shade: '#5c2412', deep: '#5c2412', shadow: 0, zoff: .0025, side: 1, rim: 0 }], ...EYES(I, [.40, .22, 0, 0]),
      };
    },
    orin: I => {
      const metal = { occ: [0, .80] }, night = { k: 2, base: '#1f2754', shade: '#101432', deep: '#080a1e', lite: '#cfdcff', inner: '#171c42', spec: .7, gloss: 50, refl: .34, hz: .5, p: [1, 0, 0, 0], ...metal }, ivory = { k: 0, base: '#d8d2c6', shade: '#9a90a6', deep: '#5b5478', lite: '#fffaf0', inner: '#6a6480', spec: .85, gloss: 50, refl: .55, hz: .5, occ: [0, .86] }, gold = { base: '#dba44a', shade: '#955f28', deep: '#51301a', lite: '#fff3cf', inner: '#51301a', spec: 1, gloss: 26, refl: .6, hz: .35, occ: [.6, 1] }, suit = { base: '#2d2c40', shade: '#1a192b', deep: '#0d0c1a', lite: '#9aa6d8', spec: .3, gloss: 30, refl: .08, occ: [0, 1] };
      return {
        body: ['solid', { ...suit, k: 6, a: [.500, .294, .184], b: [.60, .43, .47], p: [.655, 0, 0, 0] }], suit: ['solid', suit], suit2: ['solid', { base: '#24233a', shade: '#141326', deep: '#0a0916', lite: '#8f9cd0', inner: '#12111f', spec: .4, gloss: 30, refl: .12, occ: [0, 1] }],
        night: ['solid', night], ivory: ['solid', ivory], gold: ['solid', gold], ring: ['solid', gold], gem: ['solid', GEMG], plume: ['solid', { k: 9, lite: '#fff6d8', side: 1, spec: .8, gloss: 30, refl: .35, hz: .4 }], cloth: ['cloth', { k: 2, inner: '#b0702a', occ: [.75, 1] }], ribbon: ['cloth', { k: 3, base: '#e08a2c', shade: '#9c4a1c', deep: '#5a2614', lite: '#ffe6b0', inner: '#7a3a12', spec: .2, gloss: 16 }],
        hair: ['hair', { k: 1, base: '#2a2750', shade: '#17152f', deep: '#0b0a19', lite: '#aab4ee', th: .47, soft: .016, side: 1, rim: .9 }],
        W_night: ['solid', night], W_gold: ['solid', gold], W_ivory: ['solid', ivory], W_grip: ['solid', { base: '#6b3a26', shade: '#40201a', deep: '#281211', lite: '#d99a6c', spec: .25, gloss: 20 }], W_gem: ['solid', GEMG], W_blade: ['solid', { k: 4, base: '#dfe3ee', shade: '#8f98bf', deep: '#4d5688', lite: '#ffffff', a: [1, .93, .74], b: [.16, .19, .40], p: [.32, .42, .72, .7], spec: .9, gloss: 60, refl: .7, hz: .7 }], W_edge: ['solid', { k: 5, base: '#fff2c4', shade: '#ffe08c', deep: '#e8b04c', shadow: 0, e: [.55, .42, .16] }],
        jacket: ['cloth', { k: 0, p: [70, 100, 0, 0], base: '#2a3150', shade: '#181d36', deep: '#0d1022', lite: '#b9c8ee', inner: '#b0702a', spec: .12, gloss: 14, occ: [.45, 1] }], lining: ['solid', { base: '#cf8230', shade: '#8b4c1e', deep: '#512813', lite: '#ffe0a8', inner: '#7a4418', spec: .2, gloss: 18, occ: [.6, 1] }], sash: ['cloth', { k: 5, base: '#d98d34', shade: '#96531f', deep: '#582c14', lite: '#ffe3ae', inner: '#6d3813', spec: .2, gloss: 16, occ: [.5, 1] }], brass: ['solid', { base: '#c99a4e', shade: '#83592a', deep: '#4a2f17', lite: '#ffeec2', inner: '#4a2f17', spec: 1, gloss: 30, refl: .6, hz: .4, occ: [.6, 1] }], leather: ['solid', { base: '#53392e', shade: '#31211f', deep: '#1b1315', lite: '#dcae88', inner: '#231a1c', spec: .5, gloss: 24, refl: .16, occ: [.5, 1] }], leather2: ['solid', { base: '#2b2224', shade: '#191416', deep: '#0f0c0e' }], trouser: ['cloth', { k: 0, p: [60, 60, 0, 0], base: '#5a5566', shade: '#36324a', deep: '#201d30', lite: '#cfd0e4', inner: '#22202c', spec: .06, gloss: 10, occ: [.42, 1] }], scarf: ['cloth', { k: 4, base: '#dd8a30', shade: '#9a4a1e', deep: '#582615', lite: '#ffe6b0', inner: '#7a3a12', spec: .15, gloss: 14, occ: [.5, 1] }],
        face: ['face', { k: 0, map: I.face, mask: I.mask, a: [.885, .835, .815], b: [.60, .43, .47], p: [1, 0, 0, 0], base: '#1b162a', shade: '#332a4a', e: [1.05, .72, .30], th: .42, soft: .010, term: .40, lite: '#e8b98c', rim: .7 }], ...EYES(I, [.10, .22, 0, 0]),
      };
    },
    gaoler: () => { const iron = (b, s, d) => ({ k: 0, base: b, shade: s, deep: d, lite: '#b9c4d8', inner: '#0c0c12', spec: .8, gloss: 34, refl: .34, hz: .45 }); return {
      E_iron: ['gaol', iron('#34384a', '#1a1c29', '#0b0c14')], E_iron2: ['gaol', iron('#4b4f63', '#262938', '#11121c')], E_edge: ['gaol', { k: 1, base: '#8d7f78', shade: '#4d4247', deep: '#261f26', lite: '#ffe9d2', spec: 1, gloss: 26, refl: .5, hz: .35 }], E_under: ['gaol', { k: 1, base: '#1a1820', shade: '#0e0d14', deep: '#07070b', lite: '#6b7086', spec: .2, gloss: 14 }],
      E_cloth: ['gaol', { k: 2, base: '#5a1722', shade: '#2d0b17', deep: '#14050c', lite: '#e88a78', inner: '#1c0810', spec: .08, gloss: 10 }], E_glow: ['gaol', { k: 3, base: '#200608', shadow: 0, rim: 0 }], E_ember: ['gaol', { k: 4, base: '#ff9a4a', shadow: 0, rim: 0 }] }; },
  };
  const LINES = {
    tamsin: { body: ['#04202b', .9], suit: ['#04202b', .9], suit2: ['#04202b', .9], pearl: ['#1c4256', 1.15], teal: ['#05242f', 1.1], gold: ['#4a2a14', .8], gem: ['#063748', .7], fin: ['#0b4a5b', .9], cloth: ['#1c4256', 1.1], face: ['#4a1f16', 1], hair: ['#3a1210', 1.05], W_pearl: ['#1c4256', 1], W_blade: ['#143446', 1.1], W_gold: ['#4a2a14', .7], W_teal: ['#04202b', .9], W_grip: ['#23100e', .6], coat: ['#141c28', 1.1], lining: ['#3a1210', .9], brass: ['#3a220f', .8], leather: ['#120b0c', .9], leather2: ['#0a0708', .8], scarf: ['#04242f', .9], rope: ['#3a2914', .6] },
    orin: { body: ['#0b0a1c', .9], suit: ['#0b0a1c', .9], suit2: ['#0b0a1c', .9], night: ['#0a0c22', 1.15], ivory: ['#2c2644', 1.1], gold: ['#4a2610', .8], gem: ['#5a2c0c', .7], plume: ['#4a2610', .9], cloth: ['#2c2644', 1.1], ribbon: ['#4a1e0c', 1], face: ['#2c120e', 1], hair: ['#08071a', 1], ring: ['#3a1c0c', .8], W_night: ['#0a0c22', 1], W_blade: ['#1c2048', 1.1], W_gold: ['#4a2610', .7], W_ivory: ['#2c2644', .9], W_grip: ['#23100e', .6], jacket: ['#0a0e20', 1.1], lining: ['#42200c', .9], sash: ['#42200c', .9], brass: ['#3a220f', .8], leather: ['#120b0c', .9], leather2: ['#0a0708', .8], trouser: ['#141220', 1], scarf: ['#4a1e0c', 1] },
    gaoler: { E_iron: ['#050509', 1.2], E_iron2: ['#050509', 1.1], E_edge: ['#0d0808', .7], E_cloth: ['#0a0207', 1.2], E_under: ['#050509', .8] },
  };
  /* numbers for the figure as a whole. nk: where the skin of the neck begins, in armour and in everyday clothes */
  const LOOK = {
    tamsin: { nk: [1.4748, 1.4748], up: .066, brow: 1.572, hot: [1.12, 1.42, 1.40], form: [1.05, 1.36, 1.34], dis: [.45, 1.05, 1.05], push: .085, suit: [['#1c6477', '#0e4051', '#072a38'], ['#27384c', '#172434', '#0d1622']], calm: .30, tips: .25 },
    orin: { nk: [1.578, 1.545], up: .037, brow: 1.700, hot: [1.42, 1.28, 1.04], form: [1.34, 1.02, .50], dis: [1.05, .82, .45], push: .030, suit: [['#2d2c40', '#1a192b', '#0d0c1a'], ['#d6cfc0', '#97899c', '#5c5270']], calm: 0, tips: .10 },
    gaoler: { nk: [9, 9], up: .035, brow: 9, hot: [1.45, 1.10, .62], form: [1.4, 1, .5], dis: [1.1, .6, .3], push: .03, calm: 0, tips: 0 },
  };

  /* ---- a file becomes shapes, pictures and motions ---- */
  function shape(d) {
    const g = new T.BufferGeometry(), n = d.n, q = new Uint16Array(d.pos), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = q[i] / 65535 * d.ps[i % 3] + d.po[i % 3]; g.setAttribute('position', new T.BufferAttribute(p, 3));
    const nr = new Int8Array(n * 4); if (d.nor) { const o = new Int8Array(d.nor); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) nr[i * 4 + c] = o[i * 3 + c]; } else nr.fill(64); g.setAttribute('normal', new T.BufferAttribute(nr, 4, true));
    const uv = new Float32Array(n * 2); if (d.uv) { const o = new Uint16Array(d.uv); for (let i = 0; i < n * 2; i++) uv[i] = o[i] / 65535 * d.us[i % 2] + d.uo[i % 2]; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(d.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(d.sw), 4, true)); g.setAttribute('color', new T.BufferAttribute(d.col ? new Uint8Array(d.col) : new Uint8Array(n * 4).fill(255), 4, true)); g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(d.idx) : new Uint16Array(d.idx), 1));
    if (d.morph) { g.morphAttributes.position = d.morph.map(m => { const o = new Float32Array(n * 3); if (m.i) { const I = new Uint16Array(m.i), D = new Int16Array(m.d); for (let k = 0; k < I.length; k++) for (let c = 0; c < 3; c++) o[I[k] * 3 + c] = D[k * 3 + c] * m.k; } const a = new T.BufferAttribute(o, 3); a.name = m.name; return a; }); g.morphTargetsRelative = true; }
    g.boundingSphere = new T.Sphere(V3(0, 1, 0), 3); return g;
  }
  async function asset(j, base) {
    const a = { id: j.id, drawn: true, bones: j.bones, anim: j.anim, chains: j.chains, help: j.help, wear: j.wear, clips: {}, info: j.info, geo: {}, wide: {}, morphs: [], order: {}, parts: {} };
    for (const k in j.parts) { if (Bite.due()) await Bite.rest(); const d = j.parts[k], g = a.geo[k] = shape(d); if (d.far) { const w = a.wide[k] = new T.BufferGeometry(); for (const n in g.attributes) w.setAttribute(n, g.attributes[n]); Object.assign(w.morphAttributes, g.morphAttributes); w.morphTargetsRelative = g.morphTargetsRelative; w.boundingSphere = g.boundingSphere; w.setIndex(new T.BufferAttribute(d.n > 65535 ? new Uint32Array(d.far) : new Uint16Array(d.far), 1)); }  a.parts[k] = d.wear; if (d.morph) a.order[k] = d.morph.map(m => m.name); }
    for (const [n, c] of Object.entries(j.clips)) { if (Bite.due()) await Bite.rest(); a.clips[n] = Rig3D.ready({ ...c, q: new Int16Array(c.q), p: new Float32Array(c.p), x2: null }); }
    if (Load.sizes[j.id + '.webp'] || j.parts.face) { [a.map, a.sheet, a.mask] = await Promise.all([Pics.make(base, j.id + '.webp'), Pics.make(base, j.id + '_s.webp'), Load.sizes[j.id + '_c.webp'] ? Pics.make(base, j.id + '_c.webp') : null]); }
    return a;
  }

  /* ---- one figure ---- */
  function make(a) {
    const K = LOOK[a.id], f = { uFlash: v(rgb(0, 0, 0)), uGlow: v(1), uFade: v(0), uEdge: v(V3(6, 2.6, .8)), uAura: v(new T.Vector4(0, 0, 0, 0)), uWep: v(new T.Vector4(-9, -9, -9, -9)), uClay: v(0), uHeat: v(0), uJaw: v(0), uLip: v(new T.Vector2(-99, 0)), uForm: v(9), uDis: v(0), uDisC: v(rgb(...K.dis)), uHotB: v(0), uHotW: v(0), uWhiteC: v(rgb(...K.hot)), uFormC: v(rgb(...K.form)), uPow: v(K.calm), uTip: v(K.tips), uWind: v(0.15), uEm: v(1), uCrack: v(0.35), uBare: v(0), uNk: v(K.nk[0] + K.up), uBrow: v(K.brow + K.up), uChin: v(0), uLit: v(K.lit === undefined ? 1 : K.lit), uUpY: v(K.up), uMask: v(0), uBars: v(5), uInk: v(0), uBig: v(K.big || 1) };
    const bones = a.bones.map(b => { const o = new T.Bone(); o.name = b.n; return o; }), root = new T.Group(), by = {}; a.bones.forEach((b, i) => { const p = b.p < 0 ? null : a.bones[b.p]; bones[i].position.set(b.h[0] - (p ? p.h[0] : 0), b.h[1] - (p ? p.h[1] : 0), b.h[2] - (p ? p.h[2] : 0)); (p ? bones[b.p] : root).add(bones[i]); by[b.n] = bones[i]; }); root.updateMatrixWorld(true);
    const sk = new T.Skeleton(bones), meshes = {}, lines = {}, whole = {}, paint = PAINT[a.id]({ face: a.map, eyes: a.sheet, mask: a.mask }), LN = LINES[a.id] || {}, inf = {}, bind = (g, m, k) => { const s = new T.SkinnedMesh(g, m); s.bind(sk, new T.Matrix4()); s.frustumCulled = false; s.userData.figure = whole; whole[k] = s; root.add(s); return s; };
    for (const k in a.geo) {
      if (k.startsWith('shade')) { const m = bind(a.geo[k], new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }), k); m.renderOrder = -9; m.castShadow = true; meshes[k] = m; continue; }
      const P = paint[k]; if (!P) continue; const w = a.parts[k], o = { ...P[1], arm: w === 'weapon' || (a.id === 'gaoler' && k === 'E_edge'), form: w === 'arm', coat: w === 'day', push: K.push }, m = bind(a.geo[k], cel(P[0], f, o), k); meshes[k] = m; m.receiveShadow = false; if (o.clear) m.renderOrder = 5; if (a.order[k]) { inf[k] = m.morphTargetInfluences = a.order[k].map(() => 0); }
      if (LN[k]) { const l = bind(a.geo[k], line(f, LN[k][0], LN[k][1], o), k + '_line'); lines[k] = l; if (inf[k]) l.morphTargetInfluences = inf[k]; }
    }
    const I = { asset: a, root, bones, by, meshes, lines, u: f, rest: bones.map(b => b.position.clone()), drawn: true, inf, worn: 0, armed: 1, help: a.help.map(([h, b, k]) => [bones[h], bones[b], k]) }; Rig3D.live.add(I);
    /* k 1: everyday clothes, 0: armour. In between the coat washes away */
    const day = a.wear.day, arm = a.wear.arm, tone = K.suit && K.suit.map(s => s.map(pc)), near0 = Object.keys(meshes).filter(k => !k.startsWith('shade') && !/^(iris|eyewhite|eyelight|lash|brow|mouth|gem|W_edge|W_gem|face|E_glow|E_ember|gold|brass|rope|ring|cf|We|Wv|gl|an|lv)$/.test(k) && !(paint[k] && paint[k][1].clear));
    I.wearing = k => { if (!tone || k === I.worn) return; I.worn = k; const under = Math.min(1, Math.max(0, (k - 0.55) / 0.40)); /* what is worn underneath has changed before the coat is gone */ f.uDis.value = 1 - k; for (const n of day) { if (meshes[n]) meshes[n].visible = k > 0.001; if (lines[n]) lines[n].visible = k > 0.995; } for (const n of ['body', 'suit']) { const u = meshes[n].material.uniforms; ['uBase', 'uShade', 'uDeep'].forEach((q, i) => u[q].value.copy(tone[0][i]).lerp(tone[1][i], under)); } f.uBare.value = k > 0.5 ? 1 : 0; f.uNk.value = K.nk[k > 0.5 ? 1 : 0] + K.up; for (const n of arm) { if (meshes[n]) meshes[n].visible = k <= 0.995; if (lines[n]) lines[n].visible = k <= 0.995; } if (K.hood) { if (meshes.hair) meshes.hair.visible = k > 0.5; if (lines.hair) lines.hair.visible = k > 0.5; } if (K.worn) K.worn(I, k); };
    /* the weapon: s 0 gone, 1 there; it grows out of the grip */
    I.weapon = (s, long = 1) => { const b = by.prop; if (!b || a.id === 'gaoler') return; if (s !== I.armed || long !== I.reach) { I.armed = s; I.reach = long; b.scale.set(Math.max(s, 1e-4), Math.max(s, 1e-4), Math.max(s * long, 1e-4)); for (const k in meshes) if (k.startsWith('W_')) { meshes[k].visible = s > 0.01; if (lines[k]) lines[k].visible = s > 0.01; } } };
    I.cast = near => { for (const k in meshes) { if (k === 'shade') meshes[k].castShadow = !near && (I.worn < 0.5 || !meshes.shade2); else if (k === 'shade2') meshes[k].castShadow = !near && I.worn >= 0.5; else meshes[k].castShadow = near && meshes[k].visible && near0.includes(k) && (f.uForm.value > 1.1 || !arm.includes(k)); } }; // a plate that has not come yet throws no shadow
    /* close by, every edge; from across the field a third of the triangles do */
    I.fine = true; I.detail = fine => { if (fine === I.fine) return; I.fine = fine; for (const k in a.wide) { const g = fine ? a.geo[k] : a.wide[k]; if (meshes[k]) meshes[k].geometry = g; if (lines[k]) lines[k].geometry = g; } };
    /* the face: d is a list of { shape: how much } */
    I.face = d => { for (const k in inf) { const O = a.order[k], q = inf[k]; for (let i = 0; i < O.length; i++) q[i] = d[O[i]] || 0; } if (meshes.eyelight) meshes.eyelight.visible = (d.EYE_Close || 0) < 0.5; };
    I.free = () => { for (const k in lines) lines[k].material.dispose(); };
    if (tone) { I.worn = -1; I.wearing(0); } return I;
  }

  /* ---- the light, as a painter would set it: from the front and above on the lens' own left, and an edge from behind ---- */
  const X = V3(), Y = V3(), Z = V3(), Q = V3(), white = rgb(1, 1, 1), tmpC = rgb(1, 1, 1);
  function light(st) {
    if (!st.sun) return; const c = st.cam.matrixWorld.elements, S = st.sun.shadow, n = st.night ? st.night.k : 0, wb = st.look.wb || [1, 1, 1], ex = st.r.toneMappingExposure || st.look.ex || 1; X.set(c[0], c[1], c[2]); Y.set(c[4], c[5], c[6]); Z.set(c[8], c[9], c[10]).normalize(); Q.copy(st.sun.position).sub(st.sun.target.position).normalize(); L.uSunD.value.copy(Q); const side = Q.dot(X) >= 0 ? 1 : -1;
    L.uKey.value.copy(Z).multiplyScalar(0.72).addScaledVector(X, 0.48 * side).addScaledVector(Y, 0.42); L.uKey.value.y += 0.30; L.uKey.value.normalize(); L.uRimDir.value.copy(Z).multiplyScalar(-0.88).addScaledVector(X, -0.42 * side).addScaledVector(Y, 0.36).normalize();
    /* the colour of the sky lies on them, but lightly: paint keeps its own colours */ const paint = q => { const m = Math.max(q.r, q.g, q.b, 1e-3); return tmpC.setRGB(Math.pow(q.r / m, 0.4545), Math.pow(q.g / m, 0.4545), Math.pow(q.b / m, 0.4545)); }; paint(st.sun.color); L.uKeyCol.value.copy(white).lerp(tmpC, 0.35 * (1 - n)).multiplyScalar(1 - 0.05 * n); const w = st.night && n > 0.3 ? st.night.rimC : st.rim.color; paint(w); L.uRimCol.value.copy(tmpC).lerp(white, 0.10); L.uRimAmt.value = 0.95 + 0.35 * n; L.uAmb.value.copy(tmpC).multiplyScalar(0.05 + 0.02 * n); L.uShTint.value.copy(white).lerp(tmpC, 0.16);
    let b = null; for (const l of st.lamps) if (l.intensity > 0.3 && (!b || l.intensity > b.intensity)) b = l; if (b) { L.uFx.value.copy(b.position); paint(b.color); L.uFxCol.value.copy(tmpC).multiplyScalar(Math.min(0.42, b.intensity * 0.022)); } else L.uFxCol.value.setRGB(0, 0, 0);
    if (S.map && S.map.texture) { L.uShMap.value = S.map.texture; L.uShM.value.copy(S.matrix); L.uShOn.value = 1; } else { L.uShMap.value = far; L.uShOn.value = 0; } L.uPaint.value.set(0.6 / ex / wb[0], 0.6 / ex / wb[1], 0.6 / ex / wb[2]); L.uTall.value = st.post && st.quality.post ? st.post.main.height : st.h * (st.dens || 1);
  }

  /* ---- the face says what the others say with other muscles ---- */
  function mimic(a, goal, dt, t) {
    const I = a.I, F = a.face, k = 1 - Math.exp(-dt * 14); if (!a.asset.order.face) { const w = goal.shout || 0; a.ember = (a.ember || 1) + ((goal.angry ? 1.25 : 1) + 0.5 * w - (goal.pain ? 0.45 : 0) - (a.ember || 1)) * k; I.u.uEm.value = a.ember * (a.dim === undefined ? 1 : a.dim) * (1 + 0.05 * Math.sin(t * 7 + a.seed)); return; }
    a.blink -= dt; let b = 0; if (goal.shout) a.blink = Math.max(a.blink, 0.4); if (a.blink < 0.14) { b = Math.sin(clamp((0.14 - a.blink) / 0.16) * Math.PI); if (a.blink < -0.02) a.blink = rnd(1.8, 5.5); } for (const n of ['angry', 'pain', 'shout', 'smile']) F[n] = (F[n] || 0) + ((goal[n] || 0) - (F[n] || 0)) * k; F.blink = Math.max(b, goal.blink || 0, (F.pain || 0) * 0.45);
    const S = a.shut === undefined ? 0 : a.shut; I.face({ EYE_Close: Math.max(Math.min(1, F.blink), S), BRW_Angry: 0.95 * Math.max(F.angry, F.pain * 0.6), EYE_Angry: 0.45 * F.angry, MTH_Angry: 0.75 * F.pain + 0.22 * F.angry * (1 - F.shout), MTH_A: 0.62 * F.shout * (1 - 0.6 * F.pain), MTH_Joy: 0.5 * F.smile, EYE_Spread: 0.25 * F.shout });
  }
  return { asset, make, light, mimic, L, INK, NOISE, pc, cel, line, LOOK, PAINT, LINES, EYES, COAT, group };
})();
