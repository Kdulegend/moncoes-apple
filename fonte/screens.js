import * as THREE from 'three';
const F = '"Host Grotesk",system-ui,sans-serif';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const now = () => new Date();
const hora = () => now().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dia = () => { const s = now().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
const rio = (x, w, y0, y1, n, cor, amp, lw) => { x.strokeStyle = cor; x.lineWidth = lw; for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * i / (n - 1); x.beginPath(); for (let a = -10; a <= w + 10; a += 8) { const v = y + Math.sin(a * .012 + i * .55) * amp * (1 + i * .06) + Math.sin(a * .027 - i * .3) * amp * .35; a < 0 ? x.moveTo(a, v) : x.lineTo(a, v); } x.stroke(); } };
function lock(x, w, h, cor, k = 1) {
  x.textAlign = 'center'; x.fillStyle = cor; x.font = `600 ${34 * k}px ${F}`; x.fillText(dia(), w / 2, 168 * k);
  x.font = `600 ${184 * k}px ${F}`; x.fillText(hora(), w / 2, 330 * k);
  x.fillStyle = cor; x.beginPath(); x.roundRect(w / 2 - 105 * k, h - 26 * k, 210 * k, 8 * k, 4 * k); x.fill();
}
const ilha = (x, w) => { x.fillStyle = '#000'; x.beginPath(); x.roundRect(w / 2 - 88, 30, 176, 50, 25); x.fill(); };
export function makeScreens(canoa, pintura) {
  const W = 660, H = 1420, S = {};
  const mk = (w, h, draw) => { const c = cv(w, h), t = tex(c), d = () => { draw(c.getContext('2d'), w, h); t.needsUpdate = true; }; d(); return Object.assign(t, { redraw: d }); };
  const canoe = (x, w, y, cw) => { const ch = cw * canoa.height / canoa.width; x.drawImage(canoa, (w - cw) / 2, y - ch, cw, ch); };
  S.a = mk(W, H, (x, w, h) => { x.fillStyle = '#f1e4d3'; x.fillRect(0, 0, w, h); x.fillStyle = '#5b1a24'; x.beginPath(); x.arc(w / 2, 900, 235, 0, 7); x.fill(); x.fillStyle = '#e4d0b8'; x.fillRect(0, 1010, w, h); canoe(x, w, 1035, 560); x.fillStyle = '#e4d0b8'; x.fillRect(0, 1018, w, 30); rio(x, w, 1030, h - 60, 15, '#7a3a33', 7, 2.4); lock(x, w, h, '#3a1713'); ilha(x, w); });
  S.b = mk(W, H, (x, w, h) => { x.fillStyle = '#12303f'; x.fillRect(0, 0, w, h); rio(x, w, 520, h + 20, 34, '#9cc6d8', 26, 3); lock(x, w, h, '#eaf6fb'); ilha(x, w); });
  S.c = mk(W, H, (x, w, h) => { x.fillStyle = '#efc9c4'; x.fillRect(0, 0, w, h); rio(x, w, 600, h, 22, '#8d3a44', 30, 5); lock(x, w, h, '#4a1720'); ilha(x, w); });
  S.d = mk(W, H, (x, w, h) => { x.fillStyle = '#1d1a19'; x.fillRect(0, 0, w, h); rio(x, w, 560, h, 26, '#d8a24a', 20, 3); lock(x, w, h, '#fff3df'); ilha(x, w); });
  S.cover = mk(900, 1300, (x, w, h) => { x.fillStyle = '#0f1626'; x.fillRect(0, 0, w, h); rio(x, w, 640, h, 26, '#8fa3cf', 24, 3); lock(x, w, h, '#e9eeff', 1.15); x.fillStyle = '#000'; x.beginPath(); x.arc(w - 74, 74, 26, 0, 7); x.fill(); });
  S.inner = mk(1640, 1170, (x, w, h) => { const s = Math.max(w / pintura.width, h / pintura.height); x.drawImage(pintura, (w - pintura.width * s) / 2, (h - pintura.height * s) / 2, pintura.width * s, pintura.height * s); x.fillStyle = '#2e1512'; x.textAlign = 'left'; x.font = `600 150px ${F}`; x.fillText(hora(), 70, 212); x.font = `600 34px ${F}`; x.fillText(dia(), 78, 76); });
  return S;
}
