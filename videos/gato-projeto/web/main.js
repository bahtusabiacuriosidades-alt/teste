import * as THREE from 'three';

// O Curioso – "Por que seu gato faz bagunça?"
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


// ================= LIVING ROOM CUTAWAY (cut plane z = 0) =================
const planks = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#c98d55', '#bf8450', '#d39a62', '#c48a52'][i % 4]; g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 32, 256, 2); g.fillRect(((i * 97) % 256), i * 32, 2, 32); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3.4); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, .06, 4.8), new THREE.MeshStandardMaterial({ map: planks(), roughness: .7 }));
floor.position.set(.3, -.03, -.4); floor.receiveShadow = true; scene.add(floor);
box(5.6, .3, 4.8, '#b9b4ab', .3, -.21, -.4);
box(5.6, .04, .02, '#8f8a82', .3, -.06, 1.995);
const bricks = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9b48a'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let i = -1; i < 4; i++) { g.fillStyle = ['#e7c49b', '#dcb68c', '#e2bf95'][(r + i + 3) % 3]; g.fillRect(i * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.colorSpace = THREE.SRGBColorSpace; return t; })();
// ground floor house on a lawn
const grassTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7cc45a'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 400; i++) { g.fillStyle = ['#6db54c', '#8ad066', '#74bd52'][i % 3]; g.fillRect(rnd(i) * 128, rnd(i + 500) * 128, 3, 6); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 8); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const lawn = new THREE.Mesh(new THREE.BoxGeometry(30, .3, 24), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 })); lawn.position.set(.3, -.51, 0); lawn.receiveShadow = true; scene.add(lawn);
box(1.0, .02, 8, '#d9c7a6', .3, -.35, 6.2);   // garden path
for (let i = 0; i < 16; i++) { const x = (i % 2 ? -2.2 : 2.8) + (rnd(i) - .5) * 1.2, z = 2.5 + rnd(i + 30) * 4;
  const b2 = sph(.25 + rnd(i + 3) * .15, '#3f9b45', x, -.25, z, scene, 0); b2.scale.y = .7;
  sph(.06, ['#ff8ad8', '#ffc928', '#ffffff', '#e0533b'][i % 4], x + .1, -.02, z + .15, scene, 0); }
box(5.8, .02, .06, '#ffffff', .3, -.36, 2.03);
// walls
box(5.6, 1.0, .2, '#8fcfc4', .3, .5, -2.7);              // wainscot
box(5.6, 2.3, .2, '#ffe1b8', .3, 2.15, -2.7);             // paint
box(5.6, .07, .06, '#ffffff', .3, 1.0, -2.58);            // trim
box(.4, 3.3, 4.8, '#f3cf9b', -2.6, 1.65, -.4);           // left wall (cut)
box(.4, 3.3, 4.8, '#f3cf9b', 3.2, 1.65, -.4);            // right wall (cut)
// window
const winM = mat('#9fdcff', { emissive: '#bfe8ff', emissiveIntensity: .9 });
const win = new THREE.Group(); win.position.set(-.68, 1.95, -2.59); scene.add(win);
box(.6, .96, .06, '#ffffff', 0, 0, 0, win); box(.5, .84, .04, winM, 0, 0, .03, win);
box(.04, .84, .06, '#ffffff', 0, 0, .05, win); box(.5, .04, .06, '#ffffff', 0, 0, .05, win);
box(.12, 1.15, .05, '#e0533b', -.34, -.02, .06, win); box(.12, 1.15, .05, '#e0533b', .34, -.02, .06, win); // curtains
// frames on the wall
box(.42, .32, .04, '#ffc928', 2.3, 2.35, -2.58); box(.34, .24, .04, '#7fc8ff', 2.3, 2.35, -2.56);
box(.26, .34, .04, '#ffffff', 2.75, 2.3, -2.58); box(.2, .26, .04, '#ff8ad8', 2.75, 2.3, -2.56);
// fridge
const fridge = new THREE.Group(); fridge.position.set(-1.45, 0, -2.15); scene.add(fridge);
box(.8, 1.85, .7, mat('#eef3f7', { roughness: .4 }), 0, .925, 0, fridge);
box(.8, .02, .72, '#c9d1d8', 0, 1.2, 0, fridge);
box(.04, .35, .05, '#b8c0c8', .3, 1.45, .37, fridge); box(.04, .5, .05, '#b8c0c8', .3, .85, .37, fridge);
box(.1, .1, .02, '#e0533b', -.2, 1.55, .36, fridge); box(.1, .08, .02, '#3f9b45', -.05, 1.6, .36, fridge); box(.12, .16, .02, '#ffffff', -.15, .9, .36, fridge);
// wardrobe (armário)
const ward = new THREE.Group(); ward.position.set(2.05, 0, -2.25); scene.add(ward);
box(.9, 1.75, .6, '#c98b52', 0, .875, 0, ward);
box(.43, 1.55, .02, '#d99c62', -.22, .9, .31, ward); box(.43, 1.55, .02, '#d99c62', .22, .9, .31, ward);
sph(.03, '#ffc928', -.05, .95, .33, ward, 0); sph(.03, '#ffc928', .05, .95, .33, ward, 0);
// sofa
const sofa = new THREE.Group(); sofa.position.set(.3, 0, -1.85); scene.add(sofa);
const sofaM = mat('#4f7bd9'), sofaD = mat('#3f66bf');
box(1.7, .3, .8, sofaD, 0, .2, 0, sofa);
box(.8, .13, .66, sofaM, -.41, .41, .04, sofa); box(.8, .13, .66, sofaM, .41, .41, .04, sofa);
box(1.7, .55, .2, sofaM, 0, .62, -.3, sofa);
box(.18, .55, .8, sofaD, -.86, .3, 0, sofa); box(.18, .55, .8, sofaD, .86, .3, 0, sofa);
box(.3, .26, .1, '#ffc928', -.5, .6, -.17, sofa).rotation.z = .15; box(.3, .26, .1, '#e0533b', .55, .6, -.17, sofa).rotation.z = -.12;
for (const [a, b] of [[-.8, -.32], [.8, -.32], [-.8, .32], [.8, .32]]) box(.06, .06, .06, '#5a3a22', a, .03, b, sofa);
// torn bits (only in the hook)
const mess = new THREE.Group(); scene.add(mess);
for (let i = 0; i < 9; i++) { const f = sph(.05 + rnd(i) * .04, '#ffffff', -.55 + rnd(i + 2) * .2, .35 + rnd(i + 4) * .3, -1.43 + rnd(i + 7) * .05, mess, 0); }
for (let i = 0; i < 6; i++) sph(.04, '#ffffff', -.9 + rnd(i + 11) * 1.4, .03, -1.2 + rnd(i + 13) * .5, mess, 0);
for (let i = 0; i < 3; i++) box(.02, .25, .01, '#2b3f80', -.62 + i * .06, .3, -1.44, mess);
const roll = cyl(.07, .07, .12, '#ffffff', 10, .9, .07, -.6, mess); roll.rotation.x = Math.PI / 2;
box(.12, .005, .9, '#ffffff', .75, .005, -.25, mess).rotation.y = .5;
// vase
const vase = new THREE.Group(); scene.add(vase);
cyl(.07, .1, .22, '#ff8ad8', 10, 0, .11, 0, vase); cyl(.05, .06, .06, '#ff8ad8', 10, 0, .25, 0, vase);
for (let i = 0; i < 3; i++) { const l = sph(.05, '#3f9b45', Math.cos(i * 2) * .03, .33 + i * .03, Math.sin(i * 2) * .03, vase, 0); l.scale.set(.6, 1.6, .6); }
// lamp + plant + rug
const lampG = new THREE.Group(); lampG.position.set(-.78, 0, -2.35); scene.add(lampG);
cyl(.15, .17, .04, '#333', 10, 0, .02, 0, lampG); cyl(.02, .02, 1.4, '#333', 6, 0, .72, 0, lampG);
cyl(.14, .24, .26, '#ffc928', 12, 0, 1.45, 0, lampG);
const bulbM = mat('#fff6c8', { emissive: '#ffe58a', emissiveIntensity: 1.2 }); sph(.06, bulbM, 0, 1.38, 0, lampG, 1);
const plant = new THREE.Group(); plant.position.set(1.5, 0, -2.3); scene.add(plant);
cyl(.16, .12, .3, '#c46a3a', 10, 0, .15, 0, plant);
for (let i = 0; i < 6; i++) { const l = sph(.16, '#3f9b45', Math.cos(i * 1.1) * .1, .5 + i * .07, Math.sin(i * 1.1) * .1, plant, 0); l.scale.set(.6, 1.5, .5); l.rotation.z = (i - 2.5) * .35; }
const rug = cyl(.8, .8, .02, '#ff9f68', 24, .3, .012, -.85); rug.scale.set(1.25, 1, .62); rug.receiveShadow = true; scene.add(rug);
cyl(.62, .62, .025, '#ffc28f', 24, .3, .014, -.85).scale.set(1.25, 1, .62);
// front of the room: cat stuff
const rug2 = cyl(1.0, 1.0, .02, '#7fc8ff', 28, .2, .012, .75); rug2.scale.set(1.3, 1, .75); rug2.receiveShadow = true; scene.add(rug2);
cyl(.8, .8, .022, '#b8e2ff', 28, .2, .014, .75).scale.set(1.3, 1, .75);
const bed = new THREE.Group(); bed.position.set(-1.55, 0, .7); scene.add(bed);
{ const r = new THREE.Mesh(new THREE.TorusGeometry(.32, .12, 10, 24), mat('#e0533b')); r.rotation.x = PI / 2; r.position.y = .12; r.castShadow = true; bed.add(r);
  const c = cyl(.32, .32, .08, '#ffd2c4', 20, 0, .06, 0, bed); }
const bowls = new THREE.Group(); bowls.position.set(2.15, 0, .85); scene.add(bowls);
box(.75, .02, .4, '#ffc928', 0, .01, 0, bowls);
cyl(.13, .1, .09, '#3b6fd8', 14, -.18, .06, 0, bowls); for (let i = 0; i < 6; i++) sph(.03, '#a0522d', -.18 + (rnd(i) - .5) * .12, .11, (rnd(i + 4) - .5) * .12, bowls, 0);
cyl(.13, .1, .09, '#ff8ad8', 14, .18, .06, 0, bowls); cyl(.11, .11, .01, mat('#5ab8ff', { roughness: .1, emissive: '#2a7fc0', emissiveIntensity: .2 }), 14, .18, .1, 0, bowls);
const yarn = sph(.11, '#ff5e8a', .95, .11, 1.2, scene, 1); { const ln = box(.5, .01, .02, '#ff5e8a', .7, .005, 1.25); ln.rotation.y = .3; }
const mouse = new THREE.Group(); mouse.position.set(-.45, 0, 1.35); mouse.rotation.y = .8; scene.add(mouse);
sph(.07, '#9aa3ab', 0, .05, 0, mouse, 1).scale.set(1.5, .9, 1); sph(.03, '#ff9fb0', .03, .1, .04, mouse, 0); sph(.03, '#ff9fb0', .03, .1, -.04, mouse, 0); box(.15, .01, .01, '#ff9fb0', -.16, .03, 0, mouse);
const chair = new THREE.Group(); chair.position.set(-2.05, 0, 1.55); chair.rotation.y = .7; scene.add(chair);
box(.75, .35, .7, '#ffc928', 0, .25, 0, chair); box(.75, .55, .16, '#e8b21c', 0, .6, -.28, chair); box(.14, .5, .7, '#e8b21c', -.37, .35, 0, chair); box(.14, .5, .7, '#e8b21c', .37, .35, 0, chair);
const plant3 = new THREE.Group(); plant3.position.set(2.75, 0, 1.6); scene.add(plant3); cyl(.2, .15, .38, '#c46a3a', 10, 0, .19, 0, plant3);
for (let i = 0; i < 7; i++) { const l = sph(.2, '#3f9b45', Math.cos(i * 1.1) * .12, .7 + i * .09, Math.sin(i * 1.1) * .12, plant3, 0); l.scale.set(.6, 1.6, .5); l.rotation.z = (i - 3) * .35; }
// carrier (caixa de transporte), faces -x
const carrier = new THREE.Group(); scene.add(carrier);
box(.56, .38, .42, '#e0533b', .02, .21, 0, carrier); box(.6, .04, .1, '#c23f2a', .02, .42, 0, carrier);
const door = new THREE.Group(); door.position.set(-.27, .21, -.2); carrier.add(door);
box(.03, .34, .4, '#9aa3ab', 0, 0, .2, door); for (let i = 0; i < 5; i++) box(.035, .3, .015, '#d9dde1', -.005, 0, .05 + i * .075, door);
// litter box
const litter = new THREE.Group(); scene.add(litter);
box(.66, .16, .5, '#2fb3a6', 0, .08, 0, litter);
for (const [w, d, x, z] of [[.7, .04, 0, .25], [.7, .04, 0, -.25], [.04, .54, .33, 0], [.04, .54, -.33, 0]]) box(w, .05, d, '#28998e', x, .18, z, litter);
const sandM = mat('#e9c27a'); box(.62, .05, .46, sandM, 0, .175, 0, litter);
for (let i = 0; i < 9; i++) { const m = sph(.07, sandM, -.22 + rnd(i + 40) * .44, .19, -.15 + rnd(i + 60) * .3, litter, 0); m.scale.set(1.3, .5, 1.1); }
const scoop = box(.06, .02, .2, '#ffc928', .4, .02, .12, litter); scoop.rotation.y = .4;
// scratching post
const post = new THREE.Group(); scene.add(post);
const sisal = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 32; i++) { g.fillStyle = i % 2 ? '#d9b779' : '#c9a463'; g.fillRect(0, i * 8, 64, 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
box(.5, .06, .5, '#b48ad8', 0, .03, 0, post);
cyl(.08, .08, .95, new THREE.MeshStandardMaterial({ map: sisal, roughness: .9 }), 12, 0, .5, 0, post);
box(.4, .06, .4, '#b48ad8', 0, 1.0, 0, post);
const toyLine = box(.008, .22, .008, '#333', .16, .88, .1, post); sph(.045, '#ffc928', .16, .76, .1, post, 1);
// wall shelves (verticalização)
const SHELF = [[1.35, 1.15], [.85, 1.5], [.35, 1.85], [-.15, 2.2]];
const shelves = SHELF.map(([x, y]) => { const s = new THREE.Group(); s.position.set(x, y, -2.36); scene.add(s);
  box(.46, .05, .28, '#e3a05a', 0, 0, 0, s); box(.04, .12, .2, '#8a5428', -.15, -.08, -.02, s); box(.04, .12, .2, '#8a5428', .15, -.08, -.02, s); return s; });
// wand (varinha)
const wand = new THREE.Group(); scene.add(wand);
const stick = cyl(.012, .012, .7, '#ff8ad8', 6, 0, .35, 0, wand);
const feather = new THREE.Group(); scene.add(feather);
{ const f1 = sph(.07, '#e0533b', 0, 0, 0, feather, 1); f1.scale.set(.5, 1.6, .5); const f2 = sph(.06, '#ffc928', .04, .03, 0, feather, 1); f2.scale.set(.5, 1.4, .5); f2.rotation.z = -.5; const f3 = sph(.06, '#3b6fd8', -.04, .03, 0, feather, 1); f3.scale.set(.5, 1.4, .5); f3.rotation.z = .5; }
const strG = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 1, 0)]);
const string = new THREE.Line(strG, new THREE.LineBasicMaterial({ color: '#222' })); scene.add(string);
// poop
const poopG = new THREE.Group(); scene.add(poopG);
cyl(.08, .09, .05, '#7a4a25', 10, 0, .025, 0, poopG); cyl(.055, .07, .05, '#7a4a25', 10, 0, .07, 0, poopG); sph(.04, '#7a4a25', 0, .11, 0, poopG, 0);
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

// ================= the cat (faces +x) =================
const eyeM = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .3, emissive: '#b6ff5a', emissiveIntensity: 0 });
function makeCat() {
  const g = new THREE.Group();
  const fur = mat('#f39a3b'), dark = mat('#d9771f'), white = mat('#fff5e8'), pink = mat('#ff9fb0');
  const core = new THREE.Group(); core.position.set(-.2, .3, 0); g.add(core);
  const body = sph(.25, fur, .2, 0, 0, core, 2); body.scale.set(1.6, .95, 1);
  const belly = sph(.18, white, .26, -.08, 0, core, 1); belly.scale.set(1.4, .75, .9);
  for (let i = 0; i < 3; i++) box(.06, .05, .36, dark, .02 + i * .14, .22, 0, core);
  const head = new THREE.Group(); head.position.set(.52, .17, 0); core.add(head);
  sph(.21, fur, 0, 0, 0, head, 2).scale.set(1, .92, 1.08);
  sph(.1, white, .14, -.07, 0, head, 1).scale.set(.75, .6, 1.25);
  sph(.03, pink, .21, -.02, 0, head, 0);
  const eyeL = sph(.052, eyeM, .155, .045, .085, head, 1), eyeR = sph(.052, eyeM, .155, .045, -.085, head, 1);
  sph(.016, '#ffffff', .2, .07, .095, head, 0); sph(.016, '#ffffff', .2, .07, -.075, head, 0);
  for (const s of [1, -1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(.085, .17, 4), fur); ear.position.set(-.01, .19, .11 * s); ear.rotation.x = -.35 * s; head.add(ear);
    const inn = new THREE.Mesh(new THREE.ConeGeometry(.05, .11, 4), pink); inn.position.set(.025, .18, .105 * s); inn.rotation.x = -.35 * s; head.add(inn);
    for (const a of [-.12, .12]) { const w = box(.005, .005, .16, '#ffffff', .17, -.07 + a * .2, .12 * s, head); w.rotation.x = a * s; w.castShadow = false; }
  }
  const leg = (parent, x, y, z, hind) => { const L = new THREE.Group(); L.position.set(x, y, z); parent.add(L);
    if (hind) sph(.1, fur, 0, .02, 0, L, 1).scale.set(1.3, 1.25, .8);
    cyl(.05, .045, .2, fur, 8, 0, -.1, 0, L); sph(.058, white, .015, -.2, 0, L, 1).scale.set(1.25, .8, 1); return L; };
  const FL = leg(core, .42, -.08, .1), FR = leg(core, .42, -.08, -.1);
  const BL = leg(g, -.2, .22, .11, true), BR = leg(g, -.2, .22, -.11, true);
  const tail = []; let par = core; let off = V(-.36, .06, 0);
  for (let i = 0; i < 7; i++) { const s = new THREE.Group(); s.position.copy(off); par.add(s);
    sph(.048 - i * .002, i > 4 ? dark : fur, -.035, 0, 0, s, 1).scale.set(1.5, 1, 1); tail.push(s); par = s; off = V(-.07, 0, 0); }
  g.userData = { core, head, FL, FR, BL, BR, tail, eyeL, eyeR, body };
  return g;
}
const cat = makeCat(); cat.scale.setScalar(.95); scene.add(cat);
function poseCat(t, { walk = 0, sit = 0, stand = 0, scratch = 0, dig = 0, crouch = 0, leap = 0, sleep = 0, look = 0, squat = 0 } = {}) {
  const u = cat.userData; const w = Math.sin(t * 13) * walk;
  const sitK = Math.max(sit, squat * .7);
  u.core.rotation.set(0, 0, sitK * .55 + stand * 1.2 - crouch * .1 + leap * .1);
  u.core.position.set(-.2 - crouch * .05, .3 - crouch * .1 - sleep * .16 + Math.abs(Math.cos(t * 13)) * .02 * walk + (squat ? -.05 : 0), 0);
  u.core.position.x += Math.sin(t * 22) * .025 * crouch * (t % 1.2 > .6 ? 1 : 0);
  const sc = Math.sin(t * 15) * .45 * scratch;
  u.FL.rotation.set(0, 0, w * .7 - sitK * .55 + stand * 1.3 + sc + leap * 1.1 - sleep * 1.2 + (dig ? Math.max(0, Math.sin(t * 16)) * .9 * dig : 0));
  u.FR.rotation.set(0, 0, -w * .7 - sitK * .55 + stand * 1.3 - sc + leap * 1.1 - sleep * 1.2);
  u.FL.scale.y = u.FR.scale.y = 1 + sitK * .95 - sleep * .4;
  u.BL.rotation.set(0, 0, -w * .7 + sitK * 1.1 - leap * 1.0 + sleep * 1.2);
  u.BR.rotation.set(0, 0, w * .7 + sitK * 1.1 - leap * 1.0 + sleep * 1.2);
  u.BL.scale.y = u.BR.scale.y = 1 - sitK * .25 - sleep * .4;
  u.head.rotation.set(Math.sin(t * 1.7) * .08 * (1 - sleep), look, -sitK * .5 - stand * 1.05 + sleep * .35 - crouch * .1 + Math.sin(t * 1.3) * .04);
  u.head.position.y = .17 - sleep * .1;
  const sway = Math.sin(t * 2.6), tw = crouch ? Math.sin(t * 18) * .25 : 0;
  u.tail.forEach((s, i) => { s.rotation.set(sway * .12 + tw, 0, i === 0 ? (sleep ? -.3 : .75 + leap * -.6 + squat * .5) : (sleep ? .05 : -.26 + sway * .1 * (i % 2 ? 1 : -1)));
    if (sleep) s.rotation.y = .45; });
  const blink = (t % 3.7) < .13 || sleep ? .12 : 1; u.eyeL.scale.y = u.eyeR.scale.y = blink;
}
// effects
const puffs = []; for (let i = 0; i < 12; i++) puffs.push(sph(.07, mat('#8fd14f', { transparent: true, opacity: .8, emissive: '#5fa030', emissiveIntensity: .35 }), 0, 0, 0, scene, 1));
const grains = []; for (let i = 0; i < 26; i++) { const g = box(.03, .03, .03, '#e8c886', 0, 0, 0); g.castShadow = false; grains.push(g); }
const fluff = []; for (let i = 0; i < 22; i++) { const f = sph(.035, '#ffffff', 0, 0, 0, scene, 0); f.castShadow = false; fluff.push(f); }
const confetti = []; const confCols = ['#ffc928', '#1f4fd8', '#e0533b', '#3f9b45', '#ffffff', '#ff8ad8'];
for (let i = 0; i < 80; i++) { const c = box(.06, .015, .09, confCols[i % 6], 0, 0, 0); c.castShadow = false; confetti.push(c); }
const handPos = new THREE.Vector3(), tmpV = new THREE.Vector3();
function proj(v) { tmpV.copy(v).project(camera); return [(tmpV.x + 1) / 2 * W, (1 - tmpV.y) / 2 * H]; }

// ================= cat track =================
const SY = i => SHELF[i][1] + .025;
const CK = [
  [0, .2, 0, -1.0, { ry: -PI / 2 }], [4.9, .2, 0, -1.0, { ry: -PI / 2 }],
  [4.901, 1.4, 0, -.5, { ry: PI }], [5.6, 1.4, 0, -.5, { ry: PI }],
  [6.1, .95, 0, -.95], [6.7, -.85, 0, -1.55], [6.75, -.85, 0, -1.55, { ry: 0 }], [12.1, -.85, 0, -1.55, { ry: 0 }],
  [13.3, 1.1, 0, -.75], [13.7, 1.6, .2, -.75, { j: .3, ry: -PI / 2 }], [16.65, 1.6, .2, -.75, { ry: -PI / 2 }],
  [17.0, 1.05, 0, -.95, { j: .25 }], [17.75, -.25, 0, -1.2], [17.8, -.25, 0, -1.2, { ry: PI / 2 }], [23.6, -.25, 0, -1.2, { ry: PI / 2 }],
  [24.2, -.66, 0, -1.0], [24.25, -.66, 0, -1.0, { ry: PI }], [26.8, -.66, 0, -1.0, { ry: PI }],
  [27.35, -.85, 0, -1.55], [27.9, -1.45, 1.85, -2.15, { j: .55, ry: -PI / 2 }], [28.9, -1.45, 1.85, -2.15, { ry: -PI / 2 }],
  [29.65, 2.0, 1.75, -2.25, { j: .9, ry: -PI / 2 }], [35.25, 2.0, 1.75, -2.25, { ry: -PI / 2 }],
  [35.7, 1.35, SY(0), -2.36, { j: .3 }], [36.2, .85, SY(1), -2.36, { j: .35 }], [36.7, .35, SY(2), -2.36, { j: .35 }], [37.2, -.15, SY(3), -2.36, { j: .35, ry: -PI / 2 }],
  [38.21, -.15, SY(3), -2.36, { ry: -PI / 2 }],
  [38.22, -.45, 0, -.7, { ry: 0 }], [39.45, -.45, 0, -.7, { ry: 0 }], [39.85, .95, 0, -.6, { j: .35 }],
  [40.45, .3, 0, -.25], [40.95, -.55, 0, -.85], [41.45, .2, 0, -1.25], [41.95, .85, 0, -.95], [42.6, .1, 0, -.75],
];
const CK2 = [
  [46.7, -.15, SY(3), -2.36, { ry: -PI / 2 }], [51.17, -.15, SY(3), -2.36, { ry: -PI / 2 }],
  [51.18, .3, 0, -1.0, { ry: -PI / 2 }], [99, .3, 0, -1.0, { ry: -PI / 2 }],
];
function restDir(keys) { let last = -PI / 2; return keys.map((k, i) => { if (i > 0) { const p = keys[i - 1]; const dx = k[1] - p[1], dz = k[3] - p[3]; if (Math.hypot(dx, dz) > .01 && k[0] - p[0] > .01) last = Math.atan2(-dz, dx); }
  if (k[4] && k[4].ry !== undefined) last = k[4].ry; return last; }); }
const CKr = restDir(CK), CK2r = restDir(CK2);
function catAt(t, keys, rd) {
  if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2], z: keys[0][3], ry: rd[0], walk: 0, leap: 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1]; if (t >= a[0] && t < b[0]) {
      const f = (t - a[0]) / (b[0] - a[0]); const j = b[4] && b[4].j;
      const dx = b[1] - a[1], dz = b[3] - a[3], mv = Math.hypot(dx, dz) > .01 && b[0] - a[0] > .01;
      if (j) return { x: lerp(a[1], b[1], f), y: lerp(a[2], b[2], f) + j * 4 * f * (1 - f), z: lerp(a[3], b[3], f), ry: mv ? Math.atan2(-dz, dx) : rd[i + 1], walk: 0, leap: Math.sin(f * PI) };
      const e = mv ? f * f * (3 - 2 * f) : 0;
      return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e), z: lerp(a[3], b[3], e), ry: mv ? Math.atan2(-dz, dx) : rd[i], walk: mv ? 1 : 0, leap: 0 };
    } }
  const l = keys[keys.length - 1]; return { x: l[1], y: l[2], z: l[3], ry: rd[keys.length - 1], walk: 0, leap: 0 };
}

// ================= timeline =================
const SH = [
  { id: 'A', s: 0.0, e: 4.9 },     // hook: messy room, innocent cat
  { id: 'B', s: 4.9, e: 8.7 },     // arrives home, poop behind the sofa
  { id: 'C', s: 8.7, e: 12.0 },    // in nature: buries it (bubble)
  { id: 'D', s: 12.0, e: 16.6 },   // CAIXA DE AREIA
  { id: 'E', s: 16.6, e: 22.78 },  // scratches the sofa (claw bubble)
  { id: 'F', s: 22.78, e: 26.76 }, // ARRANHADOR
  { id: 'G', s: 26.76, e: 33.6 },  // climbs fridge, wardrobe
  { id: 'H', s: 33.6, e: 38.22 },  // shelves: VERTICALIZAÇÃO
  { id: 'I', s: 38.22, e: 42.62 }, // night: attacks the foot
  { id: 'J', s: 42.62, e: 46.7 },  // VARINHA
  { id: 'K', s: 46.7, e: 51.18 },  // recap
  { id: 'L', s: 51.18, e: 54.0 },  // parabéns
  { id: 'M', s: 54.0, e: 999 },    // ending card
];
function setCam(p0, p1, l0, l1, k) {
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  { const lx = lerp(l0[0], l1[0], k), lz = lerp(l0[2], l1[2], k); camera.position.y += .62 * Math.hypot(camera.position.x - lx, camera.position.z - lz); }
  camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
}
const hemi = scene.children.find(o => o.isHemisphereLight);
const WIDE = [[.3, 1.3, 6.9], [.3, .95, -1.3]];
let ZZZ = null, HEARTS = false;
function night(n) {
  hemi.intensity = lerp(1.35, .28, n); sun.intensity = lerp(2.4, .25, n); fillL.intensity = lerp(5, 1.2, n);
  fillL.color.set(n > .5 ? '#7f9cff' : '#ffd9a0');
  scene.background.set(n > .5 ? '#16203f' : '#bfe3f5'); scene.fog.color.copy(scene.background);
  winM.emissive.set(n > .5 ? '#3a4fa0' : '#bfe8ff'); winM.color.set(n > .5 ? '#2a3a80' : '#9fdcff');
  bulbM.emissiveIntensity = 1.2 * (1 - n); eyeM.emissiveIntensity = n * 2.6;
}
function puffAt(t, t0, x, z) {
  puffs.forEach((p, i) => { const st = t0 + i * .16; if (t < st) return; const ph = ((t - st) * .45) % 1; p.visible = true;
    p.position.set(x + Math.sin(i * 2.1 + t * 3) * .08 * (1 + ph), .08 + ph * 1.1, z + Math.cos(i * 1.3) * .06);
    p.material.opacity = .85 * (1 - ph); p.scale.setScalar(.7 + ph * 1.2); });
}
function hideAll() {
  [puffs, grains, fluff, confetti].forEach(a => a.forEach(o => o.visible = false));
  mess.visible = false; carrier.visible = false; poopG.visible = false; litter.visible = true; post.visible = true;
  shelves.forEach(s => { s.visible = true; s.scale.setScalar(1); }); wand.visible = false; feather.visible = false; string.visible = false;
  hero.visible = true; cat.visible = true; ZZZ = null; HEARTS = false; night(0);
}
function update(t) {
  hideAll();
  const sh = SH.find(s => t >= s.s && t < s.e); const k = prog(t, sh.s, sh.e); const id = sh.id;
  // item availability over time
  litter.position.set(1.6, 0, -.75); litter.visible = t >= 12.45;
  if (t < 12.95) litter.position.y = Math.max(0, 2.6 * (1 - easeOut(prog(t, 12.45, 12.85)))) + Math.sin(prog(t, 12.85, 12.95) * PI) * .05;
  post.position.set(-1.12, 0, -1.0); post.visible = t >= 23.2;
  if (t < 23.75) post.position.y = Math.max(0, 2.8 * (1 - easeOut(prog(t, 23.2, 23.6))));
  shelves.forEach((s, i) => { const a = 34.3 + i * .22; s.visible = t >= a; s.scale.setScalar(backOut(prog(t, a, a + .3))); });
  vase.position.set(2.3, 1.75, -2.25); vase.rotation.set(0, 0, 0);
  if (t < 4.9) { vase.position.set(-.35, .08, -.75); vase.rotation.set(0, .6, PI / 2); }
  else if (t >= 29.6) { const f = prog(t, 29.6, 29.95); vase.position.set(lerp(2.3, 2.5, f), lerp(1.75, .08, f * f), lerp(-2.25, -1.75, f)); vase.rotation.set(0, 0, -f * PI / 2); if (t >= 38.22) vase.visible = false; }
  vase.visible = t < 38.22;
  // cat
  let C;
  if (t < 42.62) C = catAt(t, CK, CKr);
  else if (t >= 46.7) C = catAt(t, CK2, CK2r);
  cat.position.set(0, 0, 0);
  // hero default
  hero.position.set(1.95, 0, -.45); hero.rotation.y = -PI / 2 + .35; pose(hero, t, {});
  let cp = {};
  if (id === 'A') {
    setCam([.25, .7, 1.7], [.3, 1.3, 5.6], [.2, .42, -1.0], [.3, .95, -1.2], ease(prog(t, .3, 4.6)));
    mess.visible = true; hero.visible = false;
    cp = { sit: 1, look: Math.sin(t * 2.2) * .5 };
  }
  if (id === 'B') {
    setCam([.6, 1.35, 6.4], [.4, 1.25, 6.0], [.4, .8, -1.2], [.3, .75, -1.2], ease(k));
    carrier.visible = true; carrier.position.set(1.45, 0, -.5); door.rotation.y = -ease(prog(t, 5.15, 5.5)) * 1.9;
    cat.visible = t >= 5.25;
    pose(hero, t, { reach: ease(prog(t, 4.9, 5.2)) * (1 - ease(prog(t, 5.6, 5.9))) * .6, nose: ease(prog(t, 7.6, 7.9)) });
    poopG.visible = t >= 7.25; poopG.position.set(-1.18, 0, -1.55); poopG.scale.setScalar(backOut(prog(t, 7.25, 7.45)));
    if (t > 7.35) puffAt(t, 7.35, -1.18, -1.55);
    cp = t > 6.75 && t < 7.6 ? { squat: 1 } : {};
  }
  if (id === 'C') {
    setCam([.4, 1.25, 6.0], [-.1, 1.05, 5.0], [.3, .75, -1.2], [-.3, .5, -1.3], ease(k));
    poopG.visible = true; poopG.position.set(-1.18, 0, -1.55); puffAt(t, 7.35, -1.18, -1.55);
    pose(hero, t, { nose: 1 - ease(prog(t, 9.0, 9.4)) }); cp = { sit: 1, look: -.4 };
  }
  if (id === 'D') {
    setCam([-.1, 1.05, 5.0], [1.25, 1.1, 4.4], [-.3, .5, -1.3], [1.2, .45, -.9], ease(prog(t, 12.0, 13.4)));
    poopG.visible = t < 12.3; poopG.position.set(-1.18, 0, -1.55); poopG.scale.setScalar(1 - prog(t, 12.0, 12.3));
    hero.position.set(2.15, 0, -.35); pose(hero, t, { reach: ease(prog(t, 12.2, 12.5)) * (1 - ease(prog(t, 12.9, 13.2))) * .7, jump: prog(t, 15.0, 15.1) * (1 - prog(t, 15.7, 15.8)) * .25 });
    if (t >= 14.4 && t < 16.5) { cp = { dig: 1, sit: .3 };
      grains.forEach((g, i) => { const st = 14.4 + i * .08; if (t < st) return; const f = ((t - st) * 1.6) % 1; g.visible = true;
        g.position.set(1.6 + (rnd(i) - .5) * .3, .22 + Math.sin(f * PI) * .35, -.75 + .1 + f * (.3 + rnd(i + 3) * .4)); g.rotation.set(f * 9, f * 7, 0); });
    } else if (t > 13.7) cp = { sit: 1 };
  }
  if (id === 'E') {
    setCam([1.25, 1.1, 4.4], [-.1, 1.0, 4.0], [1.2, .45, -.9], [-.25, .6, -1.35], ease(prog(t, 16.6, 17.7)));
    hero.position.set(2.0, 0, -.5); pose(hero, t, { shrug: ease(prog(t, 18.2, 18.6)) * .9 * (1 - ease(prog(t, 21.5, 22.0))) });
    if (t >= 17.85) { cp = { stand: ease(prog(t, 17.85, 18.1)), scratch: t < 19.6 ? 1 : .5 };
      fluff.forEach((f, i) => { const st = 17.95 + i * .09; if (t < st || t > 22.5) return; const ff = ((t - st) * 1.3) % 1; f.visible = true;
        f.position.set(-.25 + (rnd(i) - .5) * .4, .45 + Math.sin(ff * PI) * .5 - ff * .3, -1.38 + ff * (.4 + rnd(i + 2) * .6)); }); }
  }
  if (id === 'F') {
    setCam([-.1, 1.0, 4.0], [-.45, 1.1, 4.3], [-.25, .6, -1.35], [-.65, .6, -1.1], ease(prog(t, 22.8, 24.0)));
    hero.position.set(2.0, 0, -.5); pose(hero, t, { jump: prog(t, 25.5, 25.6) * (1 - prog(t, 26.3, 26.4)) * .3 });
    if (t >= 24.3) cp = { stand: ease(prog(t, 24.3, 24.55)), scratch: 1 };
  }
  if (id === 'G') {
    setCam([-.45, 1.1, 4.3], WIDE[0], [-.65, .6, -1.1], WIDE[1], ease(prog(t, 26.8, 28.2)));
    hero.position.set(2.0, 0, -.25); hero.rotation.y = -1.25;
    pose(hero, t, { shrug: ease(prog(t, 30.0, 30.3)) * (1 - ease(prog(t, 31.2, 31.6))) * .9 });
    if (t >= 28.0 && t < 28.9 || t >= 29.7) cp = { sit: 1, look: t > 30.4 ? Math.sin((t - 30.4) * 1.8) * .8 : 0 };
  }
  if (id === 'H') {
    setCam(WIDE[0], [.55, 1.6, 6.0], WIDE[1], [.6, 1.35, -2.0], ease(prog(t, 33.6, 35.0)));
    hero.position.set(2.0, 0, -.25); hero.rotation.y = -1.25; pose(hero, t, { reach: ease(prog(t, 34.1, 34.4)) * (1 - ease(prog(t, 35.0, 35.3))) * .9 });
    if (t < 35.25 || t >= 37.2) cp = { sit: 1, look: t > 37.4 ? Math.sin((t - 37.4) * 1.5) * .5 : 0 };
  }
  if (id === 'I') {
    night(1);
    setCam([.4, 1.05, 4.6], [.45, .95, 4.3], [.35, .55, -.7], [.4, .5, -.7], ease(k));
    hero.position.set(1.25, 0, -.55); hero.rotation.y = -.35;
    pose(hero, t, { jump: prog(t, 39.85, 39.95) * (1 - prog(t, 40.6, 40.7)), shiver: t > 39.85 && t < 40.7 ? 1 : 0 });
    if (t < 39.45) cp = { crouch: 1 };
  }
  if (id === 'J') {
    night(1 - ease(prog(t, 42.62, 42.95)));
    setCam([.45, 1.1, 4.8], [.6, 1.15, 5.0], [.4, .55, -.8], [.5, .6, -.85], ease(k));
    hero.position.set(1.55, 0, -.75); hero.rotation.y = -PI / 2;
    const swing = Math.sin(t * 2.4);
    pose(hero, t, { reachR: .9 + swing * .15 });
    hero.updateMatrixWorld(true); hero.userData.handR.getWorldPosition(handPos);
    wand.visible = feather.visible = string.visible = t < 45.4;
    wand.position.copy(handPos); wand.rotation.set(0, 0, .9 + swing * .25);
    const tip = V(handPos.x - Math.sin(.9 + swing * .25) * .7, handPos.y + Math.cos(.9 + swing * .25) * .7, handPos.z);
    const fx = tip.x - .1 + Math.sin(t * 3.1) * .12, fy = Math.max(.08, tip.y - .75 + Math.abs(Math.sin(t * 4.2)) * .35);
    feather.position.set(fx, fy, tip.z + .05); feather.rotation.z = Math.sin(t * 9) * .5;
    strG.setFromPoints([tip, feather.position.clone().add(V(0, .1, 0))]);
    if (t < 45.3) { const lag = t - .25; const ffx = tip.x - .1 + Math.sin(lag * 3.1) * .12 - .3, ffy = Math.max(0, Math.abs(Math.sin(lag * 4.2)) * .35 - .12) * 1.4;
      C = { x: ffx, y: ffy, z: -.8, ry: 0, walk: 0, leap: clamp(ffy * 4) }; cp = { crouch: ffy < .03 ? .6 : 0 }; }
    else { const f = ease(prog(t, 45.3, 45.75)); const x0 = tip.x - .4; C = { x: lerp(x0, .35, f), y: 0, z: lerp(-.8, -1.0, f), ry: f < 1 ? PI : -PI / 2, walk: f < 1 ? 1 : 0, leap: 0 };
      if (f >= 1) { cp = { sleep: ease(prog(t, 45.75, 46.1)) }; ZZZ = 45.9; } }
  }
  if (id === 'K') {
    setCam([.3, 1.45, 7.3], WIDE[0], [.25, 1.25, -1.5], WIDE[1], ease(k));
    hero.position.set(2.05, 0, -.3); hero.rotation.y = -.7; pose(hero, t, {});
    wand.visible = true; wand.position.set(-.05, .48, -1.65); wand.rotation.set(0, .3, PI / 2 + .1);
    cp = { sit: 1, look: Math.sin(t * 1.2) * .4 };
  }
  if (id === 'L' || id === 'M') {
    setCam([.45, 1.3, 6.2], [.4, 1.35, 6.6], [.35, .85, -1.2], [.35, .9, -1.2], ease(prog(t, 51.18, 57)));
    hero.position.set(1.4, 0, -.85); hero.rotation.y = -.45;
    pose(hero, t, id === 'L' ? { carry: 1, jump: 1 } : { wave: 1 });
    wand.visible = true; wand.position.set(-.05, .48, -1.65); wand.rotation.set(0, .3, PI / 2 + .1);
    cp = { sit: 1 }; HEARTS = true;
    confetti.forEach((c, i) => { const st = 51.2 + rnd(i) * .6; if (t < st) return; c.visible = true; const f = t - st;
      c.position.set(-1.6 + rnd(i + 9) * 4.0, 3.2 - f * (1.0 + rnd(i + 3)), -2.4 + rnd(i + 5) * 2.2);
      c.rotation.set(f * 4 + i, f * 3, f * 5); if (c.position.y < .02) c.position.y = .02; });
  }
  cat.position.set(C.x, C.y, C.z); cat.rotation.y = C.ry;
  poseCat(t, { walk: C.walk, leap: C.leap, ...(C.walk || C.leap ? {} : cp) });
}

// ================= overlay: captions, tags, comics, bubbles, ending =================
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const KEY = /^(gato|gatinho|cocô|areia|caixa|arranha|arranhando|sofá|unha|cheiro|arranhador|geladeira|armário|seguro|prateleiras|verticalização|madrugada|pé|caçador|energia|varinha|instinto|bagunça|gatificada|curioso)$/i;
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
  const label = word === 'GATO' ? word : word.charAt(0).toUpperCase() + word.slice(1);
  const size = label.length > 12 ? 96 : 118;
  ctx.save(); ctx.translate(W / 2, 1330); ctx.scale(.7 + .3 * pop, .7 + .3 * pop);
  ctx.font = `800 ${size}px Baloo`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#141414'; ctx.strokeText(label, 0, 0);
  ctx.fillStyle = key ? '#ffc928' : '#ffffff'; ctx.fillText(label, 0, 0);
  ctx.restore();
}
function tag(t, text, a, b, x, y, rot = -.06, size = 84) {
  const k = prog(t, a, a + .3); if (t < a || t > b) return;
  const s = backOut(k) * (1 - prog(t, b - .2, b));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `800 ${size}px Baloo`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .21; ctx.strokeStyle = '#141414'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#ffc928'; ctx.fillText(text, 0, 0); ctx.restore();
}
function comic(t, text, a, b, x, y, color = '#ff3b3b', size = 130) {
  if (t < a || t > b) return; const s = backOut(prog(t, a, a + .2)) * (1 - prog(t, b - .15, b));
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.12); ctx.scale(s, s);
  ctx.font = `800 ${size}px Baloo`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = '#ffffff'; ctx.strokeText(text, 0, 0);
  ctx.lineWidth = size * .09; ctx.strokeStyle = '#141414'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
function heart(x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  ctx.moveTo(0, 12); ctx.bezierCurveTo(-30, -8, -18, -34, 0, -18); ctx.bezierCurveTo(18, -34, 30, -8, 0, 12);
  ctx.fillStyle = '#ff4f7b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#141414'; ctx.stroke(); ctx.restore();
}
// thought bubbles
function bubble(t, a, b, cx, cy, R, draw, tail = [-1, 1]) {
  if (t < a || t > b) return; const s = backOut(prog(t, a, a + .35)) * (1 - ease(prog(t, b - .25, b)));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#141414'; ctx.lineWidth = 10;
  for (const [d, r] of [[R + 45, 34], [R + 115, 20]]) { ctx.beginPath(); ctx.arc(tail[0] * d * .55, tail[1] * d * .85, r, 0, 7); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 5, 0, 7); ctx.clip(); draw(t - a, R); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
}
function ol(fill, lw = 7) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = '#141414'; ctx.stroke(); }
function cat2D(x, y, s, lt, dig) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.quadraticCurveTo(-150, -40, -130, -120 + Math.sin(lt * 3) * 10);
  ctx.lineWidth = 32; ctx.strokeStyle = '#141414'; ctx.stroke(); ctx.lineWidth = 20; ctx.strokeStyle = '#f39a3b'; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-75, 10, 30, 60, 14); ol('#f39a3b');
  ctx.beginPath(); ctx.ellipse(0, 0, 100, 58, -.12, 0, 7); ol('#f39a3b');
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-40 + i * 30, -52); ctx.lineTo(-34 + i * 30, -22); ctx.lineWidth = 9; ctx.strokeStyle = '#d9771f'; ctx.stroke(); }
  const a = dig ? Math.sin(lt * 16) * .7 : 0;
  ctx.save(); ctx.translate(60, 25); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-14, 0, 28, 62, 14); ol('#f39a3b'); ctx.beginPath(); ctx.ellipse(0, 60, 18, 12, 0, 0, 7); ol('#fff5e8', 5); ctx.restore();
  ctx.save(); ctx.translate(95, -55);
  for (const e of [-1, 1]) { ctx.beginPath(); ctx.moveTo(e * 38 - 14, -30); ctx.lineTo(e * 34, -78); ctx.lineTo(e * 10, -42); ctx.closePath(); ol('#f39a3b', 6); }
  ctx.beginPath(); ctx.arc(0, 0, 56, 0, 7); ol('#f39a3b');
  ctx.beginPath(); ctx.ellipse(10, 22, 26, 18, 0, 0, 7); ctx.fillStyle = '#fff5e8'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#141414';
  for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * 20 + 10, -4, 9, PI * 1.1, PI * 1.9); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(10, 14, 6, 0, 7); ctx.fillStyle = '#ff9fb0'; ctx.fill(); ctx.restore();
  ctx.restore();
}
function natureDraw(lt, R) {
  let g = ctx.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#7ccfff'); g.addColorStop(.55, '#fff0c0'); ctx.fillStyle = g; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.beginPath(); ctx.arc(150, -170, 52, 0, 7); ctx.fillStyle = '#ffd23f'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-R, 40); ctx.quadraticCurveTo(-120, -30, 40, 30); ctx.quadraticCurveTo(200, 80, R, 0); ctx.lineTo(R, R); ctx.lineTo(-R, R); ctx.closePath(); ctx.fillStyle = '#e8b562'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-R, 120); ctx.quadraticCurveTo(0, 70, R, 130); ctx.lineTo(R, R); ctx.lineTo(-R, R); ctx.closePath(); ctx.fillStyle = '#f2c879'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(-235, -60, 36, 140, 18); ol('#3f9b45', 6); ctx.beginPath(); ctx.roundRect(-270, -20, 30, 60, 14); ol('#3f9b45', 6);
  // poop gets buried
  const cov = clamp((lt - .6) / 2.0);
  ctx.save(); ctx.translate(-150, 150); ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, 7); ctx.ellipse(0, -16, 24, 13, 0, 0, 7); ctx.ellipse(0, -30, 12, 10, 0, 0, 7); ol('#7a4a25', 5);
  ctx.beginPath(); ctx.ellipse(0, 10 - cov * 22, 62 * (.4 + cov * .6), 50 * cov + 1, 0, PI, 0); ctx.fillStyle = '#e0aa55'; ctx.fill(); ctx.restore();
  for (let i = 0; i < 14; i++) { const f = ((lt * 1.8 + rnd(i)) % 1); if (lt < .3) break;
    ctx.beginPath(); ctx.arc(-20 - f * 140, 130 - Math.sin(f * PI) * (70 + rnd(i + 2) * 50), 7, 0, 7); ctx.fillStyle = '#d99a45'; ctx.fill(); }
  cat2D(30, 90, .95, lt, true);
  ctx.font = '800 54px Baloo'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#141414'; ctx.strokeText('NA NATUREZA', 0, -215); ctx.fillStyle = '#fff'; ctx.fillText('NA NATUREZA', 0, -215);
}
function clawDraw(lt, R) {
  ctx.fillStyle = '#ffe9d6'; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.save(); ctx.translate(0, 70);
  const toes = [[-118, -30], [-42, -88], [42, -88], [118, -30]];
  // claws (new, sharp)
  toes.forEach(([x, y]) => { ctx.save(); ctx.translate(x, y - 48); ctx.rotate(x * .002);
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-6, -50, 18, -68); ctx.quadraticCurveTo(6, -34, 14, 10); ctx.closePath(); ol('#ffffff', 6); ctx.restore(); });
  ctx.beginPath(); ctx.ellipse(0, 90, 170, 130, 0, 0, 7); ol('#f39a3b', 8);
  toes.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 52, 0, 7); ol('#f39a3b', 8); ctx.beginPath(); ctx.ellipse(x, y + 6, 26, 22, 0, 0, 7); ctx.fillStyle = '#ff9fb0'; ctx.fill(); });
  ctx.beginPath(); ctx.ellipse(0, 90, 80, 58, 0, 0, 7); ctx.fillStyle = '#ff9fb0'; ctx.fill();
  // old sheath slides off the second claw
  const off = ease(clamp((lt - .5) / 1.4));
  ctx.save(); ctx.translate(-42 + off * 60, -136 - off * 150); ctx.rotate(-.1 + off * 1.2); ctx.globalAlpha = 1 - clamp((lt - 2.4) / .5);
  ctx.beginPath(); ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-10, -58, 22, -78); ctx.quadraticCurveTo(10, -36, 20, 14); ctx.closePath();
  ctx.fillStyle = 'rgba(190,175,160,.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#141414'; ctx.stroke(); ctx.restore();
  // scent waves from the pads
  if (lt > 2.0) { const a = clamp((lt - 2.0) / .4); ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = '#9b5de5'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); const x0 = -70 + i * 70, ph = lt * 6 + i;
      for (let s = 0; s <= 20; s++) { const yy = 60 - s * 9 - ((lt - 2) * 40 % 40); const xx = x0 + Math.sin(ph + s * .6) * 12; s ? ctx.lineTo(xx + 160, yy - 30) : ctx.moveTo(xx + 160, yy - 30); } ctx.stroke(); }
    ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.font = '800 44px Baloo'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#141414';
  if (lt > .4 && lt < 2.2) { ctx.strokeText('UNHA VELHA SAINDO', 0, -205); ctx.fillStyle = '#fff'; ctx.fillText('UNHA VELHA SAINDO', 0, -205); }
  if (lt > 2.2) { ctx.strokeText('+ CHEIRO DELE', 0, -205); ctx.fillStyle = '#c9a0ff'; ctx.fillText('+ CHEIRO DELE', 0, -205); }
}
function label(t, text, a, b, v, dy = -60) { if (t < a || t > b) return; const [x, y] = proj(v); tag(t, text, a, b, x, y + dy, -.04, 50); }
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
const END0 = 54.0, TAP = 57.55;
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
  tag(t, 'COMENTE: GATO', END0 + .2, 999, W / 2, 960, -.03);
}
window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  if (Q.get('clean')) return;
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,30,60,.32)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const head = new THREE.Vector3(); cat.userData.head.getWorldPosition(head); const [hx, hy] = proj(head);
  comic(t, '?!', .5, 2.2, hx + 120, hy - 150, '#ff8a00', 120);
  tag(t, 'ELE ESTÁ PEDINDO!', 2.4, 4.9, W / 2, 470);
  comic(t, 'ECA!', 7.45, 8.6, 300, 640);
  bubble(t, 8.85, 11.95, W / 2, 560, 330, natureDraw, [-.6, 1]);
  tag(t, 'CAIXA DE AREIA', 14.6, 16.6, W / 2, 470);
  comic(t, 'CRAU CRAU!', 17.9, 18.95, W / 2, 1050, '#ff3b3b', 120);
  bubble(t, 18.95, 22.7, W / 2, 560, 330, clawDraw, [-.5, 1]);
  tag(t, 'ARRANHADOR', 25.54, 26.76, W / 2, 470);
  comic(t, 'CRASH!', 29.9, 30.8, 860, 900, '#ff8a00', 110);
  tag(t, 'VERTICALIZAÇÃO', 36.1, 38.22, W / 2, 330);
  comic(t, 'AI!', 39.85, 40.9, 760, 620, '#ff3b3b', 160);
  tag(t, 'VARINHA', 45.12, 46.7, W / 2, 470);
  if (ZZZ && t > ZZZ) for (let i = 0; i < 3; i++) { const f = ((t - ZZZ) * .7 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 1 - f;
    ctx.font = `800 ${50 + i * 16}px Baloo`; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = '#141414'; ctx.lineJoin = 'round';
    ctx.strokeText('Z', hx + 40 + f * 90, hy - 60 - f * 200); ctx.fillStyle = '#9fd0ff'; ctx.fillText('Z', hx + 40 + f * 90, hy - 60 - f * 200); ctx.restore(); }
  label(t, 'CAIXA', 47.0, 51.1, V(1.6, .2, -.75));
  label(t, 'ARRANHADOR', 47.3, 51.1, V(-1.12, 1.05, -1.0));
  label(t, 'PRATELEIRAS', 47.6, 51.1, V(.6, 1.6, -2.36), 0);
  label(t, 'VARINHA', 47.9, 51.1, V(-.05, .5, -1.65), -40);
  tag(t, 'INSTINTO = LUGAR CERTO', 48.9, 51.18, W / 2, 330, -.04, 78);
  if (HEARTS) for (let i = 0; i < 4; i++) { const f = ((t - 51.2) * .6 + i / 4) % 1; if (t < 51.2) break; heart(hx + Math.sin(i * 2 + f * 6) * 40, hy - 80 - f * 220, .9 + i * .1, 1 - f); }
  comic(t, 'RONRON', 51.6, 53.6, hx + 40, hy - 330, '#ff8a00', 100);
  ending(t);
  caption(t);
};
await document.fonts.load('800 100px Baloo'); await logoImg.decode();
window.READY = true;
