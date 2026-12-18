import { useState, useCallback, useRef } from 'react';
import logoApiaSrc from '../assets/logo-apia.png';
import { resolverTema, TEMAS } from '../utils/temasSazonais.js';
import {
  desenharDecoracoesFundo,
  desenharDecoracoesCardFeed,
  desenharDetalheTemaNaFoto,
} from '../utils/decoracoesSazonaisCanvas.js';

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

const FEED_WIDTH = 1080;
const FEED_HEIGHT = 1080;

const CORES = {
  verdeEscuro: '#1E4633',
  verdeMaisEscuro: '#122C20',
  verdeClaro: '#EBF2EC',
  verdeMenta: '#A7F3D0',
  laranja: '#DE5A3A',
  grafite: '#2D3748',
  cinzaTexto: '#64748B',
  bordaSuave: '#D1E0D7',
  branco: '#FFFFFF',
};

const R2_PUBLIC_URL = (
  import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-6c79fa7c0e8844a99d6ece7130b802e0.r2.dev'
).replace(/\/+$/, '');

/**
 * Converte URLs públicas do Cloudflare R2 para o proxy same-origin (/r2-media/...)
 * configurado no vercel.json e vite.config.js, evitando erro de CORS / Tainted Canvas.
 */
function normalizarUrlImagemParaCanvas(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith(`${R2_PUBLIC_URL}/`)) {
    return `/r2-media/${url.slice(R2_PUBLIC_URL.length + 1)}`;
  }
  return url;
}

const cacheImagens = new Map();

function salvarNoCacheImagem(chave, img) {
  if (cacheImagens.size >= 40) {
    const primeiraChave = cacheImagens.keys().next().value;
    if (primeiraChave) cacheImagens.delete(primeiraChave);
  }
  cacheImagens.set(chave, img);
}

/**
 * Carrega uma imagem HTMLImageElement com cache em memória e crossOrigin="anonymous"
 * para evitar erro de "Tainted Canvas" ao exportar via toBlob / toDataURL.
 */
function carregarImagemSegura(url) {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(new Error('URL da imagem não informada.'));
      return;
    }

    const urlResolvida = normalizarUrlImagemParaCanvas(url);
    const emCache = cacheImagens.get(urlResolvida);
    if (emCache && emCache.complete && emCache.naturalWidth > 0) {
      resolve(emCache);
      return;
    }

    const img = new Image();
    if (
      !urlResolvida.startsWith('data:') &&
      !urlResolvida.startsWith('blob:') &&
      !urlResolvida.startsWith('/')
    ) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      salvarNoCacheImagem(urlResolvida, img);
      resolve(img);
    };
    img.onerror = () => {
      if (img.crossOrigin) {
        const imgFallback = new Image();
        imgFallback.onload = () => {
          salvarNoCacheImagem(urlResolvida, imgFallback);
          resolve(imgFallback);
        };
        imgFallback.onerror = (err) => reject(err);
        imgFallback.src = urlResolvida;
      } else {
        reject(new Error(`Falha ao carregar imagem: ${urlResolvida}`));
      }
    };

    img.src = urlResolvida;
  });
}

/**
 * Desenha um retângulo com cantos arredondados compatível com qualquer navegador.
 */
function desenharRetanguloArredondado(ctx, x, y, largura, altura, raio) {
  const r = Math.min(raio, largura / 2, altura / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + largura, y, x + largura, y + altura, r);
  ctx.arcTo(x + largura, y + altura, x, y + altura, r);
  ctx.arcTo(x, y + altura, x, y, r);
  ctx.arcTo(x, y, x + largura, y, r);
  ctx.closePath();
}

/**
 * Desenha uma imagem preenchendo toda a área destino sem distorcer (equivalente a object-fit: cover).
 */
function desenharImagemCover(ctx, img, x, y, largura, altura, raio = 0) {
  ctx.save();
  if (raio > 0) {
    desenharRetanguloArredondado(ctx, x, y, largura, altura, raio);
    ctx.clip();
  }

  const propImg = img.naturalWidth / img.naturalHeight;
  const propDest = largura / altura;

  let larguraDesenho = largura;
  let alturaDesenho = altura;
  let offsetX = x;
  let offsetY = y;

  if (propImg > propDest) {
    larguraDesenho = altura * propImg;
    offsetX = x - (larguraDesenho - largura) / 2;
  } else {
    alturaDesenho = largura / propImg;
    offsetY = y - (alturaDesenho - altura) / 2;
  }

  ctx.drawImage(img, offsetX, offsetY, larguraDesenho, alturaDesenho);
  ctx.restore();
}

/**
 * Trunca texto caso ultrapasse a largura máxima permitida no Canvas.
 */
function truncarTexto(ctx, texto, larguraMaxima) {
  if (!texto) return '';
  if (ctx.measureText(texto).width <= larguraMaxima) return texto;

  let resultado = texto;
  while (resultado.length > 0 && ctx.measureText(`${resultado}...`).width > larguraMaxima) {
    resultado = resultado.slice(0, -1);
  }
  return `${resultado.trim()}...`;
}

/**
 * Quebra um texto longo em múltiplas linhas respeitando a largura máxima e limite de linhas.
 */
function quebrarTextoEmLinhas(ctx, texto, larguraMaxima, maxLinhas = 4) {
  if (!texto) return [];
  const limpo = texto.replace(/\s+/g, ' ').trim();
  const palavras = limpo.split(' ');
  const linhas = [];
  let linhaAtual = '';

  for (let i = 0; i < palavras.length; i++) {
    const palavra = palavras[i];
    const tentativa = linhaAtual ? `${linhaAtual} ${palavra}` : palavra;

    if (ctx.measureText(tentativa).width <= larguraMaxima) {
      linhaAtual = tentativa;
    } else {
      if (linhas.length === maxLinhas - 1) {
        const restante = [linhaAtual, palavra, ...palavras.slice(i + 1)].filter(Boolean).join(' ');
        linhas.push(truncarTexto(ctx, restante, larguraMaxima));
        return linhas;
      }
      if (linhaAtual) {
        linhas.push(linhaAtual);
        linhaAtual = palavra;
      } else {
        linhas.push(truncarTexto(ctx, palavra, larguraMaxima));
        linhaAtual = '';
      }
    }
  }

  if (linhaAtual && linhas.length < maxLinhas) {
    linhas.push(linhaAtual);
  }

  return linhas;
}

function formatarDataEvento(dataStr) {
  if (!dataStr) return 'Data a confirmar';
  try {
    const dataObj = new Date(dataStr);
    if (Number.isNaN(dataObj.getTime())) return dataStr;
    return dataObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return dataStr;
  }
}

function formatarPorte(porte) {
  const mapa = {
    pequeno: 'Pequeno',
    medio: 'Médio',
    grande: 'Grande',
  };
  return mapa[porte?.toLowerCase()] || porte || 'Médio';
}

function formatarSexo(sexo) {
  if (!sexo) return 'Não informado';
  return sexo.toLowerCase() === 'macho' ? 'Macho' : 'Fêmea';
}

function formatarSaude(pet) {
  if (pet.isCastrated && pet.isVaccinated) return 'Castrado • Vacinado';
  if (pet.isCastrated) return 'Castrado';
  if (pet.isVaccinated) return 'Vacinado';
  return 'Avaliado pela ONG';
}

function obterAtributosPet(pet) {
  return [
    { rotulo: 'IDADE', valor: pet.age || 'Não informada' },
    { rotulo: 'PORTE', valor: formatarPorte(pet.size) },
    { rotulo: 'SEXO', valor: formatarSexo(pet.gender) },
    { rotulo: 'CUIDADOS', valor: formatarSaude(pet) },
  ];
}

/**
 * Desenha texto centralizado ajustando o tamanho da fonte caso a frase do tema seja longa.
 */
function desenharTextoBannerAjustado(ctx, texto, cx, cy, maxLargura, tamanhoBase, cor) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = cor;
  let tamanho = tamanhoBase;
  ctx.font = `800 ${tamanho}px Inter, Poppins, sans-serif`;
  while (ctx.measureText(texto).width > maxLargura && tamanho > 17) {
    tamanho -= 1;
    ctx.font = `800 ${tamanho}px Inter, Poppins, sans-serif`;
  }
  ctx.fillText(truncarTexto(ctx, texto, maxLargura), cx, cy);
  ctx.restore();
}

/**
 * Desenha fundo editorial com gradiente profundo, luzes orgânicas sutis e detalhes geométricos.
 */
function desenharFundoEditorial(ctx, largura, altura, tema = TEMAS.padrao) {
  const gradFundo = ctx.createLinearGradient(0, 0, largura * 0.4, altura);
  gradFundo.addColorStop(0, tema.fundo[0]);
  gradFundo.addColorStop(0.5, tema.fundo[1]);
  gradFundo.addColorStop(1, tema.fundo[2]);
  ctx.fillStyle = gradFundo;
  ctx.fillRect(0, 0, largura, altura);

  // Brilho quente sutil no topo direito
  const glowTopo = ctx.createRadialGradient(
    largura * 0.88,
    altura * 0.1,
    20,
    largura * 0.88,
    altura * 0.1,
    largura * 0.65
  );
  glowTopo.addColorStop(0, tema.glowTopo);
  glowTopo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowTopo;
  ctx.fillRect(0, 0, largura, altura);

  // Brilho suave na base esquerda
  const glowBase = ctx.createRadialGradient(
    largura * 0.12,
    altura * 0.88,
    20,
    largura * 0.12,
    altura * 0.88,
    largura * 0.6
  );
  glowBase.addColorStop(0, tema.glowBase);
  glowBase.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowBase;
  ctx.fillRect(0, 0, largura, altura);

  // Círculos decorativos muito sutis para profundidade
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(largura * 0.94, altura * 0.08, 190, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(largura * 0.06, altura * 0.92, 230, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Decorações temáticas sazonais no fundo
  desenharDecoracoesFundo(ctx, tema, largura, altura);
}

/**
 * Desenha um card de atributo com barrinha de destaque lateral e tipografia refinada.
 */
function desenharCardAtributo(
  ctx,
  bx,
  by,
  boxW,
  boxH,
  rotulo,
  valor,
  { compacto = false, tema = TEMAS.padrao } = {}
) {
  ctx.save();
  desenharRetanguloArredondado(ctx, bx, by, boxW, boxH, compacto ? 16 : 20);
  const gradBox = ctx.createLinearGradient(bx, by, bx, by + boxH);
  gradBox.addColorStop(0, tema.cardAtributoFundo[0]);
  gradBox.addColorStop(1, tema.cardAtributoFundo[1]);
  ctx.fillStyle = gradBox;
  ctx.fill();
  ctx.strokeStyle = tema.cardAtributoBorda;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Barrinha lateral de destaque do tema
  desenharRetanguloArredondado(
    ctx,
    bx + 12,
    by + (compacto ? 14 : 16),
    5,
    boxH - (compacto ? 28 : 32),
    3
  );
  ctx.fillStyle = tema.acento;
  ctx.fill();

  const textX = bx + 30;
  const maxTextW = boxW - 44;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#64748B';
  ctx.font = compacto
    ? '700 14px Inter, Poppins, sans-serif'
    : '700 16px Inter, Poppins, sans-serif';
  ctx.fillText(rotulo, textX, by + (compacto ? 27 : 32));

  ctx.fillStyle = '#1E293B';
  ctx.font = compacto
    ? '800 22px Inter, Poppins, sans-serif'
    : '800 26px Inter, Poppins, sans-serif';
  const valorTruncado = truncarTexto(ctx, valor, maxTextW);
  ctx.fillText(valorTruncado, textX, by + (compacto ? 56 : 65));
  ctx.restore();
}

/**
 * Renderiza o canvas 1080x1920 (Story 9:16) para Pet com suporte a temas sazonais.
 */
export function desenharCanvasStory(pet, imgPet, imgLogo, temaObj = TEMAS.padrao) {
  const tema = temaObj || TEMAS.padrao;
  const canvas = document.createElement('canvas');
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext('2d');

  // 1. FUNDO EDITORIAL COM PROFUNDIDADE E TEMA SAZONAL
  desenharFundoEditorial(ctx, STORY_WIDTH, STORY_HEIGHT, tema);

  // 2. CABEÇALHO COM LOGOTIPO OFICIAL DA APIA
  const headerY = 156;
  const headerH = 112;

  ctx.save();
  desenharRetanguloArredondado(ctx, 210, headerY, 660, headerH, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  if (imgLogo) {
    const alturaLogo = 80;
    const larguraLogo = (imgLogo.naturalWidth / imgLogo.naturalHeight) * alturaLogo;
    ctx.drawImage(imgLogo, 242, headerY + 16, larguraLogo, alturaLogo);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DC2626';
  ctx.font = '800 33px Montserrat, Inter, Poppins, sans-serif';
  ctx.fillText('ONG APIA', 392, headerY + 45);

  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '700 18px Inter, Poppins, sans-serif';
  ctx.fillText('Protetores Incondicionais dos Animais', 392, headerY + 72);

  ctx.fillStyle = CORES.laranja;
  ctx.font = '700 16px Montserrat, Inter, sans-serif';
  ctx.fillText('LAGOA VERMELHA • RS', 392, headerY + 95);
  ctx.restore();

  // Faixa Principal do Tema
  const bannerY = 288;
  const bannerH = 72;
  const bannerX = 86;
  const bannerW = STORY_WIDTH - 172;
  ctx.save();
  desenharRetanguloArredondado(ctx, bannerX, bannerY, bannerW, bannerH, 36);
  const gradBanner = ctx.createLinearGradient(bannerX, bannerY, bannerX + bannerW, bannerY + bannerH);
  gradBanner.addColorStop(0, tema.banner[0]);
  gradBanner.addColorStop(1, tema.banner[1]);
  ctx.fillStyle = gradBanner;
  ctx.shadowColor = tema.bannerSombra;
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  desenharTextoBannerAjustado(
    ctx,
    tema.fraseStory || tema.frase,
    STORY_WIDTH / 2,
    bannerY + bannerH / 2 + 1,
    bannerW - 56,
    33,
    tema.bannerTexto
  );

  // 3. CARD CENTRAL PREMIUM
  const cardX = 72;
  const cardY = 382;
  const cardW = 936;
  const cardH = 1152;

  ctx.save();
  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, 42);
  const gradCard = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  gradCard.addColorStop(0, tema.cardFundo[0]);
  gradCard.addColorStop(1, tema.cardFundo[1]);
  ctx.fillStyle = gradCard;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Foto do Pet em destaque (860 x 760 px)
  const fotoW = 860;
  const fotoH = 760;
  const fotoX = (STORY_WIDTH - fotoW) / 2;
  const fotoY = cardY + 32;

  ctx.save();
  desenharRetanguloArredondado(ctx, fotoX - 6, fotoY - 6, fotoW + 12, fotoH + 12, 32);
  ctx.fillStyle = tema.fotoMoldura;
  ctx.shadowColor = 'rgba(18, 44, 32, 0.16)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  desenharImagemCover(ctx, imgPet, fotoX, fotoY, fotoW, fotoH, 28);

  // Vinheta suave na base da foto para dar acabamento e contraste ao badge
  ctx.save();
  desenharRetanguloArredondado(ctx, fotoX, fotoY, fotoW, fotoH, 28);
  ctx.clip();
  const gradFotoBase = ctx.createLinearGradient(0, fotoY + fotoH - 140, 0, fotoY + fotoH);
  gradFotoBase.addColorStop(0, 'rgba(14, 36, 25, 0)');
  gradFotoBase.addColorStop(1, 'rgba(14, 36, 25, 0.45)');
  ctx.fillStyle = gradFotoBase;
  ctx.fillRect(fotoX, fotoY + fotoH - 140, fotoW, 140);
  ctx.restore();

  // Detalhe temático sutil na moldura da foto
  desenharDetalheTemaNaFoto(ctx, tema, fotoX, fotoY, fotoW, fotoH);

  // Badge flutuante de espécie
  const textoEspecie = pet.species === 'gato' ? '🐱  GATO PARA ADOÇÃO' : '🐶  CÃO PARA ADOÇÃO';
  ctx.save();
  desenharRetanguloArredondado(ctx, (STORY_WIDTH - 290) / 2, fotoY + fotoH - 24, 290, 46, 23);
  ctx.fillStyle = tema.badgeFundo;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = tema.badgeTexto;
  ctx.font = '800 18px Inter, Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textoEspecie, STORY_WIDTH / 2, fotoY + fotoH - 1);
  ctx.restore();

  // Nome do Pet + detalhe decorativo
  const nomeY = fotoY + fotoH + 78;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = tema.nomeCor;
  ctx.font = '800 56px Inter, Poppins, sans-serif';
  const nomeTruncado = truncarTexto(ctx, (pet.name || 'Amigo').toUpperCase(), cardW - 80);
  ctx.fillText(nomeTruncado, STORY_WIDTH / 2, nomeY);

  // Linha de destaque do tema sob o nome
  desenharRetanguloArredondado(ctx, (STORY_WIDTH - 76) / 2, nomeY + 12, 76, 5, 3);
  ctx.fillStyle = tema.acento;
  ctx.fill();

  // Subtítulo / temperamento
  const subtitulo =
    pet.temperament ||
    pet.description ||
    'Dócil, carinhoso e esperando por uma família responsável!';
  ctx.fillStyle = '#475569';
  ctx.font = '500 24px Inter, Poppins, sans-serif';
  const subtituloTruncado = truncarTexto(ctx, subtitulo, cardW - 96);
  ctx.fillText(subtituloTruncado, STORY_WIDTH / 2, nomeY + 48);
  ctx.restore();

  // Grade 2x2 de atributos do Pet
  const atributos = obterAtributosPet(pet);
  const gradeX = cardX + 38;
  const gradeY = nomeY + 74;
  const gap = 16;
  const boxW = (cardW - 76 - gap) / 2;
  const boxH = 86;

  atributos.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const bx = gradeX + col * (boxW + gap);
    const by = gradeY + row * (boxH + gap);
    desenharCardAtributo(ctx, bx, by, boxW, boxH, item.rotulo, item.valor, { tema });
  });

  // 4. RODAPÉ GLASSMORPHISM
  const footerTextoY = cardY + cardH + 46; // 1580
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = tema.footerTexto;
  ctx.font = '600 25px Inter, Poppins, sans-serif';
  ctx.fillText(
    'Quer adotar ou ajudar? Fale conosco nas redes sociais!',
    STORY_WIDTH / 2,
    footerTextoY
  );
  ctx.restore();

  const ctaX = 72;
  const ctaY = footerTextoY + 22;
  const ctaW = STORY_WIDTH - 144;
  const ctaH = 132;

  ctx.save();
  desenharRetanguloArredondado(ctx, ctaX, ctaY, ctaW, ctaH, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = tema.ctaBorda;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = CORES.branco;
  ctx.font = '800 35px Inter, Poppins, sans-serif';
  ctx.fillText('📸  @ongapia.oficial', STORY_WIDTH / 2, ctaY + 56);

  ctx.fillStyle = tema.footerTexto;
  ctx.font = '700 26px Inter, Poppins, sans-serif';
  ctx.fillText('WhatsApp: (54) 99654-6910', STORY_WIDTH / 2, ctaY + 102);
  ctx.restore();

  return canvas;
}

/**
 * Renderiza o canvas 1080x1080 (Feed 1:1 do Instagram) para Pet com suporte a temas sazonais.
 */
export function desenharCanvasFeed(pet, imgPet, imgLogo, temaObj = TEMAS.padrao) {
  const tema = temaObj || TEMAS.padrao;
  const canvas = document.createElement('canvas');
  canvas.width = FEED_WIDTH;
  canvas.height = FEED_HEIGHT;
  const ctx = canvas.getContext('2d');

  // 1. FUNDO EDITORIAL COM PROFUNDIDADE E TEMA SAZONAL
  desenharFundoEditorial(ctx, FEED_WIDTH, FEED_HEIGHT, tema);

  // 2. CABEÇALHO SUPERIOR
  const topY = 20;
  const headerH = 74;

  ctx.save();
  desenharRetanguloArredondado(ctx, 40, topY, 520, headerH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  if (imgLogo) {
    const alturaLogo = 54;
    const larguraLogo = (imgLogo.naturalWidth / imgLogo.naturalHeight) * alturaLogo;
    ctx.drawImage(imgLogo, 58, topY + 10, larguraLogo, alturaLogo);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DC2626';
  ctx.font = '800 25px Montserrat, Inter, Poppins, sans-serif';
  ctx.fillText('ONG APIA', 166, topY + 30);

  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '700 14px Inter, Poppins, sans-serif';
  ctx.fillText('Protetores Incondicionais dos Animais', 166, topY + 49);

  ctx.fillStyle = CORES.laranja;
  ctx.font = '700 13px Montserrat, Inter, sans-serif';
  ctx.fillText('LAGOA VERMELHA • RS', 166, topY + 65);
  ctx.restore();

  const bannerFeedX = 578;
  const bannerFeedW = 462;
  ctx.save();
  desenharRetanguloArredondado(ctx, bannerFeedX, topY + 3, bannerFeedW, 68, 34);
  const gradBanner = ctx.createLinearGradient(bannerFeedX, topY, bannerFeedX + bannerFeedW, topY + 70);
  gradBanner.addColorStop(0, tema.banner[0]);
  gradBanner.addColorStop(1, tema.banner[1]);
  ctx.fillStyle = gradBanner;
  ctx.shadowColor = tema.bannerSombra;
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  desenharTextoBannerAjustado(
    ctx,
    tema.fraseFeed || tema.frase,
    bannerFeedX + bannerFeedW / 2,
    topY + 37,
    bannerFeedW - 36,
    24,
    tema.bannerTexto
  );

  // 3. CARD CENTRAL PREMIUM DO PET
  const cardX = 40;
  const cardY = 108;
  const cardW = 1000;
  const cardH = 862;

  ctx.save();
  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, 36);
  const gradCard = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  gradCard.addColorStop(0, tema.cardFundo[0]);
  gradCard.addColorStop(1, tema.cardFundo[1]);
  ctx.fillStyle = gradCard;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Foto do Pet em destaque (680 x 560 px)
  const fotoW = 680;
  const fotoH = 560;
  const fotoX = (FEED_WIDTH - fotoW) / 2;
  const fotoY = cardY + 18;

  // Decorações sazonais sutis nas faixas laterais do card branco (visíveis no Feed 1:1)
  desenharDecoracoesCardFeed(ctx, tema, {
    cardX,
    cardY,
    cardW,
    cardH,
    fotoX,
    fotoY,
    fotoW,
    fotoH,
  });

  ctx.save();
  desenharRetanguloArredondado(ctx, fotoX - 6, fotoY - 6, fotoW + 12, fotoH + 12, 28);
  ctx.fillStyle = tema.fotoMoldura;
  ctx.shadowColor = 'rgba(18, 44, 32, 0.14)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  desenharImagemCover(ctx, imgPet, fotoX, fotoY, fotoW, fotoH, 24);

  // Vinheta suave na base da foto
  ctx.save();
  desenharRetanguloArredondado(ctx, fotoX, fotoY, fotoW, fotoH, 24);
  ctx.clip();
  const gradFotoBase = ctx.createLinearGradient(0, fotoY + fotoH - 110, 0, fotoY + fotoH);
  gradFotoBase.addColorStop(0, 'rgba(14, 36, 25, 0)');
  gradFotoBase.addColorStop(1, 'rgba(14, 36, 25, 0.42)');
  ctx.fillStyle = gradFotoBase;
  ctx.fillRect(fotoX, fotoY + fotoH - 110, fotoW, 110);
  ctx.restore();

  // Detalhe temático nos cantos da moldura da foto
  desenharDetalheTemaNaFoto(ctx, tema, fotoX, fotoY, fotoW, fotoH, { ehFeed: true });

  // Badge flutuante de espécie
  const textoEspecie = pet.species === 'gato' ? '🐱  GATO PARA ADOÇÃO' : '🐶  CÃO PARA ADOÇÃO';
  ctx.save();
  desenharRetanguloArredondado(ctx, (FEED_WIDTH - 266) / 2, fotoY + fotoH - 20, 266, 40, 20);
  ctx.fillStyle = tema.badgeFundo;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = tema.badgeTexto;
  ctx.font = '800 16px Inter, Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textoEspecie, FEED_WIDTH / 2, fotoY + fotoH);
  ctx.restore();

  // Nome + linha decorativa + subtítulo
  const nomeY = fotoY + fotoH + 62;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = tema.nomeCor;
  ctx.font = '800 42px Inter, Poppins, sans-serif';
  const nomeTruncado = truncarTexto(ctx, (pet.name || 'Amigo').toUpperCase(), cardW - 80);
  ctx.fillText(nomeTruncado, FEED_WIDTH / 2, nomeY);

  desenharRetanguloArredondado(ctx, (FEED_WIDTH - 60) / 2, nomeY + 8, 60, 4, 2);
  ctx.fillStyle = tema.acento;
  ctx.fill();

  const subtitulo =
    pet.temperament ||
    pet.description ||
    'Dócil, carinhoso e esperando por uma família responsável!';
  ctx.fillStyle = '#475569';
  ctx.font = '500 19px Inter, Poppins, sans-serif';
  const subtituloTruncado = truncarTexto(ctx, subtitulo, cardW - 96);
  ctx.fillText(subtituloTruncado, FEED_WIDTH / 2, nomeY + 34);
  ctx.restore();

  // Grade 2x2 de atributos do Pet
  const atributos = obterAtributosPet(pet);
  const gradeX = cardX + 30;
  const gradeY = nomeY + 50;
  const gap = 12;
  const boxW = (cardW - 60 - gap) / 2;
  const boxH = 74;

  atributos.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const bx = gradeX + col * (boxW + gap);
    const by = gradeY + row * (boxH + gap);
    desenharCardAtributo(ctx, bx, by, boxW, boxH, item.rotulo, item.valor, {
      compacto: true,
      tema,
    });
  });

  // 4. RODAPÉ GLASSMORPHISM
  const ctaX = 40;
  const ctaY = 984;
  const ctaW = 1000;
  const ctaH = 78;

  ctx.save();
  desenharRetanguloArredondado(ctx, ctaX, ctaY, ctaW, ctaH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = tema.ctaBorda;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = tema.footerTexto;
  ctx.font = '600 18px Inter, Poppins, sans-serif';
  ctx.fillText(
    tema.id === 'padrao'
      ? 'Quer adotar ou ajudar? Entre em contato conosco:'
      : tema.frase,
    FEED_WIDTH / 2,
    ctaY + 28
  );

  ctx.fillStyle = CORES.branco;
  ctx.font = '800 25px Inter, Poppins, sans-serif';
  ctx.fillText(
    '📸  @ongapia.oficial   •   WhatsApp: (54) 99654-6910',
    FEED_WIDTH / 2,
    ctaY + 59
  );
  ctx.restore();

  return canvas;
}

/**
 * Renderiza o canvas 1080x1920 (Story 9:16) para Notícia / Evento
 * Ajusta dinamicamente o tamanho da imagem de acordo com a quantidade de texto da descrição.
 */
function desenharCanvasStoryEvento(evento, imgEvento, imgLogo) {
  const canvas = document.createElement('canvas');
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const ctx = canvas.getContext('2d');

  // 1. FUNDO EDITORIAL COM PROFUNDIDADE
  desenharFundoEditorial(ctx, STORY_WIDTH, STORY_HEIGHT);

  // 2. CABEÇALHO COM LOGOTIPO OFICIAL DA APIA
  const headerY = 156;
  const headerH = 112;

  ctx.save();
  desenharRetanguloArredondado(ctx, 210, headerY, 660, headerH, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  if (imgLogo) {
    const alturaLogo = 80;
    const larguraLogo = (imgLogo.naturalWidth / imgLogo.naturalHeight) * alturaLogo;
    ctx.drawImage(imgLogo, 242, headerY + 16, larguraLogo, alturaLogo);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DC2626';
  ctx.font = '800 33px Montserrat, Inter, Poppins, sans-serif';
  ctx.fillText('ONG APIA', 392, headerY + 45);

  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '700 18px Inter, Poppins, sans-serif';
  ctx.fillText('Protetores Incondicionais dos Animais', 392, headerY + 72);

  ctx.fillStyle = CORES.laranja;
  ctx.font = '700 16px Montserrat, Inter, sans-serif';
  ctx.fillText('LAGOA VERMELHA • RS', 392, headerY + 95);
  ctx.restore();

  // Faixa Laranja com Gradiente
  const bannerY = 288;
  const bannerH = 72;
  ctx.save();
  desenharRetanguloArredondado(ctx, 175, bannerY, 730, bannerH, 36);
  const gradBanner = ctx.createLinearGradient(175, bannerY, 905, bannerY + bannerH);
  gradBanner.addColorStop(0, '#F76E50');
  gradBanner.addColorStop(1, '#DC4C31');
  ctx.fillStyle = gradBanner;
  ctx.shadowColor = 'rgba(220, 76, 49, 0.42)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CORES.branco;
  ctx.font = '800 32px Inter, Poppins, sans-serif';
  ctx.fillText('📢  NOTÍCIAS E EVENTOS', STORY_WIDTH / 2, bannerY + bannerH / 2 + 1);
  ctx.restore();

  // 3. CARD CENTRAL PREMIUM
  const cardX = 72;
  const cardY = 382;
  const cardW = 936;
  const cardH = 1152;

  ctx.save();
  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, 42);
  const gradCard = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  gradCard.addColorStop(0, '#FFFFFF');
  gradCard.addColorStop(1, '#F6FAF7');
  ctx.fillStyle = gradCard;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const imgParaUsar = imgEvento || imgLogo;
  const padInterno = 36;
  const boxX = cardX + padInterno;
  const boxW = cardW - padInterno * 2;
  const textoTitulo = (evento.title || 'Comunicado Oficial').toUpperCase();
  const textoDesc =
    evento.description || 'Acompanhe os detalhes e participe das ações da ONG APIA.';

  // Pré-calcula linhas do título e da descrição para dar todo o espaço livre à foto
  ctx.font = '800 38px Inter, Poppins, sans-serif';
  const linhasTitulo = quebrarTextoEmLinhas(ctx, textoTitulo, boxW - 20, 2);
  const alturaTitulo = linhasTitulo.length * 46;

  ctx.font = '500 24px Inter, Poppins, sans-serif';
  const lineHeightDesc = 35;
  let linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 56, 12);
  let boxH = Math.max(88, linhasDesc.length * lineHeightDesc + 44);

  let cursorY = cardY + 30;

  if (imgParaUsar) {
    const alturaBadgeEGaps = 16 + 42 + 44; // gap foto->badge + badge + gap->título
    const espacoFixo = 30 + 30 + alturaBadgeEGaps + alturaTitulo + 26;
    const minFotoH = 360;
    const maxBoxHPermitido = Math.max(120, cardH - espacoFixo - minFotoH);

    if (boxH > maxBoxHPermitido) {
      boxH = maxBoxHPermitido;
      const maxLinhas = Math.max(2, Math.floor((boxH - 40) / lineHeightDesc));
      linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 56, maxLinhas);
    }

    const maxFotoW = boxW;
    const maxFotoH = Math.max(minFotoH, Math.min(780, cardH - espacoFixo - boxH));
    const propImg = (imgParaUsar.naturalWidth || 1) / (imgParaUsar.naturalHeight || 1);

    let fotoW = maxFotoW;
    let fotoH = fotoW / propImg;
    if (fotoH > maxFotoH) {
      fotoH = maxFotoH;
      fotoW = fotoH * propImg;
    }

    // Centraliza verticalmente caso a imagem horizontal seja mais baixa que maxFotoH
    const sobraVertical = Math.max(0, maxFotoH - fotoH);
    const fotoX = (STORY_WIDTH - fotoW) / 2;
    const fotoY = cursorY + Math.round(sobraVertical / 2);

    ctx.save();
    desenharRetanguloArredondado(ctx, fotoX - 5, fotoY - 5, fotoW + 10, fotoH + 10, 30);
    ctx.fillStyle = '#E4EFE8';
    ctx.shadowColor = 'rgba(18, 44, 32, 0.16)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.restore();

    ctx.save();
    desenharRetanguloArredondado(ctx, fotoX, fotoY, fotoW, fotoH, 24);
    ctx.clip();
    ctx.drawImage(imgParaUsar, fotoX, fotoY, fotoW, fotoH);
    ctx.restore();

    // Badge de data logo abaixo da foto sem cortar a imagem
    const badgeY = fotoY + fotoH + 16;
    const textoData = `📅  ${formatarDataEvento(evento.date)} • Lagoa Vermelha - RS`;
    ctx.save();
    desenharRetanguloArredondado(ctx, (STORY_WIDTH - 480) / 2, badgeY, 480, 42, 21);
    ctx.fillStyle = CORES.verdeEscuro;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.fillStyle = CORES.branco;
    ctx.font = '700 18px Inter, Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoData, STORY_WIDTH / 2, badgeY + 21);
    ctx.restore();

    cursorY = badgeY + 42 + 44;
  } else {
    cursorY = cardY + 90;
    boxH = cardY + cardH - (cursorY + alturaTitulo + 26) - 36;
    const maxLinhas = Math.max(3, Math.floor((boxH - 44) / lineHeightDesc));
    linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 56, maxLinhas);
  }

  // Título da Notícia / Evento + linha decorativa
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '800 38px Inter, Poppins, sans-serif';
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, STORY_WIDTH / 2, cursorY + idx * 46);
  });

  const linhaY = cursorY + (linhasTitulo.length - 1) * 46 + 12;
  desenharRetanguloArredondado(ctx, (STORY_WIDTH - 72) / 2, linhaY, 72, 5, 3);
  ctx.fillStyle = CORES.laranja;
  ctx.fill();
  ctx.restore();

  // Caixa suave para a descrição da notícia
  const boxY = linhaY + 20;
  const alturaFinalBox = Math.max(84, Math.min(boxH, cardY + cardH - boxY - 28));

  ctx.save();
  desenharRetanguloArredondado(ctx, boxX, boxY, boxW, alturaFinalBox, 24);
  const gradBox = ctx.createLinearGradient(boxX, boxY, boxX, boxY + alturaFinalBox);
  gradBox.addColorStop(0, '#F6FAF7');
  gradBox.addColorStop(1, '#EBF3EE');
  ctx.fillStyle = gradBox;
  ctx.fill();
  ctx.strokeStyle = '#D3E3D9';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E293B';
  ctx.font = '500 24px Inter, Poppins, sans-serif';

  const alturaTotalTexto = linhasDesc.length * lineHeightDesc;
  const inicioTextoY = boxY + (alturaFinalBox - alturaTotalTexto) / 2 + 25;

  linhasDesc.forEach((linha, idx) => {
    ctx.fillText(linha, STORY_WIDTH / 2, inicioTextoY + idx * lineHeightDesc);
  });
  ctx.restore();

  // 4. RODAPÉ GLASSMORPHISM
  const footerTextoY = cardY + cardH + 46;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = CORES.verdeMenta;
  ctx.font = '600 25px Inter, Poppins, sans-serif';
  ctx.fillText(
    'Participe e apoie a causa animal em Lagoa Vermelha!',
    STORY_WIDTH / 2,
    footerTextoY
  );
  ctx.restore();

  const ctaX = 72;
  const ctaY = footerTextoY + 22;
  const ctaW = STORY_WIDTH - 144;
  const ctaH = 132;

  ctx.save();
  desenharRetanguloArredondado(ctx, ctaX, ctaY, ctaW, ctaH, 34);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = CORES.branco;
  ctx.font = '800 35px Inter, Poppins, sans-serif';
  ctx.fillText('📸  @ongapia.oficial', STORY_WIDTH / 2, ctaY + 56);

  ctx.fillStyle = CORES.verdeMenta;
  ctx.font = '700 26px Inter, Poppins, sans-serif';
  ctx.fillText('WhatsApp: (54) 99654-6910', STORY_WIDTH / 2, ctaY + 102);
  ctx.restore();

  return canvas;
}

/**
 * Renderiza o canvas 1080x1080 (Feed 1:1) para Notícia / Evento
 * Ajusta dinamicamente o tamanho da imagem de acordo com a quantidade de texto da descrição.
 */
function desenharCanvasFeedEvento(evento, imgEvento, imgLogo) {
  const canvas = document.createElement('canvas');
  canvas.width = FEED_WIDTH;
  canvas.height = FEED_HEIGHT;
  const ctx = canvas.getContext('2d');

  // 1. FUNDO EDITORIAL COM PROFUNDIDADE
  desenharFundoEditorial(ctx, FEED_WIDTH, FEED_HEIGHT);

  // 2. CABEÇALHO SUPERIOR
  const topY = 20;
  const headerH = 74;

  ctx.save();
  desenharRetanguloArredondado(ctx, 40, topY, 560, headerH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.restore();

  if (imgLogo) {
    const alturaLogo = 54;
    const larguraLogo = (imgLogo.naturalWidth / imgLogo.naturalHeight) * alturaLogo;
    ctx.drawImage(imgLogo, 60, topY + 10, larguraLogo, alturaLogo);
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#DC2626';
  ctx.font = '800 25px Montserrat, Inter, Poppins, sans-serif';
  ctx.fillText('ONG APIA', 172, topY + 30);

  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '700 14px Inter, Poppins, sans-serif';
  ctx.fillText('Protetores Incondicionais dos Animais', 172, topY + 49);

  ctx.fillStyle = CORES.laranja;
  ctx.font = '700 13px Montserrat, Inter, sans-serif';
  ctx.fillText('LAGOA VERMELHA • RS', 172, topY + 65);
  ctx.restore();

  ctx.save();
  desenharRetanguloArredondado(ctx, 618, topY + 3, 422, 68, 34);
  const gradBanner = ctx.createLinearGradient(618, topY, 1040, topY + 70);
  gradBanner.addColorStop(0, '#F76E50');
  gradBanner.addColorStop(1, '#DC4C31');
  ctx.fillStyle = gradBanner;
  ctx.shadowColor = 'rgba(220, 76, 49, 0.4)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = CORES.branco;
  ctx.font = '800 23px Inter, Poppins, sans-serif';
  ctx.fillText('📢  NOTÍCIAS & EVENTOS', 829, topY + 37);
  ctx.restore();

  // 3. CARD CENTRAL PREMIUM
  const cardX = 40;
  const cardY = 108;
  const cardW = 1000;
  const cardH = 862;

  ctx.save();
  desenharRetanguloArredondado(ctx, cardX, cardY, cardW, cardH, 36);
  const gradCard = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
  gradCard.addColorStop(0, '#FFFFFF');
  gradCard.addColorStop(1, '#F6FAF7');
  ctx.fillStyle = gradCard;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  const imgParaUsar = imgEvento || imgLogo;
  const padInterno = 32;
  const boxX = cardX + padInterno;
  const boxW = cardW - padInterno * 2;
  const textoTitulo = (evento.title || 'Comunicado Oficial').toUpperCase();
  const textoDesc =
    evento.description || 'Acompanhe os detalhes e participe das ações da ONG APIA.';

  // Pré-calcula linhas do título e da descrição para dar todo o espaço livre à foto
  ctx.font = '800 34px Inter, Poppins, sans-serif';
  const linhasTitulo = quebrarTextoEmLinhas(ctx, textoTitulo, boxW - 20, 2);
  const alturaTitulo = linhasTitulo.length * 40;

  ctx.font = '500 21px Inter, Poppins, sans-serif';
  const lineHeightDesc = 30;
  let linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 48, 8);
  let boxH = Math.max(70, linhasDesc.length * lineHeightDesc + 34);

  let cursorY = cardY + 20;

  if (imgParaUsar) {
    const alturaBadgeEGaps = 12 + 38 + 38;
    const espacoFixo = 20 + 20 + alturaBadgeEGaps + alturaTitulo + 22;
    const minFotoH = 260;
    const maxBoxHPermitido = Math.max(96, cardH - espacoFixo - minFotoH);

    if (boxH > maxBoxHPermitido) {
      boxH = maxBoxHPermitido;
      const maxLinhas = Math.max(2, Math.floor((boxH - 30) / lineHeightDesc));
      linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 48, maxLinhas);
    }

    const maxFotoW = boxW;
    const maxFotoH = Math.max(minFotoH, Math.min(580, cardH - espacoFixo - boxH));
    const propImg = (imgParaUsar.naturalWidth || 1) / (imgParaUsar.naturalHeight || 1);

    let fotoW = maxFotoW;
    let fotoH = fotoW / propImg;
    if (fotoH > maxFotoH) {
      fotoH = maxFotoH;
      fotoW = fotoH * propImg;
    }

    const sobraVertical = Math.max(0, maxFotoH - fotoH);
    const fotoX = (FEED_WIDTH - fotoW) / 2;
    const fotoY = cursorY + Math.round(sobraVertical / 2);

    ctx.save();
    desenharRetanguloArredondado(ctx, fotoX - 5, fotoY - 5, fotoW + 10, fotoH + 10, 26);
    ctx.fillStyle = '#E4EFE8';
    ctx.shadowColor = 'rgba(18, 44, 32, 0.14)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fill();
    ctx.restore();

    ctx.save();
    desenharRetanguloArredondado(ctx, fotoX, fotoY, fotoW, fotoH, 20);
    ctx.clip();
    ctx.drawImage(imgParaUsar, fotoX, fotoY, fotoW, fotoH);
    ctx.restore();

    const badgeY = fotoY + fotoH + 12;
    const textoData = `📅  ${formatarDataEvento(evento.date)} • Lagoa Vermelha - RS`;
    ctx.save();
    desenharRetanguloArredondado(ctx, (FEED_WIDTH - 440) / 2, badgeY, 440, 38, 19);
    ctx.fillStyle = CORES.verdeEscuro;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fill();
    ctx.fillStyle = CORES.branco;
    ctx.font = '700 17px Inter, Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textoData, FEED_WIDTH / 2, badgeY + 19);
    ctx.restore();

    cursorY = badgeY + 38 + 38;
  } else {
    cursorY = cardY + 70;
    boxH = cardY + cardH - (cursorY + alturaTitulo + 22) - 24;
    const maxLinhas = Math.max(2, Math.floor((boxH - 34) / lineHeightDesc));
    linhasDesc = quebrarTextoEmLinhas(ctx, textoDesc, boxW - 48, maxLinhas);
  }

  // Título da Notícia / Evento + linha decorativa
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CORES.verdeEscuro;
  ctx.font = '800 34px Inter, Poppins, sans-serif';
  linhasTitulo.forEach((linha, idx) => {
    ctx.fillText(linha, FEED_WIDTH / 2, cursorY + idx * 40);
  });

  const linhaY = cursorY + (linhasTitulo.length - 1) * 40 + 10;
  desenharRetanguloArredondado(ctx, (FEED_WIDTH - 60) / 2, linhaY, 60, 4, 2);
  ctx.fillStyle = CORES.laranja;
  ctx.fill();
  ctx.restore();

  // Caixa suave para descrição
  const boxY = linhaY + 16;
  const alturaFinalBox = Math.max(68, Math.min(boxH, cardY + cardH - boxY - 20));

  ctx.save();
  desenharRetanguloArredondado(ctx, boxX, boxY, boxW, alturaFinalBox, 20);
  const gradBox = ctx.createLinearGradient(boxX, boxY, boxX, boxY + alturaFinalBox);
  gradBox.addColorStop(0, '#F6FAF7');
  gradBox.addColorStop(1, '#EBF3EE');
  ctx.fillStyle = gradBox;
  ctx.fill();
  ctx.strokeStyle = '#D3E3D9';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E293B';
  ctx.font = '500 21px Inter, Poppins, sans-serif';

  const alturaTotalTexto = linhasDesc.length * lineHeightDesc;
  const inicioTextoY = boxY + (alturaFinalBox - alturaTotalTexto) / 2 + 22;

  linhasDesc.forEach((linha, idx) => {
    ctx.fillText(linha, FEED_WIDTH / 2, inicioTextoY + idx * lineHeightDesc);
  });
  ctx.restore();

  // 4. RODAPÉ GLASSMORPHISM
  const ctaX = 40;
  const ctaY = 984;
  const ctaW = 1000;
  const ctaH = 78;

  ctx.save();
  desenharRetanguloArredondado(ctx, ctaX, ctaY, ctaW, ctaH, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(167, 243, 208, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = CORES.verdeMenta;
  ctx.font = '600 18px Inter, Poppins, sans-serif';
  ctx.fillText(
    'Participe e apoie a causa animal! Entre em contato conosco:',
    FEED_WIDTH / 2,
    ctaY + 28
  );

  ctx.fillStyle = CORES.branco;
  ctx.font = '800 25px Inter, Poppins, sans-serif';
  ctx.fillText(
    '📸  @ongapia.oficial   •   WhatsApp: (54) 99654-6910',
    FEED_WIDTH / 2,
    ctaY + 59
  );
  ctx.restore();

  return canvas;
}

function canvasParaBlob(canvas, tipo = 'image/png', qualidade) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Não foi possível exportar a imagem.'));
      },
      tipo,
      qualidade
    );
  });
}

async function canvasParaPreviewUrl(canvas) {
  const blob = await canvasParaBlob(canvas, 'image/jpeg', 0.86);
  return URL.createObjectURL(blob);
}

async function aguardarFontesComLimite(ms = 250) {
  if (!document.fonts || !document.fonts.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]);
}

/**
 * Hook customizado para geração e download de imagens para Instagram Story (1080x1920) e Feed (1080x1080).
 */
export function useStoryGenerator() {
  const [gerandoStory, setGerandoStory] = useState(false);
  const [storyPreviewUrl, setStoryPreviewUrl] = useState(null);
  const [feedPreviewUrl, setFeedPreviewUrl] = useState(null);
  const [erroStory, setErroStory] = useState(null);
  const geracaoIdRef = useRef(0);
  const canvasesCacheRef = useRef(null);
  const previewUrlsRef = useRef({ story: null, feed: null });

  const revogarPreviewsAtuais = useCallback(() => {
    if (previewUrlsRef.current.story) {
      URL.revokeObjectURL(previewUrlsRef.current.story);
      previewUrlsRef.current.story = null;
    }
    if (previewUrlsRef.current.feed) {
      URL.revokeObjectURL(previewUrlsRef.current.feed);
      previewUrlsRef.current.feed = null;
    }
  }, []);

  const limparPreviews = useCallback(() => {
    geracaoIdRef.current += 1;
    canvasesCacheRef.current = null;
    revogarPreviewsAtuais();
    setStoryPreviewUrl(null);
    setFeedPreviewUrl(null);
    setErroStory(null);
    setGerandoStory(false);
  }, [revogarPreviewsAtuais]);

  const dispararDownloadBlob = useCallback(
    (blob, nomeBase, formato = 'story', tipo = 'adote') => {
      const nomeLimpo = (nomeBase || 'apia')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);

      const prefixo = formato === 'feed' ? 'feed' : 'story';
      const urlBlob = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = `${prefixo}-${tipo}-${nomeLimpo || 'apia'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(urlBlob), 10000);
    },
    []
  );

  const gerarStoryPet = useCallback(
    async (pet, { baixarAutomaticamente = false, formato = 'story', tema = 'auto' } = {}) => {
      if (!pet) return null;

      const temaResolvido = typeof tema === 'object' && tema !== null ? tema : resolverTema(tema);
      const fotoPet = pet.photoUrl || pet.photo_url || '';
      const chaveAtual = `pet:${pet.id}:${fotoPet}:${temaResolvido.id}`;

      // Caminho rápido para download: reutiliza o canvas já montado na prévia sem redesenhar
      if (baixarAutomaticamente && canvasesCacheRef.current?.chave === chaveAtual) {
        setGerandoStory(true);
        setErroStory(null);
        try {
          const canvasAlvo =
            formato === 'feed'
              ? canvasesCacheRef.current.canvasFeed
              : canvasesCacheRef.current.canvasStory;
          const blobPng = await canvasParaBlob(canvasAlvo, 'image/png');
          dispararDownloadBlob(blobPng, pet.name, formato, 'adote');
          return { blob: blobPng };
        } catch (erro) {
          console.error('Erro ao baixar imagem do pet:', erro);
          setErroStory(erro.message || 'Não foi possível exportar a imagem do pet.');
          return null;
        } finally {
          setGerandoStory(false);
        }
      }

      const idAtual = ++geracaoIdRef.current;
      setGerandoStory(true);
      setErroStory(null);
      if (!baixarAutomaticamente) {
        revogarPreviewsAtuais();
        setStoryPreviewUrl(null);
        setFeedPreviewUrl(null);
      }

      try {
        const [imgPet, imgLogo] = await Promise.all([
          carregarImagemSegura(fotoPet),
          carregarImagemSegura(logoApiaSrc).catch(() => null),
          aguardarFontesComLimite(250),
        ]);

        if (geracaoIdRef.current !== idAtual) return null;

        const canvasStory = desenharCanvasStory(pet, imgPet, imgLogo, temaResolvido);
        const canvasFeed = desenharCanvasFeed(pet, imgPet, imgLogo, temaResolvido);

        // Prévia ultrarrápida em JPEG via ObjectURL (10x-30x mais rápido que 4 encodes PNG)
        const [urlStory, urlFeed] = await Promise.all([
          canvasParaPreviewUrl(canvasStory),
          canvasParaPreviewUrl(canvasFeed),
        ]);

        if (geracaoIdRef.current !== idAtual) {
          URL.revokeObjectURL(urlStory);
          URL.revokeObjectURL(urlFeed);
          return null;
        }

        revogarPreviewsAtuais();
        previewUrlsRef.current = { story: urlStory, feed: urlFeed };
        canvasesCacheRef.current = { chave: chaveAtual, canvasStory, canvasFeed };

        setStoryPreviewUrl(urlStory);
        setFeedPreviewUrl(urlFeed);

        if (baixarAutomaticamente) {
          const canvasAlvo = formato === 'feed' ? canvasFeed : canvasStory;
          const blobPng = await canvasParaBlob(canvasAlvo, 'image/png');
          if (geracaoIdRef.current !== idAtual) return null;
          dispararDownloadBlob(blobPng, pet.name, formato, 'adote');
          return { blob: blobPng, dataUrl: formato === 'feed' ? urlFeed : urlStory };
        }

        return {
          dataUrl: formato === 'feed' ? urlFeed : urlStory,
          story: { dataUrl: urlStory },
          feed: { dataUrl: urlFeed },
        };
      } catch (erro) {
        if (geracaoIdRef.current !== idAtual) return null;
        console.error('Erro ao gerar imagem do pet:', erro);
        setErroStory(erro.message || 'Não foi possível gerar a imagem do pet.');
        return null;
      } finally {
        if (geracaoIdRef.current === idAtual) {
          setGerandoStory(false);
        }
      }
    },
    [dispararDownloadBlob, revogarPreviewsAtuais]
  );

  const gerarStoryEvento = useCallback(
    async (evento, { baixarAutomaticamente = false, formato = 'story' } = {}) => {
      if (!evento) return null;

      const fotoEvento = evento.photoUrl || evento.photo_url || '';
      const chaveAtual = `evento:${evento.id}:${fotoEvento}`;

      // Caminho rápido para download: reutiliza o canvas já montado na prévia
      if (baixarAutomaticamente && canvasesCacheRef.current?.chave === chaveAtual) {
        setGerandoStory(true);
        setErroStory(null);
        try {
          const canvasAlvo =
            formato === 'feed'
              ? canvasesCacheRef.current.canvasFeed
              : canvasesCacheRef.current.canvasStory;
          const blobPng = await canvasParaBlob(canvasAlvo, 'image/png');
          dispararDownloadBlob(blobPng, evento.title, formato, 'noticia');
          return { blob: blobPng };
        } catch (erro) {
          console.error('Erro ao baixar imagem da notícia:', erro);
          setErroStory(erro.message || 'Não foi possível exportar a imagem da notícia.');
          return null;
        } finally {
          setGerandoStory(false);
        }
      }

      const idAtual = ++geracaoIdRef.current;
      setGerandoStory(true);
      setErroStory(null);
      if (!baixarAutomaticamente) {
        revogarPreviewsAtuais();
        setStoryPreviewUrl(null);
        setFeedPreviewUrl(null);
      }

      try {
        const [imgEvento, imgLogo] = await Promise.all([
          fotoEvento
            ? carregarImagemSegura(fotoEvento).catch(() => null)
            : Promise.resolve(null),
          carregarImagemSegura(logoApiaSrc).catch(() => null),
          aguardarFontesComLimite(250),
        ]);

        if (geracaoIdRef.current !== idAtual) return null;

        const canvasStory = desenharCanvasStoryEvento(evento, imgEvento, imgLogo);
        const canvasFeed = desenharCanvasFeedEvento(evento, imgEvento, imgLogo);

        const [urlStory, urlFeed] = await Promise.all([
          canvasParaPreviewUrl(canvasStory),
          canvasParaPreviewUrl(canvasFeed),
        ]);

        if (geracaoIdRef.current !== idAtual) {
          URL.revokeObjectURL(urlStory);
          URL.revokeObjectURL(urlFeed);
          return null;
        }

        revogarPreviewsAtuais();
        previewUrlsRef.current = { story: urlStory, feed: urlFeed };
        canvasesCacheRef.current = { chave: chaveAtual, canvasStory, canvasFeed };

        setStoryPreviewUrl(urlStory);
        setFeedPreviewUrl(urlFeed);

        if (baixarAutomaticamente) {
          const canvasAlvo = formato === 'feed' ? canvasFeed : canvasStory;
          const blobPng = await canvasParaBlob(canvasAlvo, 'image/png');
          if (geracaoIdRef.current !== idAtual) return null;
          dispararDownloadBlob(blobPng, evento.title, formato, 'noticia');
          return { blob: blobPng, dataUrl: formato === 'feed' ? urlFeed : urlStory };
        }

        return {
          dataUrl: formato === 'feed' ? urlFeed : urlStory,
          story: { dataUrl: urlStory },
          feed: { dataUrl: urlFeed },
        };
      } catch (erro) {
        if (geracaoIdRef.current !== idAtual) return null;
        console.error('Erro ao gerar imagem da notícia:', erro);
        setErroStory(erro.message || 'Não foi possível gerar a imagem da notícia.');
        return null;
      } finally {
        if (geracaoIdRef.current === idAtual) {
          setGerandoStory(false);
        }
      }
    },
    [dispararDownloadBlob, revogarPreviewsAtuais]
  );

  return {
    gerarStoryPet,
    gerarStoryEvento,
    limparPreviews,
    gerandoStory,
    storyPreviewUrl,
    feedPreviewUrl,
    erroStory,
  };
}

export default useStoryGenerator;
