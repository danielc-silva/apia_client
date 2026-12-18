/**
 * Módulo de Temas Sazonais Automáticos para o gerador de artes (Feed e Story) da ONG APIA.
 * Calcula datas móveis (Páscoa e Carnaval) e aplica a ordem exata de prioridade.
 */

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function normalizarDataLocal(data) {
  const d = data instanceof Date ? data : new Date(data);
  if (Number.isNaN(d.getTime())) {
    const hoje = new Date();
    return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate(), 12, 0, 0, 0);
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0);
}

function adicionarDias(data, dias) {
  const base = normalizarDataLocal(data);
  return new Date(base.getTime() + dias * MS_POR_DIA);
}

function diferencaEmDias(dataA, dataB) {
  const a = normalizarDataLocal(dataA);
  const b = normalizarDataLocal(dataB);
  return Math.round((a.getTime() - b.getTime()) / MS_POR_DIA);
}

/**
 * Calcula a data do Domingo de Páscoa para um determinado ano
 * utilizando o algoritmo de Meeus/Jones/Butcher.
 */
export function calcularPascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = Março, 4 = Abril
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia, 12, 0, 0, 0);
}

/**
 * Calcula a Terça-feira de Carnaval (sempre 47 dias antes do Domingo de Páscoa).
 */
export function calcularCarnaval(ano) {
  return adicionarDias(calcularPascoa(ano), -47);
}

/**
 * Configuração visual completa de cada tema para renderização em Canvas (1080x1920 e 1080x1080).
 */
export const TEMAS = {
  padrao: {
    id: 'padrao',
    nome: 'Padrão APIA',
    icone: '🐾',
    frase: 'ADOTE UM AMIGO!',
    fraseStory: '🐾  ADOTE UM AMIGO!  🐾',
    fraseFeed: '🐾  ADOTE UM AMIGO!',
    fundo: ['#1E4A35', '#153626', '#0E2419'],
    glowTopo: 'rgba(244, 96, 73, 0.22)',
    glowBase: 'rgba(167, 243, 208, 0.14)',
    banner: ['#F76E50', '#DC4C31'],
    bannerSombra: 'rgba(220, 76, 49, 0.42)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#F6FAF7'],
    fotoMoldura: '#E4EFE8',
    badgeFundo: '#1E4633',
    badgeTexto: '#FFFFFF',
    nomeCor: '#1E4633',
    acento: '#DE5A3A',
    cardAtributoFundo: ['#F6FAF7', '#EBF3EE'],
    cardAtributoBorda: '#D3E3D9',
    footerTexto: '#A7F3D0',
    ctaBorda: 'rgba(167, 243, 208, 0.32)',
    decoracao: 'padrao',
  },

  ano_novo: {
    id: 'ano_novo',
    nome: 'Ano Novo',
    icone: '✨',
    frase: 'Comece o ano com um novo melhor amigo!',
    fraseStory: '✨ Comece o ano com um novo melhor amigo! ✨',
    fraseFeed: '✨ Novo ano, novo melhor amigo!',
    fundo: ['#0E2B52', '#17427A', '#2663A8'],
    glowTopo: 'rgba(251, 191, 36, 0.30)',
    glowBase: 'rgba(186, 230, 253, 0.24)',
    banner: ['#F59E0B', '#D97706'],
    bannerSombra: 'rgba(217, 119, 6, 0.45)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#F0F9FF'],
    fotoMoldura: '#DBEAFE',
    badgeFundo: '#1E3A8A',
    badgeTexto: '#FEF3C7',
    nomeCor: '#1E3A8A',
    acento: '#D97706',
    cardAtributoFundo: ['#F8FAFC', '#EFF6FF'],
    cardAtributoBorda: '#BFDBFE',
    footerTexto: '#FDE68A',
    ctaBorda: 'rgba(253, 230, 138, 0.42)',
    decoracao: 'ano_novo',
  },

  natal: {
    id: 'natal',
    nome: 'Natal',
    icone: '🎄',
    frase: 'Neste Natal, dê o presente mais especial: um lar.',
    fraseStory: '🎄 Neste Natal, dê o presente mais especial: um lar.',
    fraseFeed: '🎄 Neste Natal, dê um lar!',
    fundo: ['#7F1D1D', '#581212', '#143B27'],
    glowTopo: 'rgba(250, 204, 21, 0.25)',
    glowBase: 'rgba(34, 197, 94, 0.20)',
    banner: ['#D97706', '#B45309'],
    bannerSombra: 'rgba(180, 83, 9, 0.48)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FEFCE8'],
    fotoMoldura: '#FEE2E2',
    badgeFundo: '#991B1B',
    badgeTexto: '#FEF9C3',
    nomeCor: '#14532D',
    acento: '#DC2626',
    cardAtributoFundo: ['#FFFBEB', '#FEF2F2'],
    cardAtributoBorda: '#FECACA',
    footerTexto: '#FDE68A',
    ctaBorda: 'rgba(253, 230, 138, 0.4)',
    decoracao: 'natal',
  },

  carnaval: {
    id: 'carnaval',
    nome: 'Carnaval',
    icone: '🎭',
    frase: 'Seu bloco favorito é o da adoção!',
    fraseStory: '🎉 Seu bloco favorito é o da adoção! 🎉',
    fraseFeed: '🎉 Bloco da Adoção!',
    fundo: ['#4C1D95', '#7E22CE', '#BE185D'],
    glowTopo: 'rgba(250, 204, 21, 0.34)',
    glowBase: 'rgba(45, 212, 191, 0.28)',
    banner: ['#F59E0B', '#EC4899'],
    bannerSombra: 'rgba(236, 72, 153, 0.48)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FDF4FF'],
    fotoMoldura: '#FCE7F3',
    badgeFundo: '#6D28D9',
    badgeTexto: '#FEF08A',
    nomeCor: '#581C87',
    acento: '#EC4899',
    cardAtributoFundo: ['#FAF5FF', '#FFF1F2'],
    cardAtributoBorda: '#F5D0FE',
    footerTexto: '#FEF08A',
    ctaBorda: 'rgba(254, 240, 138, 0.42)',
    decoracao: 'carnaval',
  },

  pascoa: {
    id: 'pascoa',
    nome: 'Páscoa',
    icone: '🐰',
    frase: 'O melhor presente dessa Páscoa tem quatro patas.',
    fraseStory: '🐰 O melhor presente dessa Páscoa tem quatro patas.',
    fraseFeed: '🐰 Páscoa de Quatro Patas!',
    fundo: ['#6B4E9B', '#8B6BB1', '#5B8FB9'],
    glowTopo: 'rgba(253, 224, 239, 0.34)',
    glowBase: 'rgba(187, 247, 208, 0.28)',
    banner: ['#F472B6', '#C084FC'],
    bannerSombra: 'rgba(192, 132, 252, 0.42)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FDF2F8'],
    fotoMoldura: '#FCE7F3',
    badgeFundo: '#7E57C2',
    badgeTexto: '#FFFFFF',
    nomeCor: '#5B3E8A',
    acento: '#EC4899',
    cardAtributoFundo: ['#FDF4FF', '#F0FDF4'],
    cardAtributoBorda: '#E9D5FF',
    footerTexto: '#FDE68A',
    ctaBorda: 'rgba(252, 231, 243, 0.45)',
    decoracao: 'pascoa',
  },

  farroupilha: {
    id: 'farroupilha',
    nome: 'Semana Farroupilha',
    icone: '🧉',
    frase: 'Um amigo fiel para matear junto!',
    fraseStory: '🧉 Um amigo fiel para matear junto!',
    fraseFeed: '🧉 Amigo fiel pra matear!',
    fundo: ['#14532D', '#166534', '#7F1D1D'],
    glowTopo: 'rgba(250, 204, 21, 0.30)',
    glowBase: 'rgba(220, 38, 38, 0.28)',
    banner: ['#DC2626', '#CA8A04'],
    bannerSombra: 'rgba(185, 28, 28, 0.45)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FEFCE8'],
    fotoMoldura: '#FEF08A',
    badgeFundo: '#14532D',
    badgeTexto: '#FEF08A',
    nomeCor: '#14532D',
    acento: '#DC2626',
    cardAtributoFundo: ['#F0FDF4', '#FEFCE8'],
    cardAtributoBorda: '#BBF7D0',
    footerTexto: '#FDE047',
    ctaBorda: 'rgba(253, 224, 71, 0.42)',
    decoracao: 'farroupilha',
  },

  dia_animais: {
    id: 'dia_animais',
    nome: 'Dia dos Animais',
    icone: '🐶',
    frase: 'Todo animal merece respeito, cuidado e um lar.',
    fraseStory: '🐾 Todo animal merece respeito, cuidado e um lar.',
    fraseFeed: '🐾 Respeito, cuidado e um lar!',
    fundo: ['#0F4C3A', '#15604A', '#0B3529'],
    glowTopo: 'rgba(251, 191, 36, 0.28)',
    glowBase: 'rgba(110, 231, 183, 0.22)',
    banner: ['#F59E0B', '#EA580C'],
    bannerSombra: 'rgba(234, 88, 12, 0.44)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#F0FDF4'],
    fotoMoldura: '#D1FAE5',
    badgeFundo: '#065F46',
    badgeTexto: '#FEF3C7',
    nomeCor: '#065F46',
    acento: '#EA580C',
    cardAtributoFundo: ['#ECFDF5', '#FFFBEB'],
    cardAtributoBorda: '#A7F3D0',
    footerTexto: '#FDE68A',
    ctaBorda: 'rgba(167, 243, 208, 0.4)',
    decoracao: 'dia_animais',
  },

  halloween: {
    id: 'halloween',
    nome: 'Halloween',
    icone: '🎃',
    frase: 'Gostosuras ou travessuras? Adote um amigo!',
    fraseStory: '🎃 Gostosuras ou travessuras? Adote um amigo!',
    fraseFeed: '🎃 Gostosuras ou travessuras?',
    fundo: ['#2E1065', '#4C1D95', '#1E0B3B'],
    glowTopo: 'rgba(249, 115, 22, 0.34)',
    glowBase: 'rgba(168, 85, 247, 0.28)',
    banner: ['#F97316', '#EA580C'],
    bannerSombra: 'rgba(249, 115, 22, 0.5)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FFF7ED'],
    fotoMoldura: '#FFEDD5',
    badgeFundo: '#4C1D95',
    badgeTexto: '#FDBA74',
    nomeCor: '#4C1D95',
    acento: '#F97316',
    cardAtributoFundo: ['#FAF5FF', '#FFF7ED'],
    cardAtributoBorda: '#E9D5FF',
    footerTexto: '#FDBA74',
    ctaBorda: 'rgba(253, 186, 116, 0.42)',
    decoracao: 'halloween',
  },

  festa_junina: {
    id: 'festa_junina',
    nome: 'Festa Junina',
    icone: '🔥',
    frase: 'Arraiá da Adoção: encontre um amigo pra vida toda!',
    fraseStory: '🔥 Arraiá da Adoção: encontre um amigo pra vida toda!',
    fraseFeed: '🔥 Arraiá da Adoção!',
    fundo: ['#1E3A5F', '#2C4A6E', '#5C2C16'],
    glowTopo: 'rgba(251, 191, 36, 0.28)',
    glowBase: 'rgba(234, 88, 12, 0.30)',
    banner: ['#EA580C', '#D97706'],
    bannerSombra: 'rgba(217, 119, 6, 0.46)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FFFBEB'],
    fotoMoldura: '#FEF3C7',
    badgeFundo: '#9A3412',
    badgeTexto: '#FEF3C7',
    nomeCor: '#7C2D12',
    acento: '#EA580C',
    cardAtributoFundo: ['#FFFBEB', '#FFF7ED'],
    cardAtributoBorda: '#FDE68A',
    footerTexto: '#FDE68A',
    ctaBorda: 'rgba(253, 230, 138, 0.42)',
    decoracao: 'festa_junina',
  },

  abril_laranja: {
    id: 'abril_laranja',
    nome: 'Abril Laranja',
    icone: '🧡',
    frase: 'Abril Laranja: diga não à crueldade animal. Adote!',
    fraseStory: '🧡 Abril Laranja: proteção e amor aos animais!',
    fraseFeed: '🧡 Abril Laranja — Adote!',
    fundo: ['#9A3412', '#C2410C', '#7C2D12'],
    glowTopo: 'rgba(253, 186, 116, 0.32)',
    glowBase: 'rgba(251, 146, 60, 0.24)',
    banner: ['#FB923C', '#EA580C'],
    bannerSombra: 'rgba(154, 52, 18, 0.5)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#FFF7ED'],
    fotoMoldura: '#FFEDD5',
    badgeFundo: '#9A3412',
    badgeTexto: '#FFEDD5',
    nomeCor: '#9A3412',
    acento: '#EA580C',
    cardAtributoFundo: ['#FFF7ED', '#FFEDD5'],
    cardAtributoBorda: '#FDBA74',
    footerTexto: '#FED7AA',
    ctaBorda: 'rgba(254, 215, 170, 0.44)',
    decoracao: 'abril_laranja',
  },

  inverno: {
    id: 'inverno',
    nome: 'Inverno / Agasalho',
    icone: '🧣',
    frase: 'Aqueça um coração neste inverno. Adote!',
    fraseStory: '🧣 Aqueça um coração neste inverno. Adote!',
    fraseFeed: '🧣 Aqueça um coração. Adote!',
    fundo: ['#172554', '#1E3A5F', '#581C32'],
    glowTopo: 'rgba(147, 197, 253, 0.22)',
    glowBase: 'rgba(190, 24, 93, 0.26)',
    banner: ['#9F1239', '#881337'],
    bannerSombra: 'rgba(136, 19, 55, 0.48)',
    bannerTexto: '#FFFFFF',
    cardFundo: ['#FFFFFF', '#F8FAFC'],
    fotoMoldura: '#E2E8F0',
    badgeFundo: '#1E3A5F',
    badgeTexto: '#E0F2FE',
    nomeCor: '#1E3A5F',
    acento: '#9F1239',
    cardAtributoFundo: ['#F8FAFC', '#FFF1F2'],
    cardAtributoBorda: '#CBD5E1',
    footerTexto: '#BAE6FD',
    ctaBorda: 'rgba(186, 230, 253, 0.36)',
    decoracao: 'inverno',
  },
};

export const ORDEM_TEMAS_SELECT = [
  'padrao',
  'ano_novo',
  'natal',
  'carnaval',
  'pascoa',
  'abril_laranja',
  'festa_junina',
  'inverno',
  'farroupilha',
  'dia_animais',
  'halloween',
];

/**
 * Retorna o tema sazonal ativo para a data informada, respeitando estritamente
 * a ordem de prioridade (datas pontuais e móveis sobrepõem campanhas de mês inteiro).
 */
export function obterTemaPorData(data = new Date()) {
  const d = normalizarDataLocal(data);
  const ano = d.getFullYear();
  const mes = d.getMonth() + 1; // 1..12
  const dia = d.getDate();

  // 1. Ano Novo: 26/12 a 05/01
  if ((mes === 12 && dia >= 26) || (mes === 1 && dia <= 5)) {
    return TEMAS.ano_novo;
  }

  // 2. Natal: 01/12 a 25/12
  if (mes === 12 && dia >= 1 && dia <= 25) {
    return TEMAS.natal;
  }

  // 3. Carnaval: 7 dias antes até 2 dias depois (47 dias antes da Páscoa)
  const carnaval = calcularCarnaval(ano);
  const diffCarnaval = diferencaEmDias(d, carnaval);
  if (diffCarnaval >= -7 && diffCarnaval <= 2) {
    return TEMAS.carnaval;
  }

  // 4. Páscoa: 10 dias antes até 2 dias depois (sobrepõe Abril Laranja)
  const pascoa = calcularPascoa(ano);
  const diffPascoa = diferencaEmDias(d, pascoa);
  if (diffPascoa >= -10 && diffPascoa <= 2) {
    return TEMAS.pascoa;
  }

  // 5. Semana Farroupilha: 10/09 a 20/09
  if (mes === 9 && dia >= 10 && dia <= 20) {
    return TEMAS.farroupilha;
  }

  // 6. Dia dos Animais: 29/09 a 06/10
  if ((mes === 9 && dia >= 29) || (mes === 10 && dia <= 6)) {
    return TEMAS.dia_animais;
  }

  // 7. Halloween: 24/10 a 02/11
  if ((mes === 10 && dia >= 24) || (mes === 11 && dia <= 2)) {
    return TEMAS.halloween;
  }

  // 8. Festa Junina / São João: 10/06 a 30/06
  if (mes === 6 && dia >= 10 && dia <= 30) {
    return TEMAS.festa_junina;
  }

  // 9. Abril Laranja: 01/04 a 30/04 (exceto janela da Páscoa, já capturada acima)
  if (mes === 4) {
    return TEMAS.abril_laranja;
  }

  // 10. Inverno / Campanha do Agasalho: 01/07 a 31/08
  if (mes === 7 || mes === 8) {
    return TEMAS.inverno;
  }

  // 11. Padrão APIA
  return TEMAS.padrao;
}

/**
 * Resolve o tema a partir de uma chave ('auto' ou id explícito do tema).
 */
export function resolverTema(temaId = 'auto', data = new Date()) {
  if (!temaId || temaId === 'auto') {
    return obterTemaPorData(data);
  }
  return TEMAS[temaId] || TEMAS.padrao;
}
