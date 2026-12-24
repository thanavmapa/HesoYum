// shaders.js
// Small programs for the graphics card. They shape and colour the petals, stems, light and background.
'use strict';

// ───────────── shaders ─────────────
function program(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n);
  }
  return { p, u };
}
// screen pixels, y down, z towards you
const SPACE = `uniform vec2 size;
  vec2 flat2(vec3 p){ vec2 c = size * .5; return c + (p.xy - c) / (1. - p.z / (size.y * 3.4)); }
  vec4 clip(vec2 s, float z){ return vec4(s.x / size.x * 2. - 1., 1. - s.y / size.y * 2., -z / (size.y * 1.6), 1); }`;
// a = flower base + size, b = the way the flower looks + how open it is, c = the way this petal points + random number
const FLOWER = `layout(location=0) in vec2 g; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec4 c;
  vec3 Z, R, T;
  void frame(){ Z = b.xyz; R = c.xyz; T = cross(Z, R); }`;

const petalProg = program(`${SPACE} ${FLOWER} uniform float time; out vec3 P; out vec2 q; flat out float seed;
  void main(){
    frame();
    float s = g.x, v = g.y, o = b.w, e = smoothstep(0., 1., o), r = fract(c.w * 7.31);
    float L = a.w * mix(.82, 1., e) * mix(.9, 1.1, r);
    float th0 = mix(.02, .72 + .16 * sin(c.w * 9.), e), k = mix(.03, 1.25 + .5 * sin(c.w * 5.), pow(o, .75));
    k += .05 * sin(time * 1.3 + c.w * 6.) * o;                                   // the petals breathe a little
    float th = th0 + k * s;
    float x = (cos(th0) - cos(th)) / k, z = (sin(th) - sin(th0)) / k;
    float body = pow(max(sin(3.1416 * pow(s, .82)), 0.), .85);
    float bulge = .1 * L * body * (1. - e) * (1. - e * .4);
    float hw = mix(.066 * L * body, L * (.125 * body + .012 * (1. - s)), smoothstep(0., .55, o));
    vec3 out3 = R * cos(th) - Z * sin(th);
    float curl = mix(.42, .3, e), wave = sin(s * 19. + c.w * 11. + step(0., v) * 2.1) * smoothstep(.12, .6, s) * smoothstep(0., .3, o);
    P = a.xyz + (R * x + Z * z) * L + out3 * (bulge - v * v * hw * curl + wave * abs(v) * hw * .4)
      + T * (v * hw * (1. + wave * .17) + sin(s * 8. + c.w * 13.) * s * s * .045 * L * smoothstep(0., .4, o));
    q = vec2(s, v); seed = c.w;
    gl_Position = clip(flat2(P), P.z);
  }`, `
  in vec3 P; in vec2 q; flat in float seed; out vec4 o; uniform vec3 red;
  void main(){
    vec3 n = normalize(cross(dFdx(P), dFdy(P))); if (n.z < 0.) n = -n;
    float d = max(dot(n, normalize(vec3(-.35, -.7, .75))), 0.), s = q.x, v = abs(q.y);
    float lit = .66 + .46 * d;
    vec3 col = red * lit;
    col *= 1. + .1 * sin(q.y * 26. + seed) * smoothstep(1., .3, v);               // fine lines along the petal
    vec3 pink = mix(red, vec3(1., .72, .82), .62);
    col = mix(col, pink, smoothstep(.13, .0, v) * smoothstep(.85, .1, s) * .75);    // light middle line
    col = mix(col, vec3(1., .86, .9), smoothstep(.16, .0, s) * .7);                // pale heart
    col = mix(col, red * .42, smoothstep(.8, 1., s) * .75);                        // dark tip
    col += vec3(1., .5, .6) * pow(d, 9.) * .13;
    o = vec4(col, 1);
  }`);

const threadProg = program(`${SPACE} ${FLOWER} uniform float time; out vec2 q;
  vec3 at(float s){
    float r = fract(c.w * 5.17), o = smoothstep(.36, .95, b.w), L = a.w * mix(1.3, 1.85, r) * o;
    float th0 = mix(.45, 1.12 + .28 * sin(c.w * 8.), o), k = -.75 - .4 * r, th = th0 + k * s;
    vec3 p = (R * (cos(th0) - cos(th)) + Z * (sin(th) - sin(th0))) / k * L;
    p.y -= s * s * L * .13;
    p.x += sin(time * 1.1 + c.w * 9.) * s * s * L * .018;
    return a.xyz + p;
  }
  void main(){
    frame();
    float s = g.x; vec3 p = at(s);
    vec2 A = flat2(at(s - .02)), B = flat2(at(s + .02)), d = normalize(B - A + vec2(1e-4));
    float tip = smoothstep(.945, .965, s) * smoothstep(1.004, .985, s);
    float w = max(a.w * .0095 * (1.15 - .5 * s), .75) + a.w * .017 * tip;
    w *= smoothstep(.36, .42, b.w);
    q = vec2(s, g.y);
    gl_Position = clip(flat2(p) + vec2(-d.y, d.x) * w * g.y, p.z);
  }`, `
  in vec2 q; out vec4 o; uniform vec3 red;
  void main(){ vec3 col = mix(mix(vec3(1., .7, .76), red * 1.05, smoothstep(0., .22, q.x)), vec3(1., .62, .3), smoothstep(.94, .96, q.x));
    o = vec4(col * (1.05 - .25 * abs(q.y)), 1); }`);

const stemProg = program(`${SPACE} layout(location=0) in vec4 a; layout(location=1) in float b; out float x, lit;
  void main(){ gl_Position = clip(a.xy, a.z); x = a.w; lit = b; }`,
  `in float x, lit; out vec4 o; uniform vec3 green; void main(){ o = vec4(green * lit * (1.08 - .3 * x * x), 1); }`);

const FULL = `out vec2 uv; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; uv = q; gl_Position = vec4(q * 2. - 1., 0, 1); }`;
const blurProg = program(FULL, `in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 d;
  void main(){ o = texture(t, uv) * .227 + (texture(t, uv + d * 1.385) + texture(t, uv - d * 1.385)) * .316 + (texture(t, uv + d * 3.231) + texture(t, uv - d * 3.231)) * .0703; }`);
// the looks: 0 normal, 1 lights off, 2 line drawing, 3 black water. A new look spreads softly from the snapping hand.
const LOOK = `uniform vec2 size, spot; uniform float from, to, age, time;
  const float SHORE = .79;                                       // where the water begins
  vec2 place(vec2 s){ return s * vec2(size.x / size.y, 1.); }
  float ring(vec2 s){ float k = clamp(age / 1.15, 0., 1.); return (1. - pow(1. - k, 2.2)) * (size.x / size.y + 1.2) - distance(place(s), place(spot)); }
  float inside(vec2 s){ return age > 1.15 ? 1. : smoothstep(-.02, .3, ring(s)); }
  float is(float n, vec2 s){ return mix(from == n ? 1. : 0., to == n ? 1. : 0., inside(s)); }
  float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  vec2 mirrored(vec2 s){                                         // a point in the water -> the point it reflects
    float d = s.y - SHORE, k = d / (1. - SHORE);
    float w = sin(d * 260. / (1. + k * 3.) - time * 1.5 + sin(s.x * 7. + time * .5) * 1.4) + .5 * sin(d * 420. / (1. + k * 3.) + s.x * 11. - time * 2.1);
    return vec2(s.x + w * (.0012 + .0065 * k), SHORE - d * 1.75 + w * .003 * k);
  }`;
const backProg = program(FULL, `in vec2 uv; out vec4 o; uniform sampler2D cam, glow, fine, wide; uniform vec4 crop; uniform float hasCam; ${LOOK}
  vec3 look(sampler2D t, vec2 s){
    vec3 room = mix(vec3(.30, .05, .10), vec3(.09, .02, .045), length((s - vec2(.4, .35)) * vec2(1., .8)));
    return mix(room, texture(t, crop.xy + vec2(1. - s.x, s.y) * crop.zw).rgb, hasCam);
  }
  vec3 slope(vec2 s, float e){                                   // x, y: which way the picture gets brighter; z: how much
    vec2 u = e / size; vec2 g = vec2(lum(look(fine, s + vec2(u.x, 0.))) - lum(look(fine, s - vec2(u.x, 0.))), lum(look(fine, s + vec2(0., u.y))) - lum(look(fine, s - vec2(0., u.y))));
    return vec3(g, length(g));
  }
  vec3 drawing(vec2 s, vec3 light){                              // you, drawn on black with thin lines of light
    float e = size.y / 640.; vec3 g = slope(s, e); vec2 n = g.xy / max(g.z, 1e-4) * e * 1.7 / size;
    float thin = clamp((2. * g.z - slope(s + n, e).z - slope(s - n, e).z) / max(g.z, .004) * 1.5, 0., 1.);
    float ink = thin * smoothstep(.014, .085, g.z), l = lum(look(cam, s));
    return ink * (vec3(.95, .9, .84) + light * vec3(1.6, .1, .15)) + g.z * vec3(.5, .48, .5) * .5 + l * l * vec3(.15, .145, .165) + light * (.1 + l * .3);
  }
  vec3 dusk(vec2 s, vec3 light){                                 // low, cold film light
    vec3 c = look(cam, s); float l = lum(c);
    c = mix(vec3(l), c, .4); c = c * c * (1.4 - .4 * c);
    return c * mix(vec3(.3, .42, .5), vec3(.62, .58, .54), l) * .8 + c * light * 1.1 + light * .16;
  }
  void main(){
    vec2 s = vec2(uv.x, 1. - uv.y); vec3 c = look(cam, s);
    vec4 g = texture(glow, uv); vec3 w = texture(wide, uv).rgb;
    float edge = smoothstep(.35, 1.05, length((s - .5) * vec2(1.25, 1.15)) * 1.3);
    vec3 plain = mix(c, g.rgb / max(g.a, .001), g.a * .3);                         // soft red light around the flowers
    float a = is(1., s), b = is(2., s), d = is(3., s);
    vec3 col = plain * max(1. - a - b - d, 0.);
    if (a > 0.) col += a * (mix(vec3(lum(c)), c, .45) * vec3(.2, .25, .45) * (1. - edge * .5) + c * w * 1.5 + g.rgb * .55 + w * .22);
    if (b > 0.) col += b * (drawing(s, w) + g.rgb * .3 + vec3(.012, .011, .014)) * (1. - edge * .6);
    if (d > 0.) {
      vec3 q;
      if (s.y < SHORE) q = dusk(s, w) + g.rgb * .3;
      else {
        vec2 m = mirrored(s); float k = (s.y - SHORE) / (1. - SHORE);
        q = dusk(m, texture(wide, vec2(m.x, 1. - m.y)).rgb) * vec3(.5, .56, .62) * (1. - k * .6) + texture(glow, vec2(m.x, 1. - m.y)).rgb * .3 * (1. - k * .5);
        q += vec3(.5, .56, .6) * exp(-(s.y - SHORE) * size.y * .5) * .22;          // a thin line of light on the shore
      }
      col += d * q * (1. - edge * .55);
    }
    float grain = hash(floor(gl_FragCoord.xy) + fract(time * 7.13) * 91.) - .5;
    o = vec4(col + grain * .05 * (a + b + d), 1);
  }`);
const copyProg = program(FULL, `in vec2 uv; out vec4 o; uniform sampler2D t; ${LOOK}
  void main(){
    vec4 f = texture(t, uv); vec2 s = vec2(uv.x, 1. - uv.y); float a = is(1., s), b = is(2., s), d = is(3., s);
    f.rgb = mix(f.rgb, f.rgb * 1.12 + f.rgb * f.rgb * .35, a); f.rgb = mix(f.rgb, f.rgb * 1.04, b);
    f.rgb = mix(f.rgb, f.rgb * vec3(.9, .82, .86) + f.rgb * f.rgb * .15, d);
    if (d > 0. && s.y > SHORE) {                                 // the flowers in the water
      vec2 m = mirrored(s); float k = (s.y - SHORE) / (1. - SHORE);
      f = mix(f, texture(t, vec2(m.x, 1. - m.y)) * vec4(vec3(.62, .55, .6), .85) * (1. - k * .55), d);
    }
    o = f;
  }`);
// light that is added on top: the snap, and slow embers in the dark
const lightProg = program(FULL, `in vec2 uv; out vec4 o; ${LOOK}
  float embers(vec2 p, float n, float soft, float many){
    vec2 g = floor(p * n), f = fract(p * n) - .5; float h = hash(g), k = hash(g + 7.7);
    return step(1. - many, h) * pow(.5 + .5 * sin(time * (.5 + k * 1.3) + h * 40.), 2.) * smoothstep(soft, 0., length(f - (vec2(k, fract(k * 57.3)) - .5) * .6));
  }
  void main(){
    vec2 s = vec2(uv.x, 1. - uv.y), p = place(s); vec3 c = vec3(0);
    float dark = is(1., s) + is(3., s) * .6 * step(s.y, SHORE) + is(2., s) * .35, sway = sin(time * .3 + p.y * 3.) * .03;
    if (dark > 0.) c += dark * vec3(1., .42, .2) * (embers(p + vec2(sway, time * .022), 9., .045, .3) * .8 + embers(p + vec2(-sway, time * .035) + 5., 15., .06, .2) * .5);
    if (age < 1.6) {                                             // the snap: a small spark, fine rays, one hair-thin ring
      vec2 v = p - place(spot); float q = length(v), an = atan(v.y, v.x), r = ring(s), fade = exp(-age * 4.2);
      float rays = pow(.5 + .5 * sin(an * 23. + sin(an * 7.) * 3.), 14.) + .7 * pow(.5 + .5 * sin(an * 37. + 2. + sin(an * 5.) * 4.), 20.);
      c += vec3(1., .9, .78) * (exp(-q * q * 900.) * 1.3 + exp(-q * 16.) * .45) * fade;
      c += vec3(1., .72, .5) * rays * exp(-q * (3.4 + age * 3.)) * smoothstep(.0, .05, q) * exp(-age * 5.) * .3;
      float soft = max(1. - age / 1.15, 0.);
      c += vec3(1., .86, .72) * smoothstep(2.4 / size.y, .4 / size.y, abs(r)) * soft * .75 + vec3(1., .35, .25) * exp(-abs(r) * 42.) * soft * .16;
    }
    o = vec4(c, 0);
  }`);
const bitProg = program(`uniform vec2 size; layout(location=0) in vec4 a; layout(location=1) in vec4 b; out vec4 col; out float turn, kind;
  void main(){ gl_Position = vec4(a.x / size.x * 2. - 1., 1. - a.y / size.y * 2., 0, 1); gl_PointSize = abs(a.z); kind = a.z < 0. ? 1. : 0.; turn = a.w; col = b; }`,
  `in vec4 col; in float turn, kind; out vec4 o;
  void main(){
    vec2 p = gl_PointCoord * 2. - 1.;
    if (kind > .5) { float d = length(p); o = vec4(col.rgb * (exp(-d * d * 7.) + exp(-d * d * 60.)) * smoothstep(1., .5, d) * col.a, 0); return; }
    p = vec2(p.x * cos(turn) - p.y * sin(turn), p.x * sin(turn) + p.y * cos(turn));
    p.y /= .22 + .2 * abs(sin(turn * 1.7));                                        // petals tumble as they fall
    float w = 1. - p.x * p.x, d = abs(p.y) - w * w * .95 - .02, al = smoothstep(.12, -.12, d) * step(abs(p.x), .98) * col.a;
    o = vec4(col.rgb * (.72 + .4 * smoothstep(.5, .0, abs(p.y)) - .25 * p.x) * al, al);
  }`);
const inkProg = program(`uniform vec2 size; uniform vec4 box; out vec2 uv; void main(){ uv = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 p = (box.xy + uv * box.zw) / size; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1); }`,
  `in vec2 uv; out vec4 o; uniform sampler2D t; uniform float al; void main(){ o = texture(t, uv) * al; }`);
const markProg = program(`uniform vec2 size; layout(location=0) in vec4 a; layout(location=1) in float b; out vec2 q; out float al;
  void main(){ gl_Position = vec4(a.x / size.x * 2. - 1., 1. - a.y / size.y * 2., 0, 1); q = a.zw; al = b; }`,
  `in vec2 q; in float al; out vec4 o; void main(){ float d = length(q), w = fwidth(d); o = vec4(smoothstep(1., 1. - max(w * 1.5, .1), d) * al); }`);
