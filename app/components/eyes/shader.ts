export const vertexShader = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

/*
 * The face is a height field. Each pixel is lit from its surface normal, and
 * that light sets the thickness of an engraved line, the way banknote portraits
 * are cut. The lines are bent around the eyelids, so they travel with a blink.
 *
 * Units: 1.0 is half the width of one eye. x is mirrored around the nose.
 */
export const fragmentShader = `
#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uUnit;
uniform float uLine;
uniform float uTime;
uniform vec2 uOpen;
uniform vec2 uGaze;
uniform float uPupil;
uniform vec2 uBrow;
uniform float uStacked;
uniform float uTilt;
uniform float uDawn;
uniform float uFadeX;
uniform sampler2D uWords;
uniform float uCut;

// Distance from the nose to the middle of each eye.
const float SEP = 1.64;
const float TAU = 6.2831853;

const vec3 GROUND = vec3(0.022, 0.058, 0.049);
const vec3 LINE_LO = vec3(0.18, 0.36, 0.31);
const vec3 LINE_HI = vec3(0.86, 0.95, 0.88);
const vec3 GOLD = vec3(1.0, 0.68, 0.22);
const vec3 IRIS = vec3(0.64, 0.37, 0.15);

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }

float upperLid(float x, float o) {
  float a = max(0.0, 1.0 - x * x);
  float skew = 1.0 - 0.05 * x;
  return mix(-0.15 * a, 0.385 * pow(a, 0.74) * skew, o);
}
float lowerLid(float x, float o) {
  float a = max(0.0, 1.0 - x * x);
  return -mix(0.15, 0.185, o) * pow(a, mix(1.0, 0.86, o)) * (1.0 + 0.12 * x);
}
// Kept in step with browLine in Eyes.tsx, which sets the links along it.
float browLine(float x) {
  float d = x - 0.25;
  return 1.10 - (d < 0.0 ? 0.09 : 0.15) * d * d;
}

float blob(vec2 d, vec2 s) { d /= s; return exp(-dot(d, d)); }

// The mouth at rest: where the lips meet, and their outer edges.
float mouthLine(float x) {
  return -2.40 + 0.035 * exp(-x * x / 0.03) - 0.022 * exp(-pow(abs(x) - 0.32, 2.0) / 0.05) + 0.03 * x * x;
}
float lipTop(float x) {
  float k = max(0.0, 1.0 - x * x / 1.10);
  return mouthLine(x) + 0.23 * pow(k, 0.9) - 0.05 * exp(-x * x / 0.018);
}
float lipBottom(float x) {
  float k = max(0.0, 1.0 - x * x / 0.96);
  return mouthLine(x) - 0.31 * pow(k, 0.75);
}

float lowerFace(vec2 p, float ax) {
  // Tip, wings and nostrils
  float h = 0.15 * blob(vec2(p.x, p.y + 1.40), vec2(0.44, 0.34));
  h += 0.22 * blob(vec2(ax - 0.66, p.y + 1.52), vec2(0.25, 0.25));
  h -= 0.06 * blob(vec2(ax - 1.02, p.y + 1.50), vec2(0.20, 0.34));
  h -= 0.12 * blob(vec2(ax - 0.42, p.y + 1.74), vec2(0.20, 0.09));
  // Groove above the lip, then the lips themselves
  h += 0.20 * blob(vec2(p.x, p.y + 2.38), vec2(1.15, 0.62));
  h -= 0.055 * exp(-p.x * p.x / 0.012) * smoothstep(-1.78, -1.92, p.y) * smoothstep(-2.24, -2.12, p.y);
  float m = p.y - mouthLine(p.x);
  h += 0.10 * exp(-pow((m - 0.11) / 0.10, 2.0)) * smoothstep(1.08, 0.70, ax);
  h += 0.15 * exp(-pow((m + 0.17) / 0.13, 2.0)) * smoothstep(1.00, 0.50, ax);
  h -= 0.035 * exp(-pow(m / 0.06, 2.0)) * smoothstep(1.16, 0.98, ax);
  h -= 0.05 * blob(vec2(ax - 1.16, p.y + 2.38), vec2(0.16, 0.18));
  h -= 0.12 * blob(vec2(p.x, p.y + 2.88), vec2(0.70, 0.15));
  // Lower cheeks and chin
  h += 0.34 * blob(vec2(ax - 1.85, p.y + 2.15), vec2(0.95, 1.05));
  h += 0.26 * blob(vec2(p.x, p.y + 3.30), vec2(0.70, 0.42));
  return h;
}

float height(vec2 p, float o) {
  float ax = sqrt(p.x * p.x + 0.02);
  vec2 e = vec2(ax - SEP, p.y - 0.045 * (ax - SEP));
  float h = -0.05 * ax * ax;
  h += 0.52 * exp(-ax * ax / 0.23) * smoothstep(1.0, -1.3, p.y) * smoothstep(-2.25, -1.40, p.y);
  h += 0.20 * exp(-ax * ax / 0.5);
  h += 0.40 * exp(-(e.x * e.x * 1.15 + e.y * e.y * 2.6));
  h -= 0.19 * exp(-(pow(ax - 0.80, 2.0) * 7.0 + pow(p.y - 0.32, 2.0) * 5.0));
  float b = p.y - browLine(e.x) + 0.10;
  h += 0.24 * exp(-b * b / 0.07) * exp(-e.x * e.x * 0.35);
  h += 0.34 * exp(-(pow(ax - 1.75, 2.0) * 0.7 + pow(p.y + 1.25, 2.0) * 1.7));
  h += 0.60 * lowerFace(p, ax);
  float inEye = smoothstep(1.2, 0.75, abs(e.x));
  float c = e.y - upperLid(e.x, o) - mix(0.42, 0.27, o) * (0.75 + 0.25 * inEye);
  h -= 0.075 * exp(-c * c / 0.0035) * inEye;
  float u = e.y - lowerLid(e.x, o) + 0.19 + 0.05 * e.x;
  h -= 0.045 * exp(-u * u / 0.006) * inEye;
  return h;
}

// The words cut into the cheeks, one on each side of the nose. They lie on the
// surface: along the engraved lines, and narrower where the face turns away.
// Red is the letter, green its sloping edge, blue the skin around it.
vec3 word(vec2 p, float h) {
  float across = 4.2 * asin(min(abs(p.x) / 4.2, 1.0)) - 1.97;
  vec2 q = vec2(sign(p.x) * across, (p.y - 0.42 * h + 0.90) * 4.0) / (1.0 + 0.18 * uStacked);
  vec2 uv = vec2(0.5 + 0.5 * q.x, (p.x < 0.0 ? 0.75 : 0.25) + 0.25 * q.y);
  float inside = smoothstep(1.0, 0.94, abs(q.x)) * smoothstep(1.0, 0.8, abs(q.y));
  // Cut from the first letter to the last.
  float cut = smoothstep(0.0, 0.5, uCut * 1.5 - 0.5 - 0.5 * q.x);
  return texture2D(uWords, uv).rgb * inside * cut;
}

// Bows the whole head about the neck. Finds the point of the upright face that
// lands on screen position s once the head is turned down by uTilt.
vec2 bow(vec2 s, float o) {
  float c = cos(uTilt);
  float k = sin(uTilt);
  vec2 q = s;
  for (int i = 0; i < 6; i++) {
    float z = 0.7 * height(q, o) + 1.9 * sqrt(max(0.04, 1.0 - q.y * q.y / 20.0 - q.x * q.x / 15.0));
    float nearer = z * c + q.y * k - z;
    float scale = 1.0 - nearer / 9.0;
    q = mix(q, vec2(s.x * scale, (s.y * scale + z * k) / c), 0.75);
  }
  return q;
}

// 1 on the engraved line, 0 between lines. w is the line's share of the gap.
float engrave(float phase, float w) {
  float t = abs(fract(phase) - 0.5) * 2.0;
  float aa = fwidth(phase) * 1.6;
  return (1.0 - smoothstep(w - aa, w + aa, t)) * smoothstep(0.0, 0.1, w);
}

float rosette(float r, float a, float mid, float amp, float n, float rot, float px) {
  float sum = 0.0;
  for (int i = 0; i < 6; i++) {
    float ph = a * n + float(i) * TAU / 6.0 + rot;
    float slope = amp * n * cos(ph) / max(r, 0.1);
    float d = abs(r - mid - amp * sin(ph)) / sqrt(1.0 + slope * slope);
    sum += 1.0 - smoothstep(px * 0.35, px * 1.15, d);
  }
  return min(sum, 1.25);
}

void main() {
  vec2 p = (gl_FragCoord.xy - uCenter) / uUnit;
  float side = p.x < 0.0 ? -1.0 : 1.0;
  float o = mix(uOpen.x, uOpen.y, smoothstep(-0.4, 0.4, p.x));

  if (abs(uTilt) > 0.001) p = bow(p, o);

  // Turning the head: near surfaces slide further than far ones.
  vec2 turn = uGaze * vec2(0.13, 0.08);
  p -= turn * height(p, o);
  side = p.x < 0.0 ? -1.0 : 1.0;
  o = mix(uOpen.x, uOpen.y, smoothstep(-0.4, 0.4, p.x));

  float ax = sqrt(p.x * p.x + 0.02);
  vec2 e = vec2(ax - SEP, p.y - 0.045 * (ax - SEP));
  float yu = upperLid(e.x, o);
  float yl = lowerLid(e.x, o);

  // Surface light
  float s = 0.012;
  float h0 = height(p, o);
  float hx = height(p + vec2(s, 0.0), o) - h0;
  float hy = height(p + vec2(0.0, s), o) - h0;
  vec3 n = normalize(vec3(-hx, -hy, s * 0.62));
  n = vec3(n.x, n.y * cos(uTilt) - n.z * sin(uTilt), n.y * sin(uTilt) + n.z * cos(uTilt));
  vec3 L = normalize(vec3(-0.42 + uGaze.x * 0.55, 0.52 + uGaze.y * 0.35, 0.72));
  float lit = pow(clamp(dot(n, L), 0.0, 1.0), 1.7);

  // The letters sink into the lit cheek and stand out of the shaded one.
  float sunk = step(p.x, 0.0);
  vec3 cut = word(p, h0);
  float relief = mix(0.030, -0.030, sunk);
  float wx = hx + relief * (word(p + vec2(s, 0.0), h0 + hx).g - cut.g);
  float wy = hy + relief * (word(p + vec2(0.0, s), h0 + hy).g - cut.g);
  vec3 wn = normalize(vec3(-wx, -wy, s * 0.62));
  float edge = pow(clamp(dot(wn, L), 0.0, 1.0), 1.7) - lit;

  // Lines follow the lids close to the eye and straighten further out.
  float bell = exp(-1.5 * e.x * e.x);
  float du = max(e.y - yu, 0.0);
  float dl = max(yl - e.y, 0.0);
  float v = p.y;
  // Past the corners the two sides meet, so blend them instead of leaving a seam.
  float seam = mix(0.004, 0.34, smoothstep(0.72, 1.0, abs(e.x)));
  v += mix(0.22 * bell * exp(-dl * 1.8),
           -mix(-0.15, 0.385, o) * bell * exp(-du * 1.5),
           smoothstep(-seam, seam, e.y - 0.5 * (yu + yl)));
  v -= 0.42 * h0;

  // Below the eyes the outline closes into an oval: cheek, jaw, chin.
  float low = smoothstep(-0.2, -1.4, p.y);
  float outline = uFadeX * (1.0 - length(vec2(ax / uFadeX, min(p.y + 0.2, 0.0) / 3.75)));
  float oval = smoothstep(0.0, mix(1.1, 0.42, low), outline);
  float fade = oval
             * smoothstep(1.62, 1.05, p.y)
;
  float lifted = mix(uBrow.x, uBrow.y, smoothstep(-0.4, 0.4, p.x)) * 0.10;
  float by = (p.y - browLine(e.x) - lifted) / (0.15 + 0.03 * uStacked);
  float shade = exp(-by * by * by * by) * smoothstep(-1.45, -0.95, e.x) * smoothstep(1.65, 1.2, e.x);
  float tone = lit * fade * (1.0 - 0.80 * shade);
  // Hollows and lips
  tone += low * fade * (0.10 + 0.20 * smoothstep(0.0, 1.3, outline));
  tone += fade * (0.38 * blob(vec2(p.x, p.y + 1.64), vec2(0.27, 0.22)) + 0.36 * blob(vec2(ax - 0.74, p.y + 1.62), vec2(0.17, 0.20)));
  tone *= 1.0 - 0.95 * blob(vec2(ax - 0.42, p.y + 1.765 - 0.20 * (ax - 0.42)), vec2(0.19, 0.075));
  float lips = smoothstep(0.02, -0.02, p.y - lipTop(p.x)) * smoothstep(-0.02, 0.02, p.y - lipBottom(p.x)) * step(ax, 1.08);
  float m = p.y - mouthLine(p.x);
  float full = 0.13 + 0.26 * smoothstep(0.0, 0.22, m) * step(0.0, m)
             + 0.42 * blob(vec2(p.x + 0.10 - uGaze.x * 0.15, m + 0.16), vec2(0.55, 0.075));
  tone = mix(tone, (full + 0.22 * lit) * fade, lips * 0.88);
  // A lit edge above the upper lip, and the shadow the lower lip casts.
  tone += 0.22 * fade * exp(-pow((p.y - lipTop(p.x) - 0.035) / 0.03, 2.0)) * smoothstep(1.0, 0.6, ax);
  tone *= 1.0 - 0.55 * blob(vec2(p.x, p.y - lipBottom(0.0) + 0.09), vec2(0.62, 0.08));
  tone *= 1.0 - 0.94 * exp(-pow(m / 0.026, 2.0)) * smoothstep(1.16, 1.0, ax);
  // The upper lid sits in the shade of the brow.
  tone *= 1.0 - 0.34 * smoothstep(0.31, 0.24, e.y - yu) * smoothstep(0.0, 0.03, e.y - yu) * smoothstep(1.15, 0.8, abs(e.x));
  // The jaw turns into shade where the name and the text lie over it on wide screens.
  // It starts closer to the nose on the right, where the slogan reaches further in.
  float reachIn = 0.3 * step(0.0, p.x);
  float under = (1.0 - uStacked) * smoothstep(-1.15, -1.6, p.y) * smoothstep(1.05 - reachIn, 1.55 - 1.4 * reachIn, ax);
  tone = mix(tone, min(tone, 0.20 + 0.22 * tone), under);
  // Settle the skin around a word, so that each letter has the same contrast.
  tone = mix(tone, mix(min(tone, 0.17), max(tone, 0.68), sunk), smoothstep(0.0, 0.42, cut.b) * fade);
  tone = clamp(tone + edge * 0.9 * fade * (1.0 - cut.r), 0.0, 1.1);
  float ink = engrave(v * uUnit / uLine, tone * 0.86);
  // A second, slanted cut only where the light is strongest.
  ink = max(ink, 0.55 * engrave((v + p.x * 0.55) * uUnit / uLine, (tone - 0.62) * 0.7));
  vec3 col = GROUND + mix(LINE_LO, LINE_HI, smoothstep(0.1, 0.85, tone)) * ink;
  // Inside the letters the lines run on, half a step lower.
  float face = clamp(mix(0.95, 0.13, sunk) + edge * 0.6, 0.0, 1.0) * fade;
  float inlay = engrave(v * uUnit / uLine + 0.5, face * 0.9);
  // On small faces a letter is only a few lines tall, so it is filled in.
  inlay = mix(inlay, (1.0 - sunk) * fade, 0.8 * smoothstep(34.0, 20.0, uUnit / uLine));
  col = mix(col, GROUND + mix(LINE_LO, LINE_HI, smoothstep(0.1, 0.85, face)) * inlay, cut.r);

  // Eye opening
  float px = 1.0 / uUnit;
  float open = smoothstep(-px, px, yu - e.y) * smoothstep(-px, px, e.y - yl) * step(abs(e.x), 1.0);
  if (open > 0.0) {
    vec2 c = vec2(side * uGaze.x * 0.30, 0.095 + uGaze.y * 0.11);
    vec2 q = e - c;
    float R = 0.375;
    float r = length(q) / R;
    float a = atan(q.y, q.x * side);
    float lidShade = smoothstep(0.0, 0.26, yu - e.y);

    float ball = (0.80 - 0.62 * e.x * e.x) * mix(0.25, 1.0, lidShade);
    float sv = (e.y - 0.09) * (1.0 + 0.55 * e.x * e.x);
    vec3 eye = GROUND * 0.7 + mix(LINE_LO, LINE_HI, ball) * engrave(sv * uUnit / (uLine * 0.72), ball * 0.8);

    float pr = 0.37 + uPupil * 0.13;
    float rp = 1.0 / (R * uUnit);
    float band = (r - pr) / (1.0 - pr);
    float g = 0.0;
    g += rosette(band, a, 0.66, 0.24, 8.0, uTime * 0.12, rp * 1.6);
    g += 0.8 * rosette(band, a, 0.30, 0.22, 5.0, -uTime * 0.16, rp * 1.6);
    float caustic = 0.55 + 0.75 * smoothstep(0.25, -0.9, dot(normalize(q + 1e-4), L.xy)) * smoothstep(0.2, 0.8, r);
    vec3 iris = IRIS * vec3(0.24, 0.16, 0.11) * (0.5 + caustic) + IRIS * g * 0.92 * caustic * mix(0.35, 1.0, lidShade);
    iris += IRIS * 0.8 * smoothstep(rp * 1.8, 0.0, abs(r - pr - 0.02));
    iris *= 1.0 - 0.92 * smoothstep(0.90, 0.99, r);
    iris = mix(vec3(0.004, 0.012, 0.010), iris, smoothstep(pr - rp, pr + rp, r));
    eye = mix(eye, iris, smoothstep(1.0 + rp, 1.0 - rp, r));

    // What the eye is looking at: an editor, reflected in the cornea.
    vec2 m = vec2(q.x * side, q.y) - vec2(-0.105, 0.105) + uGaze * vec2(0.05, 0.03);
    m.y -= m.x * 0.16;
    m.x *= 1.0 + m.y * 0.9;
    vec2 box = abs(m) - vec2(0.105, 0.076);
    float glass = smoothstep(px, -px, max(box.x, box.y));
    float rows = (m.y + 0.076) / 0.0217 - floor(uTime * 0.8) ;
    float row = floor(rows);
    float along = (m.x + 0.09) / 0.18;
    float indent = 0.12 * floor(hash(row) * 3.0);
    float len = indent + 0.25 + 0.5 * hash(row + 3.3);
    float code = step(indent, along) * step(along, len) * smoothstep(0.25, 0.4, abs(fract(rows) - 0.5) < 0.24 ? 1.0 : 0.0);
    vec3 glow = mix(vec3(0.20, 0.42, 0.38), mix(LINE_HI, GOLD, step(0.72, hash(row + 7.7))), code);
    eye = mix(eye, glow, glass * 0.92 * smoothstep(1.0, 0.92, r));
    float spark = smoothstep(0.034, 0.022, length(vec2(q.x * side, q.y) - vec2(0.13, -0.13)));
    eye += LINE_HI * spark * 0.5;

    eye *= mix(0.35, 1.0, smoothstep(0.0, 0.10, yu - e.y));
    float wet = smoothstep(0.020, 0.0, abs(e.y - yl - 0.022));
    eye += LINE_HI * wet * 0.35 * smoothstep(1.0, 0.6, abs(e.x));
    col = mix(col, eye, open);
  }

  // Lid rims and lashes, cut back to the dark ground.
  float inX = smoothstep(1.04, 0.96, abs(e.x));
  float rim = smoothstep(0.034, 0.016, abs(e.y - yu - 0.008)) * inX;
  float lift = mix(-1.0, 1.0, smoothstep(0.12, 0.55, o));
  float dd = (e.y - yu) * (lift < 0.0 ? -1.0 : 1.0);
  float lx = e.x - dd * (0.45 * e.x + 0.10) - dd * dd * (1.9 * e.x + 0.7);
  float cell = lx * 15.0 + 0.32 * sin(lx * 31.0);
  float id = floor(cell);
  float reach = 0.24 * abs(lift) * (0.42 + 0.58 * smoothstep(-0.9, 0.75, lx)) * (0.55 + 0.45 * hash(id));
  float thick = 0.34 * (1.0 - dd / max(reach, 0.001));
  float lash = step(0.0, dd) * step(dd, reach) * step(abs(lx), 0.98)
             * smoothstep(thick + 0.08, thick - 0.08, abs(fract(cell) - 0.5));
  float dn = yl - e.y;
  float lx2 = e.x - dn * (0.9 * e.x + 0.2);
  float cell2 = lx2 * 13.0 + 0.3 * sin(lx2 * 23.0);
  float reach2 = 0.10 * o * (0.5 + 0.5 * hash(floor(cell2) + 5.0));
  float lash2 = step(0.0, dn) * step(dn, reach2) * step(abs(lx2), 0.9)
              * smoothstep(0.32, 0.18, abs(fract(cell2) - 0.5) + 0.22 * dn / max(reach2, 0.001));
  col = mix(col, GROUND * 0.45, max(max(rim, lash), lash2 * 0.85));

  gl_FragColor = vec4(col * uDawn, 1.0);
}
`;
