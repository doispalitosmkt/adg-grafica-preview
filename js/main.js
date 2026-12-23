// Número que recebe os pedidos (DDI + DDD + número)
const WHATSAPP = '551151270511';

const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { gsap, ScrollTrigger, lottie } = window;
gsap.registerPlugin(ScrollTrigger);
if (!calmo) document.documentElement.classList.add('anima');

const temWebGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
// Liga e desliga animações conforme aparecem na tela
const aoVer = (el, fn, margem = '0px') => new IntersectionObserver(es => fn(es[es.length - 1].isIntersecting), { rootMargin: margem }).observe(el);

/* ---------- Marca digitada: circula por todo o site ---------- */
const campo = $('.campo'), entrada = $('#marca'), eco = $('.eco-marca'), empresa = $('[name=empresa]');
const DEMO = ['sua marca', 'seu evento', 'sua loja', 'seu delivery'];
let marca = DEMO[0], objetos, lupa, espera, heroVisivel = true, empresaEditada = false;

function imprimirTudo(n) { marca = n; objetos?.imprimir(n); }
entrada.addEventListener('input', () => {
  const v = entrada.value.trim();
  campo.dataset.valor = entrada.value || DEMO[0];
  entrada.placeholder = DEMO[0];
  clearTimeout(espera);
  espera = setTimeout(() => {
    imprimirTudo(v || DEMO[0]);
    lupa?.nome(v || DEMO[0]);
    eco.textContent = v || DEMO[0];
    if (!empresaEditada) empresa.value = v;
  }, 90);
});
entrada.addEventListener('keydown', e => { if (e.key === 'Enter') entrada.blur(); });
empresa.addEventListener('input', () => { empresaEditada = true; });

// Enquanto ninguém digita, o título se demonstra sozinho
const pausa = ms => new Promise(r => setTimeout(r, ms));
(async function demonstrar() {
  if (calmo) return;
  const mostra = t => { entrada.placeholder = t; campo.dataset.valor = t || ' '; };
  const parar = () => entrada.value || document.activeElement === entrada;
  await pausa(3800);
  for (let i = 1; ; i++) {
    if (parar() || !heroVisivel) { if (!entrada.value) mostra(DEMO[0]); await pausa(1200); i = 0; if (!entrada.value && marca !== DEMO[0]) imprimirTudo(DEMO[0]); continue; }
    const de = entrada.placeholder, para = DEMO[i % DEMO.length];
    for (let k = de.length; k >= 0 && !parar(); k--) { mostra(de.slice(0, k)); await pausa(32); }
    for (let k = 1; k <= para.length && !parar(); k++) { mostra(para.slice(0, k)); await pausa(62); }
    if (parar()) continue;
    imprimirTudo(para);
    await pausa(2600);
  }
})();

/* ---------- Tema do topo ---------- */
const area = $('.palco-area'), topo = $('.topo');
const secoes = $$('main > section, .rodape');
const pinta = t => { topo.dataset.tema = t; };
const artigos = $$('.servicos article');
let indice = -2;
function acompanhar() {
  const meio = innerHeight * 0.5;
  let i = -1;
  artigos.forEach((a, n) => { if (a.getBoundingClientRect().top < meio) i = n; });
  if (i !== indice) {
    indice = i;
    area.dataset.tema = i < 0 ? 'laranja' : artigos[i].dataset.tema;
    objetos?.focar(i);
  }
  const linha = 50;
  const s = secoes.find(e => { const b = e.getBoundingClientRect(); return b.top <= linha && b.bottom > linha; });
  pinta(s ? s.dataset.tema : area.dataset.tema);
}
let ultimo = scrollY, pedido = false;
addEventListener('scroll', () => {
  if (Math.abs(scrollY - ultimo) > 6) { topo.classList.toggle('oculto', scrollY > ultimo && scrollY > innerHeight * 0.6); ultimo = scrollY; }
  if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; acompanhar(); }); }
}, { passive: true });
addEventListener('resize', acompanhar);
acompanhar();
aoVer($('.hero'), v => { heroVisivel = v; });

/* ---------- Palco 3D ---------- */
const fontes = Promise.all([document.fonts.load('850 100px Montserrat'), document.fonts.load('700 20px Inter')]).catch(() => {});
if (temWebGL) {
  Promise.all([import('./objetos.js'), fontes]).then(([m]) => {
    objetos = m.criarObjetos($('#objetos'), { calmo });
    objetos.imprimir(marca);
    objetos.focar(indice);
    objetos.entrar();
    aoVer(area, v => objetos.ligar(v));
  }).catch(e => console.error('Palco 3D indisponível:', e));
}

/* ---------- Lotties ---------- */
const anim = {};
function carregar(el, opc = {}) {
  return lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, path: `assets/lottie/${el.dataset.lottie}.json`, rendererSettings: { progressiveLoad: true }, ...opc });
}
for (const n of ['canivete', 'semente']) {
  const el = $(`[data-lottie=${n}]`), a = anim[n] = carregar(el);
  a.addEventListener('DOMLoaded', () => {
    const fim = a.totalFrames - 1;
    if (calmo) return a.goToAndStop(fim, true);
    const p = { f: 0 };
    gsap.to(p, {
      f: fim, ease: 'none', onUpdate: () => a.goToAndStop(p.f, true),
      scrollTrigger: n === 'canivete'
        ? { trigger: '.canivete', start: 'top 45%', end: 'bottom bottom-=20%', scrub: 0.6 }
        : { trigger: '.semente', start: 'top 60%', end: 'bottom 95%', scrub: 0.8 },
    });
  });
}
const carimbo = carregar($('.carimbo')), carimboOS = carregar($('.os-carimbo'));
const bater = a => (calmo ? a.goToAndStop(a.totalFrames - 1, true) : a.goToAndPlay(0, true));

/* ---------- Lupa ---------- */
Promise.all([import('./lupa.js'), fontes]).then(([m]) => {
  const itens = $$('.erros li'), ok = $('.triagem-ok');
  lupa = m.criarLupa($('#prova'), {
    calmo,
    aoAchar(i, todos) {
      itens[i].classList.add('achado');
      if (todos) setTimeout(() => {
        lupa.aprovar();
        bater(carimbo);
        ok.textContent = 'Arquivo corrigido e aprovado. Agora sim, pode imprimir.';
      }, calmo ? 0 : 1300);
      ScrollTrigger.refresh();
    },
  });
  if (entrada.value.trim()) lupa.nome(entrada.value.trim());
  itens.forEach((li, i) => $('button', li).addEventListener('click', () => lupa.mostrar(i)));
  aoVer($('.prova'), v => lupa.ligar(v));
});

/* ---------- Bobina ---------- */
if (temWebGL && !calmo) {
  const sec = $('.bobina'), itens = $$('.trabalhos li');
  sec.classList.add('em-3d');
  let bob, ativo = -1;
  const marcar = v => {
    const n = Math.max(0, Math.min(itens.length - 1, Math.round(v)));
    if (n === ativo) return; ativo = n;
    itens.forEach((li, i) => { li.classList.toggle('ativo', i === n); li.classList.toggle('passou', i < n); });
  };
  marcar(0);
  const st = ScrollTrigger.create({
    trigger: sec, start: 'top 60%', end: 'bottom bottom',
    onUpdate: s => { const v = -1.4 + s.progress * (itens.length + 0.4); bob?.ir(v); marcar(v); },
  });
  new IntersectionObserver((es, o) => {
    if (!es.some(e => e.isIntersecting)) return;
    o.disconnect();
    import('./bobina.js').then(m => {
      bob = m.criarBobina($('#bobina'), $$('.trabalhos img'));
      bob.pular(-1.4 + st.progress * (itens.length + 0.4));
      aoVer(sec, v => bob.ligar(v));
    }).catch(e => { console.error('Bobina 3D indisponível:', e); st.kill(); sec.classList.remove('em-3d'); ScrollTrigger.refresh(); });
  }, { rootMargin: '1200px' }).observe(sec);
}

/* ---------- Adesivos ---------- */
{
  let z = 1;
  $$('.adesivos li').forEach((li, i) => {
    const giro = [-6, 4, -2, 7, -4, 3, -8, 5][i % 8];
    li.style.setProperty('--r', giro + 'deg');
    li.style.setProperty('--y', [6, -10, 12, -4, 0, 10, -8][i % 7] + 'px');
    let x = 0, y = parseFloat(li.style.getPropertyValue('--y')), px, py;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      li.addEventListener('pointerdown', e => { li.setPointerCapture(e.pointerId); px = e.clientX - x; py = e.clientY - y; li.classList.add('pego'); li.style.zIndex = ++z; e.preventDefault(); });
      li.addEventListener('pointermove', e => {
        if (!li.classList.contains('pego')) return;
        x = e.clientX - px; y = e.clientY - py;
        li.style.setProperty('--x', x + 'px'); li.style.setProperty('--y', y + 'px');
      });
      const solta = () => { if (!li.classList.contains('pego')) return; li.classList.remove('pego'); li.style.setProperty('--r', (Math.random() * 16 - 8).toFixed(1) + 'deg'); };
      li.addEventListener('pointerup', solta); li.addEventListener('pointercancel', solta);
    }
  });
  if (!calmo) gsap.from('.adesivos li', { scale: 1.7, opacity: 0, duration: 0.45, ease: 'power3.in', stagger: { each: 0.055, from: 'random' }, clearProps: 'scale,opacity,transform', scrollTrigger: { trigger: '.adesivos', start: 'top 78%' } });
}

/* ---------- Ordem de serviço ---------- */
if (!calmo) gsap.from('.os', { yPercent: -92, duration: 1.8, ease: 'steps(14)', scrollTrigger: { trigger: '.impressora', start: 'top 72%' } });
$$('[data-pedido]').forEach(a => a.addEventListener('click', () => { const c = $(`[name=item][value="${a.dataset.pedido}"]`); if (c) c.checked = true; }));
{
  const os = $('#os'), nome = os.elements.nome, erro = $('#erro-nome'), status = $('.os-status');
  const invalido = v => { nome.toggleAttribute('aria-invalid', v); if (v) nome.setAttribute('aria-invalid', 'true'); erro.hidden = !v; };
  nome.addEventListener('input', () => invalido(false));
  os.addEventListener('submit', e => {
    e.preventDefault();
    if (!nome.value.trim()) { invalido(true); nome.focus(); return; }
    const d = new FormData(os), itens = d.getAll('item');
    const msg = ['Olá! Quero um orçamento.', '', `Nome: ${d.get('nome').trim()}`,
      d.get('empresa').trim() && `Marca: ${d.get('empresa').trim()}`,
      itens.length && `Quero imprimir: ${itens.join(', ')}`,
      d.get('detalhes').trim() && `Detalhes: ${d.get('detalhes').trim()}`].filter(v => v !== false && v !== undefined && v !== 0).filter((v, i) => v || i === 1).join('\n');
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    bater(carimboOS);
    status.innerHTML = 'Ordem pronta. Se o WhatsApp não abriu, <a target="_blank" rel="noopener">toque aqui</a>.';
    $('a', status).href = url;
    window.open(url, '_blank', 'noopener');
  });
}

addEventListener('load', () => ScrollTrigger.refresh());
