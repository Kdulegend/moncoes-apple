import Lenis from 'lenis';
import { criarPalco, FIM } from './stage.js';
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const FONE = '5515997777926', zap = m => `https://wa.me/${FONE}?text=${encodeURIComponent(m)}`;
const raiz = document.documentElement, palco = $('#palco'), caps = $$('.cap', palco);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-zap]').forEach(a => { a.href = zap(a.dataset.zap); a.target = '_blank'; a.rel = 'noopener'; });

const tom = () => { const y = 36, d = $$('section[data-tom],article[data-tom],footer[data-tom]').reverse().find(e => { const r = e.getBoundingClientRect(); return r.top <= y && r.bottom > y; }); raiz.dataset.tom = d ? d.dataset.tom : 'claro'; };
let P = null, api = window.__p = {};
function rolagem() {
  if (raiz.classList.contains('vivo')) {
    const tot = palco.offsetHeight - innerHeight, s = Math.min(Math.max(scrollY - palco.offsetTop, 0) / tot, 1) * FIM; P && P.rolar(s);
    let at = null;
    for (const c of caps) { const [a, b] = c.dataset.t.split(',').map(Number), on = s >= a && s < b; c.classList.toggle('on', on); c.inert = !on; if (on) at = c; }
    if (at) palco.dataset.tom = at.dataset.cor;
  }
  tom();
}
const estatico = () => { raiz.classList.remove('vivo'); raiz.classList.add('parado'); caps.forEach(c => { c.inert = false; c.dataset.tom = c.dataset.cor; }); palco.removeAttribute('data-tom'); tom(); };

const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (calmo || !gl) estatico(); else {
  raiz.classList.add('vivo');
  const lenis = new Lenis({ lerp: .11, anchors: true }); const lp = t => { lenis.raf(t); requestAnimationFrame(lp); }; requestAnimationFrame(lp); api.lenis = lenis;
  const peq = innerWidth < 700;
  criarPalco($('#rio'), { canoaSrc: 'img/canoa.webp', pinturaSrc: 'img/partida.webp' }).then(p => { P = api.palco = p; rolagem(); if (!api.pausa) p.iniciar(); raiz.classList.add('pronto'); }).catch(e => { console.error(e); estatico(); });
}
let yAnt = scrollY;
addEventListener('scroll', () => {
  rolagem(); const y = scrollY, baixo = y > palco.offsetTop + palco.offsetHeight - 80;
  if (!baixo) raiz.dataset.nav = 'livre'; else if (y > yAnt + 3) raiz.dataset.nav = 'fora'; else if (y < yAnt - 3) raiz.dataset.nav = 'solida';
  yAnt = y;
}, { passive: true }); addEventListener('resize', rolagem); rolagem();

// cores dos aparelhos
$$('.cores').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
  $('.nome-cor', g.parentElement).textContent = b.dataset.nome; P && P.cor(g.dataset.id, b.dataset.cor);
  const a = $('[data-modelo]', g.parentElement); a.href = zap(`Olá! Vi no site o ${a.dataset.modelo} na cor ${b.dataset.nome.toLowerCase()}. Vocês têm disponível?`);
}));

// entradas
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('viu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.sobe').forEach(e => io.observe(e));

// pedido
const f = $('#pedido form'), bal = $('#balao'), hora = $('#hora'), env = $('#enviar');
const modelos = $('#modelo'), rot = { novo: 'Qual modelo?', seminovo: 'Qual modelo?', acessorio: 'Para qual iPhone?', assistencia: 'Qual é o aparelho?' };
function pedido(anima) {
  const q = f.elements.quero.value; for (const x of $$('[data-se]', f)) { const on = x.dataset.se.split(' ').includes(q); x.hidden = !on; x.disabled = !on; }
  const d = new FormData(f), m = d.get('modelo'), n = (d.get('nome') || '').trim(), tr = d.get('troca'), df = d.get('defeito'), ac = d.get('acessorio');
  $('#q-modelo').textContent = rot[q];
  const mm = m === 'Ainda não sei' ? '' : m; let t = 'Olá, Monções Apple! ' + (n ? `Meu nome é ${n}. ` : '');
  if (q === 'novo') t += mm ? `Quero saber o preço do ${mm} novo` : 'Quero um iPhone novo e preciso de ajuda para escolher';
  if (q === 'seminovo') t += mm ? `Vocês têm ${mm} seminovo` : 'Quero ver os iPhones seminovos disponíveis';
  if (q === 'acessorio') t += `Procuro ${ac}${mm ? ` para ${mm}` : ''}`;
  if (q === 'assistencia') t += `${mm ? `Meu ${mm}` : 'Meu iPhone'} ${df}. Podem me passar um orçamento`;
  if (q === 'novo' || q === 'seminovo') t += tr ? ' e tenho um aparelho para dar na troca' : '';
  t += (q === 'seminovo' && mm) || q === 'assistencia' ? '?' : '.';
  bal.textContent = t; env.href = zap(t);
  if (anima && !calmo) bal.parentElement.animate([{ transform: 'translateY(10px) scale(.97)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
f.addEventListener('input', e => pedido(e.target.type !== 'text')); f.addEventListener('submit', e => { e.preventDefault(); env.click(); }); pedido();
const rel = () => hora.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); rel(); setInterval(rel, 15000);
