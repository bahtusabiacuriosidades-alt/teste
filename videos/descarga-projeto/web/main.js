import * as THREE from 'three';

// O Curioso – "Como funciona a descarga?"
const W = 1080, H = 1920;
const WORDS = await (await fetch('../work/words.json')).json();
const Q = new URLSearchParams(location.search);
const MODE = Q.get('mode') || 'seguir';

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, flatShading: true, ...o });
let scene;
function box(w, h, d, c, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m;
}
function sph(r, c, x = 0, y = 0, z = 0, parent, detail = 1) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = true; (parent || scene).add(m); return m;
}
function cyl(rt, rb, h, c, seg = 8, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m;
}

// ---------- renderer ----------
const glCanvas = document.createElement('canvas'); glCanvas.id = 'gl'; document.body.appendChild(glCanvas);
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3f5');
scene.fog = new THREE.Fog('#bfe3f5', 16, 34);
const camera = new THREE.PerspectiveCamera(46, W / H, .05, 100);
scene.add(new THREE.HemisphereLight('#fff6e8', '#7a8aa0', 1.35));
const sun = new THREE.DirectionalLight('#fff0cf', 2.4);
sun.position.set(3, 8, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 });
sun.shadow.bias = -0.0005; scene.add(sun);
const fillL = new THREE.PointLight('#ffd9a0', 5, 9); fillL.position.set(1.2, 2.8, -1.2); scene.add(fillL);

// ================= BUILDING CUTAWAY =================
// cut plane is z = 0 : everything lives at z < 0, the camera looks from +z
const tiles = (a, b, n) => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n[0], n[1]); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, .06, 3.3), new THREE.MeshStandardMaterial({ map: tiles('#e8f4fb', '#7cc4e8', [5, 3]), roughness: .6 }));
floor.position.set(1.5, -.03, -1.65); floor.receiveShadow = true; scene.add(floor);
box(5.6, .3, 3.3, '#b9b4ab', 1.5, -.21, -1.65);                         // concrete slab
box(5.6, .04, .02, '#8f8a82', 1.5, -.06, -.005);                         // slab edge line
// walls
const wallTex = new THREE.MeshStandardMaterial({ map: tiles('#ffffff', '#d8f0ec', [10, 3]), roughness: .7 });
box(5.6, 1.5, .2, wallTex, 1.5, .75, -3.3);                              // back wall tiled lower
box(5.6, 1.9, .2, '#f6e3b4', 1.5, 2.45, -3.3);                           // back wall paint
box(5.6, .08, .08, '#ffc928', 1.5, 1.5, -3.18);                          // trim
box(1.4, 3.4, 3.5, '#f0d7a0', -1.47, 1.7, -1.75);                        // thick left wall (cut)
box(.02, 3.4, 3.5, '#e2c48a', -.765, 1.7, -1.75);
box(.3, 3.4, 3.5, '#f0d7a0', 4.45, 1.7, -1.75);                          // right wall
box(6.6, .3, 3.5, '#ead2a2', 1.7, 3.55, -1.75);                          // ceiling slab (cut)
// window on back wall
const win = new THREE.Group(); win.position.set(.55, 2.45, -3.19); scene.add(win);
box(1.1, .9, .06, '#ffffff', 0, 0, 0, win);
box(.95, .75, .04, mat('#9fdcff', { emissive: '#bfe8ff', emissiveIntensity: .9 }), 0, 0, .03, win);
box(.05, .75, .06, '#ffffff', 0, 0, .05, win);
// sink cabinet + mirror
const sink = new THREE.Group(); sink.position.set(1.55, 0, -2.9); scene.add(sink);
box(1.1, .8, .55, '#f08a5d', 0, .4, 0, sink);
box(.5, .65, .02, '#e2744a', -.27, .42, .28, sink); box(.5, .65, .02, '#e2744a', .27, .42, .28, sink);
box(.04, .18, .04, '#ffffff', -.06, .5, .3, sink); box(.04, .18, .04, '#ffffff', .06, .5, .3, sink);
box(1.16, .07, .6, '#ffffff', 0, .83, 0, sink);
cyl(.22, .17, .14, '#ffffff', 14, 0, .9, .02, sink);
const metal = mat('#b8c0c8', { metalness: .4, roughness: .35 });
cyl(.03, .03, .22, metal, 8, 0, .96, -.2, sink); const sp = cyl(.025, .025, .16, metal, 8, 0, 1.06, -.13, sink); sp.rotation.x = Math.PI / 2;
const mirror = new THREE.Group(); mirror.position.set(1.55, 1.95, -3.18); scene.add(mirror);
const mf = cyl(.48, .48, .05, '#ffc928', 24); mf.rotation.x = Math.PI / 2; mirror.add(mf);
const mg = cyl(.42, .42, .03, mat('#cfe9ff', { metalness: .5, roughness: .1, emissive: '#9fcfee', emissiveIntensity: .3 }), 24); mg.rotation.x = Math.PI / 2; mg.position.z = .02; mirror.add(mg);
// toothbrush cup + soap
cyl(.06, .05, .14, '#3b6fd8', 8, 1.2, .93, -2.85); box(.02, .2, .02, '#e0533b', 1.18, 1.05, -2.85); box(.02, .2, .02, '#9ad16a', 1.23, 1.04, -2.84);
box(.12, .06, .08, '#ff8ad8', 1.9, .9, -2.82);
// shower
const shower = new THREE.Group(); shower.position.set(3.55, 0, -2.4); scene.add(shower);
box(1.5, .1, 1.6, '#ffffff', 0, .05, 0, shower);
box(.04, 2.1, 1.5, mat('#bfe6ff', { transparent: true, opacity: .35, roughness: .1 }), -.74, 1.15, .02, shower);
box(.06, 2.1, .06, metal, -.74, 1.15, .78, shower);
cyl(.02, .02, 1.6, metal, 6, .3, 1.2, -.75, shower); const head = cyl(.16, .1, .06, metal, 12, .3, 2.0, -.6, shower); head.rotation.x = .5;
cyl(.18, .16, .3, '#9ad16a', 10, .45, .25, .45, shower); // bucket
// towel rack + towels
box(.9, .04, .04, metal, 2.6, 1.35, -3.15);
box(.35, .7, .05, '#e0533b', 2.4, 1.05, -3.13); box(.35, .6, .05, '#ffc928', 2.8, 1.1, -3.13);
// shelf on left wall above toilet with rolls + plant
box(.25, .05, 1.1, '#8a5428', -.64, 2.05, -1.2);
for (let i = 0; i < 3; i++) { const r = cyl(.08, .08, .12, '#ffffff', 10, -.64, 2.14, -1.6 + i * .2); }
const pl = new THREE.Group(); pl.position.set(-.64, 2.08, -.85); scene.add(pl);
cyl(.09, .07, .14, '#c46a3a', 8, 0, .07, 0, pl);
for (let i = 0; i < 5; i++) { const l = sph(.08, '#3f9b45', Math.cos(i * 1.3) * .05, .2 + i * .03, Math.sin(i * 1.3) * .05, pl, 0); l.scale.set(1, 1.7, .6); l.rotation.z = (i - 2) * .4; }
// toilet paper holder on left wall
box(.06, .06, .2, metal, -.73, .8, -1.0); cyl(.08, .08, .14, '#ffffff', 10, -.67, .75, -1.0).rotation.x = Math.PI / 2;
// rug, basket, bin, big plant, stool, frame
const rug = cyl(.6, .6, .02, '#6c5ce7', 20, 1.45, .012, -1.9); rug.scale.set(1.3, 1, .8); scene.add(rug);
cyl(.24, .2, .5, '#d9a15b', 10, 2.6, .25, -1.25); for (let i = 0; i < 3; i++) box(.2, .06, .15, ['#3b6fd8', '#e0533b', '#ffffff'][i], 2.55 + i * .05, .52, -1.25);
cyl(.14, .12, .3, '#3b6fd8', 10, .7, .15, -1.65);
const bigPlant = new THREE.Group(); bigPlant.position.set(3.95, 0, -.6); scene.add(bigPlant);
cyl(.24, .19, .42, '#c46a3a', 10, 0, .21, 0, bigPlant);
for (let i = 0; i < 7; i++) { const l = sph(.22, '#3f9b45', Math.cos(i * 1.1) * .17, .7 + i * .09, Math.sin(i * 1.1) * .17, bigPlant, 0); l.scale.set(.7, 1.5, .5); l.rotation.z = (i - 3) * .35; }
box(.5, .04, .5, '#5aa6a0', 3.2, .45, -.9); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) box(.04, .45, .04, '#3d7f79', 3.2 + a, .22, -.9 + b);
box(.3, .3, .3, '#ffffff', 3.2, .62, -.9); // folded towels on stool
box(.05, .5, .4, '#8a5428', -.74, 2.6, -2.3); box(.05, .4, .3, '#7fc8ff', -.72, 2.6, -2.3);
// wall lamp
const lamp = new THREE.Group(); lamp.position.set(2.6, 2.4, -3.15); scene.add(lamp);
cyl(.14, .2, .22, '#ffc928', 10, 0, 0, .1, lamp); sph(.07, mat('#fff6c8', { emissive: '#ffe58a', emissiveIntensity: 1.5 }), 0, -.08, .1, lamp, 1);

// ---------- underground (cut) ----------
const earth = box(9, 4.6, 3.2, '#9b6b43', 1.4, -2.66, -1.62);
for (let i = 0; i < 6; i++) box(9, .05, .02, '#86593a', 1.4, -.7 - i * .55 - (i % 2) * .1, -.01);
for (let i = 0; i < 22; i++) { const s = sph(.05 + rnd(i) * .05, '#7a5233', -2 + rnd(i + 3) * 7.2, -.55 - rnd(i + 7) * 3.2, -.02, scene, 0); s.scale.z = .3; }
// sewer main (runs along x)
const sewer = cyl(.34, .34, 9, '#8d959e', 16, 1.4, -2.4, -.22); sewer.rotation.z = Math.PI / 2;
const sewerIn = cyl(.27, .27, 9.02, '#4a4f55', 16, 1.4, -2.4, -.2); sewerIn.rotation.z = Math.PI / 2;
for (let i = 0; i < 6; i++) { const r = cyl(.36, .36, .06, '#7a828b', 16, -1.4 + i * 1.3, -2.4, -.22); r.rotation.z = Math.PI / 2; }

// ================= TOILET (half body behind the cut plane) =================
const TS = 1.4; const TOI = new THREE.Group(); TOI.scale.setScalar(TS); scene.add(TOI);
// smooth side profile of the toilet (facing +x), shared by the 3D body and the 2D cut face
function profilePath(P) {
  P.m(-.40, 0); P.l(.22, 0); P.q(.255, 0, .245, .04);
  P.b(.17, .12, .2, .22, .32, .29);
  P.b(.42, .34, .455, .42, .435, .475); P.q(.43, .49, .40, .49);
  P.l(-.40, .49); P.q(-.462, .49, -.466, .42);
  P.b(-.47, .3, -.452, .12, -.442, .05); P.q(-.44, 0, -.40, 0);
}
function bowlPath(P) { P.m(-.075, .49); P.b(-.065, .30, .0, .125, .11, .118); P.b(.225, .11, .35, .28, .385, .49); P.l(-.075, .49); }
const shapePen = sh => ({ m: (x, y) => sh.moveTo(x, y), l: (x, y) => sh.lineTo(x, y), q: (a, b, x, y) => sh.quadraticCurveTo(a, b, x, y), b: (a, b, c, d, x, y) => sh.bezierCurveTo(a, b, c, d, x, y) });
const shape = new THREE.Shape(); profilePath(shapePen(shape));
const ceramic = new THREE.MeshStandardMaterial({ color: '#f7f9fb', roughness: .22, metalness: .02 });
const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .33, curveSegments: 28, bevelEnabled: true, bevelThickness: .03, bevelSize: .022, bevelSegments: 5 }), ceramic);
body.position.z = -.36; body.castShadow = body.receiveShadow = true; TOI.add(body);
// seat ring (half) + hinge
const seatM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3 });
const seat = new THREE.Mesh(new THREE.TorusGeometry(.215, .042, 12, 32, Math.PI), seatM);
seat.rotation.x = Math.PI / 2; seat.position.set(.15, .515, -.004); seat.scale.set(1.3, 1.05, .55); seat.castShadow = true; TOI.add(seat);
box(.05, .03, .06, mat('#c9d1d9', { metalness: .6, roughness: .25 }), -.1, .5, -.12, TOI);
// floor bolt caps + soft contact shadow
for (const x of [-.3, .12]) sph(.028, ceramic, x, .02, -.33, TOI, 2);
const shadowC = document.createElement('canvas'); shadowC.width = shadowC.height = 128; { const g = shadowC.getContext('2d'); const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
const csh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .55), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowC), transparent: true, depthWrite: false }));
csh.rotation.x = -Math.PI / 2; csh.position.set(-.05, .004, -.2); TOI.add(csh);
// water supply: chrome valve on the wall + flexible hose to the tank
const chrome = mat('#dfe5ea', { metalness: .75, roughness: .18, flatShading: false });
const valveB = cyl(.035, .035, .08, chrome, 12, -.52, .3, -.26, TOI); valveB.rotation.z = Math.PI / 2;
sph(.03, chrome, -.48, .33, -.26, TOI, 2);
const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.48, .3, -.26), V(-.43, .32, -.26), V(-.41, .4, -.26), V(-.42, .47, -.26)]), 20, .014, 8), chrome); TOI.add(hose);
// tank (3D half) — rounded, with overhanging lid and chrome dual-flush button
const tankG = new THREE.Group(); TOI.add(tankG);
function rbox(w, h, d, r, m, x, y, z, parent) {
  const sh = new THREE.Shape(); const X = -w / 2, Y = -h / 2;
  sh.moveTo(X + r, Y); sh.lineTo(X + w - r, Y); sh.quadraticCurveTo(X + w, Y, X + w, Y + r); sh.lineTo(X + w, Y + h - r); sh.quadraticCurveTo(X + w, Y + h, X + w - r, Y + h);
  sh.lineTo(X + r, Y + h); sh.quadraticCurveTo(X, Y + h, X, Y + h - r); sh.lineTo(X, Y + r); sh.quadraticCurveTo(X, Y, X + r, Y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d - .04, curveSegments: 10, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 4 });
  const mm = new THREE.Mesh(g, m); mm.position.set(x, y, z - (d - .04) / 2); mm.castShadow = mm.receiveShadow = true; (parent || scene).add(mm); return mm;
}
rbox(.41, .575, .34, .04, ceramic, -.32, .7525, -.19, tankG);
rbox(.44, .05, .37, .02, ceramic, -.32, 1.065, -.2, tankG);
const btn3 = new THREE.Group(); btn3.position.set(-.32, 1.095, -.16); tankG.add(btn3);
cyl(.055, .055, .016, chrome, 20, 0, 0, 0, btn3);
const bh1 = cyl(.024, .024, .02, chrome, 16, -.022, .008, 0, btn3), bh2 = cyl(.024, .024, .02, chrome, 16, .022, .008, 0, btn3);

// ---------- the cut face: an animated 2D diagram on a plane at z≈0 ----------
const X0 = -.66, X1 = .66, Y0 = -1.58, Y1 = 1.16, S = 470;
const cutC = document.createElement('canvas'); cutC.width = Math.round((X1 - X0) * S); cutC.height = Math.round((Y1 - Y0) * S);
const cg = cutC.getContext('2d');
const cutTex = new THREE.CanvasTexture(cutC); cutTex.colorSpace = THREE.SRGBColorSpace; cutTex.anisotropy = 8;
const cutPlane = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), new THREE.MeshBasicMaterial({ map: cutTex, transparent: true, toneMapped: false }));
cutPlane.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, .006); cutPlane.renderOrder = 2; TOI.add(cutPlane);
const px = x => (x - X0) * S, py = y => (Y1 - y) * S;

// trapway centerline: curved (real) and straight (no trap) versions
const NTP = 48;
const curvedPts = new THREE.CatmullRomCurve3([V(.09, .14, 0), V(-.02, .095, 0), V(-.13, .13, 0), V(-.2, .23, 0), V(-.25, .31, 0), V(-.31, .3, 0), V(-.345, .2, 0), V(-.35, .08, 0), V(-.35, 0, 0)], false, 'catmullrom', .5).getSpacedPoints(NTP - 1);
const straightPts = []; for (let i = 0; i < NTP; i++) { const f = i / (NTP - 1); straightPts.push(V(lerp(.09, -.35, Math.min(1, f * 1.15)), lerp(.14, 0, f), 0)); }
const PIPE_W = .052; // half width of channel
const DOWN = [V(-.35, -.32, 0), V(-.35, -1.5, 0)];
const crestIdx = curvedPts.reduce((bi, p, i) => (i > 6 && i < NTP - 8 && p.y > curvedPts[bi].y) ? i : bi, 8);
const CREST_Y = curvedPts[crestIdx].y - .035; // still-water level in the bowl
const BOWL = [[-.08, .46], [-.06, .36], [-.01, .24], [.05, .16], [.11, .125], [.19, .16], [.29, .3], [.35, .46]];
function pathPts(m) { return curvedPts.map((c, i) => c.clone().lerp(straightPts[i], 1 - m)); }
function polyline(pts, a = 0, b = 1) {
  // sub-polyline by arc length fraction [a,b]
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const T = L[L.length - 1]; const A = a * T, B = b * T; const out = [];
  const at = d => { for (let i = 1; i < pts.length; i++) if (L[i] >= d) { const f = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return pts[i - 1].clone().lerp(pts[i], f); } return pts[pts.length - 1].clone(); };
  out.push(at(A)); for (let i = 0; i < pts.length; i++) if (L[i] > A && L[i] < B) out.push(pts[i]); out.push(at(B)); return out;
}
function strokePts(pts, width, color, dash) {
  cg.beginPath(); pts.forEach((p, i) => i ? cg.lineTo(px(p.x), py(p.y)) : cg.moveTo(px(p.x), py(p.y)));
  cg.lineWidth = width * S; cg.strokeStyle = color; cg.lineCap = 'round'; cg.lineJoin = 'round';
  if (dash) { cg.setLineDash(dash[0]); cg.lineDashOffset = dash[1]; }
  cg.stroke(); cg.setLineDash([]);
}
function poly(pts, fill, stroke, lw = .012) {
  cg.beginPath(); pts.forEach(([x, y], i) => i ? cg.lineTo(px(x), py(y)) : cg.moveTo(px(x), py(y))); cg.closePath();
  if (fill) { cg.fillStyle = fill; cg.fill(); } if (stroke) { cg.lineWidth = lw * S; cg.strokeStyle = stroke; cg.lineJoin = 'round'; cg.stroke(); }
}
function poop(x, y, s, rot = 0, squash = 1) {
  cg.save(); cg.translate(px(x), py(y)); cg.rotate(rot); cg.scale(s * S / 100, s * S / 100 * squash);
  cg.fillStyle = '#8a4b22'; cg.strokeStyle = '#4d2810'; cg.lineWidth = 3;
  for (const [yy, rx, ry] of [[0, 46, 18], [-20, 34, 15], [-37, 21, 12]]) { cg.beginPath(); cg.ellipse(0, yy, rx, ry, 0, 0, Math.PI * 2); cg.fill(); cg.stroke(); }
  cg.beginPath(); cg.moveTo(-6, -46); cg.quadraticCurveTo(4, -60, 10, -50); cg.lineWidth = 6; cg.stroke();
  cg.fillStyle = '#fff'; cg.beginPath(); cg.arc(-12, -20, 7, 0, 7); cg.arc(12, -20, 7, 0, 7); cg.fill();
  cg.fillStyle = '#111'; cg.beginPath(); cg.arc(-11, -19, 3.5, 0, 7); cg.arc(13, -19, 3.5, 0, 7); cg.fill();
  cg.restore();
}
const WATER = '#3ba7ff', WATER_D = '#1f7fd6', INNER = '#cfd9e2', CER = '#fbfcfd', LINE = '#2a3a4a';
const canvasPen = { m: (x, y) => cg.moveTo(px(x), py(y)), l: (x, y) => cg.lineTo(px(x), py(y)), q: (a, b, x, y) => cg.quadraticCurveTo(px(a), py(b), px(x), py(y)), b: (a, b, c, d, x, y) => cg.bezierCurveTo(px(a), py(b), px(c), py(d), px(x), py(y)) };
function pathFill(fn, fill, stroke, lw = .01) { cg.beginPath(); fn(canvasPen); cg.closePath(); if (fill) { cg.fillStyle = fill; cg.fill(); } if (stroke) { cg.lineWidth = lw * S; cg.strokeStyle = stroke; cg.lineJoin = 'round'; cg.stroke(); } }
function lgrad(x0, y0, x1, y1, stops) { const g = cg.createLinearGradient(px(x0), py(y0), px(x1), py(y1)); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rrect(x0, y0, x1, y1, r, fill, stroke, lw = .008) { cg.beginPath(); cg.roundRect(px(x0), py(y1), (x1 - x0) * S, (y1 - y0) * S, r * S); if (fill) { cg.fillStyle = fill; cg.fill(); } if (stroke) { cg.lineWidth = lw * S; cg.strokeStyle = stroke; cg.stroke(); } }
// state that update() fills each frame
const ST = {};
function drawCut(t) {
  cg.clearRect(0, 0, cutC.width, cutC.height);
  const m = ST.trap;                          // 0 straight .. 1 curved
  const tp = pathPts(m);
  // ---- down pipe through slab & earth ----
  const dp = DOWN[0].clone(); const de = DOWN[0].clone().lerp(DOWN[1], ST.pipeGrow);
  if (ST.pipeGrow > 0) {
    strokePts([V(-.35, .02, 0), dp, de], PIPE_W * 2 + .05, '#6f7780');
    strokePts([V(-.35, .02, 0), dp, de], PIPE_W * 2, '#3e444b');
  }
  // ---- ceramic cut face ----
  const CERG = lgrad(-.45, .49, .35, 0, [[0, '#ffffff'], [.6, '#f2f6f9'], [1, '#dbe4ec']]);
  const INNG = lgrad(0, .49, 0, .1, [[0, '#e9eff5'], [1, '#bfcdda']]);
  pathFill(profilePath, CERG, LINE, .011);
  // soft inner shading along the cut edge
  cg.save(); pathFill(profilePath); cg.clip(); cg.lineWidth = .05 * S; cg.strokeStyle = 'rgba(120,145,170,.18)'; pathFill(profilePath, null, 'rgba(120,145,170,.18)', .05); cg.restore();
  // bowl cavity
  pathFill(bowlPath, INNG, LINE, .009);
  // channel (walls then inside)
  const full = [...tp, V(-.35, -.32, 0)];
  strokePts(full, PIPE_W * 2 + .022, LINE); strokePts(full, PIPE_W * 2, '#cdd9e4');
  pathFill(bowlPath, INNG); // re-cover joint
  // rim lips with the little rinse channel
  for (const [x, w] of [[-.06, .05], [.37, .05]]) { cg.beginPath(); cg.ellipse(px(x), py(.468), w * S * .7, .026 * S, 0, 0, 7); cg.fillStyle = '#fbfdff'; cg.fill(); cg.lineWidth = .006 * S; cg.strokeStyle = LINE; cg.stroke();
    cg.beginPath(); cg.ellipse(px(x), py(.47), w * S * .32, .011 * S, 0, 0, 7); cg.fillStyle = '#b9c8d6'; cg.fill(); }
  // glossy highlights
  cg.save(); cg.globalAlpha = .9; cg.strokeStyle = '#ffffff'; cg.lineCap = 'round'; cg.lineWidth = .012 * S;
  cg.beginPath(); cg.moveTo(px(.405), py(.43)); cg.quadraticCurveTo(px(.415), py(.37), px(.36), py(.31)); cg.stroke();
  cg.lineWidth = .008 * S; cg.beginPath(); cg.moveTo(px(-.44), py(.38)); cg.quadraticCurveTo(px(-.45), py(.25), px(-.43), py(.12)); cg.stroke(); cg.restore();
  // seat (cut): front and back pieces sitting on the rim
  rrect(.2, .49, .445, .53, .018, '#ffffff', LINE, .007); rrect(-.13, .49, .03, .53, .018, '#ffffff', LINE, .007);
  if (ST.pipeGrow > 0) strokePts([V(-.35, -.01, 0), dp, de], PIPE_W * 2, '#3e444b');
  // ---- water ----
  // still water held in the trap (seal)
  if (ST.seal > 0) {
    cg.globalAlpha = ST.seal;
    strokePts(tp.slice(0, crestIdx + 1), PIPE_W * 2 - .004, WATER);
    cg.globalAlpha = 1;
  }
  // bowl water (clip bowl, fill below level)
  const lvl = ST.level;
  if (lvl > .1) { cg.save(); pathFill(bowlPath); cg.clip(); cg.fillStyle = lgrad(0, lvl, 0, .1, [[0, '#6cc8ff'], [1, '#1f86e0']]); cg.fillRect(0, py(lvl), cutC.width, cutC.height); cg.fillStyle = 'rgba(255,255,255,.7)'; cg.beginPath(); for (let i = 0; i <= 40; i++) { const xx = -.1 + i * .0125; const yy = lvl + Math.sin(xx * 40 + t * 5) * .004; i ? cg.lineTo(px(xx), py(yy)) : cg.moveTo(px(xx), py(yy)); } cg.lineTo(px(.4), py(lvl - .012)); cg.lineTo(px(-.1), py(lvl - .012)); cg.closePath(); cg.fill(); cg.restore(); }
  // full siphon column (fraction along trap + down pipe)
  const all = [...tp, ...DOWN.map(p => p.clone()), V(-.35, -1.5, 0)];
  if (ST.column > 0) {
    const sub = polyline(all, ST.colStart || 0, ST.column);
    strokePts(sub, PIPE_W * 2 - .004, WATER);
    if (ST.flow > 0) { cg.globalAlpha = ST.flow; strokePts(sub, .02, 'rgba(255,255,255,.85)', [[.05 * S, .07 * S], t * 2.6 * S]); cg.globalAlpha = 1; }
  }
  // gulping air bubbles
  if (ST.bubbles > 0) {
    for (let i = 0; i < 7; i++) {
      const u = ((t * .9 + i / 7) % 1); const p = polyline(all, 0, Math.max(.02, u * .5)).pop();
      cg.globalAlpha = ST.bubbles; cg.beginPath(); cg.arc(px(p.x + Math.sin(i * 3) * .015), py(p.y), (.018 + (i % 3) * .006) * S, 0, 7);
      cg.fillStyle = '#ffffff'; cg.fill(); cg.lineWidth = 2; cg.strokeStyle = WATER_D; cg.stroke(); cg.globalAlpha = 1;
    }
  }
  // water pouring in from the rim / cup
  if (ST.pour > 0) {
    cg.globalAlpha = ST.pour; cg.beginPath();
    const x0 = ST.pourX ?? .2; cg.moveTo(px(x0 - .02), py(.48)); cg.lineTo(px(x0 + .02), py(.48)); cg.lineTo(px(x0 + .015), py(lvl)); cg.lineTo(px(x0 - .015), py(lvl)); cg.closePath();
    cg.fillStyle = WATER; cg.fill(); cg.globalAlpha = 1;
  }
  // poop
  if (ST.poop) { const p = ST.poop; poop(p.x, p.y, .07 * (p.s ?? 1), p.r || 0, p.sq || 1); }
  // ---- tank ----
  if (ST.tank > 0) {
    const dy = ST.tankY;
    cg.save(); cg.translate(0, -dy * S); cg.globalAlpha = Math.min(1, ST.tank * 1.5);
    rrect(-.525, .465, -.115, 1.045, .045, lgrad(-.52, 1.0, -.12, .5, [[0, '#ffffff'], [1, '#dde6ee']]), LINE, .011);
    rrect(-.5, .49, -.14, 1.02, .025, lgrad(0, 1.02, 0, .49, [[0, '#eef3f8'], [1, '#cfdbe6']]), LINE, .007);
    rrect(-.545, 1.04, -.095, 1.09, .02, lgrad(0, 1.09, 0, 1.04, [[0, '#ffffff'], [1, '#e3eaf0']]), LINE, .009);
    // water in tank
    const tl = ST.tankLvl;
    if (tl > .5) { cg.save(); cg.beginPath(); cg.roundRect(px(-.5), py(1.02), .36 * S, .53 * S, .025 * S); cg.clip(); cg.fillStyle = lgrad(0, tl, 0, .49, [[0, '#6cc8ff'], [1, '#1f86e0']]); cg.globalAlpha = .92; cg.fillRect(px(-.5), py(tl), .36 * S, (tl - .49) * S); cg.globalAlpha = 1;
      cg.fillStyle = 'rgba(255,255,255,.6)'; cg.fillRect(px(-.5), py(tl), .36 * S, .009 * S); cg.restore(); }
    // overflow tube
    poly([[-.24, .5], [-.21, .5], [-.21, .97], [-.24, .97]], '#f2f2f2', LINE, .006);
    // outlet + flapper (obturador)
    poly([[-.3, .46], [-.22, .46], [-.22, .49], [-.3, .49]], INNER);
    cg.save(); cg.translate(px(-.305), py(.5)); cg.rotate(-ST.flapper * 1.1);
    cg.fillStyle = '#e0533b'; cg.strokeStyle = LINE; cg.lineWidth = 3; cg.beginPath(); cg.roundRect(0, -.02 * S, .1 * S, .028 * S, 6); cg.fill(); cg.stroke();
    cg.restore();
    // chain/rod from button to flapper
    cg.strokeStyle = '#666'; cg.lineWidth = 3; cg.beginPath(); cg.moveTo(px(-.32), py(1.0)); cg.lineTo(px(-.25 + .0), py(.52 + ST.flapper * .06)); cg.stroke();
    // fill valve + float arm + ball (boia)
    poly([[-.47, .49], [-.43, .49], [-.43, .93], [-.47, .93]], '#9aa3ad', LINE, .006);
    const by = clamp(tl, .66, .9) - .005; const bx = -.33;
    cg.strokeStyle = LINE; cg.lineWidth = .012 * S; cg.beginPath(); cg.moveTo(px(-.45), py(.93)); cg.lineTo(px(bx), py(by + .01)); cg.stroke();
    cg.beginPath(); cg.arc(px(bx), py(by), .045 * S, 0, 7); cg.fillStyle = ST.ballGlow ? '#ffc928' : '#ff9f43'; cg.fill(); cg.lineWidth = 3; cg.strokeStyle = LINE; cg.stroke();
    // incoming jet from the valve
    if (ST.valve > 0) { cg.globalAlpha = ST.valve; cg.fillStyle = WATER; cg.fillRect(px(-.47), py(.92), .03 * S, (.92 - .5) * S); cg.globalAlpha = 1; }
    // water from tank to rim / bowl
    if (ST.flapper > .3 && tl > .5) { cg.fillStyle = WATER; cg.globalAlpha = .9; cg.beginPath(); cg.moveTo(px(-.3), py(.47)); cg.quadraticCurveTo(px(-.2), py(.40), px(-.07), py(.42)); cg.lineTo(px(-.07), py(.36)); cg.quadraticCurveTo(px(-.2), py(.36), px(-.25), py(.46)); cg.fill(); cg.globalAlpha = 1; }
    // button
    rrect(-.37, 1.09, -.27, 1.11 - ST.press * .012, .008, lgrad(0, 1.11, 0, 1.09, [[0, '#ffffff'], [1, '#aab4be']]), LINE, .005);
    cg.restore();
  }
  cutTex.needsUpdate = true;
}

// ================= character =================
function makeChar() {
  const g = new THREE.Group();
  const skin = mat('#d99a6c'), shirt = mat('#1f4fd8'), pants = mat('#2b2b3a'), cap = mat('#ffc928');
  const hip = new THREE.Group(); hip.position.y = .85; g.add(hip);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-.15, 0, 0); legR.position.set(.15, 0, 0); hip.add(legL, legR);
  box(.24, .8, .26, pants, 0, -.4, 0, legL); box(.26, .12, .34, '#5a3a22', 0, -.8, .04, legL);
  box(.24, .8, .26, pants, 0, -.4, 0, legR); box(.26, .12, .34, '#5a3a22', 0, -.8, .04, legR);
  const torso = new THREE.Group(); hip.add(torso);
  box(.62, .72, .36, shirt, 0, .36, 0, torso);
  box(.2, .2, .02, '#ffc928', .16, .55, .19, torso);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-.42, .66, 0); armR.position.set(.42, .66, 0); torso.add(armL, armR);
  box(.2, .62, .22, shirt, 0, -.28, 0, armL); box(.18, .16, .2, skin, 0, -.66, 0, armL);
  box(.2, .62, .22, shirt, 0, -.28, 0, armR); box(.18, .16, .2, skin, 0, -.66, 0, armR);
  const head = new THREE.Group(); head.position.y = .95; torso.add(head);
  box(.5, .5, .48, skin, 0, .2, 0, head);
  const eyeL = box(.08, .11, .02, '#111', -.11, .24, .25, head), eyeR = box(.08, .11, .02, '#111', .11, .24, .25, head);
  const mouth = box(.16, .04, .02, '#6b2a1a', 0, .07, .25, head);
  box(.54, .16, .52, cap, 0, .5, 0, head); box(.5, .04, .25, cap, 0, .43, .34, head);
  sph(.05, '#e0a800', 0, .6, 0, head, 0);
  const handR = new THREE.Object3D(); handR.position.set(0, -.72, .05); armR.add(handR);
  g.userData = { hip, legL, legR, torso, armL, armR, head, eyeL, eyeR, mouth, handR };
  return g;
}
const hero = makeChar(); hero.scale.setScalar(.8); scene.add(hero);
function pose(c, t, { walk = 0, wave = 0, carry = 0, reach = 0, shrug = 0, jump = 0, shiver = 0, reachR = 0, nose = 0, pour = 0 } = {}) {
  const u = c.userData; const s = Math.sin(t * 9) * walk;
  u.legL.rotation.x = s * .6; u.legR.rotation.x = -s * .6;
  u.hip.position.y = .85 + Math.abs(Math.cos(t * 9)) * .05 * walk + Math.sin(t * 2) * .01;
  u.torso.rotation.z = Math.sin(t * 1.7) * .02;
  u.armL.rotation.set(-s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3, 0, -shrug * .9);
  u.armR.rotation.set(s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3, 0, shrug * .9);
  u.head.rotation.set(0, 0, Math.sin(t * 1.3) * .04 + shrug * .15);
  u.hip.position.y += Math.abs(Math.sin(t * 7)) * .35 * jump;
  if (reachR) u.armR.rotation.x = -reachR * 1.4;
  if (pour) { u.armR.rotation.x = -1.3 * pour; u.armR.rotation.z = .2 * pour; }
  if (nose) { u.armR.rotation.x = -2.5 * nose; u.armR.rotation.z = -.45 * nose; u.armL.rotation.z = -.5 * nose; u.head.rotation.x = .15 * nose; u.head.rotation.y = Math.sin(t * 14) * .12 * nose; }
  if (wave) { u.armR.rotation.x = -2.8 * wave; u.armR.rotation.z = (.3 + Math.sin(t * 10) * .35) * wave; }
  c.rotation.z = shiver ? Math.sin(t * 60) * .03 : 0;
  const blink = (t % 3.1) < .12 ? .15 : 1; u.eyeL.scale.y = u.eyeR.scale.y = blink;
  u.mouth.scale.x = nose ? .6 : 1;
}
const cup = new THREE.Group(); scene.add(cup);
cyl(.07, .055, .14, mat('#ff8ad8'), 10, 0, 0, 0, cup);
// smell puffs, confetti
const puffs = []; for (let i = 0; i < 18; i++) puffs.push(sph(.09, mat('#8fd14f', { transparent: true, opacity: .8, emissive: '#5fa030', emissiveIntensity: .35 }), 0, 0, 0, scene, 1));
const confetti = []; const confCols = ['#ffc928', '#1f4fd8', '#e0533b', '#3f9b45', '#ffffff', '#ff8ad8'];
for (let i = 0; i < 80; i++) { const c = box(.06, .015, .09, confCols[i % 6], 0, 0, 0); c.castShadow = false; confetti.push(c); }
const handPos = new THREE.Vector3();

// ================= timeline =================
const SH = [
  { id: 'A', s: 0.0, e: 3.9 },     // hook: flush & suck
  { id: 'B', s: 3.9, e: 7.96 },    // straight pipe to sewer
  { id: 'C', s: 7.96, e: 10.36 },  // smell comes up
  { id: 'D', s: 10.36, e: 16.7 },  // curve -> seal -> SIFÃO
  { id: 'E', s: 16.7, e: 20.84 },  // a cup is not enough
  { id: 'F', s: 20.84, e: 26.36 }, // tank arrives: CAIXA ACOPLADA
  { id: 'G', s: 26.36, e: 32.34 }, // button, column fills, siphon pulls
  { id: 'H', s: 32.34, e: 36.54 }, // EFEITO SIFÃO + glub
  { id: 'I', s: 36.54, e: 42.06 }, // refill: BOIA
  { id: 'J', s: 42.06, e: 45.96 }, // recap
  { id: 'K', s: 45.96, e: 48.8 },  // parabéns
  { id: 'L', s: 48.8, e: 999 },    // ending card
];
function setCam(p0, p1, l0, l1, k) {
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
}
// poop travelling along the siphon path (u in 0..1 of trap+down pipe)
function poopOnPath(u, m = 1) {
  const all = [...pathPts(m), ...DOWN.map(p => p.clone())];
  const p = polyline(all, 0, Math.max(.001, u)).pop();
  return { x: p.x, y: p.y + .01, s: 1.2, r: u * 9, sq: 1 };
}
const BOWL_POOP = (lvl, t) => ({ x: .17, y: Math.min(lvl, .34) - .02 + Math.sin(t * 3) * .006, s: 1.7, r: Math.sin(t * 2) * .08 });
// one flush sequence, reused by A and G/H. tb = button time; returns state pieces
function flush(t, T) {
  const flap = prog(t, T.flap, T.flap + .2) * (1 - prog(t, T.tank1, T.tank1 + .3));
  const tankLvl = lerp(.92, .55, ease(prog(t, T.flap + .1, T.tank1)));
  const rise = ease(prog(t, T.flap + .2, T.col0 + .3));
  const colFill = ease(prog(t, T.col0, T.col1));
  const drain = ease(prog(t, T.drain0, T.drain1));
  const refill = T.refill0 ? ease(prog(t, T.refill0, T.refill1)) : 0;
  const level = lerp(CREST_Y, .41, rise) - drain * (.41 - .17) + refill * (CREST_Y - .17);
  const colEnd = 1 - ease(prog(t, T.end0, T.end1));
  const gulp = prog(t, T.end0 - .1, T.end0 + .1) * (1 - prog(t, T.end1 + .2, T.end1 + .5));
  return { flap, tankLvl, level, column: colFill * (colEnd > .02 ? 1 : 0), colStart: 1 - colEnd, flow: prog(t, T.col1, T.col1 + .4) * colEnd, bubbles: gulp,
    pour: flap > .3 ? Math.min(1, flap * 2) * (1 - drain) : 0, poopU: ease(prog(t, T.poop0, T.poop1)) };
}
const FA = { flap: .5, tank1: 1.6, col0: 1.15, col1: 1.6, drain0: 1.75, drain1: 3.3, poop0: 1.75, poop1: 2.8, end0: 3.25, end1: 3.75 };
const FG = { flap: 27.15, tank1: 29.0, col0: 28.8, col1: 29.8, drain0: 30.1, drain1: 32.6, poop0: 30.25, poop1: 31.7, end0: 34.3, end1: 35.3, refill0: 35.3, refill1: 36.5 };
let FING = null; const btnPos = new THREE.Vector3();
function hideAll() { FING = null; puffs.forEach(p => p.visible = false); confetti.forEach(c => c.visible = false); cup.visible = false; hero.visible = true; }
function smell(t, t0, { blockAt = null, out = true } = {}) {
  // green puffs rising from the sewer up the pipe; optionally stopped at the seal
  puffs.forEach((p, i) => {
    const st = t0 + i * .13; if (t < st) return;
    const ph = ((t - st) * .38) % 1; p.visible = true;
    let pos;
    const pipeTop = 0, bowlY = .45;
    const y = lerp(-1.5, 2.2, ph);
    if (blockAt !== null && y > blockAt) { // bounce down under the seal
      const b = (y - blockAt); pos = V(-.35 + Math.sin(i + t * 3) * .03, blockAt - (b * .4) % .25, .06);
      p.material.opacity = .8 * (1 - clamp(b / 1.2));
    } else if (y < pipeTop) { pos = V(-.35 + Math.sin(i * 1.7 + t * 4) * .02, y, .06); p.material.opacity = .85; }
    else if (y < bowlY) { const f = y / bowlY; pos = V(lerp(-.35, .12, f), y, .06); p.material.opacity = .85; }
    else { if (!out) { p.visible = false; return; } pos = V(.12 + Math.sin(i * 2.3) * (y - bowlY) * .5, y, .06 - (y - bowlY) * .25); p.material.opacity = .85 * (1 - clamp((y - bowlY) / 1.8)); }
    p.position.copy(pos.multiplyScalar(TS)); p.position.z = .08; p.scale.setScalar(.7 + (y > .45 ? (y - .45) * .9 : 0) + Math.sin(t * 4 + i) * .08);
  });
}
function update(t) {
  hideAll();
  const sh = SH.find(s => t >= s.s && t < s.e); const k = prog(t, sh.s, sh.e); const id = sh.id;
  // defaults: complete modern toilet at rest
  Object.assign(ST, { trap: 1, seal: 1, level: CREST_Y, pipeGrow: 1, column: 0, colStart: 0, flow: 0, bubbles: 0, pour: 0, pourX: .2, poop: null,
    tank: 1, tankY: 0, tankLvl: .92, flapper: 0, valve: 0, press: 0, ballGlow: 0 });
  hero.position.set(1.4, 0, -1.3); hero.rotation.y = -.4; pose(hero, t, {});
  if (id === 'A') {
    setCam([.7, 1.5, 6.8], [.45, 1.3, 6.0], [.3, .95, -.6], [.15, .85, -.4], ease(k));
    const f = flush(t, FA);
    Object.assign(ST, { flapper: f.flap, tankLvl: f.tankLvl, level: f.level, column: f.column, colStart: f.colStart, flow: f.flow, bubbles: f.bubbles, pour: f.pour, pourX: .0, press: prog(t, .3, .45) * (1 - prog(t, .7, .9)) });
    ST.poop = f.poopU > 0 ? poopOnPath(f.poopU) : BOWL_POOP(ST.level, t);
    if (f.poopU >= 1) ST.poop = null;
    hero.position.set(1.15, 0, -1.0); hero.rotation.y = -.9;
    pose(hero, t, { shrug: prog(t, 2.9, 3.2) * .6 });
    FING = { a: 0, p: .3, b: 1.0 };
  }
  if (id === 'B') {
    // back in time: no tank, no curve; the pipe grows down to the sewer
    const back = ease(prog(t, 3.9, 4.4));
    ST.tank = 1 - back; ST.tankY = back * .5; ST.trap = 0; ST.seal = 0; ST.level = .12;
    ST.pipeGrow = ease(prog(t, 5.5, 7.2));
    setCam([.4, 1.2, 6.0], [.6, -.2, 9.2], [.1, .7, -.4], [.5, -.8, -.4], ease(prog(t, 3.9, 7.0)));
    hero.position.set(1.4, 0, -1.3); hero.rotation.y = -.35; pose(hero, t, { reach: ease(prog(t, 5.3, 5.7)) * (1 - ease(prog(t, 7.2, 7.6))) * .5 });
  }
  if (id === 'C') {
    ST.tank = 0; ST.trap = 0; ST.seal = 0; ST.level = .12;
    setCam([.6, -.2, 9.2], [.8, .6, 8.4], [.5, -.8, -.4], [.6, .3, -.4], ease(k));
    smell(t, 7.9);
    hero.position.set(1.4, 0, -1.3); hero.rotation.y = -.35 + Math.sin(t * 3) * .1;
    pose(hero, t, { nose: ease(prog(t, 8.9, 9.3)), shiver: t > 9.3 ? 1 : 0 });
  }
  if (id === 'D') {
    ST.tank = 0; ST.level = .12;
    ST.trap = ease(prog(t, 10.9, 12.6));
    const fillW = ease(prog(t, 12.7, 13.9)); ST.seal = fillW; ST.level = lerp(.12, CREST_Y, fillW) * (ST.trap > .99 ? 1 : 0) || .12;
    ST.pour = prog(t, 12.6, 12.8) * (1 - prog(t, 13.8, 14.0)); ST.pourX = .2;
    setCam([.9, .6, 7.6], [.1, .1, 5.2], [.5, .4, -.4], [-.1, -.15, -.3], ease(prog(t, 10.36, 12.4)));
    if (t > 13.7) smell(t, 13.7, { blockAt: -.0 + .02 });
    hero.position.set(1.4, 0, -1.3); hero.rotation.y = -.5; pose(hero, t, { shrug: prog(t, 15.0, 15.3) * (1 - prog(t, 16.2, 16.6)) * .5 });
  }
  if (id === 'E') {
    ST.tank = 0;
    const pr = prog(t, 17.6, 19.0);
    ST.pour = pr > 0 && pr < 1 ? .9 : 0; ST.pourX = .26;
    ST.level = CREST_Y + Math.sin(pr * Math.PI) * .03;
    ST.poop = BOWL_POOP(ST.level, t); ST.poop.r += Math.sin(t * 6) * .1 * (pr > 0 && pr < 1);
    setCam([1.2, 1.4, 6.4], [.9, 1.2, 5.6], [.5, .8, -.6], [.35, .7, -.5], ease(k));
    hero.position.set(1.05, 0, -.35); hero.rotation.y = -Math.PI / 2;
    pose(hero, t, { pour: ease(prog(t, 17.2, 17.6)) * (1 - ease(prog(t, 19.2, 19.6))), shrug: ease(prog(t, 19.6, 20.0)) * .8 });
    cup.visible = t < 19.6; hero.updateMatrixWorld(true); hero.userData.handR.getWorldPosition(handPos);
    cup.position.copy(handPos).add(V(-.06, .02, 0)); cup.rotation.z = ease(prog(t, 17.4, 17.9)) * 1.9 * (1 - ease(prog(t, 19.0, 19.4)));
  }
  if (id === 'F') {
    const down = easeOut(prog(t, 21.3, 22.3));
    ST.tank = clamp(prog(t, 21.2, 21.4) * 2); ST.tankY = (1 - down) * .9; ST.tankLvl = lerp(.5, .92, ease(prog(t, 22.4, 23.6)));
    ST.valve = prog(t, 22.35, 22.45) * (1 - prog(t, 23.5, 23.7));
    ST.poop = BOWL_POOP(ST.level, t);
    setCam([.8, 1.2, 5.8], [.3, 1.05, 4.9], [.1, .85, -.4], [-.1, .8, -.3], ease(k));
    hero.position.set(1.3, 0, -1.2); hero.rotation.y = -.6; pose(hero, t, { jump: prog(t, 22.3, 22.5) * (1 - prog(t, 22.8, 23.0)) * .3 });
  }
  if (id === 'G' || id === 'H') {
    const f = flush(t, FG);
    Object.assign(ST, { flapper: f.flap, tankLvl: f.tankLvl, level: f.level, column: f.column, colStart: f.colStart, flow: f.flow, bubbles: f.bubbles, pour: f.pour, pourX: .0, valve: id === 'H' ? prog(t, 33.0, 33.3) : 0, press: prog(t, 26.85, 27.0) * (1 - prog(t, 27.3, 27.5)) });
    ST.poop = f.poopU > 0 ? poopOnPath(f.poopU) : BOWL_POOP(ST.level, t); if (f.poopU >= 1) ST.poop = null;
    if (id === 'G') {
      setCam([.8, 1.3, 5.8], [.05, .3, 5.0], [.0, .85, -.4], [-.1, -.1, -.3], ease(prog(t, 27.4, 29.6)));
      hero.position.set(1.15, 0, -1.0); hero.rotation.y = -.9; pose(hero, t, {}); FING = { a: 26.3, p: 26.85, b: 27.7 };
    } else {
      setCam([.05, .3, 5.0], [0, .15, 4.6], [-.1, -.1, -.3], [-.1, -.1, -.3], ease(k));
      hero.position.set(.9, 0, -1.2); hero.rotation.y = -.8; pose(hero, t, {});
    }
  }
  if (id === 'I') {
    // refill: valve jet, tank rises, the ball closes the valve
    const rise = ease(prog(t, 36.8, 39.9));
    ST.tankLvl = lerp(.55, .92, rise); ST.valve = 1 - prog(t, 39.8, 39.95); ST.ballGlow = t > 40.9 ? 1 : 0;
    setCam([-.1, 1.25, 4.4], [-.25, 1.1, 3.8], [-.35, 1.05, -.2], [-.4, 1.05, -.2], ease(k));
    hero.position.set(.9, 0, -1.2); hero.rotation.y = -.9; pose(hero, t, {});
  }
  if (id === 'J') {
    setCam([.9, .9, 9.4], [1.0, .8, 9.8], [.6, .1, -.5], [.6, .1, -.5], ease(k));
    ST.seal = 1; smell(t, 42.0, { blockAt: .02 });
    hero.position.set(1.4, 0, -1.3); hero.rotation.y = -.3; pose(hero, t, {});
  }
  if (id === 'K' || id === 'L') {
    setCam([1.2, 1.6, 8.2], [1.1, 1.7, 7.8], [.9, 1.0, -.6], [.9, 1.1, -.6], ease(prog(t, 45.96, 53)));
    hero.position.set(1.3, 0, -1.1); hero.rotation.y = -.2;
    if (id === 'K') pose(hero, t, { carry: 1, jump: 1 }); else pose(hero, t, { wave: 1 });
    confetti.forEach((c, i) => { const st = 46.0 + rnd(i) * .6; if (t < st) return; c.visible = true; const f = t - st;
      c.position.set(-.8 + rnd(i + 9) * 4.4, 3.3 - f * (1.0 + rnd(i + 3)), -2.9 + rnd(i + 5) * 2.8);
      c.rotation.set(f * 4 + i, f * 3, f * 5); if (c.position.y < .02) c.position.y = .02; });
  }
  tankG.position.y = ST.tankY; tankG.visible = ST.tank > .3; bh1.position.y = bh2.position.y = .008 - ST.press * .012;
  drawCut(t);
}

// ================= overlay: captions, tags, comics, ending =================
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const KEY = /^(descarga|cocô|suga|esgoto|cheiro|curva|sifão|água|caixa|acoplada|botão|efeito|glub|boia|aguinha|seis|litros|canudinho|curioso)$/i;
const clean = w => w.replace(/[.,!?…:]/g, '');
function caption(t) {
  let cur = null;
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i], nx = WORDS[i + 1];
    const end = nx ? Math.min(nx.start, w.end + .5) : w.end + .5;
    if (t >= w.start && t < end) { cur = w; break; }
  }
  if (!cur) return;
  const word = clean(cur.w); if (!word) return;
  const key = KEY.test(word);
  const pop = backOut(prog(t, cur.start, cur.start + .12));
  const label = word.charAt(0).toUpperCase() + word.slice(1);
  ctx.save(); ctx.translate(W / 2, 1330); ctx.scale(.7 + .3 * pop, .7 + .3 * pop);
  ctx.font = '800 118px Baloo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#141414'; ctx.strokeText(label, 0, 0);
  ctx.fillStyle = key ? '#ffc928' : '#ffffff'; ctx.fillText(label, 0, 0);
  ctx.restore();
}
function tag(t, text, a, b, x, y, rot = -.06) {
  const k = prog(t, a, a + .3); if (t < a || t > b) return;
  const s = backOut(k) * (1 - prog(t, b - .2, b));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = '800 84px Baloo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = '#141414'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#ffc928'; ctx.fillText(text, 0, 0); ctx.restore();
}
function comic(t, text, a, b, x, y, color = '#ff3b3b') {
  if (t < a || t > b) return; const s = backOut(prog(t, a, a + .2)) * (1 - prog(t, b - .15, b));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(s, s);
  ctx.font = '800 130px Baloo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#ffffff'; ctx.strokeText(text, 0, 0);
  ctx.lineWidth = 12; ctx.strokeStyle = '#141414'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
const logoImg = new Image(); logoImg.src = 'logo.png';
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function check(x, y, s, col) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 10 * s; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 16 * s, y); ctx.lineTo(x - 4 * s, y + 13 * s); ctx.lineTo(x + 18 * s, y - 14 * s); ctx.stroke(); ctx.restore(); }
function bell(x, y, s, col, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-22, 14); ctx.quadraticCurveTo(-20, -26, 0, -26); ctx.quadraticCurveTo(20, -26, 22, 14); ctx.lineTo(28, 20); ctx.lineTo(-28, 20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 26, 7, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(0, -29, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function finger(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.45); ctx.scale(s, s);
  ctx.lineWidth = 9; ctx.strokeStyle = '#141414'; ctx.fillStyle = '#e8a77a';
  rr(-38, 0, 76, 210, 38); ctx.fill(); ctx.stroke();
  rr(-80, 150, 170, 190, 60); ctx.fill(); ctx.stroke();
  rr(-24, 14, 48, 50, 20); ctx.fillStyle = '#f7d0b4'; ctx.fill();
  ctx.restore();
}
const END0 = 48.8, TAP = 52.35;
function ending(t) {
  if (t < END0) return;
  const k = backOut(prog(t, END0, END0 + .45));
  ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(-330, -270, 660, 560, 60); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#141414'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, -110, 128, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(logoImg, -128, -238, 256, 256); ctx.restore();
  ctx.beginPath(); ctx.arc(0, -110, 128, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#ffc928'; ctx.stroke();
  ctx.font = '800 64px Baloo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#141414';
  ctx.fillText('O Curioso', 0, 62);
  const press = t >= TAP - .08 && t < TAP + .12 ? .9 : 1; const done = t >= TAP;
  ctx.save(); ctx.translate(0, 180); ctx.scale(press, press);
  if (MODE === 'seguir') {
    ctx.fillStyle = done ? '#e4e6eb' : '#1d8cf8'; rr(-230, -55, 460, 110, 26); ctx.fill();
    ctx.font = '800 60px Baloo'; ctx.fillStyle = done ? '#141414' : '#ffffff';
    if (done) { ctx.fillText('Seguindo', -20, 4); check(150, 0, 1.3, '#141414'); } else ctx.fillText('Seguir', 0, 4);
  } else {
    ctx.fillStyle = done ? '#e4e6eb' : '#e62117'; rr(-270, -55, 540, 110, 55); ctx.fill();
    ctx.font = '800 52px Baloo'; ctx.fillStyle = done ? '#141414' : '#ffffff';
    if (done) { ctx.fillText('INSCRITO', -10, 4); bell(170, -2, 1.05, '#141414', Math.sin((t - TAP) * 30) * .35 * Math.max(0, 1 - (t - TAP) / 1.2)); }
    else ctx.fillText('INSCREVER-SE', 0, 4);
  }
  ctx.restore();
  if (t >= TAP && t < TAP + .6) { const r = prog(t, TAP, TAP + .6); ctx.beginPath(); ctx.arc(185, 180, 40 + r * 220, 0, Math.PI * 2);
    ctx.lineWidth = 14 * (1 - r); ctx.strokeStyle = MODE === 'seguir' ? 'rgba(29,140,248,.8)' : 'rgba(230,33,23,.8)'; ctx.stroke(); }
  ctx.restore();
  if (t > TAP - .85) {
    const inK = ease(prog(t, TAP - .85, TAP - .2)), outK = ease(prog(t, TAP + .85, TAP + 1.55));
    const dip = t >= TAP - .12 && t < TAP + .12 ? 24 : 0;
    const fx = W / 2 + 185, fy = 560 + 180 + 15 + dip;
    finger(lerp(fx + 420, fx, inK) + outK * 500, lerp(fy + 600, fy, inK) + outK * 700, 1);
  }
  tag(t, 'COMENTE: DESCARGA', END0 + .2, 999, W / 2, 960, -.03);
}
window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  if (Q.get('clean')) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,30,60,.32)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (FING && t >= FING.a && t <= FING.b + .6) {
    btn3.getWorldPosition(btnPos); btnPos.project(camera);
    const bx = (btnPos.x + 1) / 2 * W, by = (1 - btnPos.y) / 2 * H;
    const inK = ease(prog(t, FING.a, FING.p - .05)), outK = ease(prog(t, FING.b, FING.b + .5));
    const dip = t >= FING.p - .05 && t < FING.p + .25 ? 10 : 0;
    finger(bx + (1 - inK) * 300 + outK * 300, by - 4 + dip + (1 - inK) * 500 + outK * 500, .55);
  }
  comic(t, 'SHHHUUUP!', 1.6, 2.7, W / 2, 560, '#3ba7ff');
  tag(t, 'ELA SUGA!', 2.8, 3.9, W / 2, 470);
  comic(t, 'CLAC!', 7.0, 7.8, 760, 600, '#ff8a00');
  tag(t, 'ESGOTO', 7.2, 7.96, W / 2, 470);
  comic(t, 'ECA!', 9.2, 10.3, 760, 560);
  tag(t, 'SIFÃO', 15.82, 16.7, W / 2, 470);
  comic(t, 'GLUP?', 19.3, 20.6, 760, 600, '#3ba7ff');
  comic(t, '6 LITROS', 22.6, 24.2, W / 2, 600, '#3ba7ff');
  tag(t, 'CAIXA ACOPLADA', 24.68, 26.36, W / 2, 470);
  comic(t, 'CLIC!', 26.95, 27.7, 760, 600, '#ff8a00');
  comic(t, 'SHHHUUUP!', 30.2, 31.4, W / 2, 600, '#3ba7ff');
  tag(t, 'EFEITO SIFÃO', 32.9, 36.54, W / 2, 470);
  comic(t, 'GLUB!', 34.4, 35.4, 760, 640, '#3ba7ff');
  comic(t, 'TIC!', 39.85, 40.6, 760, 640, '#ff8a00');
  tag(t, 'BOIA', 41.0, 42.06, W / 2, 470);
  tag(t, 'ÁGUA = TAMPA DO CHEIRO', 43.9, 45.96, W / 2, 470, -.04);
  ending(t);
  caption(t);
};
await document.fonts.load('800 100px Baloo'); await logoImg.decode();
window.READY = true;
