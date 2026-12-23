// Bobina: as fotos passam impressas numa folha contínua entre dois cilindros.
import * as T from '../vendor/three.min.js';

const SEG = 26, VAO = 3; // folhas em branco antes e depois

export function criarBobina(canvas, fotos) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const cena = new T.Scene();
  cena.fog = new T.Fog('#110B0C', 13, 24);
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 60);
  const luz = new T.DirectionalLight('#fff', 2.4); luz.position.set(-3, 5, 9);
  cena.add(luz, new T.HemisphereLight('#fff', '#3a2a24', 1.5));
  const raiz = new T.Group(); cena.add(raiz);

  const P = {}; let alvo = 0, atual = 0, vel = 0, sujo = true, vivo = false;
  const ALT = 4, LARG = 3.2; // cada folha
  const aniso = Math.min(8, r.capabilities.getMaxAnisotropy());
  const folhas = [];
  function arte(img, idx) {
    const c = document.createElement('canvas'); c.width = 880; c.height = 1100;
    const x = c.getContext('2d');
    x.fillStyle = '#F8F5F2'; x.fillRect(0, 0, 880, 1100);
    const m = 58, w = 880 - m * 2, h = 1100 - m * 2 - 26;
    if (img) {
      const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), iw = w / k, ih = h / k;
      if (img.naturalWidth > img.naturalHeight * 1.3) { // paisagem: respeita a foto inteira
        const q = Math.min(w / img.naturalWidth, h / img.naturalHeight) * 1.35, sw = w / q, sh = img.naturalHeight, dh = sh * q;
        x.fillStyle = '#F37720'; x.fillRect(m, m, w, h);
        x.drawImage(img, img.naturalWidth - sw, 0, sw, sh, m, m + (h - dh) / 2, w, dh);
      } else x.drawImage(img, (img.naturalWidth - iw) / 2, (img.naturalHeight - ih) / 2, iw, ih, m, m, w, h);
    }
    // marcas de corte e barra de cor
    x.strokeStyle = '#110B0C'; x.lineWidth = 2.5; x.beginPath();
    for (const [a, b, dx, dy] of [[m, m, -1, -1], [m + w, m, 1, -1], [m, m + h, -1, 1], [m + w, m + h, 1, 1]]) {
      x.moveTo(a + dx * 14, b); x.lineTo(a + dx * 44, b); x.moveTo(a, b + dy * 14); x.lineTo(a, b + dy * 44);
    }
    x.stroke();
    ['#00A3D7', '#E6007E', '#FFD400', '#110B0C', '#F37720', '#F9B27C'].forEach((k, i) => { x.fillStyle = k; x.fillRect(330 + i * 38, 1100 - 56, 32, 24); });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
  }
  const vazio = arte(null);
  const total = fotos.length;
  for (let i = -VAO; i < total + VAO; i++) {
    const g = new T.PlaneGeometry(1, ALT, SEG, 1);
    const m = new T.MeshStandardMaterial({ map: vazio, roughness: 0.7, side: T.DoubleSide });
    const k = new T.Mesh(g, m); k.frustumCulled = false; raiz.add(k);
    folhas.push({ i, k, g });
    if (i >= 0 && i < total) {
      const img = fotos[i];
      const põe = () => { m.map = arte(img, i); m.needsUpdate = true; sujo = true; };
      if (img.complete && img.naturalWidth) põe(); else { img.loading = 'eager'; img.addEventListener('load', põe, { once: true }); }
    }
  }

  // Cilindros
  const RAIO = 1.15;
  const metal = new T.MeshStandardMaterial({ color: '#F37720', roughness: 0.45 });
  const eixo = new T.MeshStandardMaterial({ color: '#4a3f41', roughness: 0.5 });
  const cil = [-1, 1].map(l => {
    const g = new T.Group();
    g.add(new T.Mesh(new T.CylinderGeometry(RAIO - 0.03, RAIO - 0.03, ALT + 0.5, 64), metal));
    g.add(new T.Mesh(new T.CylinderGeometry(0.32, 0.32, ALT + 0.95, 32), eixo));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { // furos: mostram o giro
      const f = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.02, 20), eixo);
      f.position.set(Math.cos(i * 1.047) * 0.72, s * (ALT + 0.5) / 2 + s * 0.005, Math.sin(i * 1.047) * 0.72); g.add(f);
    }
    raiz.add(g); g.userData.l = l; return g;
  });

  let meio = 5; // metade do trecho plano
  function ponto(s, out) {
    const a = Math.abs(s), l = Math.sign(s) || 1;
    if (a <= meio) { out.x = s; out.z = 0; out.a = 0; }
    else {
      const th = (a - meio) / RAIO, fim = Math.PI * 0.62;
      const q = Math.min(th, fim);
      out.x = l * (meio + Math.sin(q) * RAIO); out.z = -RAIO + Math.cos(q) * RAIO; out.a = l * q;
      if (th > fim) { const d = (th - fim) * RAIO; out.x += l * Math.cos(q) * d; out.z -= Math.sin(q) * d; }
    }
    return out;
  }
  function dobrar() {
    for (const f of folhas) {
      const ini = (f.i - 0.5 - atual) * LARG, p = f.g.attributes.position, n = f.g.attributes.normal;
      for (let j = 0; j <= SEG; j++) {
        const s = ini + LARG * j / SEG; ponto(s, P);
        const onda = Math.sin(s * 0.9 + atual * 3) * Math.min(0.12, Math.abs(vel) * 1.6) * (Math.abs(s) < meio ? Math.cos(s / meio * Math.PI / 2) : 0);
        for (let k = 0; k < 2; k++) {
          const q = j + k * (SEG + 1);
          p.setXYZ(q, P.x, k ? -ALT / 2 : ALT / 2, P.z + onda);
          n.setXYZ(q, Math.sin(P.a), 0, Math.cos(P.a));
        }
      }
      p.needsUpdate = n.needsUpdate = true;
    }
    for (const c of cil) { c.position.set(c.userData.l * meio, 0, -RAIO); c.rotation.y = -atual * LARG / RAIO; }
  }
  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    const ret = w / h < 0.95;
    r.setPixelRatio(Math.min(devicePixelRatio, ret ? 1.75 : 2)); r.setSize(w, h, false);
    cam.aspect = w / h;
    // a folha ocupa ~56% da altura no desktop e ~48% no celular (ou 88% da largura)
    const vis = Math.max(ALT / (ret ? 0.48 : 0.54), (LARG * 1.16) / cam.aspect);
    const d = vis / 2 / Math.tan(cam.fov / 2 * Math.PI / 180), visW = vis * cam.aspect;
    meio = Math.max(LARG * 0.5, visW / 2 - (ret ? 0.15 : 2.1));
    cam.position.set(0, 0, d);
    cam.fov = 32; cena.fog.near = d + 0.5; cena.fog.far = d + 9;
    raiz.position.y = vis * (ret ? 0.02 : -0.012);
    raiz.rotation.set(0.05, ret ? -0.05 : -0.13, ret ? 0 : -0.025);
    cam.updateProjectionMatrix(); sujo = true; quadro();
  }
  function quadro() {
    const a = atual; atual += (alvo - atual) * 0.12; vel = atual - a;
    if (Math.abs(vel) > 0.0002 || sujo) { dobrar(); r.render(cena, cam); sujo = Math.abs(vel) > 0.0002; }
  }
  function laco() { if (!vivo) return; quadro(); requestAnimationFrame(laco); }
  new ResizeObserver(medir).observe(canvas); medir();
  return {
    ir(v) { alvo = v; },
    ligar(v) { if (v === vivo) return; vivo = v; if (v) requestAnimationFrame(laco); },
    pular(v) { alvo = atual = v; sujo = true; quadro(); },
  };
}
