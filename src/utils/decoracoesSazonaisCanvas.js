/**
 * Decorações vetoriais profissionais em Canvas para os temas sazonais dos cards
 * de Story (1080x1920) e Feed (1080x1080) da ONG APIA.
 *
 * Estrutura em 3 camadas:
 * 1. desenharDecoracoesFundo: guirlandas, bandeirinhas, luzes e ambientação no fundo.
 * 2. desenharDecoracoesCardFeed: moldura temática nas faixas laterais do card branco (Feed 1:1).
 * 3. desenharDetalheTemaNaFoto: ilustrações vetoriais em camadas nos cantos da foto do pet,
 *    ocupando um cantinho harmonioso da imagem sem obstruir o rosto do animal.
 */

function retanguloArredondado(ctx, x, y, largura, altura, raio) {
  const r = Math.min(raio, largura / 2, altura / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + largura, y, x + largura, y + altura, r);
  ctx.arcTo(x + largura, y + altura, x, y + altura, r);
  ctx.arcTo(x, y + altura, x, y, r);
  ctx.arcTo(x, y, x + largura, y, r);
  ctx.closePath();
}

/* ==========================================================================
   PRIMITIVAS VETORIAIS REUTILIZÁVEIS
   ========================================================================== */

function desenharEstrela4Pontas(ctx, cx, cy, r, cor, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function desenharPatinha(ctx, cx, cy, escala, cor, angulo = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angulo);
  ctx.scale(escala, escala);
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(0, 6, 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const dedos = [
    [-12, -8, -0.35],
    [-4, -14, -0.12],
    [5, -14, 0.12],
    [13, -8, 0.35],
  ];
  dedos.forEach(([dx, dy, rot]) => {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 4.5, 6, rot, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function desenharCoracao(ctx, cx, cy, tamanho, cor, angulo = 0, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angulo);
  const s = tamanho;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.1, -s * 0.25, -s * 0.95, -s * 0.2, -s * 0.95, s * 0.35);
  ctx.bezierCurveTo(-s * 0.95, s * 0.85, -s * 0.3, s * 1.15, 0, s * 1.45);
  ctx.bezierCurveTo(s * 0.3, s * 1.15, s * 0.95, s * 0.85, s * 0.95, s * 0.35);
  ctx.bezierCurveTo(s * 0.95, -s * 0.2, s * 0.1, -s * 0.25, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function desenharFlocoNeve(ctx, cx, cy, r, cor, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.strokeStyle = cor;
  ctx.lineWidth = Math.max(1.7, r * 0.095);
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.68);
    ctx.lineTo(-r * 0.24, -r * 0.88);
    ctx.moveTo(0, -r * 0.68);
    ctx.lineTo(r * 0.24, -r * 0.88);
    ctx.moveTo(0, -r * 0.38);
    ctx.lineTo(-r * 0.18, -r * 0.54);
    ctx.moveTo(0, -r * 0.38);
    ctx.lineTo(r * 0.18, -r * 0.54);
    ctx.stroke();
  }
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, r * 0.13), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Varal luminoso / guirlanda de luzinhas (pisca-pisca) elegante para enquadrar topos e cantos.
 */
function desenharVaralLuzes(
  ctx,
  x0,
  y0,
  cx,
  cy,
  x1,
  y1,
  {
    quantidade = 11,
    cores = ['#FEF08A', '#FDE047', '#BAE6FD'],
    corFio = 'rgba(255, 255, 255, 0.45)',
    raioLuz = 6,
    raioGlow = 20,
    alpha = 0.92,
  } = {}
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = corFio;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  for (let i = 1; i <= quantidade; i++) {
    const t = i / (quantidade + 1);
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    const cor = cores[i % cores.length];

    // Soquete discreto
    ctx.fillStyle = corFio;
    ctx.fillRect(px - 2, py - 1, 4, 5);

    // Glow suave
    const grad = ctx.createRadialGradient(px, py + 7, 1, px, py + 7, raioGlow);
    grad.addColorStop(0, cor);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py + 7, raioGlow, 0, Math.PI * 2);
    ctx.fill();

    // Lâmpada central
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py + 7, raioLuz * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Varal de folhagens / pingentes decorativos (para Dia dos Animais, Abril Laranja e Inverno).
 */
function desenharVaralPingentes(
  ctx,
  x0,
  y0,
  cx,
  cy,
  x1,
  y1,
  {
    quantidade = 9,
    corCorda = 'rgba(255, 255, 255, 0.48)',
    desenharItem,
    comFolhas = false,
    corFolhaA = '#10B981',
    corFolhaB = '#34D399',
  } = {}
) {
  ctx.save();
  ctx.strokeStyle = corCorda;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  for (let i = 1; i <= quantidade; i++) {
    const t = i / (quantidade + 1);
    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;

    if (comFolhas) {
      [-0.6, 0.6].forEach((rot, idx) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.fillStyle = idx === 0 ? corFolhaA : corFolhaB;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 7, 5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    if (desenharItem) {
      const fio = 14 + (i % 2) * 14;
      ctx.strokeStyle = corCorda;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py + fio);
      ctx.stroke();
      desenharItem(px, py + fio, i);
    }
  }
  ctx.restore();
}

function desenharBolaNatal(ctx, bx, topoY, by, r, corClara, corEscura, corFaixa = '#FDE68A') {
  ctx.save();
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.78)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(bx, topoY);
  ctx.lineTo(bx, by - r - 6);
  ctx.stroke();

  ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  const grad = ctx.createRadialGradient(bx - r * 0.32, by - r * 0.32, r * 0.12, bx, by, r);
  grad.addColorStop(0, corClara);
  grad.addColorStop(1, corEscura);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = corFaixa;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.beginPath();
  ctx.moveTo(bx - r, by + r * 0.08);
  ctx.quadraticCurveTo(bx, by + r * 0.32, bx + r, by + r * 0.08);
  ctx.stroke();

  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(bx - r * 0.32, by - r * 0.34, r * 0.24, r * 0.14, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  retanguloArredondado(ctx, bx - r * 0.26, by - r - 6, r * 0.52, 9, 3);
  const gradCap = ctx.createLinearGradient(bx - r * 0.26, by - r, bx + r * 0.26, by - r);
  gradCap.addColorStop(0, '#D97706');
  gradCap.addColorStop(0.5, '#FEF08A');
  gradCap.addColorStop(1, '#B45309');
  ctx.fillStyle = gradCap;
  ctx.fill();
  ctx.restore();
}

function desenharRamoPinheiro(ctx, x0, y0, x1, y1, lado = 1) {
  ctx.save();
  ctx.strokeStyle = '#14532D';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 18 * lado, x1, y1);
  ctx.stroke();

  const passos = 20;
  for (let i = 1; i < passos; i++) {
    const t = i / passos;
    const cx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const cy =
      (1 - t) * (1 - t) * y0 +
      2 * (1 - t) * t * ((y0 + y1) / 2 + 18 * lado) +
      t * t * y1;
    const angBase = Math.atan2(y1 - y0, x1 - x0);
    [-0.65, 0.65].forEach((offset, idx) => {
      const comp = 16 + (i % 3) * 4;
      ctx.strokeStyle = idx === 0 ? '#15803D' : '#22C55E';
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + Math.cos(angBase + offset) * comp,
        cy + Math.sin(angBase + offset) * comp
      );
      ctx.stroke();
    });
  }
  ctx.restore();
}

function desenharBandeirinhasCurvas(
  ctx,
  x0,
  y0,
  cx,
  cy,
  x1,
  y1,
  {
    quantidade = 12,
    alturaBand = 44,
    cores = ['#EF4444', '#FACC15', '#3B82F6', '#22C55E', '#F97316', '#EC4899'],
    formato = 'junina',
    alpha = 0.92,
    corCorda = 'rgba(255, 255, 255, 0.6)',
    comSombra = true,
  } = {}
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.strokeStyle = corCorda;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();

  const pontoNaCurva = (t) => ({
    x: (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
    y: (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
  });

  const margem = 0.03;
  const passo = (1 - margem * 2) / quantidade;

  for (let i = 0; i < quantidade; i++) {
    const tA = margem + i * passo + passo * 0.08;
    const tB = margem + (i + 1) * passo - passo * 0.08;
    const pA = pontoNaCurva(tA);
    const pB = pontoNaCurva(tB);
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const largura = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(pA.x, pA.y);
    ctx.rotate(ang);

    if (comSombra) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
    }

    ctx.fillStyle = cores[i % cores.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(largura, 0);
    if (formato === 'triangulo') {
      ctx.lineTo(largura / 2, alturaBand);
    } else {
      ctx.lineTo(largura, alturaBand);
      ctx.lineTo(largura / 2, alturaBand * 0.68);
      ctx.lineTo(0, alturaBand);
    }
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(0, 0, largura, Math.max(4, alturaBand * 0.14));

    if (formato === 'junina' && i % 2 === 1 && largura > 20) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.arc(largura / 2, alturaBand * 0.38, Math.max(2.5, largura * 0.09), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function desenharFogoArtificio(ctx, fx, fy, r, corPrincipal, corSecundaria, alpha = 0.82) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // Glow suave no centro do fogo
  const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, r * 0.9);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
  glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(fx, fy, r * 0.9, 0, Math.PI * 2);
  ctx.fill();

  const numRaios = 16;
  ctx.lineCap = 'round';
  for (let i = 0; i < numRaios; i++) {
    const ang = (i * Math.PI * 2) / numRaios;
    const longo = i % 2 === 0;
    const rIni = r * (longo ? 0.24 : 0.18);
    const rFim = r * (longo ? 1 : 0.68);
    ctx.strokeStyle = longo ? corPrincipal : corSecundaria;
    ctx.lineWidth = longo ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(fx + Math.cos(ang) * rIni, fy + Math.sin(ang) * rIni);
    ctx.lineTo(fx + Math.cos(ang) * rFim, fy + Math.sin(ang) * rFim);
    ctx.stroke();

    ctx.fillStyle = longo ? '#FEF9C3' : corSecundaria;
    ctx.beginPath();
    ctx.arc(
      fx + Math.cos(ang) * (rFim + 4.5),
      fy + Math.sin(ang) * (rFim + 4.5),
      longo ? 3.4 : 2.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  desenharEstrela4Pontas(ctx, fx, fy, r * 0.22, '#FEF9C3', alpha);
  ctx.restore();
}

function desenharBalaoJunino(ctx, bx, by, escala, corA, corB, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(bx, by);
  ctx.scale(escala, escala);
  ctx.fillStyle = corA;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(26, -12, 22, 6);
  ctx.lineTo(8, 28);
  ctx.lineTo(-8, 28);
  ctx.lineTo(-22, 6);
  ctx.quadraticCurveTo(-26, -12, 0, -34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = corB;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.quadraticCurveTo(11, -10, 9, 6);
  ctx.lineTo(4, 28);
  ctx.lineTo(-4, 28);
  ctx.lineTo(-9, 6);
  ctx.quadraticCurveTo(-11, -10, 0, -34);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(-19, 1, 38, 6);

  ctx.strokeStyle = corB;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  [-5, 0, 5].forEach((fx, i) => {
    ctx.beginPath();
    ctx.moveTo(fx, 28);
    ctx.quadraticCurveTo(fx + (i - 1) * 4, 38, fx + (i - 1) * 2, 46);
    ctx.stroke();
  });
  ctx.restore();
}

function desenharFlorPrimavera(ctx, cx, cy, r, corPetala, corCentro = '#FDE047', alpha = 0.88) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.fillStyle = corPetala;
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.36, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = corCentro;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function desenharMorcego(ctx, cx, cy, escala, cor = 'rgba(20, 6, 40, 0.78)', angulo = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angulo);
  ctx.scale(escala, escala);
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-4, -10);
  ctx.lineTo(-6, -4);
  ctx.quadraticCurveTo(-18, -14, -30, -4);
  ctx.quadraticCurveTo(-22, 1, -20, 8);
  ctx.quadraticCurveTo(-13, 2, -8, 9);
  ctx.quadraticCurveTo(-3, 5, 0, 9);
  ctx.quadraticCurveTo(3, 5, 8, 9);
  ctx.quadraticCurveTo(13, 2, 20, 8);
  ctx.quadraticCurveTo(22, 1, 30, -4);
  ctx.quadraticCurveTo(18, -14, 6, -4);
  ctx.lineTo(4, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function desenharFantasminha(
  ctx,
  gx,
  gy,
  escala = 1,
  alpha = 0.42,
  { corCorpo = '#FFFFFF', corContorno = null } = {}
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(gx, gy);
  ctx.scale(escala, escala);
  ctx.fillStyle = corCorpo;
  ctx.beginPath();
  ctx.arc(0, 0, 24, Math.PI, 0);
  ctx.lineTo(24, 28);
  ctx.quadraticCurveTo(18, 20, 12, 27);
  ctx.quadraticCurveTo(6, 33, 0, 26);
  ctx.quadraticCurveTo(-6, 33, -12, 27);
  ctx.quadraticCurveTo(-18, 20, -24, 28);
  ctx.closePath();
  ctx.fill();
  if (corContorno) {
    ctx.strokeStyle = corContorno;
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.fillStyle = '#2E1065';
  ctx.beginPath();
  ctx.arc(-8, -2, 3.6, 0, Math.PI * 2);
  ctx.arc(8, -2, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-13, 4, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(13, 4, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function desenharTeiaAranha(
  ctx,
  ox,
  oy,
  raio,
  cor = 'rgba(255, 255, 255, 0.22)',
  comAranha = true,
  corAranha = 'rgba(255, 255, 255, 0.5)'
) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.strokeStyle = cor;
  ctx.lineWidth = 1.9;
  const raios = 6;
  const angulos = [];
  for (let i = 0; i <= raios; i++) {
    const ang = (i * Math.PI) / (2 * raios);
    angulos.push(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * raio, Math.sin(ang) * raio);
    ctx.stroke();
  }
  [0.28, 0.52, 0.76, 0.96].forEach((fator) => {
    const dist = raio * fator;
    for (let i = 0; i < raios; i++) {
      const a1 = angulos[i];
      const a2 = angulos[i + 1];
      const am = (a1 + a2) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a1) * dist, Math.sin(a1) * dist);
      ctx.quadraticCurveTo(
        Math.cos(am) * (dist * 0.86),
        Math.sin(am) * (dist * 0.86),
        Math.cos(a2) * dist,
        Math.sin(a2) * dist
      );
      ctx.stroke();
    }
  });

  if (comAranha) {
    const sx = raio * 0.58;
    const sy = raio * 0.78;
    ctx.strokeStyle = cor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, raio * 0.42);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.fillStyle = corAranha;
    ctx.beginPath();
    ctx.arc(sx, sy + 4, 5.5, 0, Math.PI * 2);
    ctx.arc(sx, sy + 11, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function desenharSerpentina(ctx, x0, y0, dirX, comprimento, cor, alpha = 0.72) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = cor;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.bezierCurveTo(
    x0 + 42 * dirX,
    y0 + comprimento * 0.25,
    x0 - 22 * dirX,
    y0 + comprimento * 0.55,
    x0 + 36 * dirX,
    y0 + comprimento * 0.8
  );
  ctx.quadraticCurveTo(
    x0 + 14 * dirX,
    y0 + comprimento * 0.94,
    x0 + 28 * dirX,
    y0 + comprimento
  );
  ctx.stroke();
  ctx.restore();
}

/* ==========================================================================
   1. DECORAÇÕES DE FUNDO (STORY 1080x1920 + BORDAS DO FEED 1080x1080)
   ========================================================================== */

export function desenharDecoracoesFundo(ctx, tema, largura, altura) {
  const tipo = tema?.decoracao || 'padrao';
  if (tipo === 'padrao') return;
  const ehStory = altura > largura;

  if (tipo === 'festa_junina') {
    if (ehStory) {
      desenharBandeirinhasCurvas(ctx, -20, 4, largura / 2, 42, largura + 20, 4, {
        quantidade: 15,
        alturaBand: 36,
        alpha: 0.45,
        comSombra: false,
      });
      desenharBandeirinhasCurvas(ctx, -10, 14, largura / 2, 74, largura + 10, 14, {
        quantidade: 12,
        alturaBand: 56,
        alpha: 0.96,
      });
      desenharBalaoJunino(ctx, 102, 224, 0.86, '#F97316', '#EF4444', 0.72);
      desenharBalaoJunino(ctx, largura - 102, 226, 0.86, '#3B82F6', '#FACC15', 0.72);
      [
        [95, altura - 135, 14],
        [985, altura - 145, 15],
        [240, altura - 90, 10],
        [840, altura - 95, 10],
        [540, altura - 78, 12],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(254, 240, 138, 0.72)'));
    } else {
      [
        [20, 260, 8],
        [largura - 20, 260, 8],
        [20, 820, 9],
        [largura - 20, 820, 9],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(254, 240, 138, 0.65)'));
    }
  } else if (tipo === 'natal') {
    if (ehStory) {
      desenharRamoPinheiro(ctx, -10, 26, 290, 12, 1);
      desenharRamoPinheiro(ctx, largura + 10, 26, largura - 290, 12, -1);

      // Varal sutil de luzinhas douradas entre as guirlandas
      desenharVaralLuzes(ctx, 210, 16, largura / 2, 70, largura - 210, 16, {
        quantidade: 9,
        cores: ['#FEF08A', '#FDE047', '#FB923C'],
        raioLuz: 5.5,
        raioGlow: 20,
        alpha: 0.88,
      });

      desenharBolaNatal(ctx, 72, 0, 122, 28, '#FDE047', '#B45309', '#FFFFFF');
      desenharBolaNatal(ctx, 148, 0, 86, 20, '#F87171', '#991B1B', '#FDE68A');
      desenharBolaNatal(ctx, 214, 0, 56, 14, '#4ADE80', '#166534', '#FEF08A');
      desenharBolaNatal(ctx, largura - 72, 0, 118, 28, '#FDE047', '#B45309', '#FFFFFF');
      desenharBolaNatal(ctx, largura - 148, 0, 82, 20, '#4ADE80', '#166534', '#FDE68A');
      desenharBolaNatal(ctx, largura - 214, 0, 54, 14, '#F87171', '#991B1B', '#FEF08A');

      [
        [340, 82, 18],
        [540, 72, 20],
        [740, 82, 18],
        [105, 255, 22],
        [975, 255, 22],
        [88, altura - 145, 26],
        [992, altura - 155, 26],
        [300, altura - 95, 16],
        [780, altura - 95, 16],
      ].forEach(([x, y, r]) => desenharFlocoNeve(ctx, x, y, r, 'rgba(254, 243, 199, 0.46)'));
      [
        [540, altura - 86, 14],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(253, 224, 71, 0.78)'));
    } else {
      [
        [20, 160, 12],
        [largura - 20, 160, 12],
        [20, 920, 12],
        [largura - 20, 920, 12],
      ].forEach(([x, y, r]) => desenharFlocoNeve(ctx, x, y, r, 'rgba(254, 243, 199, 0.45)'));
    }
  } else if (tipo === 'ano_novo') {
    if (ehStory) {
      // Varal luminoso dourado + bandeirinhas champanhe delicadas no topo
      desenharVaralLuzes(ctx, -10, 12, largura / 2, 76, largura + 10, 12, {
        quantidade: 13,
        cores: ['#FEF08A', '#FBBF24', '#7DD3FC'],
        corFio: 'rgba(254, 243, 199, 0.55)',
        raioLuz: 6.5,
        raioGlow: 24,
        alpha: 0.96,
      });

      desenharFogoArtificio(ctx, 108, 124, 80, '#FDE047', '#7DD3FC', 0.85);
      desenharFogoArtificio(ctx, largura - 110, 126, 86, '#FBBF24', '#E0F2FE', 0.88);
      desenharFogoArtificio(ctx, 540, 74, 52, '#FEF08A', '#93C5FD', 0.68);
      desenharFogoArtificio(ctx, 115, altura - 118, 70, '#FDE047', '#7DD3FC', 0.72);
      desenharFogoArtificio(ctx, largura - 112, altura - 122, 74, '#FBBF24', '#BAE6FD', 0.74);

      [
        [270, 94, 14],
        [810, 94, 14],
        [102, 260, 16],
        [978, 260, 16],
        [340, altura - 86, 13],
        [740, altura - 86, 13],
        [540, altura - 78, 16],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(254, 243, 199, 0.86)'));
    } else {
      [
        [18, 180, 10],
        [largura - 18, 180, 10],
        [18, 900, 10],
        [largura - 18, 900, 10],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(254, 243, 199, 0.78)'));
    }
  } else if (tipo === 'carnaval') {
    const coresConfete = ['#FACC15', '#F472B6', '#2DD4BF', '#FB923C', '#C084FC', '#38BDF8'];
    if (ehStory) {
      // Bandeirinhas vibrantes de ponta a ponta + serpentinas duplas nos cantos
      desenharBandeirinhasCurvas(ctx, -10, 10, largura / 2, 68, largura + 10, 10, {
        quantidade: 14,
        alturaBand: 48,
        cores: coresConfete,
        formato: 'triangulo',
        alpha: 0.92,
      });
      desenharSerpentina(ctx, 26, 22, 1, 215, '#FACC15', 0.82);
      desenharSerpentina(ctx, 88, 14, 1, 155, '#2DD4BF', 0.72);
      desenharSerpentina(ctx, largura - 26, 22, -1, 215, '#F472B6', 0.82);
      desenharSerpentina(ctx, largura - 88, 14, -1, 155, '#38BDF8', 0.72);

      const pontos = [
        [145, 130],
        [240, 96],
        [840, 98],
        [935, 132],
        [115, 252],
        [965, 250],
        [36, 520],
        [1044, 560],
        [36, 1020],
        [1044, 1080],
        [95, altura - 135],
        [220, altura - 88],
        [410, altura - 76],
        [670, altura - 76],
        [860, altura - 92],
        [985, altura - 135],
      ];
      pontos.forEach(([px, py], idx) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((idx * 0.65) % Math.PI);
        ctx.fillStyle = coresConfete[idx % coresConfete.length];
        ctx.globalAlpha = 0.88;
        if (idx % 3 === 0) {
          retanguloArredondado(ctx, -11, -5, 22, 10, 4);
          ctx.fill();
        } else if (idx % 3 === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          desenharEstrela4Pontas(ctx, 0, 0, 12, coresConfete[idx % coresConfete.length], 0.92);
        }
        ctx.restore();
      });
    } else {
      desenharSerpentina(ctx, 14, 140, 0.4, 200, '#FACC15', 0.65);
      desenharSerpentina(ctx, largura - 14, 140, -0.4, 200, '#2DD4BF', 0.65);
    }
  } else if (tipo === 'pascoa') {
    const coresPastel = ['#FBCFE8', '#E9D5FF', '#BBF7D0', '#FEF08A', '#BAE6FD'];
    if (ehStory) {
      desenharBandeirinhasCurvas(ctx, -10, 10, largura / 2, 68, largura + 10, 10, {
        quantidade: 13,
        alturaBand: 48,
        cores: coresPastel,
        formato: 'triangulo',
        alpha: 0.92,
        corCorda: 'rgba(255, 255, 255, 0.6)',
      });
      [
        [96, 134, 18, '#FBCFE8'],
        [largura - 96, 136, 18, '#BBF7D0'],
        [105, altura - 130, 19, '#FEF08A'],
        [largura - 105, altura - 132, 19, '#FBCFE8'],
        [540, altura - 84, 16, '#E9D5FF'],
      ].forEach(([x, y, r, cor]) => desenharFlorPrimavera(ctx, x, y, r, cor, '#FDE047', 0.8));

      [
        [118, 245, 0.95, -0.25],
        [largura - 118, 245, 0.95, 0.25],
        [290, altura - 95, 0.85, 0.2],
        [790, altura - 95, 0.85, -0.2],
      ].forEach(([x, y, s, a]) => desenharPatinha(ctx, x, y, s, 'rgba(252, 231, 243, 0.42)', a));
    }
  } else if (tipo === 'farroupilha') {
    const desenharFaixasRS = (x0, y0, dir, comp = 260) => {
      const cores = ['#16A34A', '#DC2626', '#EAB308'];
      cores.forEach((cor, idx) => {
        ctx.save();
        ctx.strokeStyle = cor;
        ctx.globalAlpha = 0.82;
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + idx * 21 * dir);
        ctx.lineTo(x0 + comp * dir, y0 - comp * 0.72 * dir + idx * 21 * dir);
        ctx.stroke();
        ctx.restore();
      });
    };
    desenharFaixasRS(0, ehStory ? 195 : 150, 1, ehStory ? 265 : 190);
    desenharFaixasRS(largura, altura - (ehStory ? 195 : 150), -1, ehStory ? 265 : 190);
    if (ehStory) {
      // Bandeirinhas tricolores gaúchas elegantes no topo
      desenharBandeirinhasCurvas(ctx, 160, 10, largura / 2, 64, largura - 10, 10, {
        quantidade: 10,
        alturaBand: 44,
        cores: ['#16A34A', '#DC2626', '#EAB308'],
        formato: 'junina',
        alpha: 0.9,
        corCorda: 'rgba(254, 240, 138, 0.65)',
      });
      [
        [105, 250, 16],
        [largura - 105, 248, 16],
        [110, altura - 110, 16],
        [330, altura - 88, 11],
        [540, altura - 82, 15],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(253, 224, 71, 0.78)'));
    }
  } else if (tipo === 'dia_animais') {
    if (ehStory) {
      // Guirlanda de folhagens com patinhas e corações pendurados no topo
      desenharVaralPingentes(ctx, -10, 12, largura / 2, 66, largura + 10, 12, {
        quantidade: 11,
        corCorda: 'rgba(253, 230, 138, 0.6)',
        comFolhas: true,
        corFolhaA: '#10B981',
        corFolhaB: '#34D399',
        desenharItem: (px, py, i) => {
          if (i % 2 === 0) {
            desenharCoracao(ctx, px, py - 4, 13, '#FB923C', 0, 0.92);
          } else {
            desenharPatinha(ctx, px, py + 6, 0.72, '#FDE68A', 0, 0.92);
          }
        },
      });
      [
        [105, 248, 1.0, -0.25],
        [largura - 105, 248, 1.0, 0.25],
        [96, altura - 132, 1.05, 0.25],
        [largura - 96, altura - 132, 1.05, -0.25],
        [310, altura - 90, 0.85, -0.18],
        [770, altura - 90, 0.85, 0.18],
      ].forEach(([x, y, s, a]) =>
        desenharPatinha(ctx, x, y, s, 'rgba(253, 230, 138, 0.4)', a)
      );
      desenharCoracao(ctx, 540, altura - 98, 16, 'rgba(251, 146, 60, 0.75)', 0);
    }
  } else if (tipo === 'halloween') {
    desenharTeiaAranha(ctx, 0, 0, ehStory ? 235 : 140, 'rgba(255, 255, 255, 0.22)', ehStory);
    if (ehStory) {
      // Bandeirinhas temáticas roxo/laranja/amarelo conectando o topo
      desenharBandeirinhasCurvas(ctx, 165, 10, largura / 2, 62, largura - 175, 10, {
        quantidade: 9,
        alturaBand: 42,
        cores: ['#F97316', '#7C3AED', '#FACC15', '#EA580C'],
        formato: 'triangulo',
        alpha: 0.9,
        corCorda: 'rgba(253, 186, 116, 0.55)',
      });

      // Lua cheia luminosa no topo direito
      ctx.save();
      const luaX = largura - 102;
      const luaY = 104;
      const halo = ctx.createRadialGradient(luaX, luaY, 24, luaX, luaY, 96);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
      halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(luaX, luaY, 96, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
      ctx.beginPath();
      ctx.arc(luaX, luaY, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      desenharMorcego(ctx, largura - 165, 86, 0.95, 'rgba(30, 11, 59, 0.8)', -0.18);
      desenharMorcego(ctx, largura - 64, 134, 0.75, 'rgba(30, 11, 59, 0.8)', 0.16);
      desenharMorcego(ctx, 970, 248, 0.82, 'rgba(253, 186, 116, 0.45)', -0.14);

      desenharFantasminha(ctx, 108, 246, 1.0, 0.44);
      [
        [104, altura - 125, 15],
        [largura - 104, altura - 125, 15],
        [540, altura - 82, 13],
      ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, 'rgba(253, 186, 116, 0.72)'));
    }
  } else if (tipo === 'abril_laranja') {
    if (ehStory) {
      // Varal delicado de luzes quentes + pingentes de coração e patinha no topo
      desenharVaralPingentes(ctx, -10, 12, largura / 2, 66, largura + 10, 12, {
        quantidade: 11,
        corCorda: 'rgba(254, 215, 170, 0.65)',
        desenharItem: (px, py, i) => {
          if (i % 2 === 0) {
            desenharCoracao(ctx, px, py - 4, 13, '#FDBA74', 0, 0.92);
          } else {
            desenharPatinha(ctx, px, py + 6, 0.72, '#FFEDD5', 0, 0.88);
          }
        },
      });
      [
        [110, 248, 0.95, -0.2],
        [largura - 110, 248, 0.95, 0.2],
        [95, altura - 128, 1.0, 0.2],
        [largura - 95, altura - 128, 1.0, -0.2],
      ].forEach(([x, y, s, a]) => desenharPatinha(ctx, x, y, s, 'rgba(255, 237, 213, 0.36)', a));
      [
        [310, altura - 90, 12, 'rgba(254, 215, 170, 0.65)', -0.2],
        [540, altura - 92, 15, 'rgba(255, 237, 213, 0.78)', 0],
        [770, altura - 90, 12, 'rgba(254, 215, 170, 0.65)', 0.2],
      ].forEach(([x, y, s, cor, ang]) => desenharCoracao(ctx, x, y, s, cor, ang));
    }
  } else if (tipo === 'inverno') {
    if (ehStory) {
      // Varal invernal com flocos cristalinos pendurados em alturas alternadas
      desenharVaralPingentes(ctx, -10, 12, largura / 2, 62, largura + 10, 12, {
        quantidade: 11,
        corCorda: 'rgba(186, 230, 253, 0.58)',
        desenharItem: (px, py, i) => {
          desenharFlocoNeve(ctx, px, py + 12, i % 2 === 0 ? 18 : 13, '#E0F2FE', 0.88);
        },
      });
      [
        [102, 248, 25],
        [largura - 102, 248, 25],
        [92, altura - 138, 28],
        [295, altura - 92, 18],
        [540, altura - 82, 22],
        [785, altura - 92, 18],
        [988, altura - 138, 28],
      ].forEach(([x, y, r]) => desenharFlocoNeve(ctx, x, y, r, 'rgba(186, 230, 253, 0.48)'));
      [
        [165, 148, 5],
        [915, 148, 5],
        [190, altura - 140, 5],
        [890, altura - 140, 5],
      ].forEach(([x, y, r]) => {
        ctx.save();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.52)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  }
}

/* ==========================================================================
   2. DECORAÇÕES NAS FAIXAS LATERAIS DO CARD DO FEED (1080x1080)
      Aproveita os 154px livres à esquerda e à direita da foto dentro do card!
   ========================================================================== */

export function desenharDecoracoesCardFeed(
  ctx,
  tema,
  { cardX, cardY, cardW, cardH, fotoX, fotoY, fotoW }
) {
  const tipo = tema?.decoracao || 'padrao';
  if (tipo === 'padrao') return;

  const esqCentroX = cardX + (fotoX - cardX) / 2;
  const dirCentroX = fotoX + fotoW + (cardX + cardW - (fotoX + fotoW)) / 2;

  ctx.save();
  retanguloArredondado(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.clip();

  if (tipo === 'festa_junina') {
    desenharBandeirinhasCurvas(
      ctx,
      cardX - 6,
      cardY + 26,
      cardX + 95,
      cardY + 110,
      fotoX + 18,
      cardY - 6,
      {
        quantidade: 6,
        alturaBand: 30,
        alpha: 0.94,
        corCorda: 'rgba(124, 45, 18, 0.45)',
      }
    );
    desenharBandeirinhasCurvas(
      ctx,
      fotoX + fotoW - 18,
      cardY - 6,
      cardX + cardW - 95,
      cardY + 110,
      cardX + cardW + 6,
      cardY + 26,
      {
        quantidade: 6,
        alturaBand: 30,
        alpha: 0.94,
        corCorda: 'rgba(124, 45, 18, 0.45)',
      }
    );
    desenharBalaoJunino(ctx, esqCentroX - 6, fotoY + 240, 0.94, '#F97316', '#EF4444', 0.88);
    desenharBalaoJunino(ctx, dirCentroX + 6, fotoY + 240, 0.94, '#2563EB', '#FACC15', 0.88);
    [
      [esqCentroX + 18, fotoY + 385, 13, '#EA580C'],
      [esqCentroX - 18, fotoY + 455, 10, '#D97706'],
      [dirCentroX - 18, fotoY + 385, 13, '#EA580C'],
      [dirCentroX + 18, fotoY + 455, 10, '#D97706'],
    ].forEach(([x, y, r, cor]) => desenharEstrela4Pontas(ctx, x, y, r, cor, 0.62));
  } else if (tipo === 'natal') {
    // Ramo sutil de pinheiro no topo dos dois cantos + bolinhas 3D penduradas
    desenharRamoPinheiro(ctx, cardX - 6, cardY + 12, fotoX - 6, cardY + 6, 1);
    desenharRamoPinheiro(ctx, cardX + cardW + 6, cardY + 12, fotoX + fotoW + 6, cardY + 6, -1);

    desenharBolaNatal(ctx, cardX + 54, cardY, cardY + 124, 23, '#FDE047', '#B45309', '#FFFFFF');
    desenharBolaNatal(ctx, cardX + 114, cardY, cardY + 84, 17, '#F87171', '#991B1B', '#FDE68A');
    desenharBolaNatal(ctx, cardX + cardW - 54, cardY, cardY + 124, 23, '#FDE047', '#B45309', '#FFFFFF');
    desenharBolaNatal(ctx, cardX + cardW - 114, cardY, cardY + 84, 17, '#4ADE80', '#166534', '#FDE68A');

    [
      [esqCentroX - 10, fotoY + 285, 25],
      [esqCentroX + 14, fotoY + 415, 17],
      [dirCentroX + 10, fotoY + 285, 25],
      [dirCentroX - 14, fotoY + 415, 17],
    ].forEach(([x, y, r]) => desenharFlocoNeve(ctx, x, y, r, '#D97706', 0.42));
    [
      [esqCentroX + 20, fotoY + 215, 12],
      [dirCentroX - 20, fotoY + 215, 12],
      [esqCentroX - 18, fotoY + 485, 10],
      [dirCentroX + 18, fotoY + 485, 10],
    ].forEach(([x, y, r]) => desenharEstrela4Pontas(ctx, x, y, r, '#DC2626', 0.4));
  } else if (tipo === 'ano_novo') {
    desenharVaralLuzes(ctx, cardX - 4, cardY + 22, cardX + 92, cardY + 78, fotoX + 8, cardY - 4, {
      quantidade: 5,
      cores: ['#F59E0B', '#D97706', '#2563EB'],
      corFio: 'rgba(180, 83, 9, 0.35)',
      raioLuz: 5,
      raioGlow: 16,
      alpha: 0.85,
    });
    desenharVaralLuzes(
      ctx,
      fotoX + fotoW - 8,
      cardY - 4,
      cardX + cardW - 92,
      cardY + 78,
      cardX + cardW + 4,
      cardY + 22,
      {
        quantidade: 5,
        cores: ['#F59E0B', '#D97706', '#2563EB'],
        corFio: 'rgba(180, 83, 9, 0.35)',
        raioLuz: 5,
        raioGlow: 16,
        alpha: 0.85,
      }
    );
    desenharFogoArtificio(ctx, esqCentroX - 4, fotoY + 178, 56, '#D97706', '#2563EB', 0.65);
    desenharFogoArtificio(ctx, dirCentroX + 4, fotoY + 178, 56, '#D97706', '#2563EB', 0.65);
    [
      [esqCentroX + 12, fotoY + 320, 15, '#D97706'],
      [esqCentroX - 16, fotoY + 410, 11, '#2563EB'],
      [esqCentroX + 10, fotoY + 485, 13, '#F59E0B'],
      [dirCentroX - 12, fotoY + 320, 15, '#D97706'],
      [dirCentroX + 16, fotoY + 410, 11, '#2563EB'],
      [dirCentroX - 10, fotoY + 485, 13, '#F59E0B'],
    ].forEach(([x, y, r, cor]) => desenharEstrela4Pontas(ctx, x, y, r, cor, 0.65));
  } else if (tipo === 'carnaval') {
    const cores = ['#F59E0B', '#EC4899', '#14B8A6', '#8B5CF6', '#3B82F6'];
    desenharBandeirinhasCurvas(
      ctx,
      cardX - 4,
      cardY + 22,
      cardX + 92,
      cardY + 94,
      fotoX + 14,
      cardY - 4,
      {
        quantidade: 5,
        alturaBand: 26,
        cores,
        formato: 'triangulo',
        alpha: 0.86,
        corCorda: 'rgba(109, 40, 217, 0.42)',
      }
    );
    desenharBandeirinhasCurvas(
      ctx,
      fotoX + fotoW - 14,
      cardY - 4,
      cardX + cardW - 92,
      cardY + 94,
      cardX + cardW + 4,
      cardY + 22,
      {
        quantidade: 5,
        alturaBand: 26,
        cores,
        formato: 'triangulo',
        alpha: 0.86,
        corCorda: 'rgba(109, 40, 217, 0.42)',
      }
    );
    desenharSerpentina(ctx, cardX + 42, fotoY + 115, 0.8, 165, '#EC4899', 0.65);
    desenharSerpentina(ctx, cardX + cardW - 42, fotoY + 115, -0.8, 165, '#14B8A6', 0.65);

    const confetes = [
      [esqCentroX + 16, fotoY + 270],
      [esqCentroX - 16, fotoY + 355],
      [esqCentroX + 14, fotoY + 455],
      [dirCentroX - 16, fotoY + 270],
      [dirCentroX + 16, fotoY + 355],
      [dirCentroX - 14, fotoY + 455],
    ];
    confetes.forEach(([cx, cy], i) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(i * 0.75);
      ctx.fillStyle = cores[i % cores.length];
      ctx.globalAlpha = 0.74;
      if (i % 2 === 0) {
        retanguloArredondado(ctx, -10, -4.5, 20, 9, 4);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  } else if (tipo === 'pascoa') {
    const coresPastel = ['#F472B6', '#C084FC', '#4ADE80', '#FACC15', '#60A5FA'];
    desenharBandeirinhasCurvas(
      ctx,
      cardX - 4,
      cardY + 22,
      cardX + 92,
      cardY + 94,
      fotoX + 14,
      cardY - 4,
      {
        quantidade: 5,
        alturaBand: 26,
        cores: coresPastel,
        formato: 'triangulo',
        alpha: 0.82,
        corCorda: 'rgba(139, 107, 177, 0.45)',
      }
    );
    desenharBandeirinhasCurvas(
      ctx,
      fotoX + fotoW - 14,
      cardY - 4,
      cardX + cardW - 92,
      cardY + 94,
      cardX + cardW + 4,
      cardY + 22,
      {
        quantidade: 5,
        alturaBand: 26,
        cores: coresPastel,
        formato: 'triangulo',
        alpha: 0.82,
        corCorda: 'rgba(139, 107, 177, 0.45)',
      }
    );
    [
      [esqCentroX - 8, fotoY + 225, 18, '#F9A8D4'],
      [esqCentroX + 14, fotoY + 435, 16, '#C4B5FD'],
      [dirCentroX + 8, fotoY + 225, 18, '#86EFAC'],
      [dirCentroX - 14, fotoY + 435, 16, '#F9A8D4'],
    ].forEach(([x, y, r, cor]) => desenharFlorPrimavera(ctx, x, y, r, cor, '#FDE047', 0.84));
    desenharPatinha(ctx, esqCentroX + 6, fotoY + 335, 0.92, 'rgba(192, 132, 252, 0.36)', -0.2);
    desenharPatinha(ctx, dirCentroX - 6, fotoY + 335, 0.92, 'rgba(244, 114, 182, 0.36)', 0.2);
  } else if (tipo === 'farroupilha') {
    const coresRS = ['#16A34A', '#DC2626', '#EAB308'];
    coresRS.forEach((cor, idx) => {
      ctx.save();
      ctx.strokeStyle = cor;
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(cardX - 10, cardY + 96 + idx * 14);
      ctx.lineTo(cardX + 120 + idx * 14, cardY - 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cardX + cardW + 10, cardY + 96 + idx * 14);
      ctx.lineTo(cardX + cardW - 120 - idx * 14, cardY - 10);
      ctx.stroke();
      ctx.restore();
    });
    [
      [esqCentroX - 6, fotoY + 250, 16, '#CA8A04'],
      [esqCentroX + 12, fotoY + 375, 12, '#15803D'],
      [esqCentroX - 12, fotoY + 470, 10, '#DC2626'],
      [dirCentroX + 6, fotoY + 250, 16, '#CA8A04'],
      [dirCentroX - 12, fotoY + 375, 12, '#DC2626'],
      [dirCentroX + 12, fotoY + 470, 10, '#15803D'],
    ].forEach(([x, y, r, cor]) => desenharEstrela4Pontas(ctx, x, y, r, cor, 0.6));
  } else if (tipo === 'dia_animais') {
    // Guirlanda verde com corações e patinhas nos cantos superiores
    desenharVaralPingentes(ctx, cardX - 6, cardY + 24, cardX + 90, cardY + 86, fotoX + 10, cardY - 6, {
      quantidade: 4,
      corCorda: 'rgba(6, 95, 70, 0.42)',
      comFolhas: true,
      corFolhaA: '#059669',
      corFolhaB: '#34D399',
      desenharItem: (px, py, i) => {
        if (i % 2 === 0) desenharCoracao(ctx, px, py - 4, 10, '#EA580C', 0, 0.8);
        else desenharPatinha(ctx, px, py + 4, 0.56, '#065F46', 0, 0.72);
      },
    });
    desenharVaralPingentes(
      ctx,
      fotoX + fotoW - 10,
      cardY - 6,
      cardX + cardW - 90,
      cardY + 86,
      cardX + cardW + 6,
      cardY + 24,
      {
        quantidade: 4,
        corCorda: 'rgba(6, 95, 70, 0.42)',
        comFolhas: true,
        corFolhaA: '#059669',
        corFolhaB: '#34D399',
        desenharItem: (px, py, i) => {
          if (i % 2 === 0) desenharCoracao(ctx, px, py - 4, 10, '#EA580C', 0, 0.8);
          else desenharPatinha(ctx, px, py + 4, 0.56, '#065F46', 0, 0.72);
        },
      }
    );
    [
      [esqCentroX - 10, fotoY + 235, 1.0, -0.22],
      [esqCentroX + 12, fotoY + 375, 0.92, 0.2],
      [dirCentroX + 10, fotoY + 235, 1.0, 0.22],
      [dirCentroX - 12, fotoY + 375, 0.92, -0.2],
    ].forEach(([x, y, s, a]) => desenharPatinha(ctx, x, y, s, 'rgba(6, 95, 70, 0.26)', a));
    [
      [esqCentroX - 12, fotoY + 465, 12, 'rgba(234, 88, 12, 0.48)', -0.15],
      [dirCentroX + 12, fotoY + 465, 12, 'rgba(234, 88, 12, 0.48)', 0.15],
    ].forEach(([x, y, s, cor, ang]) => desenharCoracao(ctx, x, y, s, cor, ang));
  } else if (tipo === 'halloween') {
    desenharTeiaAranha(
      ctx,
      cardX,
      cardY,
      142,
      'rgba(76, 29, 149, 0.3)',
      true,
      'rgba(76, 29, 149, 0.65)'
    );
    ctx.save();
    const luaX = dirCentroX + 8;
    const luaY = fotoY + 78;
    ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
    ctx.beginPath();
    ctx.arc(luaX, luaY, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FB923C';
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.arc(luaX, luaY, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    desenharMorcego(ctx, dirCentroX - 14, fotoY + 62, 0.82, 'rgba(76, 29, 149, 0.78)', -0.16);
    desenharMorcego(ctx, dirCentroX + 20, fotoY + 138, 0.68, 'rgba(76, 29, 149, 0.68)', 0.18);
    desenharMorcego(ctx, esqCentroX - 8, fotoY + 250, 0.78, 'rgba(76, 29, 149, 0.62)', -0.14);

    // Fantasminha com contorno lilás nítido para destacar no card claro do Feed
    desenharFantasminha(ctx, dirCentroX + 4, fotoY + 315, 0.96, 0.95, {
      corCorpo: '#F5F3FF',
      corContorno: 'rgba(109, 40, 217, 0.52)',
    });
    desenharEstrela4Pontas(ctx, esqCentroX + 12, fotoY + 395, 13, '#F97316', 0.62);
    desenharEstrela4Pontas(ctx, dirCentroX - 16, fotoY + 445, 12, '#7C3AED', 0.55);
  } else if (tipo === 'abril_laranja') {
    // Varal delicado laranja/pêssego nos cantos superiores do card
    desenharVaralPingentes(ctx, cardX - 6, cardY + 24, cardX + 90, cardY + 86, fotoX + 10, cardY - 6, {
      quantidade: 4,
      corCorda: 'rgba(194, 65, 12, 0.42)',
      desenharItem: (px, py, i) => {
        if (i % 2 === 0) desenharCoracao(ctx, px, py - 4, 10, '#EA580C', 0, 0.82);
        else desenharPatinha(ctx, px, py + 4, 0.56, '#C2410C', 0, 0.72);
      },
    });
    desenharVaralPingentes(
      ctx,
      fotoX + fotoW - 10,
      cardY - 6,
      cardX + cardW - 90,
      cardY + 86,
      cardX + cardW + 6,
      cardY + 24,
      {
        quantidade: 4,
        corCorda: 'rgba(194, 65, 12, 0.42)',
        desenharItem: (px, py, i) => {
          if (i % 2 === 0) desenharCoracao(ctx, px, py - 4, 10, '#EA580C', 0, 0.82);
          else desenharPatinha(ctx, px, py + 4, 0.56, '#C2410C', 0, 0.72);
        },
      }
    );
    [
      [esqCentroX - 10, fotoY + 235, 0.96, -0.25],
      [esqCentroX + 14, fotoY + 385, 0.9, 0.2],
      [dirCentroX + 10, fotoY + 235, 0.96, 0.25],
      [dirCentroX - 14, fotoY + 385, 0.9, -0.2],
    ].forEach(([x, y, s, a]) => desenharPatinha(ctx, x, y, s, 'rgba(234, 88, 12, 0.26)', a));
    [
      [esqCentroX - 10, fotoY + 470, 12, 'rgba(234, 88, 12, 0.48)', -0.15],
      [dirCentroX + 10, fotoY + 470, 12, 'rgba(234, 88, 12, 0.48)', 0.15],
    ].forEach(([x, y, s, cor, ang]) => desenharCoracao(ctx, x, y, s, cor, ang));
  } else if (tipo === 'inverno') {
    desenharVaralPingentes(ctx, cardX - 6, cardY + 24, cardX + 90, cardY + 84, fotoX + 10, cardY - 6, {
      quantidade: 4,
      corCorda: 'rgba(30, 58, 95, 0.35)',
      desenharItem: (px, py, i) => {
        desenharFlocoNeve(ctx, px, py + 10, i % 2 === 0 ? 14 : 11, '#2563EB', 0.62);
      },
    });
    desenharVaralPingentes(
      ctx,
      fotoX + fotoW - 10,
      cardY - 6,
      cardX + cardW - 90,
      cardY + 84,
      cardX + cardW + 6,
      cardY + 24,
      {
        quantidade: 4,
        corCorda: 'rgba(30, 58, 95, 0.35)',
        desenharItem: (px, py, i) => {
          desenharFlocoNeve(ctx, px, py + 10, i % 2 === 0 ? 14 : 11, '#2563EB', 0.62);
        },
      }
    );
    [
      [esqCentroX - 10, fotoY + 245, 28],
      [esqCentroX + 12, fotoY + 395, 22],
      [dirCentroX + 10, fotoY + 245, 28],
      [dirCentroX - 12, fotoY + 395, 22],
    ].forEach(([x, y, r]) => desenharFlocoNeve(ctx, x, y, r, '#2563EB', 0.34));
    [
      [esqCentroX + 18, fotoY + 315, 5],
      [dirCentroX - 18, fotoY + 315, 5],
      [esqCentroX - 14, fotoY + 475, 5],
      [dirCentroX + 14, fotoY + 475, 5],
    ].forEach(([x, y, r]) => {
      ctx.fillStyle = 'rgba(159, 18, 57, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/* ==========================================================================
   3. ILUSTRAÇÕES NOS CANTOS DA FOTO DO PET (STORY E FEED)
      Escala generosa e bem desenhada, ocupando um cantinho da imagem com
      acabamento profissional e sombra suave sem cobrir o centro/rosto.
   ========================================================================== */

export function desenharDetalheTemaNaFoto(
  ctx,
  tema,
  fotoX,
  fotoY,
  fotoW,
  fotoH,
  { ehFeed = false } = {}
) {
  const tipo = tema?.decoracao || 'padrao';
  if (tipo === 'padrao') return;

  const esc = ehFeed ? 1.06 : 1.32;

  if (tipo === 'festa_junina') {
    // 1) Fogueirinha luminosa com brasas no canto inferior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 50 * esc, fotoY + fotoH - 38 * esc);
    ctx.scale(esc, esc);

    const halo = ctx.createRadialGradient(0, -10, 4, 0, -10, 56);
    halo.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
    halo.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -10, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(-27, 16);
    ctx.lineTo(27, -2);
    ctx.moveTo(27, 16);
    ctx.lineTo(-27, -2);
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, 14);
    ctx.lineTo(20, -1);
    ctx.stroke();

    const gradChama = ctx.createLinearGradient(0, -46, 0, 12);
    gradChama.addColorStop(0, '#FB923C');
    gradChama.addColorStop(1, '#DC2626');
    ctx.fillStyle = gradChama;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.bezierCurveTo(25, -22, 29, 4, 0, 12);
    ctx.bezierCurveTo(-29, 4, -25, -22, 0, -48);
    ctx.fill();

    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(2, -35);
    ctx.bezierCurveTo(18, -14, 18, 4, 0, 10);
    ctx.bezierCurveTo(-18, 4, -16, -14, 2, -35);
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, -23);
    ctx.bezierCurveTo(10, -8, 10, 4, 0, 8);
    ctx.bezierCurveTo(-10, 4, -10, -8, 0, -23);
    ctx.fill();

    [
      [-15, -45, 3.2],
      [16, -41, 2.6],
      [5, -55, 2.4],
      [-7, -51, 2.2],
    ].forEach(([ex, ey, er]) => {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 2) Chapéu de palha junino no canto superior esquerdo
    ctx.save();
    ctx.translate(fotoX + 46 * esc, fotoY + (ehFeed ? 30 : 28) * esc);
    ctx.rotate(-0.24);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    const gradAba = ctx.createLinearGradient(-46, 0, 46, 16);
    gradAba.addColorStop(0, '#FDE047');
    gradAba.addColorStop(1, '#D97706');
    ctx.fillStyle = gradAba;
    ctx.beginPath();
    ctx.ellipse(0, 8, 46, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    const gradCopa = ctx.createLinearGradient(-24, -22, 24, 8);
    gradCopa.addColorStop(0, '#FEF08A');
    gradCopa.addColorStop(1, '#CA8A04');
    ctx.fillStyle = gradCopa;
    ctx.beginPath();
    ctx.moveTo(-25, 6);
    ctx.quadraticCurveTo(-22, -22, 0, -22);
    ctx.quadraticCurveTo(22, -22, 25, 6);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(146, 64, 14, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.quadraticCurveTo(0, -1, 20, -6);
    ctx.stroke();

    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.moveTo(-24, 1);
    ctx.quadraticCurveTo(0, 8, 24, 1);
    ctx.lineTo(25, 7);
    ctx.quadraticCurveTo(0, 14, -25, 7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2563EB';
    retanguloArredondado(ctx, 5, -14, 10, 9, 2);
    ctx.fill();
    ctx.restore();
  } else if (tipo === 'natal') {
    // 1) Gorro de Papai Noel no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 34 * esc, fotoY + (ehFeed ? 26 : 22) * esc);
    ctx.rotate(0.28);
    ctx.scale(esc, esc);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;

    const gradGorro = ctx.createLinearGradient(-34, -30, 36, 16);
    gradGorro.addColorStop(0, '#EF4444');
    gradGorro.addColorStop(0.65, '#DC2626');
    gradGorro.addColorStop(1, '#991B1B');
    ctx.fillStyle = gradGorro;
    ctx.beginPath();
    ctx.moveTo(-42, 12);
    ctx.bezierCurveTo(-24, -32, 24, -34, 46, -2);
    ctx.quadraticCurveTo(38, 8, 30, 14);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    const gradPom = ctx.createRadialGradient(45, -4, 2, 48, -2, 14);
    gradPom.addColorStop(0, '#FFFFFF');
    gradPom.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = gradPom;
    ctx.beginPath();
    ctx.arc(48, -2, 13, 0, Math.PI * 2);
    ctx.fill();

    const gradBarra = ctx.createLinearGradient(0, 4, 0, 24);
    gradBarra.addColorStop(0, '#FFFFFF');
    gradBarra.addColorStop(1, '#E2E8F0');
    ctx.fillStyle = gradBarra;
    retanguloArredondado(ctx, -46, 6, 84, 19, 9.5);
    ctx.fill();
    ctx.restore();

    // 2) Ramo de azevinho no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 44 * esc, fotoY + fotoH - 30 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const desenharFolhaAzevinho = (rot) => {
      ctx.save();
      ctx.rotate(rot);
      const gradF = ctx.createLinearGradient(0, 0, 36, 0);
      gradF.addColorStop(0, '#166534');
      gradF.addColorStop(1, '#22C55E');
      ctx.fillStyle = gradF;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10, -14, 21, -8);
      ctx.quadraticCurveTo(27, -12, 38, 0);
      ctx.quadraticCurveTo(27, 12, 21, 8);
      ctx.quadraticCurveTo(10, 14, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(3, 0);
      ctx.lineTo(32, 0);
      ctx.stroke();
      ctx.restore();
    };
    desenharFolhaAzevinho(-0.65);
    desenharFolhaAzevinho(0.25);
    desenharFolhaAzevinho(2.35);

    ctx.shadowColor = 'transparent';
    [
      [-4, 2],
      [7, 4],
      [1, -6],
    ].forEach(([bx, by]) => {
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(bx - 2, by - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  } else if (tipo === 'ano_novo') {
    // 1) Estouro dourado de estrelas + fogos no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 42 * esc, fotoY + 40 * esc);
    ctx.scale(esc, esc);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.5)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(14, 43, 82, 0.45)';
    ctx.shadowBlur = 10;
    desenharEstrela4Pontas(ctx, 0, 0, 26, '#FDE047', 1);
    desenharEstrela4Pontas(ctx, -28, 16, 15, '#FFFFFF', 0.96);
    desenharEstrela4Pontas(ctx, 16, 28, 13, '#7DD3FC', 0.96);
    desenharEstrela4Pontas(ctx, -20, -20, 10, '#FEF08A', 0.95);
    ctx.restore();

    // 2) Taças de espumante brindando com bolhas douradas no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 52 * esc, fotoY + fotoH - 40 * esc);
    ctx.scale(esc, esc);

    const haloT = ctx.createRadialGradient(0, -10, 4, 0, -10, 46);
    haloT.addColorStop(0, 'rgba(254, 240, 138, 0.4)');
    haloT.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = haloT;
    ctx.beginPath();
    ctx.arc(0, -10, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const desenharTaca = (tx, ty, rot) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 25);
      ctx.moveTo(-11, 25);
      ctx.lineTo(11, 25);
      ctx.stroke();

      ctx.fillStyle = 'rgba(240, 249, 255, 0.94)';
      ctx.beginPath();
      ctx.moveTo(-11, -23);
      ctx.lineTo(11, -23);
      ctx.quadraticCurveTo(11, 6, 0, 8);
      ctx.quadraticCurveTo(-11, 6, -11, -23);
      ctx.closePath();
      ctx.fill();

      const gradEsp = ctx.createLinearGradient(0, -15, 0, 6);
      gradEsp.addColorStop(0, '#FEF08A');
      gradEsp.addColorStop(1, '#F59E0B');
      ctx.fillStyle = gradEsp;
      ctx.beginPath();
      ctx.moveTo(-8.5, -13);
      ctx.lineTo(8.5, -13);
      ctx.quadraticCurveTo(8.5, 4, 0, 6);
      ctx.quadraticCurveTo(-8.5, 4, -8.5, -13);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    desenharTaca(-13, 2, 0.24);
    desenharTaca(13, 2, -0.24);
    ctx.shadowColor = 'transparent';
    desenharEstrela4Pontas(ctx, 0, -28, 14, '#FEF08A', 1);
    ctx.restore();
  } else if (tipo === 'carnaval') {
    // 1) Máscara de Carnaval veneziana com plumas no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 56 * esc, fotoY + (ehFeed ? 36 : 34) * esc);
    ctx.rotate(0.18);
    ctx.scale(esc, esc);

    [
      [22, -16, 0.35, '#2DD4BF'],
      [12, -24, 0.05, '#FACC15'],
      [28, -4, 0.65, '#F472B6'],
    ].forEach(([px, py, rot, cor]) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.ellipse(0, -12, 8, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -27);
      ctx.stroke();
      ctx.restore();
    });

    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    const gradMasc = ctx.createLinearGradient(-44, -14, 44, 16);
    gradMasc.addColorStop(0, '#7E22CE');
    gradMasc.addColorStop(0.5, '#EC4899');
    gradMasc.addColorStop(1, '#F59E0B');
    ctx.fillStyle = gradMasc;
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(16, -22, 40, -18, 46, -6);
    ctx.bezierCurveTo(42, 14, 24, 20, 12, 12);
    ctx.quadraticCurveTo(0, 6, -12, 12);
    ctx.bezierCurveTo(-24, 20, -42, 14, -46, -6);
    ctx.bezierCurveTo(-40, -18, -16, -22, 0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#2E1065';
    ctx.beginPath();
    ctx.ellipse(-18, 0, 10, 6.2, -0.15, 0, Math.PI * 2);
    ctx.ellipse(18, 0, 10, 6.2, 0.15, 0, Math.PI * 2);
    ctx.fill();

    desenharEstrela4Pontas(ctx, 0, -5, 8, '#FEF08A', 1);
    ctx.restore();

    // 2) Explosão de serpentinas e confetes no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 42 * esc, fotoY + fotoH - 34 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#2DD4BF';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-22, 10);
    ctx.bezierCurveTo(-8, -12, 10, 16, 26, -6);
    ctx.stroke();
    ctx.strokeStyle = '#F472B6';
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.bezierCurveTo(2, 6, 12, -16, 28, 6);
    ctx.stroke();
    desenharEstrela4Pontas(ctx, 0, -6, 15, '#FACC15', 1);
    desenharEstrela4Pontas(ctx, 22, 10, 10, '#FFFFFF', 0.95);
    ctx.restore();
  } else if (tipo === 'pascoa') {
    // 1) Orelhinhas de coelho com florzinha no canto superior esquerdo (seguras do cabeçalho do Feed!)
    ctx.save();
    ctx.translate(fotoX + 48 * esc, fotoY + (ehFeed ? 34 : 30) * esc);
    ctx.rotate(-0.28);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    [
      [-13, -0.2],
      [13, 0.2],
    ].forEach(([ox, rot]) => {
      ctx.save();
      ctx.translate(ox, 0);
      ctx.rotate(rot);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#DDD6FE';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(0, -14, 10.5, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.ellipse(0, -13, 5.2, 14.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.shadowColor = 'transparent';
    desenharFlorPrimavera(ctx, 0, 6, 11, '#C4B5FD', '#FEF08A', 1);
    ctx.restore();

    // 2) Dois ovinhos de Páscoa decorados com folhinhas no canto inferior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 50 * esc, fotoY + fotoH - 34 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    const desenharOvo = (ox, oy, rx, ry, rot, corA, corB, corFaixa) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      const gradO = ctx.createLinearGradient(-rx, -ry, rx, ry);
      gradO.addColorStop(0, corA);
      gradO.addColorStop(1, corB);
      ctx.fillStyle = gradO;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = corFaixa;
      ctx.fillRect(-rx, -4, rx * 2, 8);
      ctx.fillStyle = '#FFFFFF';
      [-8, 0, 8].forEach((dx) => {
        ctx.beginPath();
        ctx.arc(dx, -11, 2.8, 0, Math.PI * 2);
        ctx.arc(dx, 11, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
      ctx.restore();
    };

    desenharOvo(-17, 4, 16, 21, -0.22, '#FBCFE8', '#EC4899', '#FEF08A');
    desenharOvo(11, 2, 17, 23, 0.16, '#E9D5FF', '#8B5CF6', '#86EFAC');
    ctx.shadowColor = 'transparent';
    desenharFlorPrimavera(ctx, -3, 18, 9, '#FEF08A', '#F472B6', 1);
    ctx.restore();
  } else if (tipo === 'farroupilha') {
    // 1) Lenço gaúcho vermelho dobrado com borda dourada no canto superior esquerdo
    ctx.save();
    ctx.translate(fotoX + 18 * esc, fotoY + 18 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    const gradLenco = ctx.createLinearGradient(-20, -20, 52, 52);
    gradLenco.addColorStop(0, '#EF4444');
    gradLenco.addColorStop(1, '#991B1B');
    ctx.fillStyle = gradLenco;
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.lineTo(68, -18);
    ctx.quadraticCurveTo(24, 20, -18, 68);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(58, -15);
    ctx.quadraticCurveTo(20, 17, -15, 58);
    ctx.stroke();

    desenharEstrela4Pontas(ctx, 6, 6, 11, '#FEF08A', 1);
    ctx.restore();

    // 2) Cuia de chimarrão com bomba e vapor quentinho no canto inferior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 50 * esc, fotoY + fotoH - 40 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    // Bomba prateada inclinada
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 4.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, -8);
    ctx.lineTo(25, -38);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(15, -22);
    ctx.lineTo(18.5, -27);
    ctx.stroke();

    // Erva-mate verde
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(0, -10, 21, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.ellipse(-6, -12, 12.5, 6, -0.15, 0, Math.PI * 2);
    ctx.fill();

    // Corpo da cuia
    const gradCuia = ctx.createLinearGradient(-22, -8, 24, 24);
    gradCuia.addColorStop(0, '#B45309');
    gradCuia.addColorStop(0.55, '#92400E');
    gradCuia.addColorStop(1, '#5C240A');
    ctx.fillStyle = gradCuia;
    ctx.beginPath();
    ctx.moveTo(-22, -8);
    ctx.bezierCurveTo(-25, 6, -14, 18, -10, 22);
    ctx.lineTo(-14, 28);
    ctx.lineTo(14, 28);
    ctx.lineTo(10, 22);
    ctx.bezierCurveTo(14, 18, 25, 6, 22, -8);
    ctx.closePath();
    ctx.fill();

    // Bocal prateado e vaporzinho sutil
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#CBD5E1';
    retanguloArredondado(ctx, -23, -11, 46, 6, 3);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.quadraticCurveTo(-13, -30, -7, -38);
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(5, -31, -1, -39);
    ctx.stroke();
    ctx.restore();
  } else if (tipo === 'dia_animais') {
    // 1) Selo coração com patinha e folhinhas no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 50 * esc, fotoY + 38 * esc);
    ctx.rotate(0.14);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    [-0.9, 0.9].forEach((rot, idx) => {
      ctx.save();
      ctx.translate(idx === 0 ? -25 : 25, 12);
      ctx.rotate(rot);
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.5, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    desenharCoracao(ctx, 0, -14, 29, '#FFFFFF', 0, 0.96);
    desenharCoracao(ctx, 0, -11, 25, '#EA580C', 0, 1);

    ctx.shadowColor = 'transparent';
    desenharPatinha(ctx, 0, 6, 0.76, '#FEF3C7', 0, 1);
    ctx.restore();

    // 2) Ossinho simpático com coração no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 48 * esc, fotoY + fotoH - 32 * esc);
    ctx.rotate(-0.22);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = '#FEF3C7';
    retanguloArredondado(ctx, -23, -6.5, 46, 13, 5);
    ctx.fill();
    [
      [-23, -6.5],
      [-23, 6.5],
      [23, -6.5],
      [23, 6.5],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowColor = 'transparent';
    desenharCoracao(ctx, 0, -6, 8, '#EA580C', 0, 1);
    ctx.restore();
  } else if (tipo === 'halloween') {
    // 1) Abóbora Jack-o'-lantern luminosa no canto inferior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 50 * esc, fotoY + fotoH - 36 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;

    ctx.fillStyle = '#C2410C';
    ctx.beginPath();
    ctx.ellipse(-15, 2, 16, 21, -0.1, 0, Math.PI * 2);
    ctx.ellipse(15, 2, 16, 21, 0.1, 0, Math.PI * 2);
    ctx.fill();

    const gradAb = ctx.createRadialGradient(-4, -6, 3, 0, 2, 24);
    gradAb.addColorStop(0, '#FB923C');
    gradAb.addColorStop(1, '#EA580C');
    ctx.fillStyle = gradAb;
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.quadraticCurveTo(-2, -30, 5, -31);
    ctx.lineTo(8, -26);
    ctx.quadraticCurveTo(3, -24, 4, -18);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(4, -22);
    ctx.bezierCurveTo(14, -28, 22, -18, 16, -13);
    ctx.stroke();

    ctx.shadowColor = 'rgba(254, 240, 138, 0.9)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(-4, -2);
    ctx.lineTo(-8, -9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.lineTo(12, -2);
    ctx.lineTo(8, -9);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 5, 11, 0.18, Math.PI - 0.18);
    ctx.lineTo(0, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2) Chapéu de bruxa estiloso no canto superior esquerdo
    ctx.save();
    ctx.translate(fotoX + 46 * esc, fotoY + (ehFeed ? 34 : 30) * esc);
    ctx.rotate(-0.24);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    ctx.fillStyle = '#4C1D95';
    ctx.beginPath();
    ctx.ellipse(0, 9, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    const gradChapeu = ctx.createLinearGradient(-20, -28, 20, 10);
    gradChapeu.addColorStop(0, '#7C3AED');
    gradChapeu.addColorStop(1, '#2E1065');
    ctx.fillStyle = gradChapeu;
    ctx.beginPath();
    ctx.moveTo(-22, 7);
    ctx.quadraticCurveTo(-12, -22, 6, -32);
    ctx.quadraticCurveTo(18, -32, 20, -22);
    ctx.quadraticCurveTo(12, -20, 10, -14);
    ctx.lineTo(22, 7);
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.moveTo(-20, 2);
    ctx.quadraticCurveTo(0, 8, 20, 2);
    ctx.lineTo(21, 8);
    ctx.quadraticCurveTo(0, 14, -21, 8);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2.6;
    retanguloArredondado(ctx, -6, 1, 12, 10, 2);
    ctx.stroke();
    ctx.restore();
  } else if (tipo === 'abril_laranja') {
    // 1) Laço de conscientização laranja autêntico 3D no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 48 * esc, fotoY + 46 * esc);
    ctx.rotate(0.12);
    ctx.scale(esc, esc);

    // Halo suave creme atrás para garantir leitura sobre qualquer foto
    const haloL = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
    haloL.addColorStop(0, 'rgba(255, 247, 237, 0.55)');
    haloL.addColorStop(1, 'rgba(255, 247, 237, 0)');
    ctx.fillStyle = haloL;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    ctx.strokeStyle = '#C2410C';
    ctx.lineWidth = 13.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, 28);
    ctx.bezierCurveTo(-2, 4, 24, -14, 0, -26);
    ctx.stroke();

    const gradLaco = ctx.createLinearGradient(-16, -26, 18, 28);
    gradLaco.addColorStop(0, '#FDBA74');
    gradLaco.addColorStop(0.45, '#FB923C');
    gradLaco.addColorStop(1, '#EA580C');
    ctx.strokeStyle = gradLaco;
    ctx.lineWidth = 13.5;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.bezierCurveTo(-24, -14, 2, 4, 16, 28);
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255, 247, 237, 0.6)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-1, -24);
    ctx.bezierCurveTo(-20, -13, 1, 3, 14, 25);
    ctx.stroke();
    ctx.restore();

    // 2) Coração laranja com patinha creme no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 46 * esc, fotoY + fotoH - 40 * esc);
    ctx.rotate(-0.14);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    desenharCoracao(ctx, 0, -14, 27, '#FFFFFF', 0, 0.96);
    desenharCoracao(ctx, 0, -11, 23, '#EA580C', 0, 1);
    ctx.shadowColor = 'transparent';
    desenharPatinha(ctx, 0, 5, 0.72, '#FFEDD5', 0, 1);
    ctx.restore();
  } else if (tipo === 'inverno') {
    // 1) Cachecol aconchegante com listras e franjinhas no canto inferior esquerdo
    ctx.save();
    ctx.translate(fotoX + 28 * esc, fotoY + fotoH - 36 * esc);
    ctx.scale(esc, esc);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;

    const gradPonta = ctx.createLinearGradient(34, 4, 56, 44);
    gradPonta.addColorStop(0, '#9F1239');
    gradPonta.addColorStop(1, '#881337');
    ctx.fillStyle = gradPonta;
    retanguloArredondado(ctx, 36, 4, 22, 36, 6);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const fx = 40 + i * 4.6;
      ctx.beginPath();
      ctx.moveTo(fx, 40);
      ctx.lineTo(fx, 48);
      ctx.stroke();
    }

    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 8;
    const gradFaixa = ctx.createLinearGradient(0, -2, 68, 20);
    gradFaixa.addColorStop(0, '#BE123C');
    gradFaixa.addColorStop(1, '#9F1239');
    ctx.fillStyle = gradFaixa;
    retanguloArredondado(ctx, -4, -2, 70, 22, 10);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(10, -2, 5, 22);
    ctx.fillRect(21, -2, 5, 22);
    ctx.fillRect(36, 26, 22, 4.5);
    ctx.restore();

    // 2) Trio de flocos de neve cristalinos com brilho gelado no canto superior direito
    ctx.save();
    ctx.translate(fotoX + fotoW - 42 * esc, fotoY + 38 * esc);
    ctx.scale(esc, esc);
    const haloF = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
    haloF.addColorStop(0, 'rgba(30, 58, 95, 0.42)');
    haloF.addColorStop(1, 'rgba(30, 58, 95, 0)');
    ctx.fillStyle = haloF;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
    ctx.shadowBlur = 12;
    desenharFlocoNeve(ctx, 0, 0, 24, '#FFFFFF', 0.98);
    desenharFlocoNeve(ctx, -28, 20, 14, '#BAE6FD', 0.94);
    desenharFlocoNeve(ctx, 18, 28, 11, '#E0F2FE', 0.92);
    ctx.restore();
  }
}
