import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { pro, classic, duo } from './devices.js';
import { makeScreens } from './screens.js';

const C = h => new THREE.Color(h), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (x, a, b) => cl((x - a) / (b - a)), io = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3), mix = (a, b, t) => a + (b - a) * t;

// limites de cada capítulo, em telas de rolagem
export const T = { a: [0, 2.55], b: [2.55, 4.35], duo: [4.35, 6.35], fleet: [6.35, 7.95], fix: [7.95, 10] };
export const FIM = 10;
const FUNDO = [[0, '#f4eee5'], [2.35, '#f4eee5'], [2.85, '#d3e2e9'], [4.1, '#d3e2e9'], [4.6, '#131927'], [6.1, '#131927'], [6.6, '#edd9d8'], [7.7, '#edd9d8'], [8.15, '#371815'], [99, '#371815']].map(([t, c]) => [t, C(c)]);
const TINTA = [[0, '#b99f86'], [2.35, '#b99f86'], [2.85, '#6f9db3'], [4.1, '#6f9db3'], [4.6, '#3d5284'], [6.1, '#3d5284'], [6.6, '#b06f78'], [7.7, '#b06f78'], [8.15, '#7c3a31'], [99, '#7c3a31']].map(([t, c]) => [t, C(c)]);
const ramp = (tab, s, o) => { let i = 0; while (i < tab.length - 2 && s > tab[i + 1][0]) i++; return o.copy(tab[i][1]).lerp(tab[i + 1][1], io(seg(s, tab[i][0], tab[i + 1][0]))); };

function estudio(renderer) {
  const s = new THREE.Scene(); s.background = C('#5d5a58');
  const box = (x, y, z, w, h, i, c = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(0, 14, 2, 16, 10, 5); box(-13, 3, 6, 3, 20, 13); box(13, 4, 5, 2.4, 20, 11); box(6, 5, -13, 9, 7, 3); box(0, 2, 14, 12, 3, 1.6); box(0, -12, 0, 26, 26, .35); box(-9, 0, -11, 5, 12, .15); box(9, -1, 11, 6, 12, .12);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture; p.dispose(); return t;
}

const agua = {
  name: 'agua',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uT: { value: 0 }, uBg: { value: C('#fff') }, uTi: { value: C('#fff') }, uP: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uCam: { value: new THREE.Vector3() }, uEsc: { value: 0 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
  void main(){ vUv=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uEsc; uniform vec3 uBg,uTi,uCam; uniform vec4 uP[3]; varying vec4 vUv; varying vec3 vW;
  vec2 onda(vec2 p,vec2 d,float f,float s,float a){ return d*cos(dot(p,d)*f+uT*s)*a; }
  void main(){
    vec2 p=vW.xz; float dist=length(vW-uCam); float perto=exp(-max(dist-34.,0.)*.03);
    vec2 q=p+vec2(sin(p.y*.31+uT*.2),cos(p.x*.27-uT*.17))*.9;
    vec2 n=onda(q,vec2(.8,.6),.9,.9,.20)+onda(q,vec2(-.55,.83),1.5,1.2,.15)+onda(q,vec2(.2,.98),2.7,1.7,.11)+onda(q,vec2(.95,-.3),4.1,2.1,.05);
    n*=.55*perto; float brilho=0.;
    for(int i=0;i<3;i++){ vec2 d=p-uP[i].xy; float r=length(d*vec2(1.,1.35)); float a=uP[i].z*exp(-r*.13)*smoothstep(.4,3.,r);
      float w=sin(r*2.3-uT*3.4); n+=normalize(d+1e-4)*w*a*.62; brilho+=smoothstep(.72,1.,w)*a;
      float e=length(max(abs(d)-vec2(uP[i].w,.45),0.)); brilho+=uP[i].z*exp(-e*e*9.)*.8; }
    float vale=0.; for(int i=0;i<3;i++){ vec2 d=p-uP[i].xy; float r=length(d*vec2(1.,1.35)); vale+=smoothstep(.35,1.,-sin(r*2.3-uT*3.4))*uP[i].z*exp(-r*.11)*smoothstep(.4,3.,r); }
    vec3 V=normalize(uCam-vW); float fr=pow(1.-max(V.y,0.),3.);
    vec4 uv=vUv; uv.xy+=n*vec2(.034,.06)*uv.w; vec3 re=texture2DProj(tDiffuse,uv).rgb;
    vec3 base=mix(uBg,uTi,.34); float ds=distance(re,uBg);
    vec3 c=mix(base,re,max(mix(.5,.9,fr),smoothstep(.06,.4,ds)*.86));
    c+=(n.x*.55+n.y*.8)*mix(uTi,uBg,.4)*mix(.62,1.,uEsc);
    c=mix(c,uTi,clamp(vale,0.,1.)*mix(.55,.25,uEsc)*perto);
    c=mix(c,mix(uBg,vec3(1.),.75),clamp(brilho,0.,1.)*mix(.85,.32,uEsc));
    c=mix(uBg,c,perto*(1.-smoothstep(55.,150.,dist)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
};

export async function criarPalco(canvas, { canoaSrc, pinturaSrc, aoMudar }) {
  const img = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
  const [canoa, pintura] = await Promise.all([img(canoaSrc), img(pinturaSrc), document.fonts.load('600 40px "Host Grotesk"')]);
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.02;
  const S = new THREE.Scene(), bg = C('#f4eee5'), ti = C('#b99f86'); S.background = bg; S.environment = estudio(R);
  const sol = new THREE.DirectionalLight(0xffffff, 1.3); sol.position.set(-6, 14, 12); S.add(sol);
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 260);
  const tela = makeScreens(canoa, pintura);

  // rio e margens
  const rio = new Reflector(new THREE.PlaneGeometry(420, 300), { textureWidth: 512, textureHeight: 512, clipBias: .001, shader: agua, multisample: 4 });
  rio.rotation.x = -Math.PI / 2; rio.position.set(0, 0, -100); S.add(rio); const U = rio.material.uniforms;
  const morros = [[-92, 11, .16, 3, 0], [-74, 6, .3, 9, 4]].map(([z, h, k, sd, y]) => {
    const s = new THREE.Shape(); s.moveTo(-150, -2); for (let x = -150; x <= 150; x += 2) s.lineTo(x, h * (.5 + .32 * Math.sin(x * .045 + sd) + .16 * Math.sin(x * .11 + sd * 2) + .05 * Math.sin(x * .37 + sd))); s.lineTo(150, -2);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ toneMapped: false })); m.position.z = z; S.add(m); m.userData.k = k; return m;
  });

  // canoa do logo
  const ct = new THREE.Texture(canoa); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8; ct.needsUpdate = true;
  const barco = new THREE.Mesh(new THREE.PlaneGeometry(1, canoa.height / canoa.width), new THREE.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: .04, toneMapped: false })); S.add(barco);

  const A = pro({ color: 0x5b1a24, screen: tela.a });
  const B = pro({ w: 7.8, h: 16.34, color: 0xa9c4d3, screen: tela.b });
  const D = duo({ inner: tela.inner, cover: tela.cover });
  const F1 = classic({ color: 0x23344a, screen: tela.d }), F2 = classic({ color: 0xe6b7c3, screen: tela.c, cams: 'pill' }), F3 = classic({ color: 0x31443a, screen: tela.a });
  const X = pro({ color: 0xc9c9c6, screen: tela.a, parts: true });
  const todos = [A, B, D, F1, F2, F3, X]; for (const o of todos) { o.visible = false; S.add(o); }

  // gotas
  const TXT = 322, N = 90, gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .02, metalness: .1, clearcoat: 1, transparent: true, opacity: .75 }), N); gotas.frustumCulled = false; S.add(gotas);
  const gp = Array.from({ length: N }, () => ({ y: -9 })), M4 = new THREE.Matrix4(); let gi = 0;
  const pingo = (x, y, z, f) => { const g = gp[gi = (gi + 1) % N], a = Math.random() * 6.28; Object.assign(g, { x, y, z, vx: Math.cos(a) * f * .5, vz: Math.sin(a) * f * .4, vy: f * (.7 + Math.random()), s: .4 + Math.random() }); };

  let W = 1, H = 1, tall = false, alvo = 0, s = 0, t = 0, intro = 0, giro = 0, giroV = 0, visivel = true, vivo = true, ant = 0;
  const cores = { a: C('#5b1a24'), b: C('#a9c4d3'), duo: C('#263043') };
  const dono = { a: A, b: B, duo: D }, velh = new Map(todos.map(o => [o, -30]));
  function medir() {
    const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; tall = W / H < .95;
    const px = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6); R.setPixelRatio(px); R.setSize(W, H, false);
    rio.getRenderTarget().setSize(Math.round(W * px * .6), Math.round(H * px * .6));
    cam.aspect = W / H; const z = tall ? Math.max(58, 27 / (W / H)) : Math.max(44, 66 / (W / H) ); const vis = 2 * z * Math.tan(14 * Math.PI / 180);
    cam.position.set(0, tall ? 6 : 4.6, z); cam.lookAt(0, tall ? vis * .36 : 7.3, 0); cam.updateProjectionMatrix(); cam.userData.meia = vis * cam.aspect / 2; cam.userData.teto = vis * (.86 - (TXT + (W > 500 ? 40 : 0)) / H);
    // em telas baixas a canoa ficaria sobre o botão da abertura: ela passa para a direita dele
    const b = document.querySelector('.hero .bt'), u = 2 * (z - 9) * Math.tan(14 * Math.PI / 180) / H; cam.userData.barco = null;
    if (b && !tall) {
      const q = b.getBoundingClientRect(), bw = cam.userData.meia * .56, bh = bw * canoa.height / canoa.width;
      cam.updateMatrixWorld(); const topo = (1 - new THREE.Vector3(0, bh * .925, 9).project(cam).y) / 2 * H;
      if (topo < q.bottom - r.top + 10) cam.userData.barco = (q.right - r.left + 18 - W / 2) * u + bw / 2;
    }
  }
  // sobe do rio, fica, mergulha
  const ciclo = (s, [a, b], pri, ult) => { const e = pri ? 1 : out(seg(s, a - .05, a + .62)), d = ult ? 0 : io(seg(s, b - .42, b + .02)); return { e, d, on: (pri || s > a - .05) && (ult || s < b + .02) }; };
  function por(o, c, x, z, base, esc = 1, i = -1) {
    o.visible = c.on; if (!c.on) return; const h = o.userData.h * esc, meio = h / 2;
    const y = mix(-meio - 1.2, meio + base, c.e) - c.d * (h + base + 2) + Math.sin(t * .9 + x) * .12 * c.e;
    o.scale.setScalar(esc); o.position.set(x, y, z);
    const vy = y - velh.get(o); velh.set(o, y); const cruza = y - meio < .6 && y + meio > -.4, v = Math.min(Math.abs(vy) * 5, 1);
    if (i >= 0) { const f = U.uP.value[i]; f.x = x; f.y = z; f.z += ((cruza ? .35 + v * .65 : .16) - f.z) * .06; f.w = o.userData.w * esc * .42 * (cruza ? 1 : 0.02) + (cruza ? 0 : -9); }
    if (cruza && v > .25) for (let k = 0; k < 2; k++) pingo(x + (Math.random() - .5) * o.userData.w * esc, .1, z + .6, 1 + v * 3.4);
    if (vy > .01 && y - meio > 0 && y - meio < 4) pingo(x + (Math.random() - .5) * o.userData.w * esc * .8, y - meio, z, .1);
  }
  function quadro(ms) {
    if (!vivo) return; requestAnimationFrame(quadro); if (!visivel) { ant = ms; return; }
    const dt = Math.min((ms - ant) / 1000 || .016, .05); ant = ms; passo(dt);
  }
  function passo(dt) {
    t += dt; s += (alvo - s) * (1 - Math.exp(-dt * 7)); intro = Math.min(1, intro + dt / 2.6);
    giroV *= .93; giro += giroV; if (!arr) giro *= .955;
    ramp(FUNDO, s, bg); ramp(TINTA, s, ti); U.uBg.value.copy(bg); U.uTi.value.copy(ti); U.uT.value = t; U.uCam.value.copy(cam.position); U.uEsc.value = 1 - cl(bg.r * 1.6);
    for (const m of morros) m.material.color.copy(bg).lerp(ti, m.userData.k);
    for (const f of U.uP.value) if (f.z > 0) f.z *= .985;
    const m = cam.userData.meia, L = tall ? 0 : m * .43, idle = Math.sin(t * .5) * .05;
    const k = tall ? Math.min(1, m / 6.6) : 1, cabe = h => tall ? Math.min(k, (cam.userData.teto - 1.5) / h) : k;

    // 18 Pro: abre a página, vira de costas
    let c = ciclo(s, T.a, true); const ie = out(intro); c.e = ie;
    const v1 = io(seg(s, .55, 1.35)), v2 = io(seg(s, 1.45, 2.0));
    por(A, c, L * mix(.9, 1, v1), tall ? 0 : mix(6, 0, v1), mix(-1.9, 1, v1), mix(tall ? Math.min(k, (cam.userData.teto + 1.1) / 15) : 1, cabe(15), v1), 0);
    A.rotation.set(mix(.0, .06, v1), mix(mix(1.5, -.42, ie), Math.PI + .5, v1) - v2 * .85 + idle + giro, mix(.05, -.06, v1));
    // canoa: chega com o aparelho e segue viagem rio abaixo
    const bw = tall ? m * 1.02 : m * .56, bx = tall ? mix(m * 1.9, -m * .37, ie) : mix(m * .5, cam.userData.barco ?? -m * .46, ie);
    barco.visible = s < 2.5; barco.scale.set(bw, bw, 1); const bh = bw * canoa.height / canoa.width;
    barco.position.set(bx - io(seg(s, .05, 1.6)) * m * 2.4, bh * .5 - bh * .075 + Math.sin(t * 1.1) * .09, tall ? 5.5 : 9); barco.rotation.z = Math.sin(t * .8) * .014;
    // 18 Pro Max
    c = ciclo(s, T.b); const w1 = io(seg(s, 2.6, 3.4)), w2 = io(seg(s, 3.4, 4.0));
    por(B, c, -L, 0, 1, cabe(16.34) * (tall ? 1 : .96), 1); B.rotation.set(.04, mix(Math.PI * 2.0, Math.PI + .55, w1) - w2 * 1.0 + idle + giro, .05);
    // Duo: sobe fechado e abre
    c = ciclo(s, T.duo); const ab = io(seg(s, 4.95, 5.65)); const dk = tall ? Math.min(1, m / 9.2, (cam.userData.teto - 2.6) / 11.78) : Math.min(1.08, m / 15);
    por(D, c, L * .92, 0, tall ? 2.6 : 2.2, mix(dk * 1.12, dk, ab), 2); D.userData.fold(mix(Math.PI / 2, .16, ab)); D.rotation.set(.05, mix(Math.PI / 2 - .3, -.22, ab) + idle + giro + (1 - c.e) * 1.2, 0);
    // seminovos
    [[F1, -1, 0, 2.7], [F2, 0, .1, -.42], [F3, 1, .2, 3.55]].forEach(([o, i, at, ry], j) => { c = ciclo(s, [T.fleet[0] + at, T.fleet[1] - (.2 - at) * .5]); const ek = tall ? k * .6 : .74; por(o, c, -L * .92 + i * 6.7 * ek * (tall ? .93 : 1), i ? -2.2 : 1.5, 1.2 + (i ? 1 : 0), ek, j); o.rotation.set(.03, ry + io(seg(s, 6.5 + at, 7.5)) * (i ? .35 * i : .5) + idle + giro, i * -.04); });
    // assistência: desmonta
    c = ciclo(s, T.fix, false, true); const ex = io(seg(s, 8.55, 9.45));
    por(X, c, L * .9, 0, 1.6, tall ? Math.min(k * .74, cabe(15)) : .88, 0); X.rotation.set(mix(.04, .16, ex), mix(-.35, -1.1, ex) + idle * .6 + giro, mix(0, .05, ex));
    X.userData.layers.forEach((l, i) => { l.visible = i === 0 || ex > .004; l.position.z = [7.2, 3.7, .8, -1.5][i] * ex * (tall ? .72 : 1); }); X.userData.body.position.z = -5 * ex * (tall ? .72 : 1);

    for (let i = 0; i < N; i++) { const g = gp[i]; if (g.y > -1) { g.vy -= dt * 13; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; } M4.makeScale(g.s || 0, g.s || 0, g.s || 0); M4.setPosition(g.x || 0, g.y > -1 ? g.y : -9, g.z || 0); gotas.setMatrixAt(i, M4); } gotas.instanceMatrix.needsUpdate = true;
    for (const id in cores) for (const mt of dono[id].userData.mats) mt.color.lerp(cores[id], .09);
    R.render(S, cam);
  }
  let arr = null;
  canvas.parentElement.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; arr = e.clientX; });
  addEventListener('pointermove', e => { if (arr === null) return; giroV = (e.clientX - arr) * .0045; arr = e.clientX; });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => arr = null);
  medir(); addEventListener('resize', medir);
  new IntersectionObserver(([e]) => visivel = e.isIntersecting).observe(canvas);
  setInterval(() => { for (const n in tela) tela[n].redraw(); D.children.forEach(p => p.userData.tex.needsUpdate = true); }, 30000);
  const api = {
    rolar: v => { alvo = v; }, cor: (id, h) => cores[id].set(h), iniciar: () => requestAnimationFrame(quadro),
    foto: (v, n = 50) => { vivo = false; alvo = s = v; intro = 1; for (let i = 0; i < n; i++) { if (i < n - 1) { const r = R.render; R.render = () => { }; passo(.033); R.render = r; } else passo(.033); } }, info: () => R.info.render
  };
  return api;
}
