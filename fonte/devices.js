import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const V2 = THREE.Vector2;
export function rr(w, h, r, l = r) { // l: raio dos cantos da esquerda
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2, P = Math.PI;
  s.moveTo(x + l, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -P / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, P / 2);
  s.lineTo(x + l, y + h); s.absarc(x + l, y + h - l, l, P / 2, P);
  s.lineTo(x, y + l); s.absarc(x + l, y + l, l, P, P * 1.5);
  return s;
}
function slab(w, h, d, r, b, mat, l = r) {
  let g = new THREE.ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(r - b, .01), Math.max(l - b, .01)),
    { depth: Math.max(d - 2 * b, .001), bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 14 });
  g.translate(0, 0, -(d - 2 * b) / 2);
  g = toCreasedNormals(g, .6);
  return new THREE.Mesh(g, mat);
}
function face(w, h, r, mat, l = r) {
  const g = new THREE.ShapeGeometry(rr(w, h, r, l), 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new THREE.Mesh(g, mat);
}
const metal = (c, rough = .33) => new THREE.MeshPhysicalMaterial({ color: c, metalness: .94, roughness: rough, clearcoat: .2, clearcoatRoughness: .4 });
const glassBack = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: .45, roughness: .4, clearcoat: .5, clearcoatRoughness: .3 });
const black = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: .12, metalness: 0, clearcoat: 1 });
const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x07080c, roughness: .04, metalness: .1, clearcoat: .3, envMapIntensity: .45 });
const lensCore = new THREE.MeshPhysicalMaterial({ color: 0x0c1424, roughness: .05, metalness: .2, clearcoat: .3, envMapIntensity: .4 });
const steel = new THREE.MeshStandardMaterial({ color: 0xb9babd, metalness: .95, roughness: .3 });
const screenMat = tex => new THREE.MeshPhysicalMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .96, roughness: .07, metalness: 0, clearcoat: .5, clearcoatRoughness: .04 });

function lens(r, ringMat) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.LatheGeometry([new V2(r * .8, 0), new V2(r * .82, .2), new V2(r * .93, .22), new V2(r, .15), new V2(r, 0)], 56), ringMat);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(r * .82, r * .82, .12, 48), lensGlass);
  const c1 = new THREE.Mesh(new THREE.TorusGeometry(r * .36, r * .025, 10, 40), steel); c1.rotation.x = Math.PI / 2; c1.position.y = .062;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(r * .32, 28, 14, 0, 7, 0, Math.PI / 2), lensCore); c2.scale.y = .16; c2.position.y = .055;
  g.add(ring, gl, c1, c2); g.rotation.x = -Math.PI / 2; // aponta para -z
  return g;
}
const disc = (r, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .06, 28), mat); m.rotation.x = Math.PI / 2; return m; };
const flashMat = new THREE.MeshPhysicalMaterial({ color: 0xf6efdd, roughness: .25, clearcoat: 1 });

function sides(g, w, h, d, m) {
  const btn = (x, y, len) => { const b = slab(.12, len, .26, .06, .05, m); b.position.set(x, y, 0); g.add(b); };
  btn(w / 2 + .01, h * .17, 1.75); btn(-w / 2 - .01, h * .275, .55); btn(-w / 2 - .01, h * .19, 1.05); btn(-w / 2 - .01, h * .10, 1.05);
  const port = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .56, 4, 12), black); port.rotation.z = Math.PI / 2; port.scale.y = 1; port.position.set(0, -h / 2 + .09, 0); g.add(port);
}

export function pro({ w = 7.19, h = 15, d = .875, color = 0x5b1a24, screen, parts = false }) {
  const g = new THREE.Group(), body = new THREE.Group(), front = new THREE.Group();
  const m = metal(color), gb = glassBack(color), r = 1.18;
  body.add(slab(w, h, d, r, .26, m)); sides(body, w, h, d, m);
  const ph = 3.95, pl = slab(w - .34, ph, .34, 1.02, .13, m); pl.position.set(0, h / 2 - .17 - ph / 2, -d / 2 - .1); body.add(pl);
  const zb = -d / 2 - .27, cy = pl.position.y;
  for (const [x, y] of [[2.28, .93], [2.28, -.93], [.55, 0]]) { const l = lens(.86, m); l.position.set(x, cy + y, zb); body.add(l); }
  const f = disc(.3, flashMat); f.position.set(-2.45, cy + 1.05, zb); const li = disc(.3, black); li.position.set(-2.45, cy - 1.05, zb); const mi = disc(.06, black); mi.position.set(-2.45, cy + .1, zb); body.add(f, li, mi);
  const bh = h - ph - .95, bp = slab(w - .62, bh, .06, .95, .025, gb); bp.position.set(0, -h / 2 + .32 + bh / 2, -d / 2 - .012); body.add(bp);
  const bez = slab(w - .16, h - .16, .1, r - .08, .045, black), sc = face(w - .42, h - .42, r - .2, screenMat(screen));
  bez.position.z = d / 2 - .02; sc.position.z = d / 2 + .034; front.add(bez, sc);
  g.add(body, front);
  g.userData = { mats: [m, gb], w, h, d, body, front };
  if (parts) {
    const dark = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: .55, metalness: .3 });
    const batM = new THREE.MeshStandardMaterial({ color: 0x202226, roughness: .5, metalness: .55 });
    const pcb = new THREE.MeshStandardMaterial({ color: 0x1d3a33, roughness: .5, metalness: .2 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xcaa25a, roughness: .3, metalness: .9 });
    const L = [front];
    const bat = new THREE.Group(); const b1 = slab(3.7, 8.6, .36, .3, .08, batM); b1.position.set(-1.15, -1.3, 0);
    const lab = face(2.4, 3.4, .12, new THREE.MeshStandardMaterial({ color: 0x3a3d43, roughness: .7 })); lab.position.set(-1.15, -1.3, .19); 
    const ln = new THREE.MeshBasicMaterial({ color: 0x9a9da3 }); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(i % 3 ? 1.6 : .9, .07), ln); q.position.set(-1.15 - (i % 3 ? 0 : .35), -.2 - i * .42, .196); bat.add(q); }
    const tap = slab(3.1, 1.15, .34, .15, .06, steel); tap.position.set(-1.35, -6.5, 0); bat.add(b1, lab, tap);
    const brd = new THREE.Group(); const p1 = slab(2.1, 9.2, .1, .18, .03, pcb); p1.position.set(2.15, -.9, 0); const p2 = slab(5.9, 1.2, .1, .18, .03, pcb); p2.position.set(.25, 3.2, 0); brd.add(p1, p2);
    for (const [x, y, a, b, mt] of [[2.15, 1.2, 1.5, 1.5, dark], [2.15, -.8, 1.4, 1.3, steel], [2.15, -2.8, 1.5, 1.7, dark], [2.15, -4.6, 1.2, .9, steel], [-1.2, 3.2, 1.5, .8, steel], [.7, 3.2, 1, .75, dark]]) { const c = slab(a, b, .2, .08, .03, mt); c.position.set(x, y, .12); brd.add(c); }
    for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.12, .2, .08), gold); c.position.set(1.3 + (i % 2) * 1.7, 2 - i * .42, .1); brd.add(c); }
    const spk = slab(3, 1.05, .3, .2, .05, dark); spk.position.set(1.75, -6.5, 0); brd.add(spk);
    const cam = new THREE.Group(); const cb = slab(4.1, 3.3, .3, .3, .05, dark); cb.position.set(1.4, cy, 0); cam.add(cb);
    for (const [x, y] of [[2.28, .93], [2.28, -.93], [.55, 0]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .36, 36), steel); c.rotation.x = Math.PI / 2; c.position.set(x, cy + y, .12); const e = disc(.5, lensGlass); e.position.set(x, cy + y, .32); cam.add(c, e); }
    const coil = new THREE.Mesh(new THREE.TorusGeometry(1.9, .16, 8, 60), gold); coil.scale.z = .3; coil.position.set(0, -2, -.1); cam.add(coil);
    L.push(bat, brd, cam); g.add(bat, brd, cam);
    const inner = slab(w - .5, h - .5, .05, r - .25, .02, dark); inner.position.z = d / 2 - .16; body.add(inner); inner.visible = true;
    g.userData.layers = L; bat.visible = brd.visible = cam.visible = false;
  }
  return g;
}

export function classic({ w = 7.15, h = 14.67, d = .78, color, screen, cams = 'diag' }) {
  const g = new THREE.Group(), m = metal(color, .4), gb = glassBack(color), r = 1.12;
  g.add(slab(w, h, d, r, .1, m)); sides(g, w, h, d, m);
  const bp = slab(w - .14, h - .14, .06, r - .07, .025, gb); bp.position.z = -d / 2 - .012; g.add(bp);
  const cx = w / 2 - 1.95, cy = h / 2 - 1.95;
  if (cams === 'diag') {
    const pl = slab(3.2, 3.2, .16, .85, .06, gb); pl.position.set(cx, cy, -d / 2 - .08); g.add(pl);
    for (const [x, y] of [[.68, .68], [-.68, -.68]]) { const l = lens(.72, m); l.position.set(cx + x, cy + y, -d / 2 - .15); g.add(l); }
    const f = disc(.24, flashMat); f.position.set(cx - .7, cy + .75, -d / 2 - .15); g.add(f);
  } else {
    const pl = slab(1.85, 3.75, .2, .92, .07, gb); pl.position.set(cx + .55, cy - .05, -d / 2 - .1); g.add(pl);
    for (const y of [.9, -.9]) { const l = lens(.74, m); l.position.set(cx + .55, cy - .05 + y, -d / 2 - .19); g.add(l); }
    const f = disc(.24, flashMat); f.position.set(cx - 1.05, cy, -d / 2 - .02); g.add(f);
  }
  const bez = slab(w - .12, h - .12, .08, r - .06, .035, black), sc = face(w - .5, h - .5, r - .22, screenMat(screen));
  bez.position.z = d / 2 - .015; sc.position.z = d / 2 + .03; g.add(bez, sc);
  g.userData = { mats: [m, gb], w, h, d }; return g;
}

export function duo({ color = 0x263043, inner, cover }) {
  const W = 8.23, H = 11.78, T = .52, r = 1.15, s = .06;
  const g = new THREE.Group(), m = metal(color, .3), gb = glassBack(color), piv = [];
  for (const side of [-1, 1]) {
    const p = new THREE.Group(), c = new THREE.Group(); c.position.set(side * W / 2, 0, -T / 2);
    const R = side > 0 ? r : s, L = side > 0 ? s : r;
    c.add(slab(W, H, T, R, .05, m, L));
    const bez = slab(W - .02, H - .12, .05, Math.max(R - .06, .03), .02, black, Math.max(L - .06, .03)); bez.position.z = T / 2 - .005; c.add(bez);
    const t = inner.clone(); t.repeat.set(.5, 1); t.offset.set(side > 0 ? .5 : 0, 0); t.needsUpdate = true;
    const sc = face(W - .14, H - .4, Math.max(R - .2, .02), screenMat(t), Math.max(L - .2, .02)); sc.position.set(-side * .07, 0, T / 2 + .024); c.add(sc);
    p.userData.tex = t;
    if (side < 0) { // tela externa
      const b2 = slab(W - .14, H - .14, .06, .06, .02, black, r - .07); b2.position.z = -T / 2 - .01; c.add(b2);
      const cs = face(W - .5, H - .5, r - .2, screenMat(cover), .12); cs.rotation.y = Math.PI; cs.position.z = -T / 2 - .045; c.add(cs);
    } else {
      const b2 = slab(W - .14, H - .14, .06, r - .07, .02, gb, .06); b2.position.z = -T / 2 - .01; c.add(b2);
      const pl = slab(4.1, 2.1, .3, 1.04, .1, m); pl.position.set(W / 2 - 2.5, H / 2 - 1.5, -T / 2 - .15); c.add(pl);
      for (const x of [.95, -.95]) { const l = lens(.8, m); l.position.set(pl.position.x + x, pl.position.y, -T / 2 - .29); c.add(l); }
    }
    p.add(c); g.add(p); piv.push(p);
  }
  g.userData = { mats: [m, gb], w: W * 2, h: H, d: T, fold: a => { piv[0].rotation.y = a; piv[1].rotation.y = -a; } };
  return g;
}
