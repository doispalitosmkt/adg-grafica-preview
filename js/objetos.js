// Palco 3D do hero e dos serviços: seis produtos impressos com a marca do visitante.
import * as T from '../vendor/three.min.js';

const INK = '#110B0C', OR = '#F37720', PAPER = '#F8F5F2', KRAFT = '#D2A679';
const FONTE = 'Montserrat, Arial, sans-serif';

export function criarObjetos(canvas, { calmo }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  const cena = new T.Scene();
  const pm = new T.PMREMGenerator(r);
  cena.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.26;
  const cam = new T.PerspectiveCamera(28, 1, 0.1, 60);
  const sol = new T.DirectionalLight('#fff', 2.0);
  sol.position.set(-5, 9, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -4, near: 1, far: 30 });
  sol.shadow.radius = 5;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  cena.add(sol, new T.HemisphereLight('#fff', '#d9b89c', 0.75));
  const raiz = new T.Group();
  cena.add(raiz);
  const chao = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#2a0d00', opacity: 0.28 }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = true;
  raiz.add(chao);

  /* ---- texturas impressas ---- */
  const telas = [];
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  function impresso(w, h, desenhar) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = aniso;
    telas.push(nome => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); desenhar(x, nome, w, h); t.needsUpdate = true; });
    return t;
  }
  // Escreve o nome no maior corpo que couber na largura/altura dadas
  function nomeEm(x, nome, cx, cy, larg, alt, cor, alinhar = 'center') {
    x.font = `850 100px ${FONTE}`;
    x.letterSpacing = '-4px';
    const m = x.measureText(nome);
    const s = Math.min(larg / Math.max(m.width, 1), alt / 100);
    x.save();
    x.translate(cx, cy);
    x.scale(s, s);
    x.fillStyle = cor;
    x.textAlign = alinhar;
    x.textBaseline = 'middle';
    x.fillText(nome, 0, 4);
    x.restore();
  }
  const base = (x, w, h, c) => { x.fillStyle = c; x.fillRect(0, 0, w, h); };
  const disco = (x, cx, cy, rr, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, rr, 0, 7); x.fill(); };
  function listras(x, x0, y0, w, h, c, passo = 40) {
    x.save(); x.beginPath(); x.rect(x0, y0, w, h); x.clip();
    x.strokeStyle = c; x.lineWidth = passo * 0.45;
    for (let i = -h; i < w + h; i += passo) { x.beginPath(); x.moveTo(x0 + i, y0 + h + 10); x.lineTo(x0 + i + h * 0.6, y0 - 10); x.stroke(); }
    x.restore();
  }

  const mat = (o) => new T.MeshStandardMaterial({ roughness: 0.78, ...o });
  const malha = (g, m) => { const k = new T.Mesh(g, m); k.castShadow = k.receiveShadow = true; return k; };
  const grupos = {};
  const novo = n => { const g = new T.Group(); g.visible = false; g.userData.abre = 0.3; raiz.add(g); grupos[n] = g; return g; };

  /* Cartões */
  {
    const g = novo('cartoes');
    const borda = [PAPER, OR, PAPER, INK].map(c => mat({ color: c }));
    for (let i = 0; i < 13; i++) {
      const c = malha(new T.BoxGeometry(2, 0.05, 1.12), borda[i % 4]);
      c.position.y = 0.025 + i * 0.054;
      c.rotation.y = Math.sin(i * 2.3) * 0.07 + 0.12;
      g.add(c);
    }
    const f1 = impresso(900, 510, (x, n, w, h) => { base(x, w, h, INK); disco(x, w - 90, h - 90, 38, OR); nomeEm(x, n, 70, 215, w - 140, 190, PAPER, 'left'); x.fillStyle = OR; x.fillRect(74, 350, 210, 14); });
    const f2 = impresso(900, 510, (x, n, w, h) => { base(x, w, h, PAPER); listras(x, w * 0.66, 0, w * 0.34, h, OR, 58); nomeEm(x, n, 60, 150, w * 0.55, 110, INK, 'left'); x.fillStyle = '#b8aea8'; x.fillRect(64, 330, 300, 14); x.fillRect(64, 366, 220, 14); });
    const card = (t, lado) => malha(new T.BoxGeometry(2, 1.13, 0.035), [lado, lado, lado, lado, mat({ map: t, roughness: 0.42 }), lado]);
    const a = card(f2, borda[0]); a.position.set(-0.18, 1.75, -0.25); a.rotation.set(-0.12, 0.25, 0.2);
    const b = card(f1, borda[1]); b.position.set(0.18, 1.3, 0.35); b.rotation.set(-0.14, -0.12, -0.1);
    g.add(a, b);
    g.userData.anda = t => { a.position.y = 1.78 + Math.sin(t * 1.1) * 0.06; b.position.y = 1.3 + Math.sin(t * 1.1 + 1.4) * 0.06; };
    g.userData.alt = 2.4;
  }
  /* Wind banner */
  let velaPos, velaBase, velaGeo;
  {
    const g = novo('banner');
    const H = 4.7, W = 1.25;
    const mastro = v => (v < 0.62 ? 0 : 0.98 * Math.pow((v - 0.62) / 0.38, 2.3));
    velaGeo = new T.PlaneGeometry(1, 1, 14, 48);
    velaPos = velaGeo.attributes.position;
    const uv = velaGeo.attributes.uv;
    for (let i = 0; i < velaPos.count; i++) {
      const u = uv.getX(i), v = uv.getY(i), px = mastro(v);
      const x = px + (W - px) * u, y = 0.55 + H * v - Math.pow(u, 2) * 0.3 * Math.max(0, v - 0.6);
      velaPos.setXYZ(i, x, y, 0);
      uv.setXY(i, x / W, v);
    }
    velaBase = velaPos.array.slice();
    const t = impresso(420, 1580, (x, n, w, h) => {
      base(x, w, h, INK);
      base(x, w, 0, INK);
      x.fillStyle = OR; x.fillRect(0, h * 0.8, w, h * 0.2);
      listras(x, 0, h * 0.76, w, h * 0.045, PAPER, 46);
      x.save(); x.translate(w * 0.53, h * 0.47); x.rotate(-Math.PI / 2); nomeEm(x, n, 0, 0, h * 0.5, 300, PAPER); x.restore();
      disco(x, w * 0.5, h * 0.9, 74, INK); disco(x, w * 0.5, h * 0.9, 34, OR);
    });
    const vela = malha(velaGeo, mat({ map: t, side: T.DoubleSide, roughness: 0.8 }));
    g.add(vela);
    const pts = [new T.Vector3(0, 0, 0)];
    for (let i = 0; i <= 20; i++) { const v = i / 20; pts.push(new T.Vector3(mastro(v) - 0.03, 0.55 + H * v, 0)); }
    g.add(malha(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.035, 8), mat({ color: '#d8d2cd', metalness: 0.7, roughness: 0.3 })));
    const pe = malha(new T.CylinderGeometry(0.5, 0.58, 0.16, 40), mat({ color: '#2a2223' })); pe.position.y = 0.08; g.add(pe);
    g.userData.anda = t => {
      for (let i = 0; i < velaPos.count; i++) {
        const x = velaBase[i * 3], y = velaBase[i * 3 + 1];
        velaPos.setZ(i, Math.sin(t * 2.2 - x * 2.6 + y * 0.9) * 0.1 * x);
      }
      velaPos.needsUpdate = true; velaGeo.computeVertexNormals();
    };
    g.userData.alt = 5.25;
    g.userData.cx = 0.55;
  }
  /* Totem */
  {
    const g = novo('totem');
    const t = impresso(1400, 1100, (x, n, w, h) => {
      base(x, w, h, PAPER);
      x.fillStyle = OR; x.fillRect(0, h * 0.66, w, h * 0.34);
      disco(x, w * 0.5, h * 0.66, 190, INK);
      disco(x, w * 0.5, h * 0.66, 92, OR);
      nomeEm(x, n, w * 0.5, h * 0.24, w * 0.34, 170, INK);
      x.fillStyle = INK; x.fillRect(w * 0.42, h * 0.36, w * 0.16, 12);
    });
    const corpo = malha(new T.CylinderGeometry(1, 1, 3.5, 72, 1, true), mat({ map: t, roughness: 0.5 }));
    corpo.rotation.y = Math.PI; corpo.scale.set(0.82, 1, 0.42); corpo.position.y = 1.79;
    const tampa = malha(new T.CylinderGeometry(1, 1, 0.04, 72), mat({ color: '#e6dfd9' })); tampa.scale.set(0.82, 1, 0.42); tampa.position.y = 3.55;
    const pe = malha(new T.CylinderGeometry(1, 1, 0.06, 72), mat({ color: INK })); pe.scale.set(0.9, 1, 0.5); pe.position.y = 0.03;
    g.add(corpo, tampa, pe);
    g.userData.alt = 3.6;
  }
  /* Ecobag + garrafa */
  {
    const g = novo('sacola');
    const t = impresso(860, 920, (x, n, w, h) => {
      base(x, w, h, '#EFE4D2');
      x.fillStyle = 'rgba(150,120,80,.1)';
      for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 2, h);
      for (let i = 0; i < h; i += 6) x.fillRect(0, i, w, 2);
      nomeEm(x, n, w / 2, h * 0.3, w * 0.76, 230, INK);
      nomeEm(x, n, w / 2, h * 0.5, w * 0.76, 230, OR);
      nomeEm(x, n, w / 2, h * 0.7, w * 0.76, 230, INK);
    });
    const pano = mat({ map: t, roughness: 0.95 });
    const lado = z => {
      const q = new T.PlaneGeometry(1.9, 2.05, 22, 22), p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / 0.95, v = p.getY(i) / 1.025;
        const b = (1 - u ** 4) * (1 - Math.max(0, -v) ** 5) * (1 - 0.55 * Math.max(0, v));
        p.setXYZ(i, p.getX(i) * (1 + 0.035 * (1 - v) / 2), p.getY(i) + 1.03, 0.2 * b + 0.018 * Math.sin(u * 7 + v * 4) * b);
      }
      q.computeVertexNormals();
      const k = malha(q, pano); if (z < 0) k.rotation.y = Math.PI; return k;
    };
    const alca = z => malha(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.45, 1.85], [-0.44, 2.4], [-0.25, 2.85], [0.1, 2.92], [0.36, 2.6], [0.45, 1.85]].map(([a, b]) => new T.Vector3(a, b, z))), 40, 0.045, 8), mat({ color: '#E4D6BE', roughness: 0.95 }));
    const bolsa = new T.Group(); bolsa.add(lado(1), lado(-1), alca(0.12), alca(-0.1)); bolsa.position.x = -0.4; g.add(bolsa);
    const tg = impresso(900, 700, (x, n, w, h) => { base(x, w, h, OR); x.save(); x.translate(w / 2, h * 0.52); x.rotate(-Math.PI / 2); nomeEm(x, n, 0, 0, h * 0.72, 150, INK); x.restore(); });
    const perfil = [[0.02, 0], [0.31, 0], [0.34, 0.04], [0.34, 1.35], [0.3, 1.5], [0.17, 1.66], [0.15, 1.8]].map(a => new T.Vector2(...a));
    const lg = new T.LatheGeometry(perfil, 48);
    // UV pela altura real para a arte não esticar
    const lp = lg.attributes.position, lu = lg.attributes.uv;
    for (let i = 0; i < lp.count; i++) lu.setY(i, lp.getY(i) / 1.8);
    const gar = malha(lg, new T.MeshPhysicalMaterial({ map: tg, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 }));
    gar.rotation.y = Math.PI;
    const tp = malha(new T.CylinderGeometry(0.19, 0.19, 0.24, 32), mat({ color: INK, roughness: 0.35 })); tp.position.y = 1.9;
    const garrafa = new T.Group(); garrafa.add(gar, tp); garrafa.position.set(0.98, 0, 0.42); g.add(garrafa);
    g.userData.alt = 2.95;
    g.userData.cx = 0.2;
  }
  /* Caixa + copo */
  {
    const g = novo('caixa');
    const fr = impresso(900, 620, (x, n, w, h) => { base(x, w, h, KRAFT); nomeEm(x, n, w / 2, h * 0.52, w * 0.8, 260, INK); });
    const ld = impresso(700, 620, (x, n, w, h) => { base(x, w, h, KRAFT); listras(x, 0, h * 0.62, w, h * 0.38, INK, 70); });
    const tt = impresso(700, 700, (x, n, w, h) => { base(x, w, h, KRAFT); x.fillStyle = OR; x.fillRect(w * 0.38, 0, w * 0.24, h); });
    const m = t => mat({ map: t, roughness: 0.9 });
    const cx = malha(new T.BoxGeometry(1.95, 1.34, 1.5), [m(ld), m(ld), m(tt), mat({ color: KRAFT }), m(fr), m(ld)]);
    cx.position.set(-0.4, 0.67, 0); cx.rotation.y = 0.32; g.add(cx);
    const fita = malha(new T.BoxGeometry(0.47, 0.34, 0.02), mat({ color: OR, roughness: 0.4 })); fita.position.set(0, 0.5, 0.756); cx.add(fita);
    const tc = impresso(1200, 620, (x, n, w, h) => { base(x, w, h, PAPER); listras(x, 0, 0, w, h * 0.16, OR, 60); nomeEm(x, n, w / 2, h * 0.55, w * 0.27, 150, INK); disco(x, w / 2, h * 0.8, 24, OR); });
    const copo = malha(new T.CylinderGeometry(0.44, 0.32, 1.15, 48, 1, true), mat({ map: tc })); copo.rotation.y = Math.PI; copo.position.y = 0.58;
    const tp = malha(new T.CylinderGeometry(0.42, 0.47, 0.12, 48), mat({ color: INK, roughness: 0.4 })); tp.position.y = 1.2;
    const tp2 = malha(new T.CylinderGeometry(0.36, 0.38, 0.1, 48), mat({ color: INK, roughness: 0.4 })); tp2.position.y = 1.3;
    const c = new T.Group(); c.add(copo, tp, tp2); c.position.set(1.12, 0, 0.62); c.rotation.y = 0.1; g.add(c);
    g.userData.alt = 1.75;
    g.userData.cx = 0.3;
  }
  /* Leque de cores */
  const tiras = [];
  {
    const g = novo('leque');
    const cores = ['#A6440B', '#F37720', '#F9B27C', '#FFD400', '#7CC67A', '#0B7A58', '#00A3D7', '#E6007E', '#F8D9BE'];
    cores.forEach((c, i) => {
      const t = impresso(256, 1024, (x, n, w, h) => {
        base(x, w, h, c); x.fillStyle = '#fff'; x.fillRect(0, h * 0.24, w, h * 0.2);
        nomeEm(x, n, 22, h * 0.315, w - 44, 62, INK, 'left');
        x.fillStyle = INK; x.font = `600 30px ${FONTE}`; x.letterSpacing = '0px'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(c, 24, h * 0.395);
      });
      const b = mat({ color: '#fff' });
      const k = malha(new T.BoxGeometry(0.62, 2.6, 0.022), [b, b, b, b, mat({ map: t, roughness: 0.45 }), mat({ color: c })]);
      k.position.y = 1.15;
      const pv = new T.Group(); pv.add(k); pv.position.set(0, 0.34, i * 0.028); g.add(pv); tiras.push(pv);
    });
    const pino = malha(new T.CylinderGeometry(0.1, 0.1, 0.36, 24), mat({ color: INK, metalness: 0.6, roughness: 0.3 })); pino.rotation.x = Math.PI / 2; pino.position.set(0, 0.34, 0.12); g.add(pino);
    g.rotation.x = -0.05;
    g.userData.alt = 2.9;
    g.userData.abre = 0.3;
  }

  /* ---- poses ---- */
  const ordem = ['cartoes', 'banner', 'totem', 'sacola', 'caixa', 'leque'];
  const mesa = { // desktop: linha de produtos    x, z, giro, escala
    cartoes: [-4.75, 0.7, 0.2, 0.84], caixa: [-2.2, 0, 0.05, 0.95], sacola: [0.6, 0, -0.08, 0.9],
    leque: [2.45, 0.9, -0.15, 0.6], totem: [3.75, -0.7, -0.25, 0.92], banner: [4.75, 0, -0.2, 1.0],
  };
  const bolso = { // celular
    totem: [-1.15, -1.2, 0.2, 0.78], banner: [0.85, -1.2, -0.15, 0.56], sacola: [-0.1, -0.1, -0.05, 0.72],
    caixa: [-0.95, 1.0, 0.15, 0.55], cartoes: [0.95, 1.1, -0.2, 0.55], leque: [2.6, -3, 0, 0.001],
  };
  let ativo = -1, retrato = false, visW = 12, visH = 8, vivo = false, entrou = false;
  const gsap = window.gsap;
  const dur = calmo ? 0 : 1;

  function pose(n) {
    const g = grupos[n];
    if (ativo < 0) {
      const p = (retrato ? bolso : mesa)[n];
      // Espaço livre abaixo do botão do hero, em unidades da cena: nada encosta no texto
      const a = document.querySelector('.hero-acao');
      const livre = Math.max(0.8, (0.9 - (a.offsetTop + a.offsetHeight) / canvas.clientHeight) * visH);
      const kx = retrato ? Math.min(1.4, visW / 3.7) : Math.min(1.25, visW / 12.7);
      let k = Math.min(1.12, kx, livre / (retrato ? 3.5 : 2.25));
      if (!retrato && (n === 'banner' || n === 'totem')) k = Math.min(1.12, kx, k * 1.2);
      return { x: p[0] * kx, y: 0, z: p[1], ry: p[2], s: p[3] * k, abre: 0.3 };
    }
    if (ordem[ativo] !== n) return { x: g.position.x, y: 0, z: g.position.z, ry: g.rotation.y + 0.8, s: 0.0001, abre: 0.3, fora: true };
    const alvo = retrato ? visH * 0.4 : visH * 0.66;
    const larg = retrato ? visW * 0.82 : visW * 0.4;
    const largura = { cartoes: 2.4, banner: 1.4, totem: 1.7, sacola: 2.9, caixa: 3.35, leque: 4.4 }[n];
    const s = Math.min(alvo / g.userData.alt, larg / largura);
    const x = (retrato ? 0 : visW * 0.21) - (g.userData.cx || 0) * s;
    // baixos sobem um pouco para ficar no centro ótico
    const livre = retrato ? visH * 0.46 : (alvo - g.userData.alt * s) * 0.42;
    return { x, y: livre, z: 0, ry: n === 'caixa' ? -0.2 : -0.28, s, abre: 1 };
  }
  function posicionar(imediato) {
    const ys = [];
    ordem.forEach((n, i) => {
      const g = grupos[n], p = pose(n), estava = g.scale.x > 0.01 && g.visible;
      gsap.killTweensOf([g.position, g.rotation, g.scale, g.userData]);
      const d = imediato ? 0 : dur;
      if (!p.fora) {
        if (!estava) { g.position.set(p.x, p.y, p.z); g.rotation.y = p.ry - (calmo ? 0 : 1.6); g.scale.setScalar(0.0001); }
        g.visible = true;
        const at = estava ? 0 : (ativo < 0 ? i * 0.07 : 0.16) * d;
        gsap.to(g.position, { x: p.x, y: p.y, z: p.z, duration: d, ease: 'expo.out', delay: at });
        gsap.to(g.rotation, { y: p.ry, duration: d * 1.2, ease: 'expo.out', delay: at });
        gsap.to(g.scale, { x: p.s, y: p.s, z: p.s, duration: d * 0.9, ease: estava ? 'expo.out' : 'back.out(1.5)', delay: at });
        gsap.to(g.userData, { abre: p.abre, duration: d * 1.3, ease: 'expo.out', delay: at });
      } else if (g.visible) {
        gsap.to(g.rotation, { y: p.ry, duration: d * 0.35, ease: 'power2.in' });
        gsap.to(g.scale, { x: p.s, y: p.s, z: p.s, duration: d * 0.35, ease: 'power2.in', onComplete: () => { g.visible = false; } });
      }
    });
    // o chão acompanha o objeto em foco
    const alvo = ativo >= 0 ? pose(ordem[ativo]).y : 0;
    gsap.to(chao.position, { y: alvo, duration: imediato ? 0 : dur * 0.5, ease: 'expo.out', overwrite: true });
    if (calmo) requestAnimationFrame(() => quadro());
  }

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    retrato = w / h < 0.95;
    r.setPixelRatio(Math.min(devicePixelRatio, retrato ? 1.75 : 2));
    r.setSize(w, h, false);
    cam.aspect = w / h;
    visH = 8; visW = visH * cam.aspect;
    const dist = visH / 2 / Math.tan((cam.fov / 2) * Math.PI / 180);
    cam.position.set(0, 4.1, dist);
    cam.lookAt(0, retrato ? 3.05 : 3.3, 0);
    cam.updateProjectionMatrix();
    if (entrou) posicionar(true);
    quadro();
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  if (!calmo) addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  const giro = { v: 0 };
  let t0 = 0;
  function quadro(ms = performance.now()) {
    const t = ms / 1000; t0 = t;
    mouse.sx += (mouse.x - mouse.sx) * 0.06;
    mouse.sy += (mouse.y - mouse.sy) * 0.06;
    raiz.rotation.y = mouse.sx * 0.16;
    raiz.rotation.x = mouse.sy * 0.035;
    if (!calmo || t0 === 0) for (const n of ordem) { const g = grupos[n]; if (g.visible) g.userData.anda?.(t); }
    const ab = grupos.leque.userData.abre;
    tiras.forEach((p, i) => { p.rotation.z = (0.5 - i / (tiras.length - 1)) * 2.1 * ab; });
    if (ativo >= 0) { const g = grupos[ordem[ativo]]; g.children.length && (g.rotation.z = 0); }
    r.render(cena, cam);
  }
  function laco(ms) { if (!vivo) return; quadro(ms); requestAnimationFrame(laco); }

  let nomeAtual = '';
  const api = {
    imprimir(nome) {
      if (nome === nomeAtual) return;
      nomeAtual = nome;
      telas.forEach(f => f(nome));
      // batida de prensa
      if (entrou && !calmo) ordem.forEach((n, i) => {
        const g = grupos[n];
        if (g.visible && !gsap.isTweening(g.scale)) gsap.fromTo(g.scale, { y: g.scale.x * 0.93 }, { y: g.scale.x, duration: 0.6, delay: i * 0.03, ease: 'elastic.out(1.1,.45)' });
      });
      if (calmo) quadro();
    },
    focar(i) { if (i === ativo) return; ativo = i; if (entrou) posicionar(); },
    ligar(v) { if (v === vivo) return; vivo = v; if (v && !calmo) requestAnimationFrame(laco); if (v && calmo) quadro(); },
    entrar() { entrou = true; canvas.classList.add('pronto'); posicionar(); },
    quadro, medir,
  };
  new ResizeObserver(medir).observe(canvas);
  medir();
  return api;
}
