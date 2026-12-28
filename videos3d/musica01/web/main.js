import * as THREE from 'three';

/* "Bah, que música!" #01 · Céu, Sol, Sul, Terra e Cor · TESTE 3D no formato do "O Curioso" (28/12/2026, pedido do usuário):
   cena low-poly em Three.js, bonecos de blocos (Lauro, Piá, Guria, Cusco + turistas e bichos), render quadro a quadro.
   Teste: os primeiros 53 s do corte (abertura, 1ª parte e o 1º refrão). Letra inteira embaixo (letra.json). */
const W = 1080, H = 1920;
const LETRA = await (await fetch('letra.json')).json();
const TL = await (await fetch('timeline.json')).json();
const BEATS = TL.beats;

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const PI = Math.PI;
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
function cone(r, h, c, seg = 6, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = true; (parent || scene).add(m); return m;
}
const beatIdx = t => { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++; return i; };
const beatPh = t => { const i = beatIdx(t), a = BEATS[i], b = BEATS[i + 1] ?? a + .534; return t < a ? 0 : clamp((t - a) / (b - a)); };
const bounce = (t, h) => Math.sin(PI * beatPh(t)) * h;

// ---------- renderer ----------
const glCanvas = document.createElement('canvas'); glCanvas.id = 'gl'; document.body.appendChild(glCanvas);
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
scene = new THREE.Scene();
const SKY_DAY = new THREE.Color('#8fd0ff'), SKY_DAWN = new THREE.Color('#ffc58f');
scene.background = SKY_DAY.clone();
scene.fog = new THREE.Fog('#bfe3f5', 18, 46);
const camera = new THREE.PerspectiveCamera(42, W / H, .05, 120);
const hemi = new THREE.HemisphereLight('#fff6e8', '#6a8a50', 1.3); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0cf', 2.4);
sun.position.set(-6, 10, 8); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 40 });
sun.shadow.bias = -0.0006; scene.add(sun);

// ================= PAMPA =================
const grassTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7cc45a'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 500; i++) { g.fillStyle = ['#6db54c', '#8ad066', '#74bd52', '#94d872'][i % 4]; g.fillRect(rnd(i) * 128, rnd(i + 500) * 128, 3, 6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 24); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const ground = new THREE.Mesh(new THREE.BoxGeometry(80, .4, 80), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); ground.position.y = -.2; ground.receiveShadow = true; scene.add(ground);
// coxilhas ao fundo
for (let i = 0; i < 9; i++) { const h = sph(6 + rnd(i) * 4, ['#6fb84d', '#5ea842', '#7cc45a'][i % 3], -30 + i * 8, -3.5, -22 - rnd(i + 9) * 8, scene, 2); h.scale.y = .35; h.receiveShadow = true; }
// trilha de terra
const path = box(1.2, .02, 40, '#d8b07a', 0, .01, -4); path.rotation.y = .25;
// umbu
const umbu = new THREE.Group(); umbu.position.set(-5.5, 0, -7); scene.add(umbu);
cyl(.5, .8, 2.4, '#6b4a2e', 8, 0, 1.2, 0, umbu);
for (let i = 0; i < 7; i++) { const l = sph(1.4 + rnd(i) * .6, '#3f8a3a', Math.cos(i) * 1.6, 3 + rnd(i + 3) * 1, Math.sin(i) * 1.4, umbu, 1); l.scale.y = .8; }
// araucárias (horizonte)
const arauc = [];
for (let i = 0; i < 6; i++) { const a = new THREE.Group(); a.position.set(6 + i * 2.6, 0, -14 - rnd(i) * 6); scene.add(a); arauc.push(a);
  cyl(.15, .2, 5, '#5a3a22', 6, 0, 2.5, 0, a);
  for (let k = 0; k < 3; k++) { const d = cyl(1.8 - k * .4, 1.6 - k * .4, .35, '#2f6a3a', 10, 0, 4.6 + k * .5, 0, a); d.scale.y = .8; } }
// cerca
for (let i = 0; i < 14; i++) { box(.12, .9, .12, '#8a6a44', -7 + i * 1.2, .45, -3.2); }
box(16, .08, .06, '#8a6a44', .8, .7, -3.2); box(16, .08, .06, '#8a6a44', .8, .4, -3.2);
// galpão
const galpao = new THREE.Group(); galpao.position.set(5, 0, -8); scene.add(galpao);
box(4, 2.2, 3, '#c98b52', 0, 1.1, 0, galpao); box(1, 1.6, .05, '#6b4a2e', 0, .8, 1.52, galpao);
const roof1 = box(4.4, .15, 2.2, '#8a3a2a', 0, 2.75, .75, galpao); roof1.rotation.x = -.6;
const roof2 = box(4.4, .15, 2.2, '#8a3a2a', 0, 2.75, -.75, galpao); roof2.rotation.x = .6;
// tronco pra sentar
const toco = cyl(.35, .4, .5, '#8a6a44', 10, 1.6, .25, .4);
// sol e nuvens
const sunM = mat('#fff2a0', { emissive: '#ffd54f', emissiveIntensity: 1.6 });
const sunMesh = sph(2.2, sunM, 8, 9, -30, scene, 2); sunMesh.castShadow = false;
const clouds = [];
for (let i = 0; i < 6; i++) { const c = new THREE.Group(); c.position.set(-18 + i * 7, 10 + rnd(i) * 3, -26); scene.add(c); clouds.push(c);
  for (let k = 0; k < 4; k++) sph(1 + rnd(i * 4 + k) * .6, mat('#ffffff', { roughness: 1 }), k * 1.1, rnd(k) * .4, 0, c, 1).castShadow = false; }
// flores e capim alto
const capins = [];
for (let i = 0; i < 160; i++) { const x = (rnd(i) - .5) * 22, z = (rnd(i + 200) - .5) * 12 + 1; if (Math.abs(x - z * .25) < .9) continue;
  const c = cone(.06, .5 + rnd(i + 3) * .4, ['#4e8a2e', '#5fa83a', '#6db54c'][i % 3], 4, x, .25, z); c.castShadow = false; capins.push(c); }
for (let i = 0; i < 40; i++) { const x = (rnd(i + 900) - .5) * 20, z = (rnd(i + 950) - .5) * 10 + 1;
  const f = sph(.08, ['#ffd54f', '#ffffff', '#ff8ad8', '#b57bff'][i % 4], x, .15, z, scene, 0); f.castShadow = false; }

// ================= personagens de blocos =================
function makePerson({ skin = '#e0a878', shirt = '#ffffff', pants = '#666', boots = '#222', hat = null, hatBrim = 0, vest = null, scarf = null, mustache = false, cap = null, dress = null, braids = null, flower = null, stripes = null, shorts = false, glasses = false, bag = null }) {
  const g = new THREE.Group();
  const hip = new THREE.Group(); hip.position.y = .85; g.add(hip);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-.15, 0, 0); legR.position.set(.15, 0, 0); hip.add(legL, legR);
  for (const L of [legL, legR]) {
    if (shorts) { box(.26, .34, .28, pants, 0, -.17, 0, L); box(.2, .46, .2, skin, 0, -.57, 0, L); }
    else box(dress ? .2 : .3, .8, dress ? .2 : .3, dress ? skin : pants, 0, -.4, 0, L);
    box(.26, .12, .34, boots, 0, -.8, .04, L);
  }
  const torso = new THREE.Group(); hip.add(torso);
  if (dress) { const sk = cone(.62, .95, dress, 10, 0, -.18, 0, torso); sk.rotation.y = PI / 10; box(.56, .55, .34, dress, 0, .42, 0, torso); box(.6, .08, .38, '#ffffff', 0, .1, 0, torso); }
  else {
    const tor = box(.62, .72, .36, shirt, 0, .36, 0, torso);
    if (stripes) for (let i = 0; i < 4; i++) box(.63, .07, .37, stripes, 0, .1 + i * .17, 0, torso);
    if (vest) { box(.2, .7, .38, vest, -.21, .36, 0, torso); box(.2, .7, .38, vest, .21, .36, 0, torso); }
    box(.64, .1, .38, '#3a2a20', 0, .04, 0, torso); box(.12, .1, .02, '#d9dde2', 0, .04, .2, torso);
  }
  if (scarf) { const s = cone(.17, .22, scarf, 3, 0, .62, .2, torso); s.rotation.x = PI; }
  if (bag) box(.4, .5, .2, bag, 0, .4, -.28, torso);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-.42, .66, 0); armR.position.set(.42, .66, 0); torso.add(armL, armR);
  for (const A of [armL, armR]) { box(.2, .62, .22, dress || shirt, 0, -.28, 0, A); box(.18, .16, .2, skin, 0, -.66, 0, A); }
  const head = new THREE.Group(); head.position.y = .95; torso.add(head);
  box(.5, .5, .48, skin, 0, .2, 0, head);
  const eyeL = box(.08, .11, .02, '#111', -.11, .24, .25, head), eyeR = box(.08, .11, .02, '#111', .11, .24, .25, head);
  const mouth = box(.16, .04, .02, '#6b2a1a', 0, .07, .25, head);
  box(.1, .05, .02, '#ff9a9a', -.18, .14, .245, head); box(.1, .05, .02, '#ff9a9a', .18, .14, .245, head);
  if (mustache) box(.3, .07, .04, '#2a1a10', 0, .12, .26, head);
  box(.52, .12, .5, braids ? braids : (hat ? '#2a1a10' : '#3b2416'), 0, .42, -.02, head);
  if (hat) { const brim = cyl(.5 + hatBrim, .5 + hatBrim, .04, hat, 14, 0, .47, 0, head); cyl(.27, .3, .26, hat, 12, 0, .6, 0, head); brim.castShadow = true; }
  if (cap) { box(.54, .16, .52, cap, 0, .5, 0, head); box(.5, .04, .25, cap, 0, .43, -.34, head); }
  if (braids) { box(.12, .5, .12, braids, -.28, 0, -.1, head); box(.12, .5, .12, braids, .28, 0, -.1, head); }
  if (flower) { sph(.07, flower, .2, .5, .15, head, 0); }
  if (glasses) { box(.42, .03, .02, '#111', 0, .24, .26, head); }
  const handR = new THREE.Object3D(); handR.position.set(0, -.72, .05); armR.add(handR);
  g.userData = { hip, legL, legR, torso, armL, armR, head, eyeL, eyeR, mouth, handR };
  return g;
}
function pose(c, t, { walk = 0, wave = 0, point = 0, cheer = 0, dance = 0, hop = 0, sing = 0, sit = 0, write = 0, hug = 0, ouch = 0 } = {}) {
  const u = c.userData; const s = Math.sin(t * 9) * walk;
  u.legL.rotation.x = s * .6 - sit * 1.5; u.legR.rotation.x = -s * .6 - sit * 1.5;
  u.hip.position.y = .85 - sit * .4 + Math.abs(Math.cos(t * 9)) * .05 * walk + Math.sin(t * 2) * .01 + hop;
  if (ouch) { u.legL.rotation.x = -1.2 * ouch; }
  const dd = Math.sin(t * 6.6) * dance;
  u.torso.rotation.z = Math.sin(t * 1.7) * .02 + dd * .12;
  u.armL.rotation.set(-s * .5 - cheer * 2.8 - hug * 1.3 - write * .4, 0, -dd * .6 - cheer * .3 + hug * .4);
  u.armR.rotation.set(s * .5 - cheer * 2.8 - hug * 1.3 - write * 1.2, 0, dd * .6 + cheer * .3 - hug * .4);
  if (point) { u.armR.rotation.x = -1.5 * point; u.armR.rotation.z = .6 * point; }
  if (wave) { u.armR.rotation.x = -2.8 * wave; u.armR.rotation.z = (.3 + Math.sin(t * 10) * .35) * wave; }
  if (write) { u.armR.rotation.y = Math.sin(t * 8) * .15 * write; }
  u.head.rotation.set(-write * .25, 0, Math.sin(t * 1.3) * .04 + dd * .1);
  const blink = (t % 3.1) < .12 ? .15 : 1; u.eyeL.scale.y = u.eyeR.scale.y = blink;
  u.mouth.scale.set(sing ? .8 : 1, sing ? 1 + 2.5 * Math.abs(Math.sin(t * 9.3)) : 1, 1);
}
const lauro = makePerson({ skin: '#d99a6c', shirt: '#f4f1ea', pants: '#7a7d84', hat: '#1e1e1e', hatBrim: .14, vest: '#6b4a2e', scarf: '#D9A021', mustache: true });
scene.add(lauro);
// a cuia na mão direita do Lauro (mão da direita dele)
const cuia = new THREE.Group(); lauro.userData.handR.add(cuia);
sph(.11, '#7a4a26', 0, -.04, .05, cuia, 1); cyl(.015, .015, .25, '#d9dde2', 6, .04, .08, .05, cuia);
const pia = makePerson({ skin: '#e6ad80', shirt: '#ffffff', stripes: '#1f6fd8', pants: '#1f4fb0', boots: '#e6ad80', cap: '#1f6fd8', shorts: true });
pia.scale.setScalar(.7); scene.add(pia);
const guria = makePerson({ skin: '#ecb894', dress: '#f6b7c8', boots: '#e6ad80', braids: '#5a3418', flower: '#ff5a8a' });
guria.scale.setScalar(.7); scene.add(guria);
const turH = makePerson({ skin: '#f1c7a4', shirt: '#3e9fd8', pants: '#e7d7b5', boots: '#5a5a5a', cap: '#e0602a', glasses: true, bag: '#e0602a' });
turH.scale.setScalar(.95); scene.add(turH);
const turM = makePerson({ skin: '#f4d0b4', dress: '#f2c14e', boots: '#e0602a', braids: '#6b3a20', hat: '#e8d29a', hatBrim: .1 });
turM.scale.setScalar(.9); scene.add(turM);

// ---------- o Cusco (de perfil, olhando pra +x) ----------
function makeDog() {
  const g = new THREE.Group();
  const fur = mat('#d9953f'), white = mat('#fff5e8'), scarfM = mat('#D9A021');
  const core = new THREE.Group(); core.position.set(0, .32, 0); g.add(core);
  const body = sph(.26, fur, 0, 0, 0, core, 2); body.scale.set(1.6, .9, 1);
  const chest = sph(.1, white, .3, 0, .0, core, 1); chest.scale.set(.6, 1, 1.4);
  const head = new THREE.Group(); head.position.set(.45, .22, 0); core.add(head);
  sph(.2, fur, 0, 0, 0, head, 2);
  sph(.1, white, .15, -.06, 0, head, 1).scale.set(1.1, .7, .9);
  sph(.04, '#1a1a1a', .25, -.03, 0, head, 0);
  sph(.035, '#1a1a1a', .14, .06, .09, head, 0); sph(.035, '#1a1a1a', .14, .06, -.09, head, 0);
  // orelha direita em pé (lado -z = direita dele olhando pra +x) e esquerda dobrada
  const earUp = cone(.07, .2, fur, 4, -.02, .24, -.1, head); earUp.rotation.x = .25;
  const earDown = cone(.07, .16, mat('#b87a2e'), 4, .06, .2, .12, head); earDown.rotation.set(-1.0, 0, -.9);
  const scarf = cone(.16, .16, scarfM, 3, .32, .05, 0, core); scarf.rotation.z = PI / 2 + .3;
  const legs = [];
  for (const [x, z] of [[.25, .12], [.25, -.12], [-.25, .12], [-.25, -.12]]) { const L = new THREE.Group(); L.position.set(x, -.08, z); core.add(L); cyl(.05, .05, .24, fur, 6, 0, -.12, 0, L); legs.push(L); }
  const tail = new THREE.Group(); tail.position.set(-.4, .1, 0); core.add(tail); const tl = cyl(.04, .03, .3, fur, 6, 0, .15, 0, tail);
  g.userData = { core, head, legs, tail };
  return g;
}
const dog = makeDog(); dog.scale.setScalar(1.25); scene.add(dog);
function poseDog(t, { run = 0, hop = 0 } = {}) {
  const u = dog.userData; const s = Math.sin(t * 16) * run;
  u.legs.forEach((L, i) => L.rotation.z = (i % 2 ? s : -s) * .8);
  u.core.position.y = .32 + Math.abs(Math.sin(t * 16)) * .06 * run + hop;
  u.tail.rotation.z = -.4 + Math.sin(t * 14) * .5;
  u.head.rotation.z = Math.sin(t * 2) * .1;
}
// ---------- bichos ----------
function makeHorse(cor) {
  const g = new THREE.Group(); const c = mat(cor), crina = mat('#2a1a10');
  const body = box(1.4, .6, .5, c, 0, 1.1, 0, g);
  const neck = box(.35, .8, .35, c, .7, 1.5, 0, g); neck.rotation.z = -.5;
  const head = box(.55, .3, .3, c, 1.05, 1.85, 0, g); box(.2, .5, .1, crina, .55, 1.6, 0, g).rotation.z = -.5;
  const legs = [];
  for (const [x, z] of [[.55, .17], [.55, -.17], [-.55, .17], [-.55, -.17]]) { const L = new THREE.Group(); L.position.set(x, .85, z); g.add(L); box(.16, .85, .16, c, 0, -.42, 0, L); box(.18, .1, .18, '#2a1a10', 0, -.85, 0, L); legs.push(L); }
  box(.12, .6, .12, crina, -.75, 1.0, 0, g).rotation.z = .4;
  g.userData = { legs, head }; return g;
}
const horses = [makeHorse('#7a4a26'), makeHorse('#c9b28a'), makeHorse('#3a2a20')];
horses.forEach((h, i) => { h.position.set(-9 + i * 2.5, 0, -11 - i); h.scale.setScalar(.9); scene.add(h); });
function makeCow() {
  const g = new THREE.Group(); const w = mat('#f6f1e8'), k = mat('#2a1a14');
  box(1.3, .7, .6, w, 0, .95, 0, g); box(.4, .3, .62, k, -.2, 1.1, 0, g); box(.3, .25, .62, k, .35, .9, 0, g);
  box(.45, .4, .4, w, .8, 1.1, 0, g); box(.25, .2, .3, '#f1a6b2', 1.02, 1.0, 0, g);
  cone(.05, .2, '#e8dcc0', 4, .75, 1.38, .15, g); cone(.05, .2, '#e8dcc0', 4, .75, 1.38, -.15, g);
  for (const [x, z] of [[.45, .2], [.45, -.2], [-.45, .2], [-.45, -.2]]) box(.16, .6, .16, w, x, .3, z, g);
  return g;
}
const cows = [makeCow(), makeCow()]; cows[0].position.set(9, 0, -9); cows[1].position.set(11, 0, -12); cows[1].rotation.y = 2.5; cows.forEach(c => scene.add(c));
function makeSheep() {
  const g = new THREE.Group(); const w = mat('#f7f4ec', { roughness: 1 });
  for (let i = 0; i < 6; i++) sph(.3, w, (i % 3 - 1) * .25, .65 + (i > 2 ? .15 : 0), (i % 2 - .5) * .2, g, 1);
  box(.22, .28, .22, '#2a2420', .48, .78, 0, g);
  for (const [x, z] of [[.25, .12], [.25, -.12], [-.25, .12], [-.25, -.12]]) box(.08, .45, .08, '#2a2420', x, .22, z, g);
  return g;
}
const sheep = [0, 1, 2, 3].map(i => { const s = makeSheep(); s.position.set(-3 + i * 1.3, 0, -6 - rnd(i) * 2); s.rotation.y = rnd(i + 5) * 6; scene.add(s); return s; });
function makeBird() { // quero-quero
  const g = new THREE.Group(); const cinza = mat('#9ea3a8');
  sph(.16, cinza, 0, .3, 0, g, 1).scale.set(1.4, 1, 1); sph(.1, '#ffffff', .05, .25, 0, g, 1);
  sph(.1, cinza, .22, .45, 0, g, 1); box(.12, .03, .03, '#e57373', .34, .44, 0, g); box(.05, .15, .02, '#1a1a1a', .16, .58, 0, g);
  const wL = box(.3, .03, .2, '#7e848a', -.02, .36, .14, g), wR = box(.3, .03, .2, '#7e848a', -.02, .36, -.14, g);
  box(.02, .25, .02, '#d06a7a', .02, .12, .05, g); box(.02, .25, .02, '#d06a7a', .02, .12, -.05, g);
  g.userData = { wL, wR }; return g;
}
const birds = [makeBird(), makeBird()]; birds.forEach(b => scene.add(b));
// ---------- objetos ----------
const caderno = box(.22, .03, .3, '#ffffff', 0, 0, 0); caderno.visible = false;
const flagG = new THREE.Group(); scene.add(flagG);
cyl(.04, .04, 3.4, '#8a6a44', 6, 0, 1.7, 0, flagG);
const flagTex = (() => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const g = c.getContext('2d');
  g.fillStyle = '#E2B10C'; g.fillRect(0, 0, 300, 200);
  g.fillStyle = '#C8102E'; g.beginPath(); g.moveTo(0, 200); g.lineTo(0, 120); g.lineTo(180, 0); g.lineTo(300, 0); g.lineTo(300, 80); g.lineTo(120, 200); g.closePath(); g.fill();
  g.fillStyle = '#0B8F3A'; g.beginPath(); g.moveTo(0, 0); g.lineTo(180, 0); g.lineTo(0, 120); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const flagGeo = new THREE.PlaneGeometry(1.5, 1, 12, 4);
const flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: .9 })); flag.position.set(.77, 2.9, 0); flag.castShadow = true; flagG.add(flag);
const flagBase = flagGeo.attributes.position.array.slice();
// milho gigante e árvore de ossos
const milho = new THREE.Group(); scene.add(milho); milho.position.set(-1.2, 0, 1);
cyl(.12, .16, 4, '#4e8a2e', 6, 0, 2, 0, milho);
for (let k = 0; k < 5; k++) { const f = box(1.2, .04, .3, '#5fa83a', .5 * (k % 2 ? -1 : 1), .8 + k * .7, 0, milho); f.rotation.z = (k % 2 ? 1 : -1) * .5; }
for (let k = 0; k < 2; k++) { const e = sph(.22, '#f2c94c', .25 * (k ? -1 : 1), 2.2 + k * .8, .1, milho, 1); e.scale.y = 2; }
const ossos = new THREE.Group(); scene.add(ossos); ossos.position.set(1.6, 0, 1.2);
cyl(.06, .08, 1.6, '#ede3cc', 6, 0, .8, 0, ossos);
for (let k = 0; k < 6; k++) { const o = new THREE.Group(); o.position.set(Math.cos(k) * .45, 1.1 + (k % 3) * .3, Math.sin(k) * .3); o.rotation.z = k; ossos.add(o);
  box(.36, .07, .07, '#f6eedc', 0, 0, 0, o); for (const x of [-.18, .18]) for (const z of [-.04, .04]) sph(.06, '#f6eedc', x, 0, z, o, 0); }
// corações (3D, sprites simples)
const hearts = []; for (let i = 0; i < 10; i++) { const h = sph(.12, mat('#ff3b5c', { emissive: '#ff3b5c', emissiveIntensity: .4 }), 0, 0, 0, scene, 1); h.visible = false; hearts.push(h); }

// ================= tempos =================
const S = { s1: 6.75, s2: 13.05, s3: 20.2, s4: 25.99, s5: 32.59, r1a: 41.1, r1b: 47.13, fim: 53.07 };
const word = (w, after) => { for (const v of LETRA) for (const l of v.l) for (const x of l) if (x.s >= after - .05 && x.w.toLowerCase().replace(/[,.]/g, '') === w) return x.s; return after; };
const CEU = word('céu', 41), SOL = word('sol', 41), SUL = word('sul', 44), TERRA = word('terra', 41), COR = word('cor', 41), CRESCE = word('cresce', 47), AMOR = word('amor', 47);
const kf = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };
function setCam(pos, look) { camera.position.copy(pos); camera.lookAt(look); }

function update(t) {
  // céu: amanhecer → dia
  const dawn = clamp(1 - t / 8);
  scene.background.copy(SKY_DAY).lerp(SKY_DAWN, dawn);
  sun.color.set('#fff0cf').lerp(new THREE.Color('#ffb070'), dawn);
  sunMesh.position.set(8, lerp(3, 10, 1 - dawn), -30);
  clouds.forEach((c, i) => c.position.x = -18 + i * 7 + t * .3);
  capins.forEach((c, i) => c.rotation.z = Math.sin(t * 2 + i) * .15);
  // padrão: todo mundo fora de cena
  for (const o of [pia, guria, turH, turM, milho, ossos, flagG]) o.visible = false;
  hearts.forEach(h => h.visible = false);
  sheep.forEach((s, i) => { s.position.y = Math.abs(Math.sin(t * 2 + i)) * .02; });
  horses.forEach((h, i) => { h.userData.legs.forEach((L, k) => L.rotation.z = Math.sin(t * 6 + k + i) * .3 * (i === 1 ? 1 : 0)); if (i === 1) h.position.x = -9 + 2.5 + ((t * .8) % 18); });
  // quero-queros: no chão, voam quando o Lauro passa
  birds.forEach((b, i) => { const voa = prog(t, 9 + i * .4, 11); b.position.set(-1 + i * 1.2 + voa * 6, voa * 4 + (voa ? 0 : 0), -1.5 - i * .5 + voa * -3); b.userData.wL.rotation.x = voa ? Math.sin(t * 25) * .8 : 0; b.userData.wR.rotation.x = -b.userData.wL.rotation.x; b.rotation.z = voa ? -.2 : Math.max(0, Math.sin(t * 3 + i)) * .5; });

  let lx = 0, lz = 0, lry = 0;
  if (t < S.s2) { // o Lauro chega caminhando pela trilha, o Cusco atrás
    const k = prog(t, 0, S.s2);
    lx = lerp(-3, 1.5, k); lz = lerp(3, -1, k); lry = PI / 2 - .3;
    lauro.position.set(lx, 0, lz); lauro.rotation.y = lry; pose(lauro, t, { walk: 1, sing: t > S.s1 ? 1 : 0 });
    dog.position.set(lx - 1.2, 0, lz + .5); dog.rotation.y = -.3; poseDog(t, { run: 1 });
    if (t < S.s1) setCam(V(kf(t, [[0, -1], [S.s1, 1]]), kf(t, [[0, 4.5], [S.s1, 3]]), kf(t, [[0, 10], [S.s1, 7.5]])), V(lx, 1, lz - 1));
    else setCam(V(lx + 2.5, 2.2, lz + 5), V(lx, 1.2, lz));
  } else if (t < S.s3) { // as crianças correm descalças; o Piá pisa no carrapicho; sol forte
    const k = prog(t, S.s2, S.s3);
    pia.visible = guria.visible = true;
    const px = lerp(-5, 4, k), ouch = t > 15.3 && t < 16.6 ? 1 : 0;
    pia.position.set(ouch ? lerp(-5, 4, prog(15.3, S.s2, S.s3)) : px, 0, .5); pia.rotation.y = PI / 2; pose(pia, t, { walk: ouch ? 0 : 1, ouch, hop: ouch ? Math.abs(Math.sin(t * 10)) * .25 : 0 });
    guria.position.set(px - 1, 0, 1.3); guria.rotation.y = PI / 2; pose(guria, t + .3, { walk: 1 });
    lauro.position.set(2, 0, -1.5); lauro.rotation.y = .2; pose(lauro, t, { wave: 1, sing: 1 });
    dog.position.set(px - 2, 0, 1); dog.rotation.y = 0; poseDog(t, { run: 1 });
    sun.intensity = 2.4 + 1.2 * k;
    setCam(V(lerp(-2, 2, k), 2.4, 7), V(px - .5, 1, .5));
  } else if (t < S.s4) { // fazer versos: o Lauro sentado no toco escrevendo; as crianças deitadas; o Cusco deitado
    sun.intensity = 2.4;
    lauro.position.set(1.6, 0, .4); lauro.rotation.y = .3; pose(lauro, t, { sit: 1, write: 1, sing: 1 });
    caderno.visible = true; lauro.userData.handR.getWorldPosition(caderno.position); caderno.position.y -= .05;
    pia.visible = guria.visible = true;
    pia.position.set(-.6, .15, 1.6); pia.rotation.set(-PI / 2, 0, 0); pose(pia, t, {});
    guria.position.set(.2, .15, 1.9); guria.rotation.set(-PI / 2, 0, .2); pose(guria, t, {});
    dog.position.set(2.8, 0, 1.4); dog.rotation.y = -1; poseDog(t, {});
    setCam(V(kf(t, [[S.s3, 3], [S.s4, 1]]), 2.6, 5.5), V(1, .8, .6));
  } else if (t < S.s5) { // mostrar pra quem quiser ver: chegam os turistas; o Lauro aponta a paisagem
    caderno.visible = false; pia.rotation.set(0, 0, 0); guria.rotation.set(0, 0, 0);
    const k = prog(t, S.s4, S.s4 + 3);
    turH.visible = turM.visible = true;
    turH.position.set(lerp(6, 1.8, k), 0, .8); turH.rotation.y = k < 1 ? -PI / 2 : -.4; pose(turH, t, { walk: k < 1 ? 1 : 0, cheer: t > S.s4 + 3.4 ? .6 : 0 });
    turM.position.set(lerp(7, 2.8, k), 0, 1.5); turM.rotation.y = k < 1 ? -PI / 2 : -.6; pose(turM, t + .4, { walk: k < 1 ? 1 : 0, cheer: t > S.s4 + 3.4 ? 1 : 0 });
    lauro.position.set(0, 0, .6); lauro.rotation.y = .6; pose(lauro, t, { point: 1, sing: 1 });
    dog.position.set(-1, 0, 1.4); dog.rotation.y = .4; poseDog(t, { hop: bounce(t, .1) });
    setCam(V(kf(t, [[S.s4, 1.5], [S.s5, -1]]), 2.8, 9), V(kf(t, [[S.s4, 1.5], [S.s5, 4]]), kf(t, [[S.s4, 1], [S.s5, 2.5]]), kf(t, [[S.s4, 0], [S.s5, -10]])));
  } else if (t < S.r1a) { // um lugar pra viver sem chorar: todo mundo dança junto, corações
    turH.visible = turM.visible = pia.visible = guria.visible = true;
    const pos = [[lauro, -.5, .3], [pia, .6, 1], [guria, 1.6, 1.1], [turH, 2.8, .4], [turM, 3.8, .7]];
    pos.forEach(([c, x, z], i) => { c.position.set(x, 0, z); c.rotation.y = 0; pose(c, t + i * .2, { dance: 1, hop: bounce(t + i * .1, .15), sing: c === lauro ? 1 : 0, cheer: i % 2 ? .5 : 0 }); });
    dog.position.set(-1.6, 0, 1.2); dog.rotation.y = .2; poseDog(t, { hop: bounce(t, .2) });
    hearts.forEach((h, i) => { const p = ((t - S.s5) * .4 + i / 10) % 1; h.visible = true; h.position.set(3.3 + Math.sin(i * 2 + t) * .6, 2 + p * 2.5, .5); h.scale.setScalar(Math.sin(p * PI)); });
    setCam(V(kf(t, [[S.s5, 1.5], [S.r1a, 1.8]]), 3, kf(t, [[S.s5, 10.5], [S.r1a, 9]])), V(1.6, 1.1, .6));
  } else if (t < S.r1b) { // É o meu Rio Grande do Sul: o Lauro finca a bandeira no alto da coxilha
    flagG.visible = true; pia.visible = guria.visible = true;
    const up = easeOut(prog(t, S.r1a + .3, S.r1a + 1.4));
    flagG.position.set(.6, lerp(-3.4, 0, up), -1); flagG.rotation.y = -.3;
    lauro.position.set(-.1, 0, -.6); lauro.rotation.y = .5; pose(lauro, t, { cheer: up, sing: 1 });
    pia.position.set(-1.2, 0, .8); pia.rotation.y = .3; pose(pia, t, { cheer: 1, hop: bounce(t, .12) });
    guria.position.set(1.6, 0, .8); guria.rotation.y = -.3; pose(guria, t + .2, { cheer: 1, hop: bounce(t + .2, .12) });
    dog.position.set(.9, 0, .2); dog.rotation.y = -PI / 2 + .3; poseDog(t, { hop: bounce(t, .15) });
    setCam(V(0, kf(t, [[S.r1a, 1.2], [S.r1b, 1.6]]), 7.5), V(.3, kf(t, [[S.r1a, 1.5], [S.r1b, 3]]), -1));
  } else { // tudo que se planta cresce: milho gigante e árvore de ossos; floresce o amor
    milho.visible = ossos.visible = true; pia.visible = guria.visible = true;
    const g1 = backOut(prog(t, CRESCE - .5, CRESCE + .8));
    milho.scale.set(1, Math.max(.01, g1), 1); ossos.scale.setScalar(Math.max(.01, backOut(prog(t, CRESCE, CRESCE + 1))));
    lauro.position.set(-.3, 0, 1.4); lauro.rotation.y = .2; pose(lauro, t, { sit: t > CRESCE ? 1 : 0, cheer: t > CRESCE ? .5 : 0, sing: 1 });
    dog.position.set(2.2, 0, 1.6); dog.rotation.y = PI; poseDog(t, { hop: t > CRESCE + .5 ? bounce(t, .2) : 0 });
    pia.position.set(.6, 0, 2.4); pia.rotation.y = 0; pose(pia, t, { cheer: 1 });
    guria.position.set(1.3, 0, 2.5); guria.rotation.y = 0; pose(guria, t + .2, { hug: t > AMOR - .3 ? 1 : 0, cheer: t > AMOR - .3 ? 0 : 1 });
    if (t > AMOR - .4) hearts.forEach((h, i) => { const p = ((t - AMOR) * .5 + i / 10) % 1; h.visible = true; h.position.set(.9 + Math.sin(i * 2 + t) * .7, 1.6 + p * 2.6, 2.4); h.scale.setScalar(Math.max(.01, Math.sin(p * PI))); });
    setCam(V(.6, 2.2, 7.5), V(.6, kf(t, [[S.r1b, 1.4], [CRESCE + .5, 2.2]]), 1));
  }
  // bandeira tremulando
  const pa = flagGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) { const x = flagBase[i * 3]; pa.setZ(i, Math.sin(x * 3 - t * 6) * .12 * (x + .75)); }
  pa.needsUpdate = true;
}

// ================= overlay 2D =================
const out = document.getElementById('out'); const ctx = out.getContext('2d');
function txt(s, x, y, size, fill, stroke = '#0B1430', lw = 14, align = 'center') {
  ctx.font = `900 ${size}px Mont`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
function popK(t, a, d = .25) { const k = clamp((t - a) / d); return k < 1 ? backOut(k) : 1; }
function letra(t) {
  const v = LETRA.find((x, i) => t >= x.s - .35 && t < (LETRA[i + 1]?.s ?? x.e + 1.5) - .35);
  if (!v) return;
  const g = ctx.createLinearGradient(0, 1380, 0, 1720); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.35, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 1380, W, 340);
  v.l.forEach((ws, li) => {
    ctx.font = '900 50px Mont'; const sp = 14; const widths = ws.map(w => ctx.measureText(w.w).width); const tot = widths.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = W / 2 - tot / 2; const y = 1520 + li * 62;
    ws.forEach((w, i) => { txt(w.w, x + widths[i] / 2, y, 50, t >= w.s ? '#FFC93A' : '#ffffff', '#0B1430', 10); x += widths[i] + sp; });
  });
}
window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  // selo do canal
  ctx.fillStyle = 'rgba(20,16,12,.75)'; ctx.beginPath(); ctx.roundRect(48, 150, 440, 56, 14); ctx.fill();
  ctx.font = '900 32px Mont'; ctx.textAlign = 'left'; ctx.fillStyle = '#FFC93A'; ctx.fillText('BAH, TU SABIA?', 68, 190); const bw = ctx.measureText('BAH, TU SABIA? ').width; ctx.fillStyle = '#fff'; ctx.fillText('· MÚSICA', 68 + bw, 190);
  // título e crédito
  if (t < 4.8) { const o = clamp((4.8 - t) / .4); ctx.globalAlpha = o; ctx.save(); ctx.translate(W / 2, 450); ctx.rotate(-.035); txt('CÉU, SOL, SUL,', 0, 0, 108, '#ffffff', '#0B1430', 18); txt('TERRA E COR', 0, 118, 108, '#FFC93A', '#0B1430', 18); ctx.restore(); ctx.globalAlpha = 1; }
  if (t > 4.5 && t < 8.6) { ctx.globalAlpha = Math.min(clamp((t - 4.5) / .3), clamp((8.6 - t) / .3)); ctx.fillStyle = 'rgba(11,20,48,.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - 230, 360, 460, 120, 24); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#FFC93A'; ctx.stroke();
    txt('♪ Leonardo', W / 2, 425, 48, '#fff', '#0B1430', 0); txt('Céu, Sol, Sul, Terra e Cor', W / 2, 462, 28, '#FFC93A', '#0B1430', 0); ctx.globalAlpha = 1; }
  // onomatopeias e palavras do refrão
  if (t > 15.3 && t < 16.7) { ctx.save(); ctx.translate(W / 2 - 120, 700); ctx.scale(popK(t, 15.3), popK(t, 15.3)); txt('AI!', 0, 0, 150, '#ff3b3b', '#141414', 16); ctx.restore(); }
  if (t > 9 && t < 10.6) { ctx.save(); ctx.translate(W / 2 + 160, 620); ctx.scale(popK(t, 9), popK(t, 9)); txt('QUERO-QUERO!', 0, 0, 70, '#ffffff', '#141414', 12); ctx.restore(); }
  if (t > S.s4 + 3.6 && t < S.s4 + 3.8) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(0, 0, W, H); }
  if (t > S.s4 + 3.8 && t < S.s4 + 5.2) { ctx.save(); ctx.translate(W / 2 + 180, 640); ctx.rotate(.06); ctx.scale(popK(t, S.s4 + 3.8), popK(t, S.s4 + 3.8)); txt('CLICK!', 0, 0, 110, '#FFC93A', '#141414', 14); ctx.restore(); }
  if (t > S.r1a && t < S.r1b) {
    [['CÉU', CEU, '#ffffff'], ['SOL', SOL, '#FFD54F'], ['SUL', SUL, '#BFE4FF'], ['TERRA', TERRA, '#8BD36A'], ['E COR!', COR, '#FF6B4A']].forEach(([w, a, c], i) => {
      if (t < a - .05) return; ctx.save(); ctx.translate(W / 2, 470 + i * 150); ctx.rotate(-.03); const k = popK(t, a); ctx.scale(k, k); txt(w, 0, 0, 140, c, '#0B1430', 20); ctx.restore(); });
  }
  if (t > CRESCE - .2 && t < CRESCE + 1.6) { ctx.save(); ctx.translate(W / 2, 560); ctx.scale(popK(t, CRESCE - .2), popK(t, CRESCE - .2)); txt('TCHUM!', 0, 0, 130, '#8BD36A', '#141414', 16); ctx.restore(); }
  letra(t);
  // vinheta
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,30,60,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
};
await document.fonts.load('900 100px Mont');
window.READY = true;
