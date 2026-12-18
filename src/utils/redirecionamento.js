const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONE_CANDIDATO = /^[\d\s()+\-.]+$/;
const REGEX_INSTAGRAM = /^@[a-zA-Z0-9._]{1,30}$/;
const REGEX_DOMINIO_SEM_PROTOCOLO = /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/;
const REGEX_EXTENSAO_DOWNLOAD = /\.(pdf|doc|docx|xls|xlsx|csv|zip|rar|7z|txt|ppt|pptx)(\?|#|$)/i;

export function ehLinkDownload(url) {
  if (!url || typeof url !== 'string') return false;
  return /^https?:\/\//i.test(url) && REGEX_EXTENSAO_DOWNLOAD.test(url);
}

/**
 * Normaliza e valida o campo "Redirecionamento" dos cards de Como Ajudar.
 * Suporta: número de WhatsApp, e-mail, @ do Instagram, link externo, link de download e rota interna.
 */
export function normalizarRedirecionamento(valorBruto) {
  const texto = String(valorBruto || '').trim();
  if (!texto) {
    return { valido: true, url: '', tipo: null, descricaoPreview: '' };
  }

  // Bloqueia protocolos perigosos
  if (/^(javascript|data|vbscript):/i.test(texto)) {
    return {
      valido: false,
      erro: 'Protocolo de link não permitido. Informe um WhatsApp, site (https://...), e-mail ou @ do Instagram.',
    };
  }

  // 1. Rota interna ou âncora (/eventos, #pix-section)
  if (/^\/(?!\/)/.test(texto) || texto.startsWith('#')) {
    return {
      valido: true,
      url: texto,
      tipo: 'interno',
      descricaoPreview: `Página interna do site (${texto})`,
    };
  }

  // 2. E-mail (com ou sem mailto:)
  if (/^mailto:/i.test(texto) || (!texto.includes('://') && REGEX_EMAIL.test(texto))) {
    const email = texto.replace(/^mailto:/i, '').trim().toLowerCase();
    if (!REGEX_EMAIL.test(email)) {
      return {
        valido: false,
        erro: 'E-mail inválido. Exemplo: contato@apia.org.br',
      };
    }
    return {
      valido: true,
      url: `mailto:${email}`,
      tipo: 'email',
      descricaoPreview: `Redireciona para e-mail: ${email}`,
    };
  }

  // 3. Arroba do Instagram (@ongapia.oficial)
  if (texto.startsWith('@')) {
    if (!REGEX_INSTAGRAM.test(texto)) {
      return {
        valido: false,
        erro: 'Usuário do Instagram inválido. Exemplo: @ongapia.oficial',
      };
    }
    const usuario = texto.slice(1);
    const urlInsta = `https://instagram.com/${usuario}`;
    return {
      valido: true,
      url: urlInsta,
      tipo: 'instagram',
      descricaoPreview: `Instagram: ${urlInsta}`,
    };
  }

  // 4. Número de telefone / WhatsApp
  if (REGEX_TELEFONE_CANDIDATO.test(texto)) {
    let digitos = texto.replace(/\D/g, '');
    if (digitos.length < 10 || digitos.length > 15) {
      return {
        valido: false,
        erro: 'Número de WhatsApp inválido. Informe DDD + número (ex.: (54) 99654-6910).',
      };
    }
    if (digitos.length === 10 || digitos.length === 11) {
      digitos = `55${digitos}`;
    }
    const urlWhats = `https://wa.me/${digitos}`;
    return {
      valido: true,
      url: urlWhats,
      tipo: 'whatsapp',
      descricaoPreview: `WhatsApp: ${urlWhats}`,
    };
  }

  // 5. Link HTTP/HTTPS (com ou sem protocolo)
  let candidata = texto;
  if (!/^https?:\/\//i.test(candidata)) {
    if (REGEX_DOMINIO_SEM_PROTOCOLO.test(candidata)) {
      candidata = `https://${candidata}`;
    } else {
      return {
        valido: false,
        erro: 'Redirecionamento inválido. Informe um WhatsApp com DDD, um link (https://...), um @ do Instagram, um e-mail ou rota interna (/eventos).',
      };
    }
  }

  try {
    const parsed = new URL(candidata);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      throw new Error('Domínio inválido');
    }
    const urlFinal = parsed.toString();
    if (ehLinkDownload(urlFinal)) {
      return {
        valido: true,
        url: urlFinal,
        tipo: 'download',
        descricaoPreview: `Download de arquivo: ${urlFinal}`,
      };
    }
    return {
      valido: true,
      url: urlFinal,
      tipo: 'link',
      descricaoPreview: `Link externo: ${urlFinal}`,
    };
  } catch {
    return {
      valido: false,
      erro: 'Endereço de link inválido. Verifique se o site foi digitado corretamente (ex.: https://exemplo.com.br).',
    };
  }
}
