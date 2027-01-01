import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../musica01/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* Piada animada #02 · "O pato" · versão 3D low-poly (estilo do teste "O Curioso", pedido do usuário em 1º/1/2027)
   com o ÁUDIO ORIGINAL do vídeo que o usuário mandou (o contador da piada) + o fecho do Lauro no fim.
   Cenários: casa da mãe, rua de casinhas COM TELHADO, sala da Zuleica com o armário, dentro do armário, igreja com confessionário.
   No armário: o pato passa pro moço quando ele paga, volta pro guri no fim; os mil pila vão pro bolso do guri. */
const W = 1080, H = 1920;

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
/* telhado de duas águas (prisma) */
function roof(w, d, h, c, x, y, z, parent) {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - .15, 0); s.lineTo(0, h); s.lineTo(w / 2 + .15, 0); s.lineTo(-w / 2 - .15, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d + .3, bevelEnabled: false }); g.translate(0, 0, -(d + .3) / 2);
  const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m;
}
const kf = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ease((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]))); return keys[keys.length - 1][1]; };

// ---------- renderer ----------
const glCanvas = document.createElement('canvas'); glCanvas.id = 'gl'; document.body.appendChild(glCanvas);
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
scene = new THREE.Scene();
scene.background = new THREE.Color('#8fd0ff');
const camera = new THREE.PerspectiveCamera(40, W / H, .05, 200);
const hemi = new THREE.HemisphereLight('#fff6e8', '#8a7a60', 1.4); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0cf', 2.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, far: 40 });
sun.shadow.bias = -0.0006; scene.add(sun); scene.add(sun.target);
const spot = new THREE.PointLight('#ffd89a', 0, 6, 1.5); scene.add(spot);
function setCam(pos, look) { camera.position.copy(pos); camera.lookAt(look); }
function sunAt(x, z = 0) { sun.position.set(x - 5, 11, z + 8); sun.target.position.set(x, 0, z); }

// ================= personagens de blocos =================
/* bonecos redondinhos (pedido do usuário): cantos arredondados, braços e pernas em cápsula, sombreado suave, olhos com brilho */
const sm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: 0, ...o });
function rb(w, h, d, c, x = 0, y = 0, z = 0, parent, r = .08) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), typeof c === 'object' ? c : sm(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m;
}
function cap(r, len, c, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), typeof c === 'object' ? c : sm(c));
  m.position.set(x, y, z); m.castShadow = true; (parent || scene).add(m); return m;
}
function ball(r, c, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), typeof c === 'object' ? c : sm(c));
  m.position.set(x, y, z); m.castShadow = true; (parent || scene).add(m); return m;
}
function makePerson({ skin = '#e0a878', shirt = '#ffffff', pants = '#666', boots = '#222', hat = null, hatBrim = 0, hair = '#3b2416', bald = false, mustache = false, dress = null, dots = null, apron = null, stripes = null, shorts = false, bun = false, spiky = false, collar = false, plaid = null, curly = false, bone = null }) {
  const g = new THREE.Group();
  const hip = new THREE.Group(); hip.position.y = .85; g.add(hip);
  const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-.15, 0, 0); legR.position.set(.15, 0, 0); hip.add(legL, legR);
  for (const L of [legL, legR]) {
    if (shorts) { rb(.28, .34, .3, pants, 0, -.15, 0, L, .1); cap(.09, .34, skin, 0, -.52, 0, L); }
    else if (dress) cap(.09, .6, skin, 0, -.42, 0, L);
    else cap(.14, .56, pants, 0, -.4, 0, L);
    rb(.26, .14, .36, boots, 0, -.8, .05, L, .06);
  }
  const torso = new THREE.Group(); hip.add(torso);
  if (dress) {
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(.27, .6, .95, 24, 1), sm(dress)); sk.position.set(0, -.18, 0); sk.castShadow = true; torso.add(sk);
    rb(.56, .58, .36, dress, 0, .4, 0, torso, .16);
    if (dots) { for (let i = 0; i < 18; i++) { const a = i * 2.4, yy = -.55 + (i % 6) * .16, r = .6 - (yy + .65) * .33; ball(.04, dots, Math.cos(a) * r, yy, Math.sin(a) * r, torso); } for (let i = 0; i < 6; i++) ball(.035, dots, -.2 + (i % 3) * .2, .3 + Math.floor(i / 3) * .2, .19, torso); }
  } else {
    rb(.64, .74, .38, shirt, 0, .36, 0, torso, .16);
    if (stripes) for (let i = 0; i < 4; i++) rb(.655, .07, .395, stripes, 0, .12 + i * .16, 0, torso, .03);
    if (plaid) { for (let i = 0; i < 4; i++) rb(.655, .045, .395, plaid, 0, .14 + i * .16, 0, torso, .02); for (let i = 0; i < 4; i++) rb(.045, .7, .395, plaid, -.22 + i * .15, .37, 0, torso, .02); }
    rb(.66, .1, .4, '#3a2a20', 0, .04, 0, torso, .05);
  }
  if (apron) { rb(.5, .78, .03, apron, 0, .05, .2, torso, .02); rb(.15, .13, .035, '#d8b040', .12, -.1, .215, torso, .02); rb(.12, .11, .035, '#5aa05a', -.14, .12, .215, torso, .02); }
  if (collar) rb(.16, .06, .03, '#ffffff', 0, .69, .19, torso, .02);
  const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-.42, .64, 0); armR.position.set(.42, .64, 0); torso.add(armL, armR);
  for (const A of [armL, armR]) { cap(.1, .42, dress || shirt, 0, -.26, 0, A); ball(.1, skin, 0, -.62, 0, A); }
  const head = new THREE.Group(); head.position.y = .97; torso.add(head);
  rb(.56, .56, .52, skin, 0, .2, 0, head, .2);
  ball(.07, skin, -.29, .18, 0, head).scale.set(.6, 1, .8); ball(.07, skin, .29, .18, 0, head).scale.set(.6, 1, .8);
  const mkEye = (x) => { const e = new THREE.Group(); e.position.set(x, .24, .255); head.add(e); ball(.055, '#1a1410', 0, 0, 0, e).scale.z = .5; ball(.018, '#ffffff', .018, .02, .025, e); return e; };
  const eyeL = mkEye(-.12), eyeR = mkEye(.12);
  const browL = rb(.13, .035, .03, bald ? '#6a4a30' : hair, -.12, .36, .26, head, .015), browR = rb(.13, .035, .03, bald ? '#6a4a30' : hair, .12, .36, .26, head, .015);
  ball(.05, skin, 0, .16, .28, head).scale.set(1, .9, .8);
  const mouth = rb(.15, .05, .03, '#7a2a1a', 0, .05, .26, head, .02);
  ball(.055, '#ff9a9a', -.19, .11, .25, head).scale.set(1, .6, .3); ball(.055, '#ff9a9a', .19, .11, .25, head).scale.set(1, .6, .3);
  if (mustache) { const mu = cap(.045, .22, '#2a1a10', 0, .11, .285, head); mu.rotation.z = PI / 2; }
  if (bald) { rb(.58, .2, .42, '#6a4a30', 0, .24, -.07, head, .09); }
  else if (spiky) { rb(.58, .14, .54, hair, 0, .45, -.02, head, .06); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.09, .24, 10), sm(hair)); c.position.set(-.21 + (i % 4) * .14, .57, -.16 + Math.floor(i / 4) * .2); c.rotation.z = (i % 3 - 1) * .3; c.castShadow = true; head.add(c); } }
  else if (curly) { for (let i = 0; i < 14; i++) ball(.14, hair, Math.cos(i * 1.3) * .25, .44 + (i % 3) * .06, -.05 + Math.sin(i * 1.3) * .22, head); for (let i = 0; i < 6; i++) ball(.15, hair, (i % 2 ? -.31 : .31), .08 + Math.floor(i / 2) * .13, -.12, head); }
  else rb(.58, .16, .54, hair, 0, .43, -.02, head, .07);
  if (bun) { rb(.58, .26, .14, hair, 0, .3, -.25, head, .06); ball(.15, hair, 0, .58, -.15, head); }
  if (bone) { const cp = new THREE.Mesh(new THREE.SphereGeometry(.31, 24, 12, 0, PI * 2, 0, PI / 2), sm(bone)); cp.position.set(0, .44, -.01); cp.scale.set(1, .75, 1); cp.castShadow = true; head.add(cp); rb(.36, .04, .26, bone, 0, .45, -.36, head, .02); ball(.035, '#ffffff', 0, .68, -.01, head); }
  if (hat) { const brim = cyl(.52 + hatBrim, .52 + hatBrim, .04, sm(hat), 24, 0, .48, 0, head); cyl(.28, .31, .26, sm(hat), 20, 0, .61, 0, head); brim.castShadow = true; }
  const handR = new THREE.Object3D(); handR.position.set(0, -.68, .05); armR.add(handR);
  g.userData = { hip, legL, legR, torso, armL, armR, head, eyeL, eyeR, browL, browR, mouth, handR };
  return g;
}
function pose(c, t, { walk = 0, run = 0, point = 0, cheer = 0, hop = 0, talk = 0, sit = 0, hold = 0, knock = 0, shock = 0, angry = 0, push = 0, lookY = 0, give = 0 } = {}) {
  const u = c.userData; const sp = run ? 16 : 9; const s = Math.sin(t * sp) * (walk + run * 1.4);
  u.legL.rotation.x = s * .6 - sit * 1.5; u.legR.rotation.x = -s * .6 - sit * 1.5;
  u.hip.position.y = .85 - sit * .4 + Math.abs(Math.cos(t * sp)) * .06 * (walk + run) + Math.sin(t * 2) * .01 + hop;
  u.torso.rotation.set(run * .15, 0, Math.sin(t * 1.7) * .02);
  u.armL.rotation.set(-s * .5 - cheer * 2.8 - hold * 1.2 - push * 1.5 - give * 1.3, 0, -cheer * .3 + hold * .5);
  u.armR.rotation.set(s * .5 - cheer * 2.8 - hold * 1.2 - push * 1.5 - give * 1.3, 0, cheer * .3 - hold * .5);
  if (point) { u.armR.rotation.x = -1.5 * point; u.armR.rotation.z = .5 * point; }
  if (knock) { u.armR.rotation.x = -1.6 - Math.abs(Math.sin(t * 12)) * .4; }
  u.head.rotation.set(0, lookY, Math.sin(t * 1.3) * .04 + talk * Math.sin(t * 4) * .04);
  const blink = (t % 3.1) < .12 ? .15 : 1; u.eyeL.scale.y = u.eyeR.scale.y = blink * (1 + shock * .6);
  u.eyeL.scale.x = u.eyeR.scale.x = 1 + shock * .4;
  u.browL.rotation.z = -angry * .4 + shock * .2; u.browR.rotation.z = angry * .4 - shock * .2;
  u.browL.position.y = u.browR.position.y = .35 + shock * .05;
  u.mouth.scale.set(shock ? .6 : 1, talk ? 1 + 2.6 * Math.abs(Math.sin(t * 11)) : shock ? 3 : 1, 1);
}
// o guri é o Piá dos vídeos do Bah, tu sabia? (pedido do usuário): boné azul pra trás, camiseta listrada azul e branca, bermuda azul
const ze = makePerson({ skin: '#edbb90', shirt: '#ffffff', stripes: '#2f6fd6', pants: '#2350b0', boots: '#edbb90', shorts: true, hair: '#6a3e1e', bone: '#2f6fd6' });
ze.scale.setScalar(.68); scene.add(ze);
const mae = makePerson({ skin: '#e8b48a', dress: '#6a8fc8', apron: '#f4efe4', boots: '#6a4a2a', hair: '#c8a050', bun: true });
scene.add(mae);
const zul = makePerson({ skin: '#a8704a', dress: '#d8342c', dots: '#ffffff', boots: '#d8342c', hair: '#1e120a', curly: true });
scene.add(zul);
const vis = makePerson({ skin: '#d9a07a', shirt: '#4a7ac8', pants: '#c8b48a', boots: '#d9a07a', bald: true, mustache: true });
scene.add(vis);
const padre = makePerson({ skin: '#d9a07a', shirt: '#1c1c22', pants: '#1c1c22', boots: '#111', bald: true, mustache: true, collar: true });
scene.add(padre);
const ari = makePerson({ skin: '#b87a52', shirt: '#c8342c', plaid: '#f2e0d8', pants: '#3a5a9a', boots: '#3a2616', hair: '#141414', mustache: true });
scene.add(ari);
// sapatos na mão da visita
const sapatos = new THREE.Group(); vis.userData.handR.add(sapatos); box(.14, .1, .3, '#3a2616', 0, -.05, .05, sapatos); box(.14, .1, .3, '#3a2616', .05, -.15, .08, sapatos);

// ---------- o pato ----------
function makeDuck() {
  const g = new THREE.Group(); const w = sm('#ffffff', { roughness: .7 }), o = sm('#f28c28');
  const body = ball(.26, w, 0, 0, 0, g); body.scale.set(1.35, .9, 1);
  const tail = cone(.1, .2, w, 4, -.36, .08, 0, g); tail.rotation.z = PI / 2 + .6;
  const head = new THREE.Group(); head.position.set(.26, .26, 0); g.add(head);
  ball(.15, w, 0, 0, 0, head);
  const bTop = box(.2, .04, .12, o, .17, -.02, 0, head), bBot = box(.18, .03, .1, o, .16, -.055, 0, head);
  sph(.025, '#111', .08, .04, .1, head, 0); sph(.025, '#111', .08, .04, -.1, head, 0);
  const wingL = box(.3, .05, .2, w, -.02, .06, .2, g), wingR = box(.3, .05, .2, w, -.02, .06, -.2, g);
  box(.04, .16, .04, o, .02, -.28, .08, g); box(.04, .16, .04, o, .02, -.28, -.08, g);
  g.userData = { head, bBot, wingL, wingR }; return g;
}
const duck = makeDuck(); scene.add(duck);
function poseDuck(t, quack = 0, flap = 0) {
  const u = duck.userData; u.head.rotation.z = Math.sin(t * 2.3) * .15; u.bBot.rotation.z = -quack * Math.abs(Math.sin(t * 14)) * .5;
  u.wingL.rotation.x = flap * Math.sin(t * 22) * .8; u.wingR.rotation.x = -u.wingL.rotation.x;
}
// ---------- dinheiro ----------
function makeMoney() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = box(.28, .02, .14, '#7cc07a', (i % 2) * .02, i * .022, (i % 3) * .01, g); b.rotation.y = i * .1; } box(.29, .09, .03, '#e8d8a0', 0, .04, 0, g); return g; }
const money = makeMoney(); scene.add(money);
const rain = Array.from({ length: 16 }, () => { const m = makeMoney(); scene.add(m); return m; });

// ================= CENÁRIOS =================
const SET = { casa: 0, rua: 40, sala: 80, dentro: 120, igreja: 160 };
const chao = (x, w, d, c) => { const m = box(w, .2, d, c, x, -.1, 0); m.receiveShadow = true; return m; };
// --- casa da mãe (cozinha simples, parede cortada) ---
{ const x = SET.casa;
  chao(x, 9, 7, '#b8946a');
  box(9, 4, .2, '#f2e6c8', x, 2, -3.2); box(.2, 4, 7, '#ece0c0', x - 4.5, 2, 0);
  box(1.4, 1.2, .1, '#bfe3ff', x + 1.8, 2.3, -3.08); box(1.5, .08, .12, '#8a6438', x + 1.8, 2.92, -3.05); box(.08, 1.3, .12, '#8a6438', x + 1.8, 2.3, -3.05); box(1.5, .08, .12, '#8a6438', x + 1.8, 1.68, -3.05);
  // fogão a lenha e panela vazia
  box(1.6, .9, .8, '#e8e0d0', x - 2.8, .45, -2.6); box(1.7, .06, .9, '#6a6a6a', x - 2.8, .93, -2.6); cyl(.3, .26, .3, '#9a9aa0', 10, x - 2.9, 1.12, -2.6); cyl(.05, .05, 1.6, '#5a5a5a', 6, x - 2.2, 1.8, -2.9);
  // mesa e cadeiras
  box(1.8, .08, 1.0, '#a8744a', x + .9, .8, -1.2); for (const [dx, dz] of [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]]) box(.08, .8, .08, '#8a5a34', x + .9 + dx, .4, -1.2 + dz);
  box(1.9, .02, 1.1, '#f0f0e0', x + .9, .85, -1.2);
  for (const dx of [-.5, .5]) { box(.4, .06, .4, '#8a5a34', x + .9 + dx, .5, -.3); box(.4, .6, .06, '#8a5a34', x + .9 + dx, .8, -.1); }
  // quadrinho e prateleira
  box(.6, .5, .05, '#d8a040', x - 1, 2.6, -3.08); box(1.4, .06, .3, '#8a6438', x - 2.8, 2.3, -3.0); for (let i = 0; i < 3; i++) cyl(.08, .08, .2, ['#c8342c', '#3a8ac8', '#e0b040'][i], 8, x - 3.3 + i * .4, 2.43, -3.0);
}
// --- rua com casinhas (TODAS com telhado) ---
const portaRua = new THREE.Group();
{ const x = SET.rua;
  chao(x, 30, 14, '#9a9a90'); box(30, .15, 2.2, '#c8c0b0', x, .07, .4);
  const cores = ['#f7c8d8', '#bfd8f7', '#f7e3a8', '#c8ebc8', '#f2c8a0'];
  const telhas = ['#a8442e', '#8a3a2a', '#b8542e', '#9a4a2a', '#a8442e'];
  for (let i = 0; i < 5; i++) { const hx = x - 8 + i * 4;
    box(3.6, 2.8, 3, cores[i], hx, 1.4, -2);
    roof(3.6, 3, 1.3, telhas[i], hx, 2.8, -2);
    box(.9, 1.7, .08, i === 3 ? '#2a1a0a' : '#a8744a', hx - .6, .85, -.48);
    box(.8, .7, .06, '#bfe3ff', hx + .8, 1.6, -.48); box(.9, .06, .1, '#ffffff', hx + .8, 1.22, -.45);
    cyl(.18, .2, .5, '#6a4a30', 6, hx + 1.3, 3.5, -2.5); // chaminé
    if (i % 2 === 0) { cyl(.05, .06, 1.2, '#6a4a30', 6, hx + 1.6, .6, 1.6); sph(.45, '#4e9a3e', hx + 1.6, 1.4, 1.6); }
  }
  // porta entreaberta da casa 4 (a da Zuleica)
  portaRua.position.set(x - 8 + 3 * 4 - 1.05, 0, -.44); scene.add(portaRua); box(.9, 1.7, .08, '#a8744a', .45, .85, 0, portaRua);
  cyl(.06, .06, 3, '#4a4a4a', 6, x + 11, 1.5, 1.5); box(.5, .25, .25, '#f2e6a0', x + 11, 3, 1.5);
}
// --- sala da Zuleica ---
const armDoorL = new THREE.Group(), armDoorR = new THREE.Group();
const salaDoor = new THREE.Group();
{ const x = SET.sala;
  chao(x, 10, 8, '#d8c4a0'); box(10, 4.2, .2, '#f7e8e0', x, 2.1, -3.2); box(.2, 4.2, 8, '#f2dcd0', x - 5, 2.1, 0);
  box(10, .2, .05, '#e0c8b8', x, 1, -3.08);
  // armário grande
  box(2.2, 3, .9, '#6a4628', x - 2.6, 1.5, -2.6); box(2.3, .12, 1, '#5a3a20', x - 2.6, 3.05, -2.6);
  armDoorL.position.set(x - 3.7, 0, -2.13); armDoorR.position.set(x - 1.5, 0, -2.13); scene.add(armDoorL, armDoorR);
  box(1.1, 2.9, .06, '#c8965a', .55, 1.5, 0, armDoorL); box(1.1, 2.9, .06, '#c8965a', -.55, 1.5, 0, armDoorR);
  for (let i = 0; i < 9; i++) { box(.9, .04, .02, '#9a6a38', .55, .5 + i * .28, .04, armDoorL); box(.9, .04, .02, '#9a6a38', -.55, .5 + i * .28, .04, armDoorR); }
  sph(.05, '#e0b040', 1.0, 1.5, .06, armDoorL, 0); sph(.05, '#e0b040', -1.0, 1.5, .06, armDoorR, 0);
  // sofá, tapete, abajur, quadro, janela
  box(2.4, .5, .9, '#4a8a8a', x + 1.5, .45, -2.5); box(2.4, .7, .25, '#4a8a8a', x + 1.5, .95, -2.9); box(.25, .6, .9, '#3a7a7a', x + .3, .6, -2.5); box(.25, .6, .9, '#3a7a7a', x + 2.7, .6, -2.5);
  box(3, .02, 2, '#e8b8c8', x + 1.2, .01, -1); cyl(.04, .04, 1.6, '#8a6438', 6, x + 3.5, .8, -2.7); cone(.35, .4, '#f2d06a', 8, x + 3.5, 1.75, -2.7);
  box(1, .7, .05, '#6aa0d8', x + 1.5, 2.6, -3.08); box(1.6, 1.4, .1, '#bfe3ff', x - .2, 2.4, -3.08);
  // porta de entrada (parede lateral direita aberta: porta no fundo à direita)
  box(1, 2.2, .1, '#5a3a20', x + 4.3, 1.1, -3.1); salaDoor.position.set(x + 3.8, 0, -3.05); scene.add(salaDoor); box(1, 2.2, .08, '#a8744a', .5, 1.1, 0, salaDoor);
}
// --- dentro do armário ---
const fresta = box(.05, 2.6, .05, mat('#fff4c0', { emissive: '#ffe8a0', emissiveIntensity: 2 }), SET.dentro + 1.3, 1.5, 1.2);
{ const x = SET.dentro;
  chao(x, 3, 3, '#4a3018'); box(3, 3.2, .1, '#3a2414', x, 1.6, -1); box(.1, 3.2, 3, '#3a2414', x - 1.4, 1.6, 0); box(.1, 3.2, 3, '#3a2414', x + 1.4, 1.6, 0);
  cyl(.03, .03, 2.8, '#c8c8c8', 6, x, 2.7, -.7).rotation.z = PI / 2;
  const cores = ['#6a2a2a', '#2a3a6a', '#3a5a3a', '#7a5a2a', '#4a2a5a', '#2a5a5a', '#8a3a3a'];
  for (let i = 0; i < 7; i++) { const c = box(.36, 1.3, .12, cores[i], x - 1.15 + i * .38, 2.0, -.7); c.rotation.y = (rnd(i) - .5) * .3; box(.3, .04, .04, '#c8c8c8', x - 1.15 + i * .38, 2.66, -.7); }
}
// --- igreja ---
const cortina = new THREE.Group();
{ const x = SET.igreja;
  chao(x, 12, 10, '#a8744a'); box(12, 6, .2, '#e8d8c0', x, 3, -3.6); box(.2, 6, 10, '#e0d0b8', x - 6, 3, 0);
  const vit = ['#e0402a', '#e0b040', '#3e9e5a', '#3a6ac8', '#8a4ac8'];
  for (let i = 0; i < 3; i++) { const wx = x - 4 + i * 4; for (let k = 0; k < 4; k++) box(.45, .8, .05, mat(vit[(i + k) % 5], { emissive: vit[(i + k) % 5], emissiveIntensity: .5 }), wx - .25 + (k % 2) * .5, 3.6 + Math.floor(k / 2) * .85, -3.48); box(1.1, .1, .08, '#4a3018', wx, 4.5, -3.46); }
  for (let r = 0; r < 3; r++) for (const sx of [-1, 1]) { box(2.2, .5, .5, '#7a4a2a', x + sx * 2.4, .45, .8 + r * 1.2); box(2.2, .6, .1, '#6a3a1a', x + sx * 2.4, .9, 1.05 + r * 1.2); }
  // confessionário
  const cx = x + 1.6, cz = -2.5;
  box(2.2, 3, 1.2, '#6a3a1a', cx, 1.5, cz); roof(2.2, 1.2, .6, '#4a2810', cx, 3, cz);
  box(.1, .6, .06, '#e0b040', cx, 3.2, cz + .62); box(.35, .1, .06, '#e0b040', cx, 3.3, cz + .62);
  box(1.1, 1.0, .1, '#1a0e06', cx, 1.9, cz + .58);
  box(2.2, 1.4, .12, '#6a3a1a', cx, .7, cz + .82); box(2.2, .6, .12, '#6a3a1a', cx, 2.7, cz + .82); box(.55, 1.0, .12, '#6a3a1a', cx - .83, 1.9, cz + .82); box(.55, 1.0, .12, '#6a3a1a', cx + .83, 1.9, cz + .82);
  cortina.position.set(cx - .55, 1.9, cz + .9); scene.add(cortina); box(1.1, 1.0, .04, '#8a2a2a', .55, 0, 0, cortina);
  for (let i = 0; i < 5; i++) box(.04, 1.0, .05, '#6a1a1a', .12 + i * .22, 0, .01, cortina);
  cyl(.2, .2, 1.2, '#e8dcc0', 8, x - 4.5, .6, -2.8); sph(.15, mat('#ffd060', { emissive: '#ffb030', emissiveIntensity: 2 }), x - 4.5, 1.35, -2.8, scene, 0);
}

// ================= TEMPOS (áudio original) =================
let T = { rua: 9.4, sala: 15.9, grita: 17.8, empurra: 19.2, marido: 25.0, voltei: 27.4, dentro: 28.0, paga: 55.6, pegaPato: 57.0, devolve: 60.4, volta: 72.6, fuga: 74.3, porta: 75.7, sai: 77.3, casa2: 79.9, igreja: 91.9, bate: 93.6, padre: 94.6, cta: 100.6, fim: 106.6 , carro: 17.8, mil: 41.4, milFim: 47, ameaca: [34, 41], raiva: [61.5, 74], hop2: [[37, 38], [70, 73]], quer: [29, 31], vivaA: 86, aponta: 89.2, saiTxt: true };
// falas (quem fala, pra câmera e boca)
let FAL = [[0, 2.9, 'N'], [2.9, 9.3, 'M'], [9.4, 15.8, 'N'], [15.9, 17.8, 'N'], [17.8, 19.2, 'U'], [19.2, 25.0, 'N'], [25.0, 27.3, 'U'], [27.3, 28.0, 'A'], [28.0, 29.0, 'N'], [29.0, 31.3, 'P'], [31.4, 34.2, 'V'], [34.3, 40.0, 'P'], [40.0, 41.3, 'V'], [41.4, 43.6, 'P'], [44.3, 46.6, 'V'], [47.0, 54.9, 'P'], [55.6, 60.3, 'N'], [60.4, 61.4, 'P'], [61.5, 64.1, 'V'], [64.2, 67.9, 'P'], [68.3, 70.1, 'V'], [70.2, 73.2, 'P'], [74.3, 79.8, 'N'], [79.9, 82.2, 'N'], [82.3, 86.1, 'P'], [86.2, 88.2, 'M'], [88.3, 89.1, 'P'], [89.2, 91.7, 'M'], [91.9, 94.5, 'N'], [94.6, 96.3, 'V'], [96.4, 100.4, 'N'], [100.6, 106.2, 'L']];
/* versão com as vozes do ElevenLabs (?ia): tempos e legendas do src/data/piada02 */
const IA = location.search.includes('ia');
const IAF = IA ? await (await fetch('../../../remotion/src/data/piada02/falas.json')).json() : [];
const IAW = IA ? await (await fetch('../../../remotion/src/data/piada02/words.json')).json() : [];
if (IA) {
  const S = n => IAF.find(f => f.n === n).s, E = n => IAF.find(f => f.n === n).e;
  T = { rua: S(3) - .2, sala: S(4) - .2, carro: 17.88, grita: S(5), empurra: S(5) + .5, marido: S(6), voltei: E(6), dentro: S(7) - .2, paga: 45.08, pegaPato: 46.4, devolve: S(16), volta: 58.0, fuga: 59.7, porta: 60.53, sai: 60.9, casa2: S(20) - .2, igreja: S(22) - .2, bate: S(22) + 1.5, padre: S(23), cta: S(24) - .2, fim: E(24) + 1.2,
    mil: 39.32, milFim: 44.0, ameaca: [S(10), E(11)], raiva: [S(17), 59.7], hop2: [[34.5, 35.5], [55.5, 56.8]], quer: [S(8), E(8)], vivaA: S(21), aponta: S(21), saiTxt: false };
  FAL = IAF.map(f => [f.s, f.e, f.quem === 'L' ? (f.n === 24 ? 'L' : 'N') : f.quem]);
}
const quem = t => { const f = FAL.find(f => t >= f[0] && t <= f[1]); return f ? f[2] : ''; };
const fala = (t, q) => quem(t) === q ? 1 : 0;

function hideAll() { for (const o of [ze, mae, zul, vis, padre, ari, duck, money, ...rain]) o.visible = false; spot.intensity = 0; hemi.intensity = 1.4; sun.intensity = 2.2; }
function place(o, x, z, ry = 0, y = 0) { o.visible = true; o.position.set(x, y, z); o.rotation.set(0, ry, 0); }
function duckAt(x, y, z, ry = 0) { duck.visible = true; duck.position.set(x, y, z); duck.rotation.set(0, ry, 0); duck.scale.setScalar(.75); }

function update(t) {
  hideAll();
  if (t < T.rua || (t >= T.casa2 && t < T.igreja) || t >= T.cta) { // ---- casa da mãe ----
    const x = SET.casa; sunAt(x); scene.background.set('#8fd0ff');
    if (t < T.rua) {
      place(mae, x - .9, .2, .5); pose(mae, t, { talk: fala(t, 'M'), point: t > 5.4 && t < 7 ? 1 : 0, give: t > 4.2 && t < 5.6 ? 1 : 0 });
      const andando = prog(t, 8.2, 9.4);
      place(ze, x + .6 + andando * 3, .6 + andando * .5, andando > 0 ? PI / 2 : -.6); pose(ze, t, { hold: t > 5 ? 1 : 0, walk: andando > 0 ? 1 : 0, shock: t < 3 ? 0 : 0 });
      if (t < 5) duckAt(x - .5, .95, .6, .4); else duckAt(ze.position.x + .05, .62, ze.position.z + .25, andando > 0 ? 0 : -.6);
      poseDuck(t, Math.sin(t * 3) > .8 ? 1 : 0);
      setCam(V(x + kf(t, [[0, -.3], [9, .9]]), 2.3, 8.6), V(x, 1.15, 0));
    } else if (t < T.igreja) {
      const chega = prog(t, T.casa2, T.casa2 + 1.6);
      place(mae, x - .9, .2, .5); pose(mae, t, { talk: fala(t, 'M'), cheer: t > T.casa2 + 2 && t < T.vivaA ? 1 : 0, hop: t > T.casa2 + 2 && t < T.vivaA ? Math.abs(Math.sin(t * 7)) * .15 : 0, point: t > T.aponta ? 1 : 0 });
      place(ze, x + lerp(4, .6, easeOut(chega)), .6, chega < 1 ? -PI / 2 : -.6); pose(ze, t, { run: chega < 1 ? 1 : 0, talk: fala(t, 'P'), hold: 1, cheer: fala(t, 'P') && t < T.vivaA ? .5 : 0 });
      duckAt(ze.position.x - .05, .62, ze.position.z + .25, -.6); poseDuck(t, fala(t, 'P') ? 0 : Math.sin(t * 3) > .8 ? 1 : 0);
      if (t > T.casa2 + 2.4 && t < T.aponta) rain.forEach((m, i) => { const p = ((t - T.casa2) * .35 + i / 16) % 1; m.visible = true; m.position.set(x - 2.5 + (i * 0.37) % 5, 4 - p * 4, -1 + (i % 4) * .6); m.rotation.set(p * 6 + i, i, p * 4); });
      setCam(V(x + .2, 2.3, 8.4), V(x - .1, 1.15, 0));
    } else { // fecho: os dois pulando
      place(mae, x - .7, .4, .3); pose(mae, t, { cheer: 1, hop: Math.abs(Math.sin(t * 7)) * .2 });
      place(ze, x + .7, .6, -.3); pose(ze, t, { cheer: 1, hop: Math.abs(Math.sin(t * 7 + 1)) * .2 });
      duckAt(x + .05, .25 + Math.abs(Math.sin(t * 6)) * .3, 1.1, 0); poseDuck(t, 1, 1);
      setCam(V(x, 2.1, 8.2), V(x, 1.1, 0));
    }
  } else if (t < T.sala) { // ---- rua ----
    const x = SET.rua; sunAt(x); scene.background.set('#8fd0ff');
    const k = prog(t, T.rua, 12.6);
    place(ze, x - 9 + k * (3 * 4 + 0.4), .5, k < 1 ? PI / 2 : PI); pose(ze, t, { walk: k < 1 ? 1 : 0, knock: t > 12.6 && t < 13.4 ? 1 : 0, hold: t > 13.4 ? 1 : 0 });
    if (t < 12.6 || t > 13.4) duckAt(ze.position.x + (k < 1 ? .25 : 0), .62, ze.position.z + (k < 1 ? 0 : -.25), k < 1 ? 0 : PI / 2); else duckAt(ze.position.x - .3, .3, ze.position.z + .2, 0);
    poseDuck(t, t > 13.5 ? 1 : 0);
    portaRua.rotation.y = -lerp(.35, 1.2, prog(t, 13.2, 13.8));
    const cx = lerp(x - 6, x + 3, ease(k));
    setCam(V(cx + .5, 2.6, 8), V(cx, 1.5, -1));
  } else if (t < T.dentro || (t >= T.fuga && t < T.casa2)) { // ---- sala da Zuleica ----
    const x = SET.sala; sunAt(x); scene.background.set('#f7e8e0');
    if (t < T.dentro) {
      const emp = prog(t, T.empurra, T.empurra + 1.8), fecha = prog(t, T.empurra + 1.9, T.empurra + 2.4);
      armDoorL.rotation.y = -lerp(0, 1.9, prog(t, T.empurra - .3, T.empurra)) * (1 - fecha); armDoorR.rotation.y = -armDoorL.rotation.y;
      salaDoor.rotation.y = t > T.marido - .8 ? -lerp(0, 1.3, prog(t, T.marido - .8, T.marido - .3)) : 0;
      if (fecha < 1) {
        place(vis, lerp(x + 1.1, x - 2.9, emp), lerp(-1.6, -2.5, emp), emp > 0 ? PI : .2); pose(vis, t, { sit: t < T.grita ? .6 : 0, shock: t > T.grita ? 1 : 0, walk: emp > 0 && emp < 1 ? 1 : 0, hold: .3 });
        place(ze, lerp(x + 2.2, x - 2.2, emp), lerp(-.6, -2.5, emp), emp > 0 ? PI : -.4); pose(ze, t, { hold: 1, shock: t > T.grita ? 1 : 0, walk: emp > 0 && emp < 1 ? 1 : 0 });
        duckAt(ze.position.x, .62, ze.position.z + (emp > 0 ? -.25 : .25), -.4); poseDuck(t, t > T.grita && t < T.empurra ? 1 : 0, t > T.grita && t < T.empurra + 1 ? 1 : 0);
      }
      place(zul, lerp(x + .5, x - 1.4, emp), lerp(-1.4, -1.5, emp), t < T.grita ? .3 : t > T.marido - .6 ? PI / 2 - .25 : -.6, t > T.grita && t < T.empurra ? Math.abs(Math.sin(t * 9)) * .2 : 0);
      pose(zul, t, { talk: fala(t, 'U'), shock: t > T.grita && t < T.empurra ? 1 : 0, push: emp > 0 && emp < 1 ? 1 : 0, cheer: t > T.grita && t < T.empurra ? .6 : 0 });
      if (t > T.marido - .6) { const e = prog(t, T.marido - .6, T.marido + .8); place(ari, lerp(x + 4.3, x + 2.2, e), lerp(-3, -1.4, e), -PI / 2 + e * .3); pose(ari, t, { walk: e < 1 ? 1 : 0, talk: fala(t, 'A'), cheer: t > T.marido + .8 && t < T.voltei ? .4 : 0 }); }
      setCam(V(x + kf(t, [[T.sala, .5], [T.empurra, -.6], [T.marido, .4]]), 2.5, kf(t, [[T.sala, 9.2], [T.marido - .8, 9.2], [T.marido, 10.4]])), V(x + kf(t, [[T.sala, .6], [T.empurra, -1.2], [T.marido, .4]]), 1.3, -1.6));
    } else { // fuga
      const abre = prog(t, T.porta - .1, T.porta + .4), corre = prog(t, T.sai + .2, T.sai + 2.2);
      armDoorL.rotation.y = -1.9 * easeOut(abre); armDoorR.rotation.y = 1.9 * easeOut(abre); salaDoor.rotation.y = -1.3 * prog(t, T.sai, T.sai + .4);
      place(zul, x - 1.3, -1.3, -.8); pose(zul, t, { push: t > T.sai && t < T.sai + 1.5 ? 1 : 0, talk: t > T.sai - .2 && t < T.sai + .8 ? 1 : 0 });
      if (abre > .2) {
        place(vis, lerp(x - 2.9, x - 6, prog(t, T.sai + .4, T.sai + 2)), lerp(-2.5, -1, corre), corre > 0 ? -PI / 2 : .3); pose(vis, t, { run: corre > 0 ? 1 : 0, shock: 1, hold: .3 });
        place(ze, lerp(x - 2.3, x + 4.2, corre), lerp(-2.4, -2.9, corre), corre > 0 ? PI / 2 : .2); pose(ze, t, { run: corre > 0 ? 1 : 0, hold: 1 });
        duckAt(ze.position.x + .2, .62, ze.position.z + .1, 0); poseDuck(t, 1, corre > 0 ? 1 : 0);
      }
      setCam(V(x + lerp(-.8, .8, corre), 2.5, 9.2), V(x + lerp(-1.6, .8, corre), 1.3, -1.6));
    }
  } else if (t < T.fuga) { // ---- dentro do armário ----
    const x = SET.dentro; scene.background.set('#000'); sunAt(x); sun.intensity = .15; hemi.intensity = .35;
    spot.intensity = 3.5; spot.position.set(x + .1, 2, 1.0);
    const vx = x - .45, zx = x + .5;
    place(vis, vx, 0, .35); place(ze, zx, .1, -.35);
    const emRaiva = t > T.raiva[0] && t < T.raiva[1];
    pose(vis, t, { talk: fala(t, 'V'), shock: (t > T.ameaca[0] && t < T.ameaca[1]) || t > T.devolve ? 1 : 0, angry: emRaiva ? 1 : 0, hold: t > T.pegaPato && t < T.volta + .4 ? 1 : 0, give: t > T.paga - .4 && t < T.paga + 1 ? 1 : 0 });
    pose(ze, t, { talk: fala(t, 'P'), hold: t < T.pegaPato || t > T.volta + .4 ? 1 : 0, hop: fala(t, 'P') && T.hop2.some(([a, b]) => t > a && t < b) ? .08 : 0 });
    // o pato: do guri → pro moço (quando paga) → de volta pro guri
    const zP = V(zx - .02, .6, .3), vP = V(vx + .05, 1.05, .42);
    const ida = ease(prog(t, T.pegaPato - .3, T.pegaPato + .5)), volta = ease(prog(t, T.volta - .4, T.volta + .4));
    const k = ida * (1 - volta); const p = zP.clone().lerp(vP, k); p.y += Math.sin(PI * (ida < 1 && ida > 0 ? ida : volta < 1 && volta > 0 ? volta : 0)) * .25;
    duckAt(p.x, p.y, p.z, k > .5 ? .3 : -.4); poseDuck(t, (t > T.quer[0] && t < T.quer[1]) ? 1 : 0, (ida > 0 && ida < 1) || (volta > 0 && volta < 1) ? 1 : 0);
    // os mil pila: da mão do moço pro bolso do guri
    if (t > T.paga - .3) { money.visible = true; const m = ease(prog(t, T.paga, T.paga + 1.1)); const a = V(vx + .35, 1.0, .35), b = V(zx + .3, .45, .3);
      money.position.copy(a.lerp(b, m)); money.position.y += Math.sin(PI * m) * .3; money.rotation.set(0, -.4, m * .4 + (m >= 1 ? PI / 2.4 : 0)); money.scale.setScalar(lerp(1, .7, m)); }
    const q = quem(t); const foco = q === 'V' ? vx + .15 : q === 'P' ? zx - .1 : x;
    const cam = camera.position; const alvo = V(foco, q === 'P' ? .95 : q === 'V' ? 1.55 : 1.2, 0);
    setCam(V(lerp(x, foco, .25), 1.45, q ? 5.0 : 5.5), V(lerp(x, foco, .3), 1.1, 0)); void cam; void alvo;
  } else { // ---- igreja ----
    const x = SET.igreja; sunAt(x); scene.background.set('#e8d8c0'); hemi.intensity = 1.2;
    const cx = x + 1.6, cz = -2.5;
    const k = prog(t, T.igreja, T.bate - .2);
    place(ze, lerp(x - 3, cx + .9, ease(k)), lerp(2, cz + 1.5, ease(k)), k < 1 ? .9 : -PI / 2 + .6); pose(ze, t, { walk: k < 1 ? 1 : 0, knock: t > T.bate - .2 && t < T.padre - .1 ? 1 : 0, hold: t < T.bate - .2 || t > T.padre ? 1 : 0, shock: t > T.padre + .2 ? 1 : 0 });
    duckAt(ze.position.x - .1, .62, ze.position.z + .2, -.4); poseDuck(t, t > T.padre + .3 ? 1 : 0);
    const abre = easeOut(prog(t, T.padre - .1, T.padre + .3)); cortina.scale.x = Math.max(.02, 1 - abre);
    if (abre > 0) { place(padre, cx, cz + .64, 0, -.1); pose(padre, t, { talk: fala(t, 'V'), shock: t > T.padre && t < T.padre + .5 ? 1 : 0, angry: t > T.padre + .5 ? 1 : 0 }); }
    const z = easeOut(prog(t, T.padre, T.padre + .4));
    setCam(V(lerp(x + .3, cx + .3, z), lerp(2.6, 2.0, z), lerp(9, 4.2, z)), V(lerp(x + .8, cx + .1, z), lerp(1.4, 1.6, z), lerp(-1, cz, z)));
  }
}

// ================= overlay 2D =================
const out = document.getElementById('out'); const ctx = out.getContext('2d');
function txt(s, x, y, size, fill, stroke = '#1A1208', lw = 14, align = 'center') {
  ctx.font = `900 ${size}px Mont`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; if (lw) ctx.strokeText(s, x, y); ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
function popK(t, a, d = .25) { const k = clamp((t - a) / d); return k < 1 ? backOut(k) : 1; }
// legendas (texto limpo do áudio original, sem os palavrões)
const CAP = [
  [0, 2.9, 'N', 'O cara tava meio mal de grana, e a mulher chamou o filho:'],
  [2.9, 9.3, 'M', 'Faz o seguinte, ó: tenta vender o nosso pato. Vende esse pato aí, que é só o que nós temos! Nós estamos numa situação terrível!'],
  [9.4, 15.8, 'N', 'Aí o guri viu uma porta bem aberta assim. Encostou na porta pra oferecer: não querem comprar o pato?'],
  [15.9, 17.8, 'N', 'Aí a mulher grita pro cara que tava lá na casa:'],
  [17.8, 19.2, 'U', 'Meu marido! Meu marido!'],
  [19.2, 25.0, 'N', 'Enfiou o cara e o guri pra dentro do armário. O guri com o pato, e o cara, que era o amante da mulher, né.'],
  [25.0, 27.3, 'U', 'Oi, querido! Voltou?'], [27.3, 28.0, 'A', 'Voltei.'],
  [28.0, 29.0, 'N', 'E o guri, dentro do armário:'], [29.0, 31.3, 'P', 'Quer comprar um pato?'],
  [31.4, 34.2, 'V', 'Que pato, cara? Não quero comprar pato nenhum!'],
  [34.3, 40.0, 'P', 'Eu vou abrir o bico aqui, cara! Eu sei que o marido dela tá aí. Se eu gritar aqui… vai ter uma cena, cara!'],
  [40.0, 41.3, 'V', 'Quanto tu quer por esse pato?'], [41.4, 43.6, 'P', 'Ah… milzinho. Milzinho!'],
  [44.3, 46.6, 'V', 'Tá brincando! Milzinho, cara?!'],
  [47.0, 54.9, 'P', 'Se vale a tua vida, milzinho! Eu dou um grito aqui e deu, cara! Ele vai te pegar: sabe que tu é o amante da mulher dele!'],
  [55.6, 60.3, 'N', 'Tirou os mil e botou na mão do guri. Quando ele pegou o pato, o guri olhou pra ele e disse:'],
  [60.4, 61.4, 'P', 'Devolve o meu pato!'], [61.5, 64.1, 'V', 'Ô, meu! Que teu pato, cara? Eu comprei o pato!'],
  [64.2, 67.9, 'P', 'Não interessa, cara! Preciso do meu pato!'], [68.3, 70.1, 'V', 'Mas eu comprei esse pato!'],
  [70.2, 73.2, 'P', 'Eu vou dar um grito, cara! Eu vou dar um grito!'],
  [74.3, 79.8, 'N', 'Nisso a mulher abre a porta e diz: sai, sai, sai! E o guri saiu junto, né.'],
  [79.9, 82.2, 'N', 'Voltou pra casa com o pato e com os mil pila!'],
  [82.3, 86.1, 'P', 'Ô, mãe! Consegui o dinheiro pra nós!'], [86.2, 88.2, 'M', 'Mas tu tá com o pato aí?'], [88.3, 89.1, 'P', 'O pato também!'],
  [89.2, 91.7, 'M', 'Então faz uma doação pra igreja!'],
  [91.9, 94.5, 'N', 'Ele leva o pato lá dentro e bate na porta do padre…'],
  [94.6, 96.3, 'V', 'Ah, não! Tu de novo?!'],
  [100.6, 106.2, 'L', 'Bah! Se tu riu, comenta um emoji chorando de rir aí embaixo!'],
];
const COR = { N: '#FFC93A', L: '#FFC93A', P: '#8FE0A8', M: '#9FC4F2', U: '#FF8A8A', A: '#F2B48A', V: '#B8D4FF' };
const NOME = { P: 'PIÁ', M: 'MÃE', U: 'ZULEICA', A: 'MARIDO', V: 'MOÇO', L: 'LAURO' };
const CHUNKS = []; // pedaços de até 4 palavras com tempo
for (const [a, b, q, s] of CAP) { const ws = s.split(' '); const n = ws.length; for (let i = 0; i < n; i += 4) { const part = ws.slice(i, i + 4); CHUNKS.push({ a: a + (b - a) * i / n, b: a + (b - a) * Math.min(n, i + 4) / n, q, ws: part.map((w, j) => ({ w, s: a + (b - a) * (i + j) / n })), nome: q === 'V' && a > 94 ? 'PADRE' : NOME[q] }); } }
if (IA) { CHUNKS.length = 0; for (const f of IAF) { const ws = IAW.filter(w => w.n === f.n); const q = f.quem === 'L' ? (f.n === 24 ? 'L' : 'N') : f.quem; for (let i = 0; i < ws.length; i += 4) { const part = ws.slice(i, i + 4); CHUNKS.push({ a: part[0].s, b: part[part.length - 1].e, q, ws: part.map(w => ({ w: w.w, s: w.s })), nome: f.n === 23 ? 'PADRE' : NOME[q] }); } } }
function legenda(t) {
  const c = CHUNKS.find(c => t >= c.a - .05 && t < c.b + .25 && !(CHUNKS[CHUNKS.indexOf(c) + 1] && t >= CHUNKS[CHUNKS.indexOf(c) + 1].a - .05));
  if (!c) return;
  const g = ctx.createLinearGradient(0, 1440, 0, 1760); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.4, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 1440, W, 320);
  if (c.nome) { ctx.font = '900 30px Mont'; const w = ctx.measureText(c.nome).width + 36; ctx.fillStyle = COR[c.q]; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, 1522, w, 44, 14); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#1A1208'; ctx.stroke(); txt(c.nome, W / 2, 1555, 30, '#1A1208', '#1A1208', 0); }
  ctx.font = '900 58px Mont'; const sp = 16; const widths = c.ws.map(w => ctx.measureText(w.w).width); const tot = widths.reduce((a, b) => a + b, 0) + sp * (c.ws.length - 1);
  let xx = W / 2 - tot / 2;
  c.ws.forEach((w, i) => { txt(w.w, xx + widths[i] / 2, 1640, 58, t >= w.s ? COR[c.q] : '#ffffff', '#1A1208', 11); xx += widths[i] + sp; });
}
window.renderAt = function (t) {
  update(t); renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, W, H);
  // selo do canal
  ctx.fillStyle = 'rgba(20,16,12,.75)'; ctx.beginPath(); ctx.roundRect(48, 150, 420, 56, 14); ctx.fill();
  ctx.font = '900 32px Mont'; ctx.textAlign = 'left'; ctx.fillStyle = '#FFC93A'; ctx.fillText('BAH, TU SABIA?', 68, 190); const bw = ctx.measureText('BAH, TU SABIA? ').width; ctx.fillStyle = '#fff'; ctx.fillText('· PIADA', 68 + bw, 190);
  if (t < 3.2) { ctx.globalAlpha = clamp((3.2 - t) / .3); ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-.035); txt('PIADA GAÚCHA 😂', 0, -120, 50, '#ffffff', '#1A1208', 10); const k = popK(t, .1, .35); ctx.scale(k, k); txt('O PATO', 0, 30, 170, '#FFC93A', '#1A1208', 22); ctx.restore(); ctx.globalAlpha = 1; }
  if (t > T.carro && t < T.carro + 1.5) { ctx.save(); ctx.translate(W / 2 + 120, 620); ctx.rotate(-.06); ctx.scale(popK(t, T.carro), popK(t, T.carro)); txt('VRUUUM! 🚗', 0, 0, 90, '#FF5A5A', '#ffffff', 14); ctx.restore(); }
  if (t > T.mil && t < T.milFim) { ctx.save(); ctx.translate(W / 2 + 200, 720); ctx.rotate(.08); const k = popK(t, T.mil); ctx.scale(k, k); ctx.fillStyle = '#F2E6C8'; ctx.beginPath(); ctx.moveTo(-170, -60); ctx.lineTo(130, -60); ctx.lineTo(180, 0); ctx.lineTo(130, 60); ctx.lineTo(-170, 60); ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#1A1208'; ctx.stroke(); txt('R$ 1.000', -20, 22, 64, '#C62828', '#1A1208', 0); ctx.restore(); }
  if (t > T.paga + 1 && t < T.paga + 3.4) { ctx.save(); ctx.translate(W / 2 + 170, 820); ctx.scale(popK(t, T.paga + 1), popK(t, T.paga + 1)); txt('pro bolso! 😏', 0, 0, 62, '#8FE0A8', '#1A1208', 12); ctx.restore(); }
  if (t > T.porta + .2 && t < T.sai + 1.6) { ctx.save(); ctx.translate(W / 2, 640); ctx.scale(popK(t, T.sai), popK(t, T.sai)); if (t > T.sai && T.saiTxt) txt('SAI, SAI, SAI!', 0, 0, 100, '#FF5A5A', '#ffffff', 14); ctx.restore(); }
  if (t > T.bate - .1 && t < T.padre) txt('toc toc', W / 2 + 200, 760, 60, '#ffffff', '#1A1208', 12);
  if (t > T.padre + .2 && t < T.cta) { ctx.save(); ctx.translate(W / 2, 560); const k = popK(t, T.padre + .2); ctx.scale(k, k); ctx.fillStyle = '#1A1208'; ctx.beginPath(); ctx.roundRect(-310, -70, 620, 120, 30); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#FFC93A'; ctx.stroke(); txt('ERA O PADRE! 😱', 0, 14, 64, '#FFC93A', '#1A1208', 0); ctx.restore(); }
  if (t > T.cta - .1) { ctx.save(); ctx.translate(W / 2, 520); ctx.rotate(-.03); const k = popK(t, T.cta - .1, .3); ctx.scale(k, k); ctx.fillStyle = 'rgba(26,18,8,.92)'; ctx.beginPath(); ctx.roundRect(-300, -110, 600, 220, 34); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#FFC93A'; ctx.stroke(); txt('SE TU RIU,', 0, -20, 66, '#FFC93A', '#1A1208', 0); txt('COMENTA 😂', 0, 60, 62, '#ffffff', '#1A1208', 0); ctx.restore(); }
  legenda(t);
  // transições: fade rápido nas trocas de cenário
  for (const c of [T.rua, T.sala, T.dentro, T.fuga, T.casa2, T.igreja, T.cta]) { const d = Math.abs(t - c); if (d < .18) { ctx.fillStyle = `rgba(0,0,0,${1 - d / .18})`; ctx.fillRect(0, 0, W, H); } }
  const g = ctx.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,20,30,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
};
await document.fonts.load('900 100px Mont');
window.READY = true;
