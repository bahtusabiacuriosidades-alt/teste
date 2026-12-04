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
    setCam([3.0, 3.6, 8.6], [2.0, 3.0, 7.4], [-.4, 1.4, 3.2], [-.5, 1.4, 3.3], ease(k));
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
    setCam([2.0, 3.0, 7.4], [1.2, 2.8, 6.6], [-.5, 1.6, 3.3], [-.5, 1.7, 3.3], ease(k));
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
    setCam([1.9, 2.6, 6.6], [1.6, 2.5, 6.1], [.4, 1.6, 3.4], [.4, 1.6, 3.4], ease(k));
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
    orbitCam([2.2, 1.4, -.2], 3.6, lerp(.6, 2.1, ease(k)), 1.4);
    hero.position.set(.6, 0, 1.4); hero.rotation.y = .7; pose(hero, t, {});
  }
  if (id === 'K' || id === 'L') {
    orbitCam([2.2, .8, -.6], id === 'K' ? lerp(3.4, 2.9, ease(k)) : 2.8, id === 'K' ? lerp(2.1, 2.4, ease(k)) : 2.4, 1.3, [0, -.1, 0]);
    hero.position.set(.6, 0, 1.4); hero.rotation.y = 2.6; pose(hero, t, {});
    if (id === 'L') { // discharge glowing hot
      condTube.visible = true; reveal(condTube, .12); condTube.material.color.set('#ff3a1a'); condTube.material.emissive.set('#ff2000'); condTube.material.emissiveIntensity = .4 + Math.sin(t * 8) * .3;
      waves.forEach((w, i) => { w.visible = true; const ph = ((t * .7 + i * .2) % 1);
        w.position.set(2.2 + (i - 2) * .12, .7 + ph * .7, -.75); w.material.opacity = Math.sin(ph * Math.PI); w.scale.setScalar(.7 + ph * .3); });
    }
  }
  if (id !== 'L') { condTube.material.color.set('#2b2b2b'); condTube.material.emissiveIntensity = 0; }
  if (id === 'M') {
    orbitCam([2.2, 1.3, -.4], lerp(3.6, 4.2, ease(k)), lerp(2.35, 2.75, ease(k)), 1.3);
    hero.position.set(1.0, 0, -1.2); hero.rotation.y = Math.PI / 2 + .6;
    const r = ease(prog(t, 53.4, 54.0)) * (1 - ease(prog(t, 54.5, 54.8)));
    pose(hero, t, { reachR: r, shrug: prog(t, 54.5, 54.6) * (1 - prog(t, 55.0, 55.3)) });
    waves.forEach((w, i) => { if (t < 50.0) return; w.visible = true; const ph = ((t * .6 + i * .2) % 1);
      w.position.set(2.2 + (i - 2) * .2, 1.0 + ph * 1.6, -.85 - ph * .4); w.material.opacity = Math.sin(ph * Math.PI); w.scale.setScalar(.9 + ph * .5); });
  }
  if (id === 'N') {
    orbitCam([2.2, 1.9, -.3], lerp(3.8, 3.0, ease(k)), lerp(2.6, 1.7, ease(k)), 1.0, [0, -.1, 0]);
    hero.position.set(.6, 0, 1.4); hero.rotation.y = .7; pose(hero, t, {});
    sparkles.forEach((s, i) => { if (t < 61.6) return; s.visible = true; const ph = ((t * 1.5 + i * .1) % 1);
      FR.localToWorld(handPos.copy(V(.5, 2.25, -.38))); s.position.copy(handPos).add(V(Math.sin(i * 2.4) * .3 * ph, ph * .3, Math.cos(i * 2.4) * .3 * ph)); s.scale.setScalar(1 - ph); });
  }
  if (id === 'O') {
    orbitCam([2.2, 1.3, -.2], 4.6, lerp(2.5, .35, ease(k)), 1.8);
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .5; pose(hero, t, {});
    [66.1, 67.0, 68.0].forEach(p => { if (t >= p && t < p + .4) parts.forEach(q => q.scale.multiplyScalar(1 + (1 - prog(t, p, p + .4)) * .9)); });
  }
  if (id === 'P') {
    setCam([2.7, 2.2, 3.0], [2.5, 2.0, 2.4], [2.2, 1.3, -.1], [2.2, 1.35, -.1], ease(k));
    hero.position.set(.9, 0, 1.6); hero.rotation.y = .9; pose(hero, t, { shiver: t > 70.5 ? 1 : 0 });
  }
  if (id === 'Q') {
    setCam([2.9, 2.2, 2.6], [2.7, 1.95, 2.1], [2.55, 1.6, .05], [2.6, 1.6, .1], ease(k));
    hero.visible = false;
  }
  if (id === 'R') {
    setCam([4.6, 3.2, 5.2], [4.0, 2.9, 4.6], [2.0, 1.3, .1], [2.0, 1.3, .1], ease(k));
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .6; pose(hero, t, { reachR: ease(prog(t, 80.8, 81.3)) * (1 - prog(t, 82.6, 83.0)) });
  }
  if (id === 'S') {
    orbitCam([2.2, 1.3, -.3], lerp(4.6, 4.9, ease(k)), lerp(1.3, 1.9, ease(k)), 1.6, [0, .2, 0]);
    hero.position.set(.4, 0, 1.6); hero.rotation.y = .6; pose(hero, t, {});
    orbs.forEach((o, i) => { const ph = ((t - 83.3) * .35 + i / orbs.length) % 1; if (t < 83.6) return; o.visible = true;
      let p; if (ph < .4) p = V(2.2 + Math.sin(i) * .3, 1.1 + ph * 1.5, .1).lerp(V(2.2, 1.6, -.5), ph / .4);
      else p = V(2.2 + Math.sin(i * 3) * .4, 1.6, -.8).lerp(V(2.2 + Math.sin(i * 3) * 1.4, 3.6, -2.2), (ph - .4) / .6);
      o.position.copy(p); o.material.color.set('#ff4a1a'); o.scale.setScalar(.9); });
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
