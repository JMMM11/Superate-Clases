/* Supérate Classes · Nimbus UI Waterline by guglielmogiannattasio.it · Prism Silk Footer */
import{a as z,b as ct,d as ut,e as O}from"./campus-react.js?v=a7e67b2629c8";var Ge=z(ut());var p=z(ct()),e=z(O()),Ye={prism:{paperTop:"#eef2fa",paperLow:"#fae4e6",glow:"#f7c9d6",ink:"#111116",muted:"#4d4d58",line:"rgba(17, 17, 22, 0.16)",chip:"rgba(255, 255, 255, 0.55)",heart:"#2a2a31",silk:["#ff3f86","#ff6236","#d9cf6a","#5a63f0","#a98cf4"],dark:!1},opal:{paperTop:"#eef6f6",paperLow:"#e3eef8",glow:"#cfe6f2",ink:"#0f1a1f",muted:"#4a5a63",line:"rgba(15, 26, 31, 0.15)",chip:"rgba(255, 255, 255, 0.55)",heart:"#1f6f8b",silk:["#18c2b0","#3f86ff","#b58cff","#ffb0cc","#9ff0c8"],dark:!1},ember:{paperTop:"#fbf4ec",paperLow:"#fbe2d2",glow:"#f9c7a8",ink:"#1d120c",muted:"#5e4a3e",line:"rgba(29, 18, 12, 0.16)",chip:"rgba(255, 255, 255, 0.5)",heart:"#d6452f",silk:["#ff4a2a","#ffae2b","#ff2f86","#7b3cff","#ff7d5a"],dark:!1},nocturne:{paperTop:"#08080d",paperLow:"#150c1b",glow:"#3a1532",ink:"#f4f2f8",muted:"#a3a0b2",line:"rgba(244, 242, 248, 0.14)",chip:"rgba(255, 255, 255, 0.05)",heart:"#ff5d8f",silk:["#ff3f86","#ff6236","#d9cf6a","#5a63f0","#a98cf4"],dark:!0}},mt=[{title:"Product",links:[{label:"Features"},{label:"Integrations"},{label:"Pricing"},{label:"Changelog",badge:"New"},{label:"Roadmap"},{label:"Security"}]},{title:"Company",links:[{label:"About Us"},{label:"Careers",badge:"Hiring"},{label:"Press Kit"},{label:"Partners"},{label:"Contact"}]},{title:"Resources",links:[{label:"Blog"},{label:"Documentation"},{label:"API Reference"},{label:"Help Center"},{label:"Community"},{label:"Tutorials"},{label:"Webinars"}]},{title:"Legal",links:[{label:"Privacy Policy"},{label:"Terms of Service"},{label:"Cookie Policy"},{label:"Compliance"},{label:"Sitemap"}]}],dt=[{icon:"x",href:"https://x.com"},{icon:"instagram",href:"https://instagram.com"},{icon:"linkedin",href:"https://linkedin.com"},{icon:"youtube",href:"https://youtube.com"}],ht={x:"X",instagram:"Instagram",linkedin:"LinkedIn",youtube:"YouTube",github:"GitHub",dribbble:"Dribbble"},gt='"Inter", "Inter Variable", "Geist", "Helvetica Neue", Arial, system-ui, sans-serif',bt=2800;function U(s){let o=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((s||"").trim());if(!o)return null;let m=o[1].length===3?o[1].split("").map(h=>h+h).join(""):o[1];return[0,2,4].map(h=>parseInt(m.slice(h,h+2),16)/255)}function xt(s,o){let m=(s||[]).filter(P=>U(P)!==null),h=m.length?m:o;return[0,1,2,3,4].map(P=>h[P%h.length])}function ie(s,o,m){return s<o?o:s>m?m:s}function vt(s){if(!(s>0))return 0;if(s>=1)return 1;let o=s-1,m=1.45;return 1+(m+1)*o*o*o+m*o*o}function kt(s,o,m){let h=.4/Math.max(m-1,1);return vt((s-.06-o*h)/.52)}function yt(s,o){return!(s>=0)||!(o>0)?0:Math.floor(s*Math.min(o,60))%997}function A(s,o,m,h){let P=1-Math.exp(-ie(m,0,.1)*h);return s+(o-s)*P}function Be(s,o){return o<=0?0:((s+1)/(o+1)-.5)*.6+(o%2?.06:0)}function wt(s,o){return Math.max(s-o,80)}var St=`#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`,Pt=`#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uStageH;
uniform float uTime;
uniform float uReveal;
uniform float uLayers[5];
uniform vec3 uPaperTop;
uniform vec3 uPaperLow;
uniform vec3 uGlow;
uniform vec3 uC[5];
uniform float uHue;
uniform vec3 uPtr;
uniform vec4 uRip[4];
uniform float uGrain;
uniform float uGrainPx;
uniform float uFrame;
uniform float uDark;
uniform float uSeed;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise1(float x, float s) {
  float i = floor(x);
  float f = fract(x);
  float u = f * f * (3.0 - 2.0 * f);
  return mix(hash(vec2(i, s)), hash(vec2(i + 1.0, s)), u);
}
vec3 pal(float x) {
  x = fract(x) * 5.0;
  int i = int(floor(x));
  int j = i == 4 ? 0 : i + 1;
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(uC[i], uC[j], f);
}

float crestOf(float X, int k, float t) {
  float i = float(k);
  float fi = i / 4.0;
  float s = uSeed * 0.731 + i * 1.618;
  float base = mix(0.9, 0.28, fi);
  float amp = mix(0.14, 0.22, fi);
  // A swell with a skewed second harmonic: long windward slopes, rolled crests.
  float u = X * mix(0.85, 1.3, fract(s * 0.73)) + s * 3.1 + t * 0.19 * (1.0 + i * 0.13);
  float y = base
    + amp * (sin(u) + 0.32 * sin(2.0 * u + 1.1))
    + amp * 0.42 * sin(X * mix(2.0, 2.8, fract(s * 1.31)) - s * 1.7 - t * 0.15)
    + 0.1 * (noise1(X * 1.1 + t * 0.07, s * 9.0) - 0.5);
  // The pointer lifts the crests toward it, nearer folds more.
  float g = exp(-pow((X - uPtr.x) / 0.45, 2.0));
  float pull = (min(uPtr.y, 1.02) - y) * 0.42 * g * uPtr.z * mix(0.45, 1.0, fi);
  y += clamp(pull, -0.1, 0.28);
  // Click ripples: a wave packet running outward along every fold.
  for (int r = 0; r < 4; r++) {
    vec4 rp = uRip[r];
    if (rp.z <= 0.0) continue;
    float d = abs(X - rp.x) - rp.y * 1.5;
    y += rp.z * 0.06 * sin(d * 13.0) * exp(-d * d * 7.0) * exp(-rp.y * 1.2) * mix(0.6, 1.0, fi);
  }
  // Reveal: each fold climbs out of the bottom edge.
  return mix(-0.3 - i * 0.07, y, uLayers[k]);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  float X = fc.x / uStageH;
  float Y = fc.y / uStageH;
  float t = uTime;
  float topY = uRes.y / uStageH;

  // Paper: cool at the top, warming into the haze at the horizon.
  float sv = clamp((Y - 0.55) / max(topY - 0.55, 0.01), 0.0, 1.0);
  vec3 col = mix(uPaperLow, uPaperTop, smoothstep(0.0, 1.0, sv));
  float glow = exp(-pow((Y - 0.92) / 0.5, 2.0)) * (0.65 + 0.35 * sin(X * 0.8 + t * 0.12 + uSeed));
  col = mix(col, uGlow, glow * 0.5 * smoothstep(0.0, 0.6, uReveal));

  for (int k = 0; k < 5; k++) {
    float i = float(k);
    float fi = i / 4.0;
    float r = crestOf(X, k, t);
    float soft = mix(0.085, 0.011, fi);
    // A soft shadow just above each nearer crest keeps the folds apart.
    float lift = Y - r;
    float occ = exp(-max(lift, 0.0) * 9.0) * step(0.0, lift) * mix(0.0, 0.32, fi) * uLayers[k];
    col = mix(col, col * mix(vec3(0.62, 0.55, 0.7), vec3(0.45), uDark), occ);
    float c = smoothstep(r + soft, r - soft, Y);
    if (c <= 0.001) continue;
    float d = max(r - Y, 0.0);
    // Threads of light running along the fold.
    float wob = noise1(X * 1.6 + t * 0.05, i * 13.0 + uSeed) * 2.6;
    float threads = pow(0.5 + 0.5 * sin(d * mix(16.0, 28.0, fi) + wob + X * 0.6 - t * 0.18), 6.0);
    float crest = exp(-d * mix(7.0, 14.0, fi));
    float shade = mix(1.0, mix(0.4, 0.68, uDark), smoothstep(0.02, 0.45, d));
    float ph = uHue + i * 0.19 + X * 0.085 + d * 0.8 + 0.06 * sin(t * 0.23 + X * 1.3 + i);
    vec3 sc = pal(ph) * shade;
    vec3 sheen = mix(vec3(1.0), pal(ph + 0.45), 0.3);
    sc = mix(sc, sheen, crest * mix(0.5, 0.32, uDark));
    sc += threads * 0.24 * (1.0 - min(d, 1.0) * 0.7) * mix(vec3(1.0), pal(ph + 0.2), 0.5);
    // The far folds recede into the haze.
    sc = mix(sc, mix(uPaperLow, uGlow, 0.4), mix(0.5, 0.0, fi * fi * (3.0 - 2.0 * fi)));
    // Colour blooms out of grey as the silk rises.
    float lum = dot(sc, vec3(0.299, 0.587, 0.114));
    sc = mix(mix(vec3(lum), uPaperLow * lum * 1.08, 0.45), sc, smoothstep(0.1, 0.8, uReveal));
    col = mix(col, sc, c);
  }

  // Film grain: coloured and mono specks on their own clock, heavier while developing.
  vec2 cell = floor(fc / uGrainPx);
  vec3 g = vec3(
    hash(cell + uFrame * vec2(7.13, 3.31)),
    hash(cell + uFrame * vec2(1.71, 9.23) + 31.7),
    hash(cell + uFrame * vec2(4.37, 2.93) + 71.1)
  ) - 0.5;
  float mono = hash(cell * 1.31 + uFrame * 1.97 + 5.3) - 0.5;
  float amt = uGrain * mix(0.19, 0.11, uDark) * (1.0 + (1.0 - smoothstep(0.0, 0.7, uReveal)) * 1.3);
  col += (g * 0.6 + mono * 0.8) * amt;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`,Lt=`
.psf-root {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
  container-type: inline-size;
  container-name: psf;
  background: var(--psf-paper);
  color: var(--psf-ink);
  font-family: var(--psf-sans);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.psf-root *, .psf-root *::before, .psf-root *::after { box-sizing: border-box; }
.psf-canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  pointer-events: none;
}
.psf-fallback {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.psf-frame {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: var(--psf-max);
  margin: 0 auto;
  padding: 72px clamp(20px, 5.5cqi, 64px) 0;
}
.psf-top {
  display: flex;
  justify-content: space-between;
  gap: 48px 64px;
}
.psf-brand { max-width: 330px; flex: 0 1 330px; }
.psf-logo {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--psf-ink);
  text-decoration: none;
  font-size: 27px;
  font-weight: 500;
  letter-spacing: -0.035em;
  line-height: 1;
  border-radius: 6px;
}
.psf-mark { width: 27px; height: 24px; flex: none; overflow: visible; }
.psf-mark path {
  fill: var(--psf-ink);
  transform-box: fill-box;
  transform: scaleX(0);
  transition: transform 0.9s cubic-bezier(0.16, 1, 0.3, 1), fill 0.45s ease;
  transition-delay: calc(var(--d) * 1ms);
}
.psf-mark path:nth-child(odd) { transform-origin: 0% 50%; }
.psf-mark path:nth-child(even) { transform-origin: 100% 50%; }
.psf-in .psf-mark path { transform: none; }
.psf-in .psf-logo:hover .psf-mark path { transition-delay: 0ms; }
.psf-in .psf-logo:hover .psf-mark path:nth-child(1) { transform: translateX(3px); fill: var(--psf-c1); }
.psf-in .psf-logo:hover .psf-mark path:nth-child(2) { transform: translateX(-3px); fill: var(--psf-c4); transition-delay: 40ms; }
.psf-in .psf-logo:hover .psf-mark path:nth-child(3) { transform: translateX(3px); fill: var(--psf-c2); transition-delay: 80ms; }
.psf-name { display: inline-flex; white-space: pre; }
.psf-ch {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.55em) rotate(4deg);
  filter: blur(6px);
  transition: opacity 0.7s ease, transform 1s cubic-bezier(0.16, 1, 0.3, 1), filter 0.9s ease;
  transition-delay: calc(var(--d) * 1ms);
}
.psf-in .psf-ch { opacity: 1; transform: none; filter: blur(0); }
.psf-tag {
  margin: 20px 0 0;
  color: var(--psf-muted);
  font-size: 14.5px;
  line-height: 1.5;
  letter-spacing: -0.005em;
}
.psf-socials { display: flex; gap: 8px; margin: 34px 0 0; padding: 0; list-style: none; }
.psf-soc {
  position: relative;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  color: var(--psf-ink);
  border: 1px solid var(--psf-line);
  border-radius: 9px;
  background: var(--psf-chip);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.35) inset;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.45s ease;
}
.psf-soc::before {
  content: "";
  position: absolute;
  inset: -1px;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(135deg, var(--psf-c1), var(--psf-c2), var(--psf-c3), var(--psf-c4), var(--psf-c5));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  opacity: 0;
  transition: opacity 0.35s ease;
  pointer-events: none;
}
.psf-soc svg { width: 16px; height: 16px; transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1); }
.psf-soc:hover, .psf-soc:focus-visible {
  transform: translateY(-3px);
  border-color: transparent;
  box-shadow: 0 10px 22px -12px var(--psf-c1), 0 1px 0 rgba(255, 255, 255, 0.35) inset;
}
.psf-soc:hover::before, .psf-soc:focus-visible::before { opacity: 1; }
.psf-soc:hover svg { transform: scale(1.1) rotate(-6deg); }
.psf-tip {
  position: absolute;
  bottom: calc(100% + 9px);
  left: 50%;
  padding: 4px 8px;
  border-radius: 6px;
  background: var(--psf-ink);
  color: var(--psf-paper);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, 4px);
  transition: opacity 0.2s ease, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.psf-soc:hover .psf-tip, .psf-soc:focus-visible .psf-tip { opacity: 1; transform: translate(-50%, 0); }
.psf-cols {
  display: grid;
  grid-template-columns: repeat(var(--psf-n), auto);
  gap: 40px clamp(28px, 5.6cqi, 88px);
  margin: 0;
}
.psf-col h3 {
  margin: 0 0 22px;
  color: var(--psf-ink);
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -0.015em;
  line-height: 1.2;
}
.psf-col ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.psf-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--psf-muted);
  text-decoration: none;
  white-space: nowrap;
  font-size: 14.5px;
  line-height: 1.15;
  letter-spacing: -0.005em;
  border-radius: 4px;
  transition: color 0.3s ease;
}
.psf-roll { position: relative; display: inline-block; overflow: hidden; padding-bottom: 1px; }
.psf-roll > span, .psf-roll::after {
  display: block;
  transition: transform 0.55s cubic-bezier(0.7, 0, 0.2, 1);
}
.psf-roll::after {
  content: attr(data-text);
  position: absolute;
  left: 0;
  top: 0;
  white-space: nowrap;
  transform: translateY(105%);
  background: linear-gradient(90deg, var(--psf-c1), var(--psf-c2) 35%, var(--psf-c4) 70%, var(--psf-c5));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.psf-link:hover, .psf-link:focus-visible { color: var(--psf-ink); }
.psf-link:hover .psf-roll > span, .psf-link:focus-visible .psf-roll > span { transform: translateY(-105%); }
.psf-link:hover .psf-roll::after, .psf-link:focus-visible .psf-roll::after { transform: translateY(0); }
.psf-badge {
  padding: 2px 7px 3px;
  border-radius: 999px;
  border: 1px solid var(--psf-line);
  background: var(--psf-chip);
  color: var(--psf-ink);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: 0.01em;
}
.psf-r {
  opacity: 0;
  transform: translateY(14px);
  filter: blur(5px);
  transition: opacity 0.8s cubic-bezier(0.2, 0.7, 0.2, 1), transform 1s cubic-bezier(0.16, 1, 0.3, 1), filter 0.9s ease;
  transition-delay: calc(var(--d) * 1ms);
}
.psf-in .psf-r { opacity: 1; transform: none; filter: blur(0); }
.psf-foot { margin-top: 64px; }
.psf-rule {
  position: relative;
  height: 1px;
  overflow: hidden;
  background: var(--psf-line);
  transform: scaleX(0);
  transform-origin: 0 50%;
  transition: transform 1.5s cubic-bezier(0.65, 0, 0.15, 1) 0.95s;
}
.psf-in .psf-rule { transform: none; }
.psf-rule::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 26%;
  background: linear-gradient(90deg, transparent, var(--psf-c1), var(--psf-c2), var(--psf-c4), transparent);
  transform: translateX(-110%);
}
.psf-in .psf-rule::after { animation: psf-glint 2.2s cubic-bezier(0.6, 0, 0.25, 1) 1.9s 1 both; }
.psf-in .psf-foot:hover .psf-rule::after { animation: psf-glint-b 1.8s cubic-bezier(0.6, 0, 0.25, 1) 0s 1 both; }
@keyframes psf-glint { from { transform: translateX(-110%); } to { transform: translateX(400%); } }
@keyframes psf-glint-b { from { transform: translateX(-110%); } to { transform: translateX(400%); } }
.psf-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  flex-wrap: wrap;
  padding: 18px 0 0;
  color: var(--psf-muted);
  font-size: 13px;
  letter-spacing: -0.005em;
}
.psf-bar p { margin: 0; }
.psf-right { display: flex; align-items: center; gap: 14px; }
.psf-credit { display: inline-flex; align-items: center; gap: 5px; }
.psf-credit a {
  color: var(--psf-ink);
  text-decoration: none;
  border-radius: 3px;
  background: linear-gradient(currentColor, currentColor) 0 100% / 100% 1px no-repeat;
  padding-bottom: 1px;
  transition: background-size 0.4s cubic-bezier(0.7, 0, 0.2, 1);
}
.psf-credit a:hover, .psf-credit a:focus-visible {
  background-image: linear-gradient(90deg, var(--psf-c1), var(--psf-c2), var(--psf-c4));
  background-size: 100% 2px;
}
.psf-heart {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  margin: 0 -1px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: var(--psf-heart);
  cursor: pointer;
}
.psf-heart svg { width: 13px; height: 13px; transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1); }
.psf-heart:hover svg, .psf-heart:focus-visible svg { animation: psf-beat 0.9s ease-in-out infinite; }
.psf-heart:active svg { transform: scale(0.8); }
@keyframes psf-beat {
  0%, 100% { transform: scale(1); }
  14% { transform: scale(1.28); }
  28% { transform: scale(1); }
  42% { transform: scale(1.2); }
  70% { transform: scale(1); }
}
.psf-spark {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 10px;
  height: 10px;
  margin: -5px 0 0 -5px;
  pointer-events: none;
  animation: psf-float 1.1s cubic-bezier(0.2, 0.7, 0.3, 1) both;
}
.psf-spark svg { width: 10px; height: 10px; display: block; }
@keyframes psf-float {
  0% { opacity: 0; transform: translate(0, 0) scale(0.3); }
  18% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1) rotate(var(--r)); }
}
.psf-up {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--psf-line);
  border-radius: 50%;
  background: var(--psf-chip);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: var(--psf-ink);
  cursor: pointer;
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease;
}
.psf-up svg { width: 13px; height: 13px; }
.psf-up:hover, .psf-up:focus-visible { transform: translateY(-2px); border-color: var(--psf-ink); }
.psf-up:hover svg, .psf-up:focus-visible svg { animation: psf-lift 0.7s cubic-bezier(0.7, 0, 0.2, 1) both; }
@keyframes psf-lift {
  0% { transform: translateY(0); }
  45% { transform: translateY(-160%); }
  46% { transform: translateY(160%); }
  100% { transform: translateY(0); }
}
.psf-stage {
  position: relative;
  z-index: 1;
  flex: 1 0 auto;
  min-height: var(--psf-stage-min);
  margin-top: 28px;
  touch-action: pan-y;
}
.psf-live .psf-stage { cursor: crosshair; }
.psf-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.psf-root a:focus-visible, .psf-root button:focus-visible {
  outline: 2px solid var(--psf-ink);
  outline-offset: 3px;
}
@container psf (max-width: 980px) {
  .psf-top { flex-direction: column; }
  .psf-brand { max-width: 420px; flex: none; }
  .psf-cols { grid-template-columns: repeat(var(--psf-n), minmax(0, 1fr)); }
}
@container psf (max-width: 640px) {
  .psf-frame { padding-top: 52px; }
  .psf-cols { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 36px 24px; }
  .psf-foot { margin-top: 48px; }
  .psf-bar { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .psf-r, .psf-ch, .psf-rule, .psf-mark path {
    opacity: 1;
    filter: none;
    transform: none;
    transition: none;
  }
  .psf-in .psf-rule::after, .psf-in .psf-foot:hover .psf-rule::after { animation: none; }
  .psf-heart:hover svg, .psf-heart:focus-visible svg, .psf-up:hover svg, .psf-up:focus-visible svg { animation: none; }
  .psf-spark { display: none; }
  .psf-roll > span, .psf-roll::after, .psf-soc, .psf-soc svg, .psf-up { transition: none; }
}
`;function y(s){return{"--d":s}}function Rt(){return(0,e.jsxs)("svg",{className:"psf-mark",viewBox:"0 0 28 24","aria-hidden":"true",children:[(0,e.jsx)("path",{style:y(60),d:"M6.2 1.5H27L22.8 7.6H2z"}),(0,e.jsx)("path",{style:y(170),d:"M2 9H22.8L27 15.1H6.2z"}),(0,e.jsx)("path",{style:y(280),d:"M6.2 16.5H27L22.8 22.6H2z"})]})}function Ve(){return(0,e.jsx)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:(0,e.jsx)("path",{fill:"currentColor",d:"M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"})})}function Ct({icon:s}){return s==="instagram"?(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3.2",y:"3.2",width:"17.6",height:"17.6",rx:"5"}),(0,e.jsx)("circle",{cx:"12",cy:"12",r:"4.1"}),(0,e.jsx)("circle",{cx:"17.3",cy:"6.7",r:"1.05",fill:"currentColor",stroke:"none"})]}):s==="linkedin"?(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"3",y:"9",width:"3.6",height:"12"}),(0,e.jsx)("circle",{cx:"4.8",cy:"4.8",r:"2.1"}),(0,e.jsx)("path",{d:"M10 9h3.4v1.7c.6-1 1.9-2 3.9-2 3.3 0 4.3 2.1 4.3 5.3V21h-3.6v-6.2c0-1.5-.3-2.9-2.1-2.9s-2.3 1.3-2.3 2.8V21H10z"})]}):s==="youtube"?(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.9","aria-hidden":"true",children:[(0,e.jsx)("rect",{x:"2.6",y:"5.2",width:"18.8",height:"13.6",rx:"4"}),(0,e.jsx)("path",{d:"M10.2 9.4v5.2l4.4-2.6z",fill:"currentColor",stroke:"none"})]}):s==="github"?(0,e.jsx)("svg",{viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.4 9.4 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.1 10.1 0 0 0 22 12.23C22 6.58 17.52 2 12 2z"})}):s==="dribbble"?(0,e.jsxs)("svg",{viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8","aria-hidden":"true",children:[(0,e.jsx)("circle",{cx:"12",cy:"12",r:"9.2"}),(0,e.jsx)("path",{d:"M5.2 5.9c4.4 4 8.4 9.3 10.6 14.6M2.9 10.6c5.4.3 10.9-.8 15-4.2M8.7 20.6c2-4.4 6.4-6.9 12.3-5.8"})]}):(0,e.jsx)("svg",{viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2z"})})}var Et=[{x:-18,y:-30,r:-24},{x:-7,y:-40,r:-8},{x:6,y:-44,r:10},{x:17,y:-32,r:26},{x:-2,y:-26,r:0}];function le({silkOnly:s=!1,name:o="Lumenfold Labs",brandHref:m="#",logo:h,tagline:P,columns:W=mt,socials:pe=dt,copyright:Oe,credit:H={label:"Makora Studio",href:"#"},backToTop:Ue=!0,preset:fe="auto",palette:E,seed:K=3,speed:ce=1,grain:q=.8,grainSize:j=2,interactive:N=!0,maxDpr:ue=1.5,maxWidth:We="1180px",fontFamily:Ke=gt,height:qe="760px",stageMinHeight:je="300px",className:me=""}){let F=p.useRef(null),de=p.useRef(null),he=p.useRef(null),[J,Je]=p.useState(!1),[b,$e]=p.useState(!1),[Qe,Ze]=p.useState(!1),[et,$]=p.useState(!1),[tt,rt]=p.useState(0),[at,ge]=p.useState([]),v=p.useRef({revealAt:-1,columnHue:0,repaint:()=>{}}),T=Ye[fe==="auto"?Qe?"nocturne":"prism":fe]||Ye.prism,x={...T,...E||{},silk:xt(E&&E.silk,T.silk),dark:E&&typeof E.dark=="boolean"?E.dark:T.dark},be=p.useRef(x);be.current=x;let Q=p.useRef({seed:K,speed:ce,grain:q,grainSize:j});Q.current={seed:K,speed:ce,grain:q,grainSize:j},p.useEffect(()=>{let a=window.matchMedia("(prefers-reduced-motion: reduce)"),r=()=>$e(a.matches);return r(),a.addEventListener("change",r),()=>a.removeEventListener("change",r)},[]),p.useEffect(()=>{let a=F.current;if(!a)return;let r=()=>Ze(!!(a.parentElement&&a.parentElement.closest(".dark")));r();let l=new MutationObserver(r);return l.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),document.body&&l.observe(document.body,{attributes:!0,attributeFilter:["class"]}),()=>l.disconnect()},[]),p.useEffect(()=>{let a=F.current;if(!a||J)return;let r=new IntersectionObserver(l=>{l.some(t=>t.isIntersecting)&&(v.current.revealAt=performance.now(),Je(!0),r.disconnect())},{threshold:.2});return r.observe(a),()=>r.disconnect()},[J]);let nt=JSON.stringify(x);p.useEffect(()=>{v.current.repaint()},[nt,K,q,j]),p.useEffect(()=>{let a=F.current,r=de.current,l=he.current;if(!a||!r||!l)return;let t=r.getContext("webgl2",{antialias:!1,alpha:!1,depth:!1,premultipliedAlpha:!1});if(!t){$(!0);return}let ke=(n,i)=>{let g=t.createShader(n);return g?(t.shaderSource(g,i),t.compileShader(g),!t.getShaderParameter(g,t.COMPILE_STATUS)&&!t.isContextLost()?(t.deleteShader(g),null):g):null},I=ke(t.VERTEX_SHADER,St),X=ke(t.FRAGMENT_SHADER,Pt),w=I&&X?t.createProgram():null;if(!w||!I||!X){$(!0);return}if(t.attachShader(w,I),t.attachShader(w,X),t.linkProgram(w),t.deleteShader(I),t.deleteShader(X),!t.getProgramParameter(w,t.LINK_STATUS)&&!t.isContextLost()){t.deleteProgram(w),$(!0);return}let ye=t.createVertexArray(),c=n=>t.getUniformLocation(w,n),u={res:c("uRes"),stageH:c("uStageH"),time:c("uTime"),reveal:c("uReveal"),layers:c("uLayers"),paperTop:c("uPaperTop"),paperLow:c("uPaperLow"),glow:c("uGlow"),c:c("uC"),hue:c("uHue"),ptr:c("uPtr"),rip:c("uRip"),grain:c("uGrain"),grainPx:c("uGrainPx"),frame:c("uFrame"),dark:c("uDark"),seed:c("uSeed")},D=1,Y=300,we=()=>{D=Math.min(window.devicePixelRatio||1,Math.max(ue,.5));let n=Math.max(Math.floor(r.clientWidth*D),1),i=Math.max(Math.floor(r.clientHeight*D),1);(r.width!==n||r.height!==i)&&(r.width=n,r.height=i);let g=a.getBoundingClientRect(),C=l.getBoundingClientRect();Y=wt(g.height,C.top-g.top)},f={x:1.5,y:.6,s:0,tx:1.5,ty:.6,ts:0},Z=0,ee=0,te=0,L=[],Se=n=>{let i=a.getBoundingClientRect();return{x:(n.clientX-i.left)/Y,y:(i.bottom-n.clientY)/Y,fx:(n.clientX-i.left)/Math.max(i.width,1)}},Pe=n=>{if(!N)return;let i=Se(n);f.tx=i.x,f.ty=i.y,f.ts=i.y<1.25?1:0,ee=(i.fx-.5)*.16,S()},B=()=>{f.ts=0,ee=0,S()},Le=n=>{if(!N||n.button>0||n.target?.closest("a,button,input,textarea,select,label"))return;let i=Se(n);i.y>1.15||(f.tx=i.x,f.ty=i.y,f.ts=1,!b&&(L.push({x:i.x,born:performance.now()}),L.length>4&&L.shift(),S()))},Re=performance.now(),re=Re,Ce=7+Q.current.seed%5,Ee=new Float32Array(5),Te=new Float32Array(15),ae=new Float32Array(16),V=()=>{if(t.isContextLost())return;let n=performance.now(),i=Math.min((n-re)/1e3,.1);re=n;let g=Q.current,C=be.current;Ce+=b?0:i*g.speed;let Xe=v.current.revealAt,De=b?1:Xe<0?0:ie((n-Xe)/bt,0,1);for(let d=0;d<5;d++)Ee[d]=b?1:kt(De,d,5);let _=b?1e3:1;f.x=A(f.x,f.tx,i*_,6),f.y=A(f.y,f.ty,i*_,6),f.s=A(f.s,b?0:f.ts,i,2.6),Z=A(Z,ee,i*_,2.2),te=A(te,v.current.columnHue,i*_,2.4),ae.fill(0);for(let d=L.length-1;d>=0;d--)(n-L[d].born)/1e3>4&&L.splice(d,1);L.forEach((d,M)=>ae.set([d.x,(n-d.born)/1e3,1,0],M*4)),C.silk.forEach((d,M)=>Te.set(U(d)||[.5,.5,.5],M*3));let oe=(d,M)=>U(d)||U(M)||[1,1,1];t.useProgram(w),t.bindVertexArray(ye),t.viewport(0,0,r.width,r.height),t.uniform2f(u.res,r.width,r.height),t.uniform1f(u.stageH,Y*(r.width/Math.max(r.clientWidth,1))),t.uniform1f(u.time,Ce),t.uniform1f(u.reveal,De),t.uniform1fv(u.layers,Ee),t.uniform3fv(u.paperTop,oe(C.paperTop,T.paperTop)),t.uniform3fv(u.paperLow,oe(C.paperLow,T.paperLow)),t.uniform3fv(u.glow,oe(C.glow,T.glow)),t.uniform3fv(u.c,Te),t.uniform1f(u.hue,te+Z),t.uniform3f(u.ptr,f.x,f.y,f.s),t.uniform4fv(u.rip,ae),t.uniform1f(u.grain,ie(g.grain,0,1.5)),t.uniform1f(u.grainPx,Math.max(Math.round(g.grainSize*D),1)),t.uniform1f(u.frame,b?1:yt((n-Re)/1e3,24)),t.uniform1f(u.dark,C.dark?1:0),t.uniform1f(u.seed,g.seed),t.drawArrays(t.TRIANGLES,0,3)},R=0,ne=!0,Me=0,ze=n=>{R=0,n-Me>=32&&(V(),Me=n),!b&&ne&&!document.hidden&&(R=requestAnimationFrame(ze))};function S(){if(b){V();return}!R&&ne&&!document.hidden&&(re=performance.now(),R=requestAnimationFrame(ze))}v.current.repaint=S;let G=s?Array.from(a.closest("footer")?.querySelectorAll(".footer-columns > *")??[]):[];function He(n){let i=G.indexOf(n.currentTarget);v.current.columnHue=n.type==="pointerleave"||n.type==="focusout"?0:Be(i,G.length),S()}let Ne=["pointerenter","pointerleave","focusin","focusout"];for(let n of G)for(let i of Ne)n.addEventListener(i,He);let Ae=new IntersectionObserver(n=>{ne=n.some(i=>i.isIntersecting),S()});Ae.observe(a),document.addEventListener("visibilitychange",S);let se=new ResizeObserver(()=>{we(),V()});se.observe(a),se.observe(l);let Fe=n=>{n.preventDefault(),cancelAnimationFrame(R),R=0},Ie=()=>rt(n=>n+1);return r.addEventListener("webglcontextlost",Fe),r.addEventListener("webglcontextrestored",Ie),a.addEventListener("pointermove",Pe),a.addEventListener("pointerdown",Le),a.addEventListener("pointerleave",B),a.addEventListener("pointercancel",B),we(),V(),S(),()=>{cancelAnimationFrame(R),v.current.repaint=()=>{},Ae.disconnect(),se.disconnect(),document.removeEventListener("visibilitychange",S),r.removeEventListener("webglcontextlost",Fe),r.removeEventListener("webglcontextrestored",Ie),a.removeEventListener("pointermove",Pe),a.removeEventListener("pointerdown",Le),a.removeEventListener("pointerleave",B),a.removeEventListener("pointercancel",B);for(let n of G)for(let i of Ne)n.removeEventListener(i,He);t.deleteVertexArray(ye),t.deleteProgram(w)}},[b,tt,N,ue]);let xe=a=>()=>{N&&(v.current.columnHue=Be(a,W.length),v.current.repaint())},ve=()=>{v.current.columnHue=0,v.current.repaint()},st=()=>{if(b)return;let a=performance.now();ge(r=>r.slice(-2).concat(a)),window.setTimeout(()=>ge(r=>r.filter(l=>l!==a)),1200)},ot=()=>{window.scrollTo({top:0,behavior:b?"auto":"smooth"})},it=s?"div":"footer",lt=new Date().getFullYear(),pt=Oe??"\xA9 "+lt+" "+o+", Inc. All rights reserved.",ft=Array.from(o),k=x.silk;return(0,e.jsxs)(it,{ref:a=>{F.current=a},className:"psf-root"+(J?" psf-in":"")+(N?" psf-live":"")+(me?" "+me:""),style:{minHeight:qe,"--psf-paper":x.paperTop,"--psf-ink":x.ink,"--psf-muted":x.muted,"--psf-line":x.line,"--psf-chip":x.chip,"--psf-heart":x.heart,"--psf-c1":k[0],"--psf-c2":k[1],"--psf-c3":k[2],"--psf-c4":k[3],"--psf-c5":k[4],"--psf-n":W.length,"--psf-max":We,"--psf-sans":Ke,"--psf-stage-min":je},children:[(0,e.jsx)("style",{children:Lt}),et?(0,e.jsx)("div",{className:"psf-fallback","aria-hidden":"true",style:{background:"radial-gradient(55% 42% at 28% 100%, "+k[0]+" 0%, transparent 70%),radial-gradient(48% 36% at 78% 96%, "+k[3]+" 0%, transparent 72%),radial-gradient(70% 30% at 52% 104%, "+k[1]+" 0%, transparent 70%),radial-gradient(60% 34% at 45% 78%, "+k[4]+" 0%, transparent 70%),linear-gradient(180deg, "+x.paperTop+" 30%, "+x.paperLow+")"}}):(0,e.jsx)("canvas",{ref:de,className:"psf-canvas","aria-hidden":"true"}),!s&&(0,e.jsxs)("div",{className:"psf-frame",children:[(0,e.jsxs)("div",{className:"psf-top",children:[(0,e.jsxs)("div",{className:"psf-brand",children:[(0,e.jsxs)("a",{className:"psf-logo",href:m,"aria-label":o,children:[h??(0,e.jsx)(Rt,{}),(0,e.jsx)("span",{className:"psf-name","aria-hidden":"true",children:ft.map((a,r)=>(0,e.jsx)("span",{className:"psf-ch",style:y(180+r*32),children:a},r))})]}),P!==""?(0,e.jsx)("p",{className:"psf-tag psf-r",style:y(480),children:P??"Join thousands of companies already using "+o+" to simplify their workflow."}):null,pe.length?(0,e.jsx)("ul",{className:"psf-socials",children:pe.map((a,r)=>{let l=a.label||ht[a.icon];return(0,e.jsx)("li",{className:"psf-r",style:y(600+r*70),children:(0,e.jsxs)("a",{className:"psf-soc",href:a.href||"#","aria-label":l,children:[(0,e.jsx)(Ct,{icon:a.icon}),(0,e.jsx)("span",{className:"psf-tip","aria-hidden":"true",children:l})]})},a.icon+r)})}):null]}),(0,e.jsx)("nav",{className:"psf-cols","aria-label":"Footer",children:W.map((a,r)=>(0,e.jsxs)("div",{className:"psf-col",onPointerEnter:xe(r),onPointerLeave:ve,onFocus:xe(r),onBlur:ve,children:[(0,e.jsx)("h3",{className:"psf-r",style:y(360+r*95),id:"psf-col-"+r,children:a.title}),(0,e.jsx)("ul",{"aria-labelledby":"psf-col-"+r,children:a.links.map((l,t)=>(0,e.jsx)("li",{className:"psf-r",style:y(440+r*95+t*48),children:(0,e.jsxs)("a",{className:"psf-link",href:l.href||"#",children:[(0,e.jsx)("span",{className:"psf-roll","data-text":l.label,children:(0,e.jsx)("span",{children:l.label})}),l.badge?(0,e.jsx)("span",{className:"psf-badge",children:l.badge}):null]})},l.label+t))})]},a.title+r))})]}),(0,e.jsxs)("div",{className:"psf-foot",children:[(0,e.jsx)("div",{className:"psf-rule","aria-hidden":"true"}),(0,e.jsxs)("div",{className:"psf-bar",children:[(0,e.jsx)("p",{className:"psf-r",style:y(1350),children:pt}),(0,e.jsxs)("div",{className:"psf-right psf-r",style:y(1450),children:[H?(0,e.jsxs)("span",{className:"psf-credit",children:["Made with",(0,e.jsxs)("button",{type:"button",className:"psf-heart",onClick:st,"aria-label":"Send some love",children:[(0,e.jsx)(Ve,{}),at.map(a=>(0,e.jsx)(p.Fragment,{children:Et.map((r,l)=>(0,e.jsx)("span",{className:"psf-spark",style:{"--x":r.x+"px","--y":r.y+"px","--r":r.r+"deg",animationDelay:l*45+"ms",color:k[l%5]},children:(0,e.jsx)(Ve,{})},l))},a))]}),"by",H.href?(0,e.jsx)("a",{href:H.href,children:H.label}):(0,e.jsx)("span",{children:H.label})]}):null,Ue?(0,e.jsx)("button",{type:"button",className:"psf-up",onClick:ot,"aria-label":"Back to top",children:(0,e.jsx)("svg",{viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:"1.6","aria-hidden":"true",children:(0,e.jsx)("path",{d:"M8 13V3M3.5 7.5 8 3l4.5 4.5",strokeLinecap:"round",strokeLinejoin:"round"})})}):null]})]})]})]}),(0,e.jsx)("div",{ref:he,className:"psf-stage","aria-hidden":"true"})]})}var _e=z(O());function Ht(s){(0,Ge.createRoot)(s).render((0,_e.jsx)(le,{silkOnly:!0,preset:"nocturne",palette:{paperTop:"#2F3273",paperLow:"#2F3273",glow:"#03588C",ink:"#ffffff",silk:["#03588C","#04B2D9","#F2B705","#03588C","#97BF04"],dark:!0},height:"100%",stageMinHeight:"100%",speed:.55,grain:.28,maxDpr:1,seed:3,fontFamily:"Inter, sans-serif"}))}export{Ht as enhanceFooter};
