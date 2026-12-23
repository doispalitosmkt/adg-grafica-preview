// Prova de cor com lupa: a arte normal embaixo, a versão ampliada (com retícula) dentro da lente.
const W = 800, H = 1000, Z = 3; // arte em unidades próprias; Z = ampliação da lente
const INK = '#110B0C', OR = '#F37720', PAPER = '#F8F5F2';
// centros dos três erros, em unidades da arte
export const ERROS = [[440, 420], [150, 921], [628, 166]];

export function criarLupa(canvas, { calmo, aoAchar }) {
  const x = canvas.getContext('2d');
  const foto = new Image(); foto.src = 'assets/trabalhos/kit-evento.webp';
  let nome = 'sua marca', aprovado = false, normal, ampliada, esc = 1, sujo = true, vivo = false;
  const lente = { x: 560, y: 640, tx: 560, ty: 640, r: 150 };
  const achados = new Set(); let paradoEm = -1, desde = 0, tocou = false;

  function reticula(c, x0, y0, w, h, cor, passo, raio, ang) {
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    c.translate(x0 + w / 2, y0 + h / 2); c.rotate(ang); c.fillStyle = cor;
    const d = Math.hypot(w, h) / 2; c.beginPath();
    for (let i = -d; i < d; i += passo) for (let j = -d; j < d; j += passo) { c.moveTo(i + raio, j); c.arc(i, j, raio, 0, 7); }
    c.fill(); c.restore();
  }
  function desenhar(c, perto) {
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
    // área impressa com sangria
    const a = 44, b = 44, w = W - 88, h = H - 88;
    if (perto) { // laranja = magenta + amarelo em retícula
      c.fillStyle = '#FFC21A'; c.fillRect(a, b, w, h);
      reticula(c, a, b, w, h, '#EE4A2B', 6, 2.35, 0.26);
    } else { c.fillStyle = OR; c.fillRect(a, b, w, h); }
    // selo: verde RGB x verde CMYK
    const [gx, gy] = ERROS[2];
    c.save(); c.beginPath(); c.arc(gx, gy, 84, 0, 7); c.clip();
    c.fillStyle = aprovado ? '#3FA34D' : '#00FF3C'; c.fillRect(gx - 90, gy - 90, 180, 180);
    if (perto && !aprovado) { // na lupa: metade tela, metade impresso
      c.fillStyle = '#5DB45A'; c.fillRect(gx, gy - 90, 90, 180);
      reticula(c, gx, gy - 90, 90, 180, '#1E8A6A', 6, 1.8, 0.4);
      c.fillStyle = INK; c.fillRect(gx - 0.8, gy - 90, 1.6, 180);
    }
    c.restore();
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '850 46px Montserrat'; c.letterSpacing = '-2px'; c.fillText('novo', gx, gy + 2);
    if (perto && !aprovado) { c.font = '700 9px Inter'; c.letterSpacing = '0px'; c.fillText('na tela', gx - 38, gy + 42); c.fillText('impresso', gx + 38, gy + 42); }
    // título
    c.textAlign = 'left'; c.font = '850 100px Montserrat'; c.letterSpacing = '-5px';
    const k = Math.min(1.1, 430 / Math.max(1, c.measureText(nome).width));
    c.save(); c.translate(80, 166); c.scale(k, k); c.fillText(nome, 0, 0); c.restore();
    // foto
    const fx = 80, fy = 270, fw = 640, fh = 500;
    if (foto.naturalWidth) {
      const sh = foto.naturalWidth * fh / fw, sy = foto.naturalHeight * 0.3;
      if (perto && !aprovado) {
        const m = document.createElement('canvas'); m.width = 54; m.height = 42;
        m.getContext('2d').drawImage(foto, 0, sy, foto.naturalWidth, sh, 0, 0, 54, 42);
        c.imageSmoothingEnabled = false; c.drawImage(m, fx, fy, fw, fh); c.imageSmoothingEnabled = true;
      } else c.drawImage(foto, 0, sy, foto.naturalWidth, sh, fx, fy, fw, fh);
    }
    // texto: colado no corte ou recuado
    c.fillStyle = INK; c.font = '800 50px Montserrat'; c.letterSpacing = '-2px';
    if (aprovado) c.fillText('Só até sábado', 80, 856); else c.fillText('Só até sábado', 50, 928);
    // marcas de corte
    c.strokeStyle = INK; c.lineWidth = perto ? 0.8 : 1.6; c.beginPath();
    for (const [mx, my, dx, dy] of [[a, b, -1, -1], [a + w, b, 1, -1], [a, b + h, -1, 1], [a + w, b + h, 1, 1]]) {
      c.moveTo(mx + dx * 8, my); c.lineTo(mx + dx * 38, my); c.moveTo(mx, my + dy * 8); c.lineTo(mx, my + dy * 38);
    }
    c.stroke();
    if (perto && !aprovado) { // linha da guilhotina
      c.strokeStyle = '#D6006C'; c.setLineDash([7, 5]); c.lineWidth = 1.4; c.strokeRect(a, b, w, h);
      c.setLineDash([]);
    }
  }
  function preparar() {
    const larg = canvas.clientWidth; if (!larg) return;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = larg * dpr; canvas.height = larg * 1.25 * dpr; esc = canvas.width / W;
    lente.r = larg < 420 ? 190 : 150;
    normal = document.createElement('canvas'); normal.width = canvas.width; normal.height = canvas.height;
    let c = normal.getContext('2d'); c.scale(esc, esc); desenhar(c, false);
    const e2 = Math.min(Z * esc, 3.2);
    ampliada = document.createElement('canvas'); ampliada.width = W * e2; ampliada.height = H * e2;
    c = ampliada.getContext('2d'); c.scale(e2, e2); desenhar(c, true); ampliada.e = e2;
    sujo = true; pintar();
  }
  function pintar() {
    if (!normal) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(normal, 0, 0);
    x.setTransform(esc, 0, 0, esc, 0, 0);
    const { r } = lente, lx = lente.x, ly = lente.y;
    x.save(); x.shadowColor = 'rgba(17,11,12,.45)'; x.shadowBlur = 40 * esc; x.shadowOffsetY = 18 * esc;
    x.beginPath(); x.arc(lx, ly, r, 0, 7); x.fillStyle = PAPER; x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(lx, ly, r, 0, 7); x.clip();
    const s = r / Z, e = ampliada.e;
    x.fillStyle = PAPER; x.fillRect(lx - r, ly - r, 2 * r, 2 * r);
    x.drawImage(ampliada, (lx - s) * e, (ly - s) * e, 2 * s * e, 2 * s * e, lx - r, ly - r, 2 * r, 2 * r);
    const g = x.createRadialGradient(lx, ly, r * 0.75, lx, ly, r); g.addColorStop(0, 'rgba(17,11,12,0)'); g.addColorStop(1, 'rgba(17,11,12,.28)');
    x.fillStyle = g; x.fillRect(lx - r, ly - r, 2 * r, 2 * r); x.restore();
    x.lineWidth = 16; x.strokeStyle = INK; x.beginPath(); x.arc(lx, ly, r + 6, 0, 7); x.stroke();
    x.lineWidth = 3; x.strokeStyle = 'rgba(248,245,242,.55)'; x.beginPath(); x.arc(lx, ly, r + 8, 3.5, 5.1); x.stroke();
  }
  function quadro(ms) {
    if (!vivo) return;
    if (!tocou && !calmo && !aprovado) { // passeia sozinha até alguém mexer, sem entregar os erros
      lente.tx = 575 + Math.sin(ms / 1900) * 60; lente.ty = 650 + Math.cos(ms / 1500) * 50;
    }
    const dx = lente.tx - lente.x, dy = lente.ty - lente.y;
    if (Math.hypot(dx, dy) > 0.3 || sujo) { const v = calmo ? 1 : 0.18; lente.x += dx * v; lente.y += dy * v; pintar(); sujo = false; }
    if (tocou && !aprovado) {
      const i = ERROS.findIndex(([a, b], n) => !achados.has(n) && Math.hypot(a - lente.x, b - lente.y) < (n === 0 ? 130 : 78));
      if (i !== paradoEm) { paradoEm = i; desde = ms; } else if (i >= 0 && ms - desde > 380) achar(i);
    }
    requestAnimationFrame(quadro);
  }
  function achar(i) {
    if (achados.has(i)) return;
    achados.add(i); paradoEm = -1;
    aoAchar(i, achados.size === ERROS.length);
  }
  function mirar(ev) {
    const b = canvas.getBoundingClientRect(); tocou = true;
    const toque = ev.pointerType === 'touch' ? 90 : 0; // a lente sobe para o dedo não tapar
    lente.tx = Math.max(0, Math.min(W, (ev.clientX - b.left) / b.width * W));
    lente.ty = Math.max(0, Math.min(H, (ev.clientY - b.top) / b.height * H - toque));
  }
  canvas.addEventListener('pointermove', mirar); canvas.addEventListener('pointerdown', mirar);
  foto.onload = preparar;
  new ResizeObserver(preparar).observe(canvas);
  return {
    nome(n) { if (n !== nome) { nome = n; preparar(); } },
    mostrar(i) { tocou = true; [lente.tx, lente.ty] = ERROS[i]; achar(i); },
    aprovar() { aprovado = true; lente.tx = 250; lente.ty = 560; preparar(); },
    preparar,
    ligar(v) { if (v === vivo) return; vivo = v; if (v) requestAnimationFrame(quadro); },
  };
}
