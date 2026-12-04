import * as THREE from 'three';

const W = 1080, H = 1920;
const WORDS = await (await fetch('../work/words.json')).json();

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const backOut = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, flatShading: true, ...o });
function box(w, h, d, c, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  (parent || scene).add(m); return m;
}
function sph(r, c, x = 0, y = 0, z = 0, parent, detail = 1) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = true; (parent || scene).add(m); return m;
}
function cyl(rt, rb, h, c, seg = 8, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === 'object' ? c : mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m;
}
function textSprite(txt, color = '#ffc928', size = 220, stroke = '#1b1b1b') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); g.font = `800 ${size}px Baloo`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 28; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, 256, 270);
  g.fillStyle = color; g.fillText(txt, 256, 270);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, toneMapped: false }));
  s.renderOrder = 10; return s;
}

// ---------- renderer ----------
const glCanvas = document.createElement('canvas'); glCanvas.id = 'gl'; document.body.appendChild(glCanvas);
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#f6d9b8');
scene.fog = new THREE.Fog('#f6d9b8', 22, 45);
const camera = new THREE.PerspectiveCamera(46, W / H, .05, 100);

scene.add(new THREE.HemisphereLight('#fff4e0', '#a07860', 1.3));
const sun = new THREE.DirectionalLight('#ffe2a8', 2.6);
sun.position.set(-4, 9, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
sun.shadow.bias = -0.0005; scene.add(sun);
const fill = new THREE.PointLight('#ffb36b', 6, 12); fill.position.set(-2.5, 3, -2); scene.add(fill);

// ---------- kitchen ----------
const tileTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#e9e2d6' : '#c95c4a'; g.fillRect(i * 128, j * 128, 128, 128); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 12); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: tileTex, roughness: .7 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// back wall + side wall
box(30, 9, .3, '#f3c98f', 0, 4.5, -4);
box(.3, 8, 24, '#efbf82', -7, 4, 6);
// wall tiles strip
for (let i = -11; i < 12; i++) box(.95, .45, .05, i % 2 ? '#ffffff' : '#d8f0ec', i * 1, 1.7, -3.83);
// window
const win = new THREE.Group(); win.position.set(-1.5, 3.6, -3.82); scene.add(win);
box(2.6, 2.0, .12, '#ffffff', 0, 0, 0, win);
box(2.3, 1.7, .05, mat('#9fdcff', { emissive: '#bfe8ff', emissiveIntensity: .9 }), 0, 0, .05, win);
box(.1, 1.7, .08, '#ffffff', 0, 0, .09, win); box(2.3, .1, .08, '#ffffff', 0, 0, .09, win);
const sunDisc = sph(.28, mat('#fff2a0', { emissive: '#ffd84a', emissiveIntensity: 1.6 }), -.5, .4, .1, win, 2);
// counter
const counter = new THREE.Group(); counter.position.set(-1.2, 0, -2.9); scene.add(counter);
box(5.5, 1.0, 1.3, '#5aa6a0', 0, .5, 0, counter);
box(5.7, .12, 1.45, '#f4f1ea', 0, 1.06, .05, counter);
for (let i = -2; i <= 2; i++) { box(1.0, .8, .04, '#4d938d', i * 1.08, .5, .67, counter); box(.25, .05, .05, '#d9d9d9', i * 1.08, .82, .7, counter); }
// wall clock
const clock = new THREE.Group(); clock.position.set(2.6, 4.4, -3.8); scene.add(clock);
const face = cyl(.55, .55, .1, '#ffffff', 24); face.rotation.x = Math.PI / 2; clock.add(face);
const rim = cyl(.62, .62, .08, '#e0533b', 24); rim.rotation.x = Math.PI / 2; rim.position.z = -.02; clock.add(rim);
const hHour = box(.06, .3, .03, '#222', 0, 0, .08, clock); hHour.geometry.translate(0, .14, 0);
const hMin = box(.04, .45, .03, '#222', 0, 0, .1, clock); hMin.geometry.translate(0, .2, 0);
// plant
const plant = new THREE.Group(); plant.position.set(-3.4, 1.12, -3.1); scene.add(plant);
cyl(.2, .15, .3, '#c46a3a', 8, 0, .15, 0, plant);
for (let i = 0; i < 5; i++) { const l = sph(.18, '#4aa84a', Math.cos(i * 1.3) * .12, .45 + i * .06, Math.sin(i * 1.3) * .12, plant, 0); l.scale.set(1, 1.6, .6); l.rotation.z = (i - 2) * .4; }


// ---------- more furniture ----------
const cabM = mat('#4d938d'), cabL = mat('#5aa6a0'), white = mat('#f4f1ea'), metal = mat('#b8c0c8', { metalness: .4, roughness: .4 });
// upper cabinets
for (const [x, w] of [[-4.0, 1.6], [0.9, 2.0]]) {
  box(w, 1.1, .6, cabL, x, 3.75, -3.55);
  box(.04, 1.0, .02, '#3d7f79', x, 3.75, -3.24);
  box(.05, .25, .05, '#d9d9d9', x - .12, 3.45, -3.22); box(.05, .25, .05, '#d9d9d9', x + .12, 3.45, -3.22);
}
// sink + faucet
box(1.0, .06, .7, metal, -3.0, 1.1, -2.85);
const fauc = new THREE.Group(); fauc.position.set(-3.0, 1.12, -3.35); scene.add(fauc);
cyl(.04, .04, .45, metal, 8, 0, .22, 0, fauc); const spout = cyl(.035, .035, .3, metal, 8, 0, .45, .13, fauc); spout.rotation.x = Math.PI / 2;
// curtains
for (const x of [-2.95, -0.05]) { const c = box(.45, 2.3, .08, '#e4574a', x, 3.55, -3.72); }
box(3.4, .08, .08, '#8a5428', -1.5, 4.75, -3.7);
// stove + oven
const stove = new THREE.Group(); stove.position.set(2.35, 0, -2.9); scene.add(stove);
box(1.2, 1.1, 1.3, white, 0, .55, 0, stove);
box(1.0, .6, .04, '#2b2b3a', 0, .5, .66, stove); box(.7, .05, .06, metal, 0, .88, .68, stove);
box(1.24, .06, 1.34, '#333', 0, 1.12, 0, stove);
for (const [x, z] of [[-.28, -.28], [.28, -.28], [-.28, .28], [.28, .28]]) cyl(.17, .17, .03, '#555', 12, x, 1.16, z, stove);
const pot = new THREE.Group(); pot.position.set(-.28, 1.18, .28); stove.add(pot);
cyl(.22, .2, .3, '#d94a3a', 12, 0, .15, 0, pot); cyl(.23, .23, .03, '#b83a2c', 12, 0, .31, 0, pot); sph(.04, '#333', 0, .35, 0, pot, 0);
box(1.2, .2, .1, white, 0, 1.25, -.62, stove);
// tall pantry
box(1.2, 3.2, 1.0, cabM, 3.65, 1.6, -3.4); box(.04, 3.0, .02, '#3d7f79', 3.65, 1.6, -2.89);
box(.05, .3, .05, '#d9d9d9', 3.52, 1.6, -2.87); box(.05, .3, .05, '#d9d9d9', 3.78, 1.6, -2.87);
// shelf with jars on side wall
box(.4, .08, 2.4, '#8a5428', -6.65, 2.6, -1.0);
['#f4c430', '#e4574a', '#7fc8ff', '#9ad16a', '#ffffff'].forEach((c, i) => {
  cyl(.13, .13, .32, mat(c), 10, -6.65, 2.81, -2.0 + i * .5); cyl(.135, .135, .06, '#8a5428', 10, -6.65, 3.0, -2.0 + i * .5);
});
box(.4, .08, 2.4, '#8a5428', -6.65, 3.5, -1.0);
for (let i = 0; i < 6; i++) box(.3, .35 + (i % 3) * .06, .12, ['#3b6fd8', '#e0533b', '#ffc928'][i % 3], -6.65, 3.72 + (i % 3) * .03, -1.9 + i * .3);
// picture frames on side wall
const frame = (z, y, c) => { box(.06, .9, .7, '#8a5428', -6.82, y, z); box(.06, .75, .55, c, -6.79, y, z); };
frame(1.2, 3.2, '#7fc8ff'); frame(2.2, 3.4, '#9ad16a');
// door on side wall
box(.08, 2.6, 1.2, '#b5793f', -6.82, 1.3, 4.0); 
const knob = sph(.06, '#ffc928', -6.74, 1.3, 3.55); scene.add(knob);
// rug + dining table + chairs
const rug = cyl(1.8, 1.8, .02, '#6c5ce7', 24, -1.0, .011, 3.6); scene.add(rug);
const rug2 = cyl(1.5, 1.5, .022, '#a29bfe', 24, -1.0, .013, 3.6); scene.add(rug2);
const table = new THREE.Group(); table.position.set(-1.0, 0, 3.6); scene.add(table);
cyl(.9, .9, .1, '#c98a4b', 16, 0, 1.0, 0, table);
cyl(.08, .12, 1.0, '#8a5428', 8, 0, .5, 0, table); cyl(.45, .45, .05, '#8a5428', 12, 0, .03, 0, table);
const fruit = new THREE.Group(); fruit.position.set(0, 1.08, 0); table.add(fruit);
cyl(.3, .2, .12, '#ffffff', 12, 0, .05, 0, fruit);
sph(.1, '#f4c430', -.1, .16, 0, fruit, 1); sph(.1, '#e33b2e', .1, .16, .05, fruit, 1); sph(.1, '#9ad16a', 0, .2, -.1, fruit, 1);
function chair(x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; scene.add(c);
  box(.6, .08, .6, '#e0533b', 0, .6, 0, c);
  for (const [a, b] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) box(.06, .6, .06, '#8a5428', a, .3, b, c);
  box(.6, .7, .07, '#e0533b', 0, .98, -.28, c);
}
chair(-1.0, 2.4, 0); chair(-1.0, 4.8, Math.PI); chair(-2.2, 3.6, Math.PI / 2);
// pendant lamp
const lamp = new THREE.Group(); lamp.position.set(-1.0, 5.2, 3.6); scene.add(lamp);
cyl(.01, .01, 1.6, '#222', 4, 0, .3, 0, lamp);
cyl(.15, .45, .35, '#ffc928', 12, 0, -.6, 0, lamp);
sph(.12, mat('#fff6c8', { emissive: '#ffe58a', emissiveIntensity: 1.5 }), 0, -.75, 0, lamp, 1);
const lampLight = new THREE.PointLight('#ffd27a', 5, 6); lampLight.position.set(-1.0, 4.3, 3.6); scene.add(lampLight);
// right side bookcase + big plant
const bc = new THREE.Group(); bc.position.set(5.6, 0, -1.2); bc.rotation.y = -Math.PI / 2; scene.add(bc);
box(1.6, 2.4, .5, '#b5793f', 0, 1.2, 0, bc);
for (const y of [.5, 1.2, 1.9]) { box(1.5, .06, .45, '#8a5428', 0, y - .3, .03, bc);
  for (let i = 0; i < 4; i++) box(.15, .4, .3, ['#3b6fd8', '#e0533b', '#ffc928', '#9ad16a'][(i + y * 10) % 4 | 0], -.55 + i * .2, y - .07, .05, bc); }
const bigPlant = new THREE.Group(); bigPlant.position.set(5.4, 0, 1.6); scene.add(bigPlant);
cyl(.35, .28, .6, '#c46a3a', 10, 0, .3, 0, bigPlant);
for (let i = 0; i < 7; i++) { const l = sph(.3, '#3f9b45', Math.cos(i * 1.1) * .25, 1.0 + i * .12, Math.sin(i * 1.1) * .25, bigPlant, 0); l.scale.set(.7, 1.5, .5); l.rotation.z = (i - 3) * .35; }
// trash bin
cyl(.25, .22, .6, '#3b6fd8', 12, 1.9, .3, -1.9); cyl(.27, .27, .05, '#2b55b8', 12, 1.9, .62, -1.9);

// ---------- food ----------
function drumstick() {
  const g = new THREE.Group();
  const meatM = mat('#c9772f'); const m = sph(.26, meatM, 0, 0, 0, g, 1); m.scale.set(1.35, 1, 1);
  const bone = cyl(.06, .06, .35, '#fff7e6', 6, .42, 0, 0, g); bone.rotation.z = Math.PI / 2;
  sph(.08, '#fff7e6', .6, .05, 0, g, 0); sph(.08, '#fff7e6', .6, -.05, 0, g, 0);
  g.userData.meat = meatM; return g;
}
function tomato() {
  const g = new THREE.Group(); const m = mat('#e33b2e');
  sph(.2, m, 0, 0, 0, g, 1).scale.set(1, .85, 1); box(.12, .03, .12, '#2f8a2f', 0, .17, 0, g);
  g.userData.meat = m; return g;
}
function cheese() {
  const g = new THREE.Group(); const m = mat('#f4c430');
  const c = cyl(.3, .3, .2, m, 3, 0, 0, 0, g); c.rotation.y = .3; g.userData.meat = m; return g;
}
const plate = cyl(.75, .6, .06, '#ffffff', 16, -1.0, 1.15, -2.7); scene.add(plate);
const foods = [drumstick(), tomato(), cheese()];
const foodBase = [[-1.15, 1.4, -2.65], [-.55, 1.35, -2.55], [-1.3, 1.35, -2.35]];
foods.forEach((f, i) => { f.position.set(...foodBase[i]); scene.add(f); });
const foodColors = foods.map(f => f.userData.meat.color.clone());
const rotten = new THREE.Color('#7d8f3a');
// mold spots
const spots = [];
for (let i = 0; i < 14; i++) {
  const f = foods[i % 3]; const s = sph(.045, '#4f7a2a', 0, 0, 0, f, 0);
  const a = i * 2.39, b = (i * 1.7) % 3;
  s.position.set(Math.cos(a) * .22, .1 + Math.sin(b) * .08, Math.sin(a) * .2); spots.push(s);
}
// flies
const flies = [];
for (let i = 0; i < 4; i++) {
  const g = new THREE.Group(); sph(.05, '#222', 0, 0, 0, g, 0);
  const wing = box(.12, .01, .06, mat('#ffffff', { transparent: true, opacity: .7 }), 0, .04, 0, g);
  g.userData.wing = wing; scene.add(g); flies.push(g);
}

// ---------- bacteria ----------
const bact = []; const bactM = mat('#5fd35a'); const eyeM = mat('#ffffff'); const pupM = mat('#111');
for (let i = 0; i < 16; i++) {
  const g = new THREE.Group(); const b = sph(.07, bactM, 0, 0, 0, g, 1); b.scale.set(1.2, 1, 1);
  sph(.02, eyeM, -.025, .02, .05, g, 0); sph(.02, eyeM, .025, .02, .05, g, 0);
  sph(.01, pupM, -.025, .02, .068, g, 0); sph(.01, pupM, .025, .02, .068, g, 0);
  scene.add(g); bact.push(g);
}
const bactPos = [];
for (let i = 0; i < 16; i++) { const a = i * 2.399, r = .06 + Math.sqrt(i) * .07; bactPos.push([Math.cos(a) * r * 1.4, Math.sin(a) * r, 0]); }

// ---------- character ----------
function makeChar() {
  const g = new THREE.Group();
  const skin = mat('#d99a6c'), shirt = mat('#1f4fd8'), pants = mat('#2b2b3a'), cap = mat('#ffc928');
  const hip = new THREE.Group(); hip.position.y = .85; g.add(hip);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-.15, 0, 0); legR.position.set(.15, 0, 0); hip.add(legL, legR);
  box(.24, .8, .26, pants, 0, -.4, 0, legL); box(.26, .12, .34, '#5a3a22', 0, -.8, .04, legL);
  box(.24, .8, .26, pants, 0, -.4, 0, legR); box(.26, .12, .34, '#5a3a22', 0, -.8, .04, legR);
  const torso = new THREE.Group(); hip.add(torso);
  box(.62, .72, .36, shirt, 0, .36, 0, torso);
  box(.2, .2, .02, '#ffc928', .16, .55, .19, torso); // pocket badge
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-.42, .66, 0); armR.position.set(.42, .66, 0); torso.add(armL, armR);
  box(.2, .62, .22, shirt, 0, -.28, 0, armL); box(.18, .16, .2, skin, 0, -.66, 0, armL);
  box(.2, .62, .22, shirt, 0, -.28, 0, armR); box(.18, .16, .2, skin, 0, -.66, 0, armR);
  const head = new THREE.Group(); head.position.y = .95; torso.add(head);
  box(.5, .5, .48, skin, 0, .2, 0, head);
  const eyeL = box(.08, .11, .02, '#111', -.11, .24, .25, head), eyeR = box(.08, .11, .02, '#111', .11, .24, .25, head);
  const mouth = box(.16, .04, .02, '#6b2a1a', 0, .07, .25, head);
  box(.54, .16, .52, cap, 0, .5, 0, head); box(.5, .04, .25, cap, 0, .43, .34, head);
  sph(.05, '#e0a800', 0, .6, 0, head, 0);
  g.userData = { hip, legL, legR, torso, armL, armR, head, eyeL, eyeR, mouth };
  return g;
}
const hero = makeChar(); scene.add(hero);
function pose(c, t, { walk = 0, wave = 0, carry = 0, reach = 0, shrug = 0 } = {}) {
  const u = c.userData; const s = Math.sin(t * 9) * walk;
  u.legL.rotation.x = s * .6; u.legR.rotation.x = -s * .6;
  u.hip.position.y = .85 + Math.abs(Math.cos(t * 9)) * .05 * walk + Math.sin(t * 2) * .01;
  u.torso.rotation.z = Math.sin(t * 1.7) * .02;
  u.armL.rotation.x = -s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3; u.armR.rotation.x = s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3;
  u.armL.rotation.z = -shrug * .9; u.armR.rotation.z = shrug * .9;
  u.head.rotation.z = Math.sin(t * 1.3) * .04 + shrug * .15;
  const blink = (t % 3.1) < .12 ? .15 : 1; u.eyeL.scale.y = u.eyeR.scale.y = blink;
}

// ---------- ice crate ----------
const crate = new THREE.Group(); crate.position.set(2.2, 0, .3); scene.add(crate);
const wood = mat('#b5793f'), woodD = mat('#8a5428');
box(1.8, .1, 1.1, wood, 0, .05, 0, crate);
box(1.8, .9, .1, wood, 0, .45, .5, crate); box(1.8, .9, .1, wood, 0, .45, -.5, crate);
box(.1, .9, 1.1, wood, -.85, .45, 0, crate); box(.1, .9, 1.1, wood, .85, .45, 0, crate);
for (const y of [.25, .65]) { box(1.82, .05, .02, woodD, 0, y, .56, crate); }
const iceM = mat('#cfefff', { transparent: true, opacity: .82, roughness: .1, emissive: '#7fc8ff', emissiveIntensity: .25 });
const ice = [];
for (let i = 0; i < 12; i++) {
  const c = box(.32, .32, .32, iceM, -.55 + (i % 4) * .36, .3 + Math.floor(i / 8) * .3, -.25 + (Math.floor(i / 4) % 2) * .45, crate);
  c.rotation.set(i * .3, i * .7, i * .2); c.userData.base = c.position.clone(); ice.push(c);
}
const puddle = cyl(1, 1, .02, mat('#7fc8ff', { transparent: true, opacity: .7, roughness: .05 }), 24, 0, .01, 0, crate);
const crateFood = drumstick(); crateFood.scale.setScalar(.9); scene.add(crateFood);
const iceBlock = box(.55, .45, .45, iceM, 0, 0, 0); scene.add(iceBlock);
// heat waves
const waves = [];
for (let i = 0; i < 5; i++) {
  const pts = []; for (let k = 0; k <= 20; k++) pts.push(new THREE.Vector3(Math.sin(k * .6 + i) * .08, k * .07, 0));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .035, 6),
    mat(i % 2 ? '#ff5a2a' : '#ffa21f', { emissive: '#ff4a10', emissiveIntensity: .6, transparent: true, opacity: 1 }));
  scene.add(tube); waves.push(tube);
}
const qmark = textSprite('?', '#ffc928', 400); qmark.scale.setScalar(1.2); scene.add(qmark);
const x2 = textSprite('x2', '#ffffff', 230); x2.scale.setScalar(.35); scene.add(x2);

// ---------- timeline ----------
const SH = [
  { id: 'A', s: 0.0, e: 3.0 },
  { id: 'B', s: 3.0, e: 7.1 },
  { id: 'C', s: 7.1, e: 10.0 },
  { id: 'D', s: 10.0, e: 13.9 },
  { id: 'E', s: 13.9, e: 99 },
];
function setCam(p0, p1, l0, l1, k) {
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
}
function hideAll() {
  bact.forEach(b => b.visible = false); flies.forEach(f => f.visible = false);
  waves.forEach(w => w.visible = false); qmark.visible = x2.visible = false;
  iceBlock.visible = false; hero.visible = false; crateFood.visible = false;
}

function update(t) {
  hideAll();
  const sh = SH.find(s => t >= s.s && t < s.e); const lt = t - sh.s, k = prog(t, sh.s, sh.e);
  // global: clock + food spoil state
  const spoil = clamp(prog(t, .6, 2.6));
  foods.forEach((f, i) => { f.userData.meat.color.copy(foodColors[i]).lerp(rotten, spoil * .75); f.scale.setScalar(1 - spoil * .12 * (i === 1)); });
  spots.forEach((s, i) => s.scale.setScalar(easeOut(prog(t, .8 + i * .12, 1.2 + i * .12))));
  sunDisc.position.y = .4 + Math.sin(t * .5) * .05;
  const clockSpeed = (t > 11 && t < 13.9) ? 30 : .2;
  hMin.rotation.z = -t * clockSpeed - (t > 13.9 ? 2.9 * 30 * 0 : 0); hHour.rotation.z = hMin.rotation.z / 12;
  plant.rotation.z = Math.sin(t * 1.2) * .03;

  if (sh.id === 'A') {
    setCam([3.2, 4.4, 7.6], [1.4, 3.3, 3.6], [-1.6, 1.4, -2.2], [-1.0, 1.3, -2.6], ease(k));
    flies.forEach((f, i) => {
      const on = t > 1.4 + i * .25; f.visible = on;
      const a = t * 5 + i * 1.6; f.position.set(-1.0 + Math.cos(a) * .45, 1.75 + Math.sin(a * 1.7) * .15 + i * .05, -2.6 + Math.sin(a) * .35);
      f.userData.wing.rotation.x = Math.sin(t * 80 + i) * .8;
    });
  }
  if (sh.id === 'B') {
    // close-up on drumstick
    const d = foods[0]; const c = d.position;
    setCam([c.x + 1.0, c.y + 1.2, c.z + 3.6], [c.x + .5, c.y + .9, c.z + 3.0], [c.x, c.y + .02, c.z], [c.x, c.y + .02, c.z], ease(k));
    const pops = [3.32, 4.08, 4.7, 5.3, 5.9];
    let n = 1; pops.forEach(p => { if (t >= p) n = Math.min(16, n === 1 && p === pops[0] ? 1 : n * 2); });
    const level = pops.filter(p => t >= p).length; // 0..5
    const count = level === 0 ? 0 : Math.pow(2, level - 1);
    bact.forEach((b, i) => {
      if (i >= count) return; b.visible = true;
      const born = pops[Math.max(0, Math.ceil(Math.log2(i + 1)))] ?? pops[0];
      const sc = backOut(prog(t, born, born + .25));
      b.scale.setScalar(sc);
      const p = bactPos[i]; b.position.set(c.x + p[0], c.y + .12 + p[1] + Math.sin(t * 6 + i) * .01, c.z + .32 + p[2]);
      b.rotation.z = Math.sin(t * 4 + i) * .2; b.lookAt(camera.position);
    });
    const lastPop = pops.filter(p => t >= p).pop();
    if (lastPop && lastPop > pops[0]) {
      x2.visible = false; const q = prog(t, lastPop, lastPop + .5);
      x2.position.set(c.x + .32, c.y + .48 + q * .08, c.z + .3); x2.scale.setScalar(.3 * backOut(q) * (1 - prog(t, lastPop + .45, lastPop + .55)));
    }
  }
  if (sh.id === 'C' || sh.id === 'D' || sh.id === 'E') {
    hero.visible = true; crateFood.visible = true;
  }
  // ice level
  const melt = sh.id === 'C' ? 0 : sh.id === 'D' ? ease(prog(t, 10.2, 13.6)) * .7 : .7;
  const poof = sh.id === 'E' ? easeOut(prog(t, 16.7, 17.1)) : 0;
  ice.forEach((c, i) => {
    const m = clamp(melt * (1 + (i % 3) * .2));
    const s = (1 - m * .85) * (1 - poof); c.scale.setScalar(Math.max(.001, s));
    c.position.y = c.userData.base.y - m * .18;
  });
  puddle.scale.set(.6 + melt * 1.2, 1, .5 + melt * 1.0); puddle.visible = melt > .02;
  if (sh.id === 'C') {
    setCam([6.6, 4.0, 8.2], [5.8, 3.6, 7.4], [1.4, 1.2, -.4], [1.6, 1.2, -.4], ease(k));
    hero.position.set(.6, 0, .6); hero.rotation.y = Math.PI / 2 - .4;
    const r = ease(prog(t, 7.4, 8.6));
    pose(hero, t, { reach: r < 1 ? r : 1 - ease(prog(t, 9.0, 9.6)) * .9 });
    // food travels from hand into crate
    const hand = new THREE.Vector3(1.25, 1.35, .9), inside = new THREE.Vector3(2.15, .75, .3);
    const f = ease(prog(t, 8.3, 9.2));
    const p = hand.clone().lerp(inside, f); p.y += Math.sin(f * Math.PI) * .35;
    crateFood.position.copy(p); crateFood.rotation.set(0, .3, f * 1.2);
  }
  if (sh.id === 'D') {
    setCam([1.6, 4.6, 11.0], [2.6, 4.3, 10.4], [2.6, 1.6, .2], [2.9, 1.6, .2], ease(k));
    crateFood.position.set(2.15, .75, .3);
    // walk in carrying ice block (back and forth)
    const w = prog(t, 11.4, 13.9);
    const x = 5.5 - Math.sin(w * Math.PI) * 2.3;
    hero.position.set(x, 0, 1.4); hero.rotation.y = w < .5 ? -Math.PI / 2 : Math.PI / 2;
    pose(hero, t, { walk: w > 0 && w < 1 ? 1 : 0, carry: 1 });
    iceBlock.visible = true; iceBlock.position.set(x, 2.75 + hero.userData.hip.position.y - .85, 1.4);
  }
  if (sh.id === 'E') {
    setCam([.2, 4.4, 10.4], [.4, 4.0, 9.4], [1.0, 1.7, .2], [1.1, 1.7, .2], ease(prog(t, 13.9, 18)));
    crateFood.position.set(2.15, .75, .3);
    hero.position.set(.4, 0, 1.2); hero.rotation.y = .6;
    pose(hero, t, { shrug: ease(prog(t, 15.0, 15.5)) });
    waves.forEach((w, i) => {
      w.visible = true; const ph = ((t * .6 + i * .2) % 1);
      w.position.set(1.75 + i * .2, .7 + ph * .8, .3 + (i % 2) * .15);
      w.material.opacity = Math.sin(ph * Math.PI); w.scale.setScalar(.8 + ph * .4);
    });
    qmark.visible = true; const q = backOut(prog(t, 15.2, 15.6));
    qmark.position.set(.4, 2.75 + Math.sin(t * 3) * .05, 1.0); qmark.scale.setScalar(.9 * q);
  }
}

// ---------- captions / overlay ----------
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const KEY = /^(geladeira|bactérias|gelo|calor|gás|evaporador|compressor|serpentina|capilar|termostato)$/i;
const clean = w => w.replace(/[.,!?…]/g, '').replace(/^20$/, 'vinte');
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
  ctx.save(); ctx.translate(W / 2, 1290); ctx.scale(.7 + .3 * pop, .7 + .3 * pop);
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

window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  // soft vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  comic(t, 'ECA!', 2.2, 3.0, 760, 560);
  tag(t, '20 MIN = x2', 6.0, 7.1, W / 2, 520);
  tag(t, 'CAIXA DE GELO', 8.6, 10.0, W / 2, 520);
  comic(t, 'PLOC!', 16.75, 17.5, 720, 620, '#3ba7ff');
  caption(t);
};
await document.fonts.load('800 100px Baloo');
window.READY = true;
