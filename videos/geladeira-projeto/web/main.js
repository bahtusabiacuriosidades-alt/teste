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
  const handR = new THREE.Object3D(); handR.position.set(0, -.72, .05); armR.add(handR);
  g.userData = { hip, legL, legR, torso, armL, armR, head, eyeL, eyeR, mouth, handR };
  return g;
}
const hero = makeChar(); scene.add(hero);
function pose(c, t, { walk = 0, wave = 0, carry = 0, reach = 0, shrug = 0, jump = 0, shiver = 0, reachR = 0 } = {}) {
  const u = c.userData; const s = Math.sin(t * 9) * walk;
  u.legL.rotation.x = s * .6; u.legR.rotation.x = -s * .6;
  u.hip.position.y = .85 + Math.abs(Math.cos(t * 9)) * .05 * walk + Math.sin(t * 2) * .01;
  u.torso.rotation.z = Math.sin(t * 1.7) * .02;
  u.armL.rotation.x = -s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3; u.armR.rotation.x = s * .5 * (1 - carry) - carry * 2.9 - reach * 1.3;
  u.armL.rotation.z = -shrug * .9; u.armR.rotation.z = shrug * .9;
  u.head.rotation.z = Math.sin(t * 1.3) * .04 + shrug * .15;
  u.hip.position.y += Math.abs(Math.sin(t * 7)) * .35 * jump;
  if (reachR) u.armR.rotation.x = -reachR * 1.4;
  if (wave) { u.armR.rotation.x = -2.8 * wave; u.armR.rotation.z = (.3 + Math.sin(t * 10) * .35) * wave; }
  c.rotation.z = shiver ? Math.sin(t * 60) * .03 : 0;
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

// ================= PART 2: the fridge =================
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FR = new THREE.Group(); FR.position.set(2.2, 0, .1); scene.add(FR);
const shellM = mat('#f2f4f7', { roughness: .5 }), linerM = mat('#e6eef5', { roughness: .6 });
// body (front open = cutaway)
box(1.3, .1, 1.0, shellM, 0, .15, 0, FR);           // bottom
box(1.3, .1, 1.0, shellM, 0, 2.35, 0, FR);          // top
box(.1, 2.3, 1.0, shellM, -.6, 1.25, 0, FR);        // left
box(.1, 2.3, 1.0, shellM, .6, 1.25, 0, FR);         // right
box(1.3, 2.3, .08, linerM, 0, 1.25, -.46, FR);      // back
box(1.3, .1, .9, '#d0d6dc', 0, .05, 0, FR);         // feet plinth
for (const x of [-.5, .5]) for (const z of [-.4, .4]) cyl(.05, .05, .1, '#555', 6, x, .05, z, FR);
// glass shelves
const glassM = mat('#bfe6ff', { transparent: true, opacity: .45, roughness: .1 });
box(1.08, .03, .85, glassM, 0, .8, .02, FR); box(1.08, .03, .85, glassM, 0, 1.3, .02, FR);
// freezer divider
box(1.1, .06, .9, linerM, 0, 1.75, 0, FR);
// food inside
const fDrum = drumstick(); fDrum.scale.setScalar(.75); fDrum.position.set(-.18, .92, .1); FR.add(fDrum);
const fTom = tomato(); fTom.position.set(.3, .95, .15); FR.add(fTom);
const lettuce = new THREE.Group(); lettuce.position.set(-.2, 1.47, .1); FR.add(lettuce);
const letM = mat('#79c94f'); for (let i = 0; i < 6; i++) { const l = sph(.12, letM, Math.cos(i) * .07, Math.sin(i * 2) * .03, Math.sin(i) * .07, lettuce, 0); l.scale.set(1, .8, 1); }
const milk = new THREE.Group(); milk.position.set(.28, 1.32, -.05); FR.add(milk);
box(.18, .34, .18, '#ffffff', 0, .17, 0, milk); box(.19, .1, .19, '#3b6fd8', 0, .2, 0, milk);
const roof = cyl(.0, .13, .1, '#ffffff', 4, 0, .39, 0, milk); roof.rotation.y = Math.PI / 4;
const fridgeFood = [fDrum, fTom, lettuce, milk];
// foam (grows in shot R) — yellow layers inside walls
const foamM = mat('#ffd84a', { roughness: 1 });
const foams = [box(.07, 2.1, .9, foamM, -.52, 1.25, 0, FR), box(.07, 2.1, .9, foamM, .52, 1.25, 0, FR),
  box(1.0, .07, .9, foamM, 0, 2.27, 0, FR), box(1.0, 2.1, .06, foamM, 0, 1.25, -.4, FR)];
// door (hinged left)
const door = new THREE.Group(); door.position.set(-.65, 0, .5); FR.add(door);
box(1.3, 2.3, .12, shellM, .65, 1.25, .06, door);
box(.06, .9, .08, '#c8cdd3', 1.15, 1.35, .17, door);
const gasket = [box(1.2, .05, .04, '#555', .65, .17, -.02, door), box(1.2, .05, .04, '#555', .65, 2.33, -.02, door),
  box(.05, 2.2, .04, '#555', .07, 1.25, -.02, door), box(.05, 2.2, .04, '#555', 1.23, 1.25, -.02, door)];
// little logo sticker on door
box(.35, .12, .01, '#1f4fd8', .65, 2.0, .125, door);

// ---- refrigerant loop ----
const ZE = -.38, ZB = -.6;
const evapPts = [V(.45, 1.92, ZE), V(-.45, 1.92, ZE), V(-.45, 2.06, ZE), V(.45, 2.06, ZE), V(.45, 2.2, ZE), V(-.45, 2.2, ZE)];
// evaporator sits in freezer (above divider); wraps down the back as a plate too
const evapCurve = new THREE.CatmullRomCurve3([V(.5, 2.25, ZE), ...evapPts.reverse(), V(-.5, 1.85, ZE)], false, 'catmullrom', .05);
const suctPts = [V(-.5, 1.85, ZE), V(-.58, 1.8, -.5), V(-.58, 1.6, ZB - .05), V(-.4, .6, ZB - .1), V(-.15, .42, -.72)];
const suctCurve = new THREE.CatmullRomCurve3(suctPts, false, 'catmullrom', .2);
const condPts = [V(.15, .42, -.72), V(.42, .6, ZB - .05)];
for (let r = 0; r < 8; r++) { const y = .75 + r * .18; const a = r % 2 ? -.42 : .42; condPts.push(V(a, y, ZB), V(-a, y, ZB)); }
condPts.push(V(-.42, 2.18, ZB));
const condCurve = new THREE.CatmullRomCurve3(condPts, false, 'catmullrom', .05);
const capPts = [V(-.42, 2.18, ZB), V(-.3, 2.3, -.56), V(.2, 2.32, -.54), V(.52, 2.3, -.48), V(.5, 2.25, ZE)];
const capCurve = new THREE.CatmullRomCurve3(capPts, false, 'catmullrom', .3);
function tubeOf(curve, r, color, seg = 160, emissive) {
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 8), mat(color, { roughness: .35, metalness: .3, emissive: emissive || '#000', emissiveIntensity: emissive ? .5 : 0 }));
  m.castShadow = true; FR.add(m); m.userData.total = m.geometry.index.count; return m;
}
const evapTube = tubeOf(evapCurve, .028, '#9fd8ff', 200, '#2d8cff');
const suctTube = tubeOf(suctCurve, .03, '#b87333');
const condTube = tubeOf(condCurve, .026, '#2b2b2b', 260);
const condWires = new THREE.Group(); FR.add(condWires);
for (let i = 0; i < 9; i++) box(.012, 1.4, .012, '#444', -.4 + i * .1, 1.38, ZB - .03, condWires);
const capTube = tubeOf(capCurve, .012, '#d88a4a', 80);
// compressor
const comp = new THREE.Group(); comp.position.set(0, .38, -.75); FR.add(comp);
cyl(.2, .22, .3, '#1e1e1e', 14, 0, 0, 0, comp); sph(.2, '#1e1e1e', 0, .15, 0, comp, 2).scale.set(1, .55, 1);
box(.5, .04, .3, '#555', 0, -.16, 0, comp);
// thermostat (inside, right wall, top of fridge section)
const thermo = new THREE.Group(); thermo.position.set(.5, 1.6, .1); FR.add(thermo);
const dial = cyl(.09, .09, .05, '#ffffff', 16); dial.rotation.z = Math.PI / 2; thermo.add(dial);
const ring = cyl(.1, .1, .03, '#ff5a2a', 16, .01, 0, 0, thermo); ring.rotation.z = Math.PI / 2;
const needle = box(.02, .08, .015, '#111', -.03, 0, 0, thermo); needle.geometry.translate(0, .035, 0);
// frost layer (shot P)
const frostM = mat('#ffffff', { transparent: true, opacity: 0, roughness: .2, emissive: '#cdefff', emissiveIntensity: .3 });
const frosts = [box(.02, 2.1, .9, frostM, -.54, 1.25, 0, FR), box(.02, 2.1, .9, frostM, .54, 1.25, 0, FR),
  box(1.06, 2.1, .02, frostM, 0, 1.25, -.41, FR), box(1.06, .02, .9, frostM, 0, .82, 0, FR), box(1.06, .02, .9, frostM, 0, 1.32, 0, FR)];
// whole-loop particle path
const segs = [{ c: capCurve, n: 'cap' }, { c: evapCurve, n: 'evap' }, { c: suctCurve, n: 'suct' }, { c: condCurve, n: 'cond' }];
const lens = segs.map(s => s.c.getLength()); const totalLen = lens.reduce((a, b) => a + b);
function loopPoint(u) { // u in [0,1)
  let d = (((u % 1) + 1) % 1) * totalLen;
  for (let i = 0; i < segs.length; i++) { if (d <= lens[i]) return { p: segs[i].c.getPointAt(d / lens[i]), seg: segs[i].n, f: d / lens[i] }; d -= lens[i]; }
  return { p: segs[3].c.getPointAt(1), seg: 'cond', f: 1 };
}
const NP = 70; const parts = [];
for (let i = 0; i < NP; i++) { const m = sph(.04, mat('#5ab8ff', { emissive: '#2d8cff', emissiveIntensity: .8 }), 0, 0, 0, FR, 0); parts.push(m); }
const cBlue = new THREE.Color('#47b5ff'), cOr = new THREE.Color('#ffa21f'), cRed = new THREE.Color('#ff2a1a'), cIce = new THREE.Color('#d8f6ff');
function partColor(seg, f, out) {
  if (seg === 'cap') out.copy(cOr).lerp(cIce, f);
  else if (seg === 'evap') out.copy(cIce).lerp(cBlue, .3).lerp(cOr, f * .8);
  else if (seg === 'suct') out.copy(cOr);
  else out.copy(cRed).lerp(cOr, Math.min(1, f * 1.3)).lerp(cBlue, Math.max(0, f - .6));
}
// heat orbs (generic pool)
const orbs = []; for (let i = 0; i < 22; i++) { const o = sph(.07, mat('#ff4a1a', { emissive: '#ff3a00', emissiveIntensity: 1.2, transparent: true }), 0, 0, 0, scene, 1); orbs.push(o); }
// cold puffs
const puffs = []; for (let i = 0; i < 16; i++) { const o = sph(.12, mat('#d8f6ff', { transparent: true, opacity: .8, emissive: '#9fdcff', emissiveIntensity: .5 }), 0, 0, 0, scene, 1); puffs.push(o); }
// flask on table
const flask = new THREE.Group(); flask.position.set(-.6, 1.06, 3.3); scene.add(flask);
cyl(.2, .22, .35, mat('#ffffff', { transparent: true, opacity: .35, roughness: .1 }), 14, 0, .18, 0, flask);
const liquid = cyl(.18, .2, .22, mat('#3ba7ff', { emissive: '#1a6fff', emissiveIntensity: .5 }), 14, 0, .12, 0, flask);
cyl(.07, .1, .2, mat('#ffffff', { transparent: true, opacity: .35 }), 10, 0, .45, 0, flask);
const bubbles = []; for (let i = 0; i < 8; i++) bubbles.push(sph(.025, '#e8f8ff', 0, 0, 0, flask, 0));
// alcohol bottle (held by hero in H)
const bottle = new THREE.Group(); scene.add(bottle);
cyl(.07, .07, .24, '#ffffff', 10, 0, 0, 0, bottle); cyl(.04, .04, .06, '#3b6fd8', 10, 0, .15, 0, bottle); box(.1, .1, .01, '#e0533b', 0, 0, .07, bottle);
const sparkles = []; for (let i = 0; i < 10; i++) sparkles.push(sph(.03, mat('#ffffff', { emissive: '#bfefff', emissiveIntensity: 1.5 }), 0, 0, 0, scene, 0));
// confetti
const confetti = []; const confCols = ['#ffc928', '#1f4fd8', '#e0533b', '#3f9b45', '#ffffff', '#ff8ad8'];
for (let i = 0; i < 80; i++) { const c = box(.08, .02, .12, confCols[i % 6], 0, 0, 0); c.castShadow = false; confetti.push(c); }
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function hideAll2() {
  FR.visible = false; orbs.forEach(o => o.visible = false); puffs.forEach(o => o.visible = false);
  flask.visible = bottle.visible = false; sparkles.forEach(s => s.visible = false); confetti.forEach(c => c.visible = false);
  crate.visible = true;
}
function orbitCam(c, r, a, h, lookOff = [0, 0, 0]) {
  camera.position.set(c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r);
  camera.lookAt(c[0] + lookOff[0], c[1] + lookOff[1], c[2] + lookOff[2]);
}
const handPos = new THREE.Vector3();
// flow time: freezes when thermostat cuts (74.2 → 78.1), restarts after
function flowT(t) { return t < 74.2 ? t : t < 78.1 ? 74.2 : t - (78.1 - 74.2); }
function reveal(m, f) { m.visible = f > 0; m.geometry.setDrawRange(0, Math.floor(m.userData.total * clamp(f) / 6) * 6); }

function update2(t, sh, k) {
  const id = sh.id;
  const order = 'ABCDEFGHIJKLMNOPQRSTU';
  const idx = order.indexOf(id);
  if (idx <= 4) return;
  // ---------- F G H : the special liquid at the dining table ----------
  if (id === 'F' || id === 'G' || id === 'H') {
    crateFood.visible = true; crateFood.position.set(2.15, .75, .3);
    ice.forEach(c => c.scale.setScalar(.001)); puddle.visible = true;
    hero.visible = true; flask.visible = true;
  }
  if (id === 'F') {
    setCam([3.4, 4.0, 9.6], [2.6, 3.6, 8.6], [-.3, 1.5, 3.3], [-.4, 1.5, 3.3], ease(k));
    hero.position.set(.5, 0, 3.4); hero.rotation.y = -Math.PI / 2 + .3;
    pose(hero, t, { reach: ease(prog(t, 18.1, 18.6)) * .6 });
    const lvl = 1 - ease(prog(t, 19.8, 21.4)) * .45; liquid.scale.y = lvl; liquid.position.y = .12 * lvl;
    bubbles.forEach((b, i) => { const ph = (t * 1.3 + i * .13) % 1; b.position.set(Math.sin(i * 2.1) * .12, .03 + ph * .22 * lvl, Math.cos(i * 2.1) * .12); b.visible = t > 19.6; });
    puffs.forEach((p, i) => {
      const st = 19.8 + i * .09; if (t < st) return; p.visible = true; const ph = ((t - st) * .45) % 1;
      p.position.set(-.6 + Math.sin(i * 1.7 + t) * .3 * ph, 1.6 + ph * 1.6, 3.3 + Math.cos(i * 1.3) * .3 * ph);
      p.scale.setScalar(.6 + ph * 1.2); p.material.opacity = .85 * (1 - ph);
    });
  }
  if (id === 'G') {
    setCam([2.8, 3.8, 9.0], [2.2, 3.5, 8.2], [-.4, 1.9, 3.3], [-.4, 1.9, 3.3], ease(k));
    hero.position.set(.5, 0, 3.4); hero.rotation.y = -Math.PI / 2 + .3; pose(hero, t, {});
    liquid.scale.y = .55; liquid.position.y = .066;
    // cold cloud above flask
    puffs.forEach((p, i) => { p.visible = true; const a = i * .39 + t * .4;
      p.position.set(-.5 + Math.cos(a) * .35, 2.0 + Math.sin(i * 1.3 + t) * .15, 3.3 + Math.sin(a) * .3); p.scale.setScalar(1.1); p.material.opacity = .75; });
    // heat orbs from fruit, lamp and hero get sucked in
    const srcs = [V(-1.0, 1.35, 3.6), V(-1.0, 4.4, 3.6), V(.5, 1.8, 3.4), V(-1.8, 1.0, 2.6), V(.3, 1.0, 4.4), V(-2.1, 2.2, 4.2)];
    orbs.forEach((o, i) => {
      const st = 22.9 + (i % 11) * .12; if (t < st) return; o.visible = true;
      const f = easeOut(prog(t, st, st + .9)); const s = srcs[i % srcs.length];
      const j = V(Math.sin(i) * .3, Math.cos(i * 1.7) * .3, Math.sin(i * 2.3) * .3);
      o.position.copy(s).add(j).lerp(V(-.5, 2.0, 3.3), f);
      o.scale.setScalar(1 - f * .8); o.material.color.set('#ff4a1a').lerp(cBlue, f);
    });
  }
  if (id === 'H') {
    setCam([2.4, 3.0, 7.8], [2.0, 2.8, 7.0], [.4, 1.6, 3.4], [.4, 1.6, 3.4], ease(k));
    hero.position.set(.5, 0, 3.4); hero.rotation.y = .35;
    const sh2 = prog(t, 26.3, 26.6);
    pose(hero, t, { reachR: .9, shiver: sh2 > 0 && t < 27.4 ? 1 : 0 });
    hero.updateMatrixWorld(true); hero.userData.handR.getWorldPosition(handPos);
    bottle.visible = true; bottle.position.copy(handPos).add(V(0, .05, .12)); bottle.rotation.z = -.3 - prog(t, 25.6, 26.0) * 1.2;
    sparkles.forEach((s, i) => { const st = 26.0 + i * .06; if (t < st) return; s.visible = true; const ph = ((t - st) * 1.2) % 1;
      s.position.copy(handPos).add(V(Math.sin(i * 2.4) * .25 * ph, ph * .45, Math.cos(i * 2.4) * .2 * ph)); s.scale.setScalar(1 - ph); });
  }
  if (idx < 8) return;
  // ---------- I .. U : the fridge ----------
  crate.visible = false; FR.visible = true; puddle.visible = false;
  let rot = 0;
  if (id === 'J') rot = Math.PI * ease(prog(t, 33.2, 36.2));
  else if ('KLMN'.includes(id)) rot = Math.PI;
  else if (id === 'O') rot = Math.PI + Math.PI * ease(prog(t, 64.4, 68.6));
  else if (id === 'S') rot = -2.1 * ease(prog(t, 83.4, 85.0));
  FR.rotation.y = rot;
  const evapF = id === 'I' ? ease(prog(t, 28.2, 30.6)) : 1;
  const suctF = idx < 10 ? 0 : id === 'K' ? ease(prog(t, 37.3, 38.6)) : 1;
  const condF = idx < 12 ? 0 : id === 'M' ? ease(prog(t, 47.2, 50.0)) : 1;
  const capF = idx < 13 ? 0 : id === 'N' ? ease(prog(t, 58.2, 59.8)) : 1;
  reveal(evapTube, evapF); reveal(suctTube, suctF); reveal(condTube, condF); reveal(capTube, capF);
  condWires.visible = condF > .5; condWires.scale.y = clamp((condF - .5) * 2) || .001;
  comp.visible = idx >= 10; const cs = id === 'K' ? backOut(prog(t, 37.9, 38.4)) : 1; comp.scale.setScalar(Math.max(.001, cs));
  const running = idx >= 10 && !(t >= 74.2 && t < 78.1);
  comp.position.x = running ? Math.sin(t * 90) * .008 : 0;
  thermo.visible = idx >= 15; thermo.scale.setScalar(id === 'Q' ? Math.max(.001, backOut(prog(t, 73.3, 73.8))) : 1);
  needle.rotation.x = id === 'Q' ? lerp(.9, -.9, ease(prog(t, 73.9, 74.2))) : 0;
  // foam / door
  const foamF = idx < 17 ? 0 : id === 'R' ? ease(prog(t, 79.4, 80.9)) : 1;
  foams.forEach(f => { f.visible = foamF > 0; f.scale.set(foamF || .001, 1, 1); if (f === foams[2]) f.scale.set(1, foamF || .001, 1); if (f === foams[3]) f.scale.set(1, 1, foamF || .001); });
  const doorClose = idx < 17 ? 0 : id === 'R' ? ease(prog(t, 81.2, 82.55)) : 1;
  door.visible = idx >= 17; door.rotation.y = lerp(-1.9, 0, doorClose);
  // frost
  const frost = id === 'P' ? ease(prog(t, 69.2, 71.6)) : id === 'Q' ? 1 - ease(prog(t, 74.4, 77.5)) : 0;
  frosts.forEach(f => f.material.opacity = frost * .75); frostM.opacity = frost * .75;
  letM.color.set('#79c94f').lerp(cIce, frost);
  // particles
  const visSeg = { evap: evapF >= 1 || id === 'I', suct: suctF >= 1, cond: condF >= 1, cap: capF >= 1 };
  const ft = flowT(t);
  parts.forEach((p, i) => {
    const u = i / NP + ft * .06;
    const lp = loopPoint(u); p.position.copy(lp.p);
    let show = visSeg[lp.seg];
    if (id === 'I') show = lp.seg === 'evap' && lp.f < evapF && t > 29.0;
    if (idx >= 17 && doorClose > .9 && id !== 'S') show = show && lp.seg !== 'evap';
    p.visible = !!show;
    partColor(lp.seg, lp.f, p.material.color); p.material.emissive.copy(p.material.color).multiplyScalar(.6);
    const squeeze = lp.seg === 'cond' && lp.f < .1 ? 1.4 : 1;
    p.scale.setScalar(squeeze * (id === 'J' && lp.seg === 'evap' ? 1.2 : 1));
  });
  // shared hero placement
  hero.visible = true;
  if (id === 'I') {
    setCam([3.4, 2.8, 5.8], [2.8, 2.5, 4.6], [2.2, 1.5, .1], [2.2, 1.6, .1], ease(k));
    hero.position.set(.7, 0, 1.3); hero.rotation.y = .7; pose(hero, t, { reachR: ease(prog(t, 28.0, 28.5)) * (1 - prog(t, 30.5, 31)) });
    // heat from food sucked into evaporator
    orbs.forEach((o, i) => { if (i > 9) return; const st = 29.6 + i * .2; if (t < st) return; o.visible = true;
      const f = easeOut(prog(t, st, st + .8)); const s = i % 2 ? V(2.0, .95, .2) : V(2.5, 1.0, .25);
      o.position.copy(s).lerp(V(2.2 + Math.sin(i) * .3, 2.05, -.28), f); o.scale.setScalar(.8 - f * .6); o.material.color.set('#ff4a1a').lerp(cBlue, f); });
  }
  if (id === 'J') {
    setCam([3.8, 3.2, 6.6], [3.5, 3.0, 6.0], [2.2, 1.3, .1], [2.2, 1.3, .1], ease(k));
    hero.position.set(.6, 0, 1.4); hero.rotation.y = .7; pose(hero, t, {});
  }
  if (id === 'K' || id === 'L') {
    if (id === 'K') setCam([3.6, 2.6, 5.8], [3.2, 2.1, 4.8], [2.2, .9, .5], [2.2, .8, .6], ease(k)); else setCam([3.2, 2.1, 4.8], [3.0, 2.0, 4.5], [2.2, .8, .6], [2.2, .9, .6], ease(k));
    hero.position.set(.7, 0, 1.6); hero.rotation.y = .9; pose(hero, t, {});
    if (id === 'L') { // discharge glowing hot
      condTube.visible = true; reveal(condTube, .12); condTube.material.color.set('#ff3a1a'); condTube.material.emissive.set('#ff2000'); condTube.material.emissiveIntensity = .4 + Math.sin(t * 8) * .3;
      waves.forEach((w, i) => { w.visible = true; const ph = ((t * .7 + i * .2) % 1);
        w.position.set(2.2 + (i - 2) * .12, .7 + ph * .7, .9); w.material.opacity = Math.sin(ph * Math.PI); w.scale.setScalar(.7 + ph * .3); });
    }
  }
  if (id !== 'L') { condTube.material.color.set('#2b2b2b'); condTube.material.emissiveIntensity = 0; }
  if (id === 'M') {
    setCam([3.9, 3.0, 6.6], [3.3, 2.7, 5.6], [2.2, 1.3, .4], [2.2, 1.3, .4], ease(k));
    hero.position.set(1.1, 0, 1.5); hero.rotation.y = 2.3;
    const r = ease(prog(t, 53.4, 54.0)) * (1 - ease(prog(t, 54.5, 54.8)));
    pose(hero, t, { reachR: r, shrug: prog(t, 54.5, 54.6) * (1 - prog(t, 55.0, 55.3)) });
    waves.forEach((w, i) => { if (t < 50.0) return; w.visible = true; const ph = ((t * .6 + i * .2) % 1);
      w.position.set(2.2 + (i - 2) * .2, 1.0 + ph * 1.6, 1.05 + ph * .4); w.material.opacity = Math.sin(ph * Math.PI); w.scale.setScalar(.9 + ph * .5); });
  }
  if (id === 'N') {
    setCam([3.6, 3.6, 5.8], [3.0, 3.2, 4.8], [2.2, 1.8, .4], [2.2, 1.9, .4], ease(k));
    hero.position.set(.6, 0, 1.4); hero.rotation.y = .7; pose(hero, t, {});
    sparkles.forEach((s, i) => { if (t < 61.6) return; s.visible = true; const ph = ((t * 1.5 + i * .1) % 1);
      FR.localToWorld(handPos.copy(V(.5, 2.25, -.38))); s.position.copy(handPos).add(V(Math.sin(i * 2.4) * .3 * ph, ph * .3, Math.cos(i * 2.4) * .3 * ph)); s.scale.setScalar(1 - ph); });
  }
  if (id === 'O') {
    setCam([4.2, 3.4, 7.0], [3.6, 3.2, 6.4], [2.2, 1.3, .1], [2.2, 1.3, .1], ease(k));
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .5; pose(hero, t, {});
    [66.1, 67.0, 68.0].forEach(p => { if (t >= p && t < p + .4) parts.forEach(q => q.scale.multiplyScalar(1 + (1 - prog(t, p, p + .4)) * .9)); });
  }
  if (id === 'P') {
    setCam([3.3, 2.7, 4.9], [3.0, 2.5, 4.2], [2.2, 1.4, 0], [2.2, 1.4, 0], ease(k));
    hero.position.set(.9, 0, 1.6); hero.rotation.y = .9; pose(hero, t, { shiver: t > 70.5 ? 1 : 0 });
  }
  if (id === 'Q') {
    setCam([3.3, 2.6, 4.3], [3.0, 2.3, 3.7], [2.45, 1.5, .1], [2.5, 1.55, .1], ease(k));
    hero.visible = false;
  }
  if (id === 'R') {
    setCam([4.6, 3.2, 5.2], [4.0, 2.9, 4.6], [2.0, 1.3, .1], [2.0, 1.3, .1], ease(k));
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .6; pose(hero, t, { reachR: ease(prog(t, 80.8, 81.3)) * (1 - prog(t, 82.6, 83.0)) });
  }
  if (id === 'S') {
    setCam([3.6, 3.4, 7.0], [3.4, 3.3, 6.6], [2.0, 1.7, -.2], [2.0, 1.7, -.2], ease(k));
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .6; pose(hero, t, {});
    orbs.forEach((o, i) => { const ph = ((t - 83.3) * .35 + i / orbs.length) % 1; if (t < 83.6) return; o.visible = true;
      let p; if (ph < .4) p = V(Math.sin(i) * .3, 1.1 + ph * 1.5, 0).lerp(V(0, 1.6, -.6), ph / .4);
      else p = V(Math.sin(i * 3) * .4, 1.6, -.7).lerp(V(Math.sin(i * 3) * 1.4, 3.4, -2.4), (ph - .4) / .6);
      o.position.copy(FR.localToWorld(p)); o.material.color.set('#ff4a1a'); o.scale.setScalar(.9); });
  }
  if (id === 'T' || id === 'U') {
    setCam([2.2, 3.0, 7.0], [1.9, 2.6, 6.2], [1.5, 1.5, .5], [1.5, 1.6, .5], ease(prog(t, 88.4, 94.85)));
    hero.position.set(.6, 0, 1.6); hero.rotation.y = .35;
    if (id === 'T') pose(hero, t, { carry: 1, jump: 1 }); else pose(hero, t, { wave: 1 });
    confetti.forEach((c, i) => { const st = 88.5 + rnd(i) * .6; if (t < st) return; c.visible = true; const f = t - st;
      c.position.set(-.8 + rnd(i + 9) * 4.6, 5.2 - f * (1.2 + rnd(i + 3)), -1.0 + rnd(i + 5) * 3.4);
      c.rotation.set(f * 4 + i, f * 3, f * 5); if (c.position.y < .02) c.position.y = .02; });
  }
}

// ---------- timeline ----------
const SH = [
  { id: 'A', s: 0.0, e: 3.0 },
  { id: 'B', s: 3.0, e: 7.1 },
  { id: 'C', s: 7.1, e: 10.0 },
  { id: 'D', s: 10.0, e: 13.9 },
  { id: 'E', s: 13.9, e: 18.0 },
  { id: 'F', s: 18.0, e: 21.4 }, { id: 'G', s: 21.4, e: 25.0 }, { id: 'H', s: 25.0, e: 27.6 },
  { id: 'I', s: 27.6, e: 32.8 }, { id: 'J', s: 32.8, e: 36.9 }, { id: 'K', s: 36.9, e: 43.8 },
  { id: 'L', s: 43.8, e: 46.7 }, { id: 'M', s: 46.7, e: 55.3 }, { id: 'N', s: 55.3, e: 64.3 },
  { id: 'O', s: 64.3, e: 68.7 }, { id: 'P', s: 68.7, e: 72.5 }, { id: 'Q', s: 72.5, e: 78.1 },
  { id: 'R', s: 78.1, e: 83.3 }, { id: 'S', s: 83.3, e: 88.4 }, { id: 'T', s: 88.4, e: 91.0 },
  { id: 'U', s: 91.0, e: 999 },
];
function setCam(p0, p1, l0, l1, k) {
  camera.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
  camera.lookAt(lerp(l0[0], l1[0], k), lerp(l0[1], l1[1], k), lerp(l0[2], l1[2], k));
}
function hideAll() {
  bact.forEach(b => b.visible = false); flies.forEach(f => f.visible = false);
  waves.forEach(w => w.visible = false); qmark.visible = x2.visible = false;
  iceBlock.visible = false; hero.visible = false; crateFood.visible = false;
  hideAll2();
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
  update2(t, sh, k);
}

// ---------- captions / overlay ----------
const out = document.getElementById('out'); const ctx = out.getContext('2d');
const KEY = /^(geladeira|bactérias|gelo|calor|gás|líquido|frio|evaporador|compressor|serpentina|tubo|capilar|termostato|espuma|ímã|gelado|congela|curioso)$/i;
const clean = w => w.replace(/[.,!?…]/g, '').replace(/^20$/, 'vinte').replace(/^ima$/i, 'ímã');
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

const logoImg = new Image(); logoImg.src = 'logo.png';
const MODE = new URLSearchParams(location.search).get('mode') || 'seguir';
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
  rr(-38, 0, 76, 210, 38); ctx.fill(); ctx.stroke();                 // index finger
  rr(-80, 150, 170, 190, 60); ctx.fill(); ctx.stroke();              // fist
  rr(-24, 14, 48, 50, 20); ctx.fillStyle = '#f7d0b4'; ctx.fill();    // nail
  ctx.restore();
}
function ending(t) {
  if (t < 91.0) return;
  const k = backOut(prog(t, 91.0, 91.45));
  // card
  ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(255,255,255,.94)'; rr(-330, -270, 660, 560, 60); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = '#141414'; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, -110, 128, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(logoImg, -128, -238, 256, 256); ctx.restore();
  ctx.beginPath(); ctx.arc(0, -110, 128, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = '#ffc928'; ctx.stroke();
  ctx.font = '800 64px Baloo'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#141414';
  ctx.fillText('O Curioso', 0, 62);
  // button
  const tap = 94.05; const press = t >= tap - .08 && t < tap + .12 ? .9 : 1;
  const done = t >= tap;
  ctx.save(); ctx.translate(0, 180); ctx.scale(press, press);
  if (MODE === 'seguir') {
    ctx.fillStyle = done ? '#e4e6eb' : '#1d8cf8'; rr(-230, -55, 460, 110, 26); ctx.fill();
    ctx.font = '800 60px Baloo'; ctx.fillStyle = done ? '#141414' : '#ffffff';
    if (done) { ctx.fillText('Seguindo', -20, 4); check(150, 0, 1.3, '#141414'); } else ctx.fillText('Seguir', 0, 4);
  } else {
    ctx.fillStyle = done ? '#e4e6eb' : '#e62117'; rr(-270, -55, 540, 110, 55); ctx.fill();
    ctx.font = '800 52px Baloo'; ctx.fillStyle = done ? '#141414' : '#ffffff';
    if (done) { ctx.fillText('INSCRITO', -10, 4); bell(170, -2, 1.05, '#141414', Math.sin((t - tap) * 30) * .35 * Math.max(0, 1 - (t - tap) / 1.2)); }
    else ctx.fillText('INSCREVER-SE', 0, 4);
  }
  ctx.restore();
  // ripple
  if (t >= tap && t < tap + .6) { const r = prog(t, tap, tap + .6); ctx.beginPath(); ctx.arc(185, 180, 40 + r * 220, 0, Math.PI * 2);
    ctx.lineWidth = 14 * (1 - r); ctx.strokeStyle = MODE === 'seguir' ? 'rgba(29,140,248,.8)' : 'rgba(230,33,23,.8)'; ctx.stroke(); }
  ctx.restore();
  // finger: slides in, taps, leaves
  if (t > 93.2) {
    const inK = ease(prog(t, 93.2, 93.85)), outK = ease(prog(t, 94.9, 95.6));
    const dip = t >= tap - .12 && t < tap + .12 ? 24 : 0;
    const fx = W / 2 + 185, fy = 560 + 180 + 15 + dip;
    finger(lerp(fx + 420, fx, inK) + outK * 500, lerp(fy + 600, fy, inK) + outK * 700, 1);
  }
  tag(t, 'COMENTE: GELADEIRA', 91.2, 999, W / 2, 960, -.03);
}
window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  if (new URLSearchParams(location.search).get('clean')) return;
  // soft vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  comic(t, 'ECA!', 2.2, 3.0, 760, 560);
  tag(t, '20 MIN = x2', 6.0, 7.1, W / 2, 520);
  tag(t, 'CAIXA DE GELO', 8.6, 10.0, W / 2, 520);
  comic(t, 'PLOC!', 16.75, 17.5, 720, 620, '#3ba7ff');
  tag(t, 'LÍQUIDO ESPECIAL', 18.7, 21.3, W / 2, 470);
  comic(t, 'BRRR!', 26.4, 27.5, 760, 560, '#3ba7ff');
  tag(t, 'EVAPORADOR', 31.85, 32.75, W / 2, 470);
  tag(t, 'COMPRESSOR', 41.25, 43.7, W / 2, 470);
  comic(t, 'VRRRUM', 42.6, 43.7, 740, 640, '#ff8a00');
  comic(t, 'QUENTE!', 45.0, 46.6, 720, 560);
  tag(t, 'SERPENTINA', 52.25, 55.2, W / 2, 470);
  comic(t, 'AI!', 54.5, 55.25, 330, 600);
  tag(t, 'TUBO CAPILAR', 63.45, 64.25, W / 2, 470);
  comic(t, 'CONGELOU!', 71.0, 72.45, W / 2, 600, '#3ba7ff');
  comic(t, 'CLIC!', 74.1, 74.9, 760, 600, '#ff8a00');
  tag(t, 'TERMOSTATO', 76.9, 78.05, W / 2, 470);
  comic(t, 'CLAC!', 82.55, 83.25, 720, 600, '#ff8a00');
  ending(t);
  caption(t);
};
await document.fonts.load('800 100px Baloo'); await logoImg.decode();
window.READY = true;
