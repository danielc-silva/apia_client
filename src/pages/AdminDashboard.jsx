import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import Form from 'react-bootstrap/Form';
import Badge from 'react-bootstrap/Badge';
import Alert from 'react-bootstrap/Alert';
import Modal from 'react-bootstrap/Modal';
import Nav from 'react-bootstrap/Nav';
import {
  PawPrint,
  Heart,
  Calendar,
  Plus,
  ImagePlus,
  Trash2,
  Edit,
  CheckCircle,
  Eye,
  EyeOff,
  Sparkles,
  Camera,
  LogOut,
  AlertCircle,
  Shield,
  Share2,
  Users,
  KeyRound,
  UserPlus,
  Copy,
  Check,
} from 'lucide-react';
import { api } from '../services/api.js';
import { obterIcone, OPCOES_ICONES, ROTULOS_ICONES } from '../utils/icones.js';
import { reduzirImagem } from '../utils/imagens.js';
import { normalizarRedirecionamento } from '../utils/redirecionamento.js';
import { ImageCropperModal } from '../components/ImageCropperModal.jsx';
import { SharePetModal } from '../components/SharePetModal.jsx';
import { ShareEventModal } from '../components/ShareEventModal.jsx';

const ITENS_POR_PAGINA_ANIMAIS = 15;
const ITENS_POR_PAGINA_OUTROS = 10;

function gerarListaPaginas(paginaAtual, totalPaginas) {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  }
  const paginas = [1];
  const inicio = Math.max(2, paginaAtual - 1);
  const fim = Math.min(totalPaginas - 1, paginaAtual + 1);
  if (inicio > 2) paginas.push('...');
  for (let p = inicio; p <= fim; p++) paginas.push(p);
  if (fim < totalPaginas - 1) paginas.push('...');
  paginas.push(totalPaginas);
  return paginas;
}

function PaginacaoAdmin({ paginaAtual, totalItens, itensPorPagina, aoMudarPagina, rotulo = 'itens' }) {
  const totalPaginas = Math.ceil(totalItens / itensPorPagina);
  if (totalPaginas <= 1) return null;

  const inicio = (paginaAtual - 1) * itensPorPagina + 1;
  const fim = Math.min(paginaAtual * itensPorPagina, totalItens);
  const paginas = gerarListaPaginas(paginaAtual, totalPaginas);

  const irParaPagina = (novaPagina) => {
    aoMudarPagina(novaPagina);
    const topoAbas = document.getElementById('admin-abas-topo');
    if (topoAbas) {
      topoAbas.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 px-3 py-3 border-top bg-light">
      <small className="text-muted fw-medium">
        Mostrando {inicio}–{fim} de {totalItens} {rotulo}
      </small>
      <div className="d-flex flex-wrap align-items-center gap-1">
        <Button
          size="sm"
          variant="outline-secondary"
          disabled={paginaAtual <= 1}
          onClick={() => irParaPagina(paginaAtual - 1)}
          className="px-2 py-1 bg-white"
        >
          Anterior
        </Button>
        {paginas.map((item, idx) =>
          item === '...' ? (
            <span key={`sep-${idx}`} className="px-2 small text-muted">
              …
            </span>
          ) : (
            <Button
              key={item}
              size="sm"
              variant={item === paginaAtual ? 'success' : 'outline-secondary'}
              onClick={() => irParaPagina(item)}
              className={`px-2 py-1 fw-semibold ${item === paginaAtual ? 'btn-apia-dark' : 'bg-white'}`}
              style={{ minWidth: '32px' }}
            >
              {item}
            </Button>
          )
        )}
        <Button
          size="sm"
          variant="outline-secondary"
          disabled={paginaAtual >= totalPaginas}
          onClick={() => irParaPagina(paginaAtual + 1)}
          className="px-2 py-1 bg-white"
        >
          Próxima
        </Button>
      </div>
    </div>
  );
}

const FORMULARIO_CARD_VAZIO = {
  title: '',
  description: '',
  icon: 'Heart',
  linkLabel: '',
  linkUrl: '',
  sortOrder: 1,
  isVisible: true,
};

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [abaAtiva, setAbaAtiva] = useState('animals');
  const [usuarioAtual, setUsuarioAtual] = useState(() => api.getCurrentUser());
  const ehAdminGeral = usuarioAtual?.role === 'admin';

  const [usuarios, setUsuarios] = useState([]);
  const [carregandoUsuarios, setCarregandoUsuarios] = useState(false);
  const [erroUsuarios, setErroUsuarios] = useState('');
  const [modalNovoUsuarioAberto, setModalNovoUsuarioAberto] = useState(false);
  const [formularioUsuario, setFormularioUsuario] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [usuarioTrocaSenha, setUsuarioTrocaSenha] = useState(null);
  const [novaSenhaUsuario, setNovaSenhaUsuario] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');
  const [erroTrocaSenha, setErroTrocaSenha] = useState('');
  const [erroNovoUsuario, setErroNovoUsuario] = useState('');
  const [acessoRecemCriado, setAcessoRecemCriado] = useState(null);
  const [acessoCopiado, setAcessoCopiado] = useState(false);

  const [modalMinhaSenhaAberto, setModalMinhaSenhaAberto] = useState(false);
  const [minhaSenhaAtual, setMinhaSenhaAtual] = useState('');
  const [minhaNovaSenha, setMinhaNovaSenha] = useState('');
  const [confirmarMinhaNovaSenha, setConfirmarMinhaNovaSenha] = useState('');
  const [erroMinhaSenha, setErroMinhaSenha] = useState('');

  const [animais, setAnimais] = useState([]);
  const [filtroAnimais, setFiltroAnimais] = useState('todos');
  const [buscaAnimais, setBuscaAnimais] = useState('');
  const [paginaAnimais, setPaginaAnimais] = useState(1);
  const [carregandoAnimais, setCarregandoAnimais] = useState(false);
  const [erroAnimais, setErroAnimais] = useState('');

  const [eventos, setEventos] = useState([]);
  const [paginaEventos, setPaginaEventos] = useState(1);
  const [carregandoEventos, setCarregandoEventos] = useState(false);
  const [erroEventos, setErroEventos] = useState('');

  const [cardsAjuda, setCardsAjuda] = useState([]);
  const [paginaCards, setPaginaCards] = useState(1);
  const [carregandoCards, setCarregandoCards] = useState(false);
  const [erroCards, setErroCards] = useState('');
  const [modalCardAberto, setModalCardAberto] = useState(false);
  const [idCardEdicao, setIdCardEdicao] = useState(null);
  const [formularioCard, setFormularioCard] = useState(FORMULARIO_CARD_VAZIO);
  const [erroCard, setErroCard] = useState('');
  const [imagensPasso, setImagensPasso] = useState([]);
  const [carregandoImagens, setCarregandoImagens] = useState(false);
  const [enviandoImagens, setEnviandoImagens] = useState(false);

  const [notificacao, setNotificacao] = useState(null);
  const [petCompartilhar, setPetCompartilhar] = useState(null);
  const [eventoCompartilhar, setEventoCompartilhar] = useState(null);

  const [modalPetAberto, setModalPetAberto] = useState(false);
  const [idPetEdicao, setIdPetEdicao] = useState(null);
  const [formularioPet, setFormularioPet] = useState({
    name: '',
    species: 'cachorro',
    breed: 'SRD',
    size: 'medio',
    age: '1 ano',
    gender: 'femea',
    temperament: '',
    description: '',
    isCastrated: true,
    isVaccinated: true,
    photoUrl: '',
    status: 'disponivel',
  });

  const [alvoCorte, setAlvoCorte] = useState('animal');
  const [imagemOriginalUrl, setImagemOriginalUrl] = useState(null);
  const [blobAnimalCortado, setBlobAnimalCortado] = useState(null);
  const [blobEventoCortado, setBlobEventoCortado] = useState(null);
  const [modalCorteAberto, setModalCorteAberto] = useState(false);
  const refInputArquivoAnimal = useRef(null);
  const refInputArquivoEvento = useRef(null);

  const [modalEventoAberto, setModalEventoAberto] = useState(false);
  const [idEventoEdicao, setIdEventoEdicao] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formularioEvento, setFormularioEvento] = useState({
    title: '',
    description: '',
    date: '',
    photoUrl: '',
    isVisible: true,
  });

  useEffect(() => {
    if (!api.estaAutenticado()) {
      navigate('/login');
    }
  }, [navigate]);

  const carregarAnimais = async () => {
    try {
      setCarregandoAnimais(true);
      const dados = await api.buscarAnimais();
      setAnimais(dados);
      setErroAnimais('');
    } catch (erro) {
      setErroAnimais(erro.message || 'Não foi possível carregar os animais.');
    } finally {
      setCarregandoAnimais(false);
    }
  };

  const carregarEventos = async () => {
    try {
      setCarregandoEventos(true);
      const dados = await api.buscarEventos(true);
      setEventos(dados);
      setErroEventos('');
    } catch (erro) {
      setErroEventos(erro.message || 'Não foi possível carregar os eventos.');
    } finally {
      setCarregandoEventos(false);
    }
  };

  const carregarCardsAjuda = async () => {
    try {
      setCarregandoCards(true);
      const dados = await api.buscarCardsAjuda(true);
      setCardsAjuda(dados);
      setErroCards('');
    } catch (erro) {
      setErroCards(erro.message || 'Não foi possível carregar os cards.');
    } finally {
      setCarregandoCards(false);
    }
  };

  const carregarUsuarios = async () => {
    try {
      setCarregandoUsuarios(true);
      setErroUsuarios('');
      const lista = await api.listarUsuarios();
      setUsuarios(lista);
    } catch (erro) {
      setErroUsuarios(erro.message || 'Erro ao carregar usuários.');
    } finally {
      setCarregandoUsuarios(false);
    }
  };

  useEffect(() => {
    carregarAnimais();
    carregarEventos();
    carregarCardsAjuda();

    api
      .obterPerfil()
      .then((perfil) => {
        if (perfil) {
          setUsuarioAtual(perfil);
          if (perfil.role === 'admin') {
            carregarUsuarios();
          }
        }
      })
      .catch(() => {
        // Mantém perfil salvo localmente se /auth/me falhar
      });
  }, []);

  const salvarNovoUsuario = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErroNovoUsuario('');
    if (formularioUsuario.password.length < 6) {
      setErroNovoUsuario('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (formularioUsuario.password !== formularioUsuario.confirmPassword) {
      setErroNovoUsuario('As senhas devem ser iguais.');
      return;
    }
    setIsSubmitting(true);
    try {
      const dadosCriados = {
        name: formularioUsuario.name.trim(),
        email: formularioUsuario.email.trim().toLowerCase(),
        password: formularioUsuario.password,
      };
      await api.cadastrarUsuario(dadosCriados);
      exibirNotificacao(`Voluntário "${dadosCriados.name}" cadastrado com sucesso!`);
      setAcessoRecemCriado(dadosCriados);
      setAcessoCopiado(false);
      setFormularioUsuario({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      carregarUsuarios();
    } catch (erro) {
      setErroNovoUsuario(erro.message || 'Erro ao cadastrar voluntário.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const montarMensagemPrimeiroAcesso = (acesso) => {
    if (!acesso) return '';
    const linkLogin = `${window.location.origin}/login`;
    return (
      `Olá, ${acesso.name}! 🐾\n\n` +
      `Sua conta de voluntário(a) no painel da ONG APIA foi criada com sucesso!\n\n` +
      `Link de acesso: ${linkLogin}\n` +
      `E-mail: ${acesso.email}\n` +
      `Senha inicial: ${acesso.password}\n\n` +
      `Recomendação de segurança: troque sua senha clicando em "Minha Senha" no painel logo após o primeiro acesso.`
    );
  };

  const copiarMensagemPrimeiroAcesso = () => {
    if (!acessoRecemCriado) return;
    navigator.clipboard.writeText(montarMensagemPrimeiroAcesso(acessoRecemCriado));
    setAcessoCopiado(true);
    setTimeout(() => setAcessoCopiado(false), 2500);
  };

  const fecharModalNovoUsuario = () => {
    setModalNovoUsuarioAberto(false);
    setAcessoRecemCriado(null);
    setAcessoCopiado(false);
    setErroNovoUsuario('');
  };

  const salvarMinhaPropriaSenha = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErroMinhaSenha('');
    if (!minhaSenhaAtual) {
      setErroMinhaSenha('Informe sua senha atual.');
      return;
    }
    if (minhaNovaSenha.length < 6) {
      setErroMinhaSenha('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (minhaNovaSenha !== confirmarMinhaNovaSenha) {
      setErroMinhaSenha('As senhas devem ser iguais.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.alterarPropriaSenha(minhaSenhaAtual, minhaNovaSenha);
      exibirNotificacao('Sua senha foi atualizada com sucesso!');
      setModalMinhaSenhaAberto(false);
      setMinhaSenhaAtual('');
      setMinhaNovaSenha('');
      setConfirmarMinhaNovaSenha('');
    } catch (erro) {
      setErroMinhaSenha(erro.message || 'Erro ao alterar sua senha.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const salvarNovaSenha = async (e) => {
    e.preventDefault();
    if (!usuarioTrocaSenha || isSubmitting) return;
    setErroTrocaSenha('');
    if (novaSenhaUsuario.length < 6) {
      setErroTrocaSenha('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenhaUsuario !== confirmarNovaSenha) {
      setErroTrocaSenha('As senhas devem ser iguais.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.alterarSenhaUsuario(usuarioTrocaSenha.id, novaSenhaUsuario);
      exibirNotificacao(`Senha de "${usuarioTrocaSenha.name}" atualizada com sucesso!`);
      setUsuarioTrocaSenha(null);
      setNovaSenhaUsuario('');
      setConfirmarNovaSenha('');
      setErroTrocaSenha('');
    } catch (erro) {
      setErroTrocaSenha(erro.message || 'Erro ao alterar senha.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const excluirUsuario = async (usuario) => {
    if (
      window.confirm(
        `Tem certeza que deseja remover o acesso do voluntário "${usuario.name}" (${usuario.email})?`
      )
    ) {
      try {
        await api.excluirUsuario(usuario.id);
        exibirNotificacao(`Acesso de "${usuario.name}" removido com sucesso.`);
        carregarUsuarios();
      } catch (erro) {
        exibirNotificacao(erro.message || 'Erro ao remover usuário.', 'error');
      }
    }
  };

  const exibirNotificacao = (mensagem, tipo = 'success') => {
    setNotificacao({ mensagem, tipo });
    setTimeout(() => setNotificacao(null), 4000);
  };

  const aoSelecionarArquivo = (alvo, e) => {
    if (e.target.files && e.target.files.length > 0) {
      const arquivo = e.target.files[0];
      const leitor = new FileReader();
      leitor.onload = () => {
        setImagemOriginalUrl(leitor.result);
        setAlvoCorte(alvo);
        setModalCorteAberto(true);
      };
      leitor.readAsDataURL(arquivo);
      e.target.value = '';
    }
  };

  const aoConcluirCorte = (blob, urlPrevia) => {
    if (alvoCorte === 'animal') {
      setBlobAnimalCortado(blob);
      setFormularioPet((anterior) => ({ ...anterior, photoUrl: urlPrevia }));
    } else {
      setBlobEventoCortado(blob);
      setFormularioEvento((anterior) => ({ ...anterior, photoUrl: urlPrevia }));
    }
  };

  const abrirModalPet = (pet) => {
    if (pet) {
      setIdPetEdicao(pet.id);
      setFormularioPet({
        name: pet.name,
        species: pet.species,
        breed: pet.breed || 'SRD',
        size: pet.size,
        age: pet.age,
        gender: pet.gender,
        temperament: pet.temperament || '',
        description: pet.description || '',
        isCastrated: pet.isCastrated,
        isVaccinated: pet.isVaccinated,
        photoUrl: pet.photoUrl,
        status: pet.status,
      });
    } else {
      setIdPetEdicao(null);
      setFormularioPet({
        name: '',
        species: 'cachorro',
        breed: 'SRD',
        size: 'medio',
        age: '1 ano',
        gender: 'femea',
        temperament: '',
        description: '',
        isCastrated: true,
        isVaccinated: true,
        photoUrl: '',
        status: 'disponivel',
      });
    }
    setBlobAnimalCortado(null);
    setImagemOriginalUrl(null);
    setModalPetAberto(true);
  };

  const salvarAnimal = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const dadosFormulario = new FormData();
      dadosFormulario.append('name', formularioPet.name);
      dadosFormulario.append('species', formularioPet.species);
      dadosFormulario.append('breed', formularioPet.breed);
      dadosFormulario.append('size', formularioPet.size);
      dadosFormulario.append('age', formularioPet.age);
      dadosFormulario.append('gender', formularioPet.gender);
      dadosFormulario.append('temperament', formularioPet.temperament);
      dadosFormulario.append('description', formularioPet.description);
      dadosFormulario.append('isCastrated', String(formularioPet.isCastrated));
      dadosFormulario.append('isVaccinated', String(formularioPet.isVaccinated));
      dadosFormulario.append('status', formularioPet.status);

      if (blobAnimalCortado) {
        const ext = blobAnimalCortado.type === 'image/webp' ? 'webp' : 'jpg';
        const slugPet = (formularioPet.name || 'pet')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'pet';
        dadosFormulario.append('photo', blobAnimalCortado, `${slugPet}-cropped.${ext}`);
      } else {
        dadosFormulario.append('photoUrl', formularioPet.photoUrl);
      }

      if (idPetEdicao) {
        await api.atualizarAnimal(idPetEdicao, dadosFormulario);
        exibirNotificacao(`Pet "${formularioPet.name}" atualizado com sucesso!`);
      } else {
        await api.cadastrarAnimal(dadosFormulario);
        exibirNotificacao(`Pet "${formularioPet.name}" cadastrado com sucesso!`);
      }

      setModalPetAberto(false);
      carregarAnimais();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao salvar pet', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const alternarStatusAnimal = async (pet) => {
    try {
      if (pet.status === 'disponivel') {
        await api.marcarComoAdotado(pet.id);
        exibirNotificacao(`${pet.name} agora está nos Finais Felizes!`);
      } else {
        await api.marcarComoDisponivel(pet.id);
        exibirNotificacao(`${pet.name} foi retornado para a lista de animais disponíveis.`);
      }
      carregarAnimais();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao alterar status', 'error');
    }
  };

  const excluirAnimal = async (pet) => {
    if (window.confirm(`Tem certeza que deseja excluir o cadastro de ${pet.name}?`)) {
      try {
        await api.excluirAnimal(pet.id);
        exibirNotificacao(`Pet ${pet.name} removido com sucesso.`);
        carregarAnimais();
      } catch (erro) {
        exibirNotificacao(erro.message || 'Erro ao remover pet', 'error');
      }
    }
  };

  const abrirModalEvento = (evento) => {
    setBlobEventoCortado(null);
    setImagemOriginalUrl(null);
    if (evento) {
      setIdEventoEdicao(evento.id);
      setFormularioEvento({
        title: evento.title,
        description: evento.description,
        date: evento.date ? new Date(evento.date).toISOString().split('T')[0] : '',
        photoUrl: evento.photoUrl || '',
        isVisible: evento.isVisible,
      });
    } else {
      setIdEventoEdicao(null);
      setFormularioEvento({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        photoUrl: '',
        isVisible: true,
      });
    }
    setModalEventoAberto(true);
  };

  const salvarEvento = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const dadosFormulario = new FormData();
      dadosFormulario.append('title', formularioEvento.title);
      dadosFormulario.append('description', formularioEvento.description);
      if (formularioEvento.date) dadosFormulario.append('date', formularioEvento.date);
      dadosFormulario.append('isVisible', String(formularioEvento.isVisible));

      if (blobEventoCortado) {
        const ext = blobEventoCortado.type === 'image/webp' ? 'webp' : 'jpg';
        dadosFormulario.append('photo', blobEventoCortado, `event-photo.${ext}`);
      } else {
        dadosFormulario.append('photoUrl', formularioEvento.photoUrl || '');
      }

      if (idEventoEdicao) {
        await api.atualizarEvento(idEventoEdicao, dadosFormulario);
        exibirNotificacao('Evento atualizado com sucesso!');
      } else {
        await api.cadastrarEvento(dadosFormulario);
        exibirNotificacao('Novo evento criado com sucesso!');
      }
      setModalEventoAberto(false);
      carregarEventos();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao salvar evento', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const alternarVisibilidadeEvento = async (evento) => {
    try {
      await api.alternarVisibilidadeEvento(evento.id);
      exibirNotificacao(`Visibilidade de "${evento.title}" atualizada.`);
      carregarEventos();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao alterar visibilidade', 'error');
    }
  };

  const excluirEvento = async (evento) => {
    if (window.confirm(`Deseja realmente excluir o evento "${evento.title}"?`)) {
      try {
        await api.excluirEvento(evento.id);
        exibirNotificacao('Evento removido com sucesso.');
        carregarEventos();
      } catch (erro) {
        exibirNotificacao(erro.message || 'Erro ao excluir evento', 'error');
      }
    }
  };

  const abrirModalCard = (card) => {
    setErroCard('');
    if (card) {
      setIdCardEdicao(card.id);
      setFormularioCard({
        title: card.title,
        description: card.description,
        icon: card.icon || 'Heart',
        linkLabel: card.linkLabel || '',
        linkUrl: card.linkUrl || '',
        sortOrder: card.sortOrder,
        isVisible: card.isVisible,
      });
      setImagensPasso([]);
      carregarImagensPasso(card.id);
    } else {
      setIdCardEdicao(null);
      const proximaOrdem = Math.max(0, ...cardsAjuda.map((c) => c.sortOrder)) + 1;
      setFormularioCard({ ...FORMULARIO_CARD_VAZIO, sortOrder: proximaOrdem });
      setImagensPasso([]);
    }
    setModalCardAberto(true);
  };

  const salvarCard = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErroCard('');

    const tituloLimpo = formularioCard.title.trim();
    const descricaoLimpa = formularioCard.description.trim();
    const textoLinkLimpo = formularioCard.linkLabel.trim();
    const redirecionamentoBruto = formularioCard.linkUrl.trim();

    if (!tituloLimpo) {
      setErroCard('Preencha o título do card (campo obrigatório).');
      return;
    }
    if (!descricaoLimpa) {
      setErroCard('Preencha a descrição do card (campo obrigatório).');
      return;
    }

    const resultadoLink = normalizarRedirecionamento(redirecionamentoBruto);
    if (!resultadoLink.valido) {
      setErroCard(resultadoLink.erro);
      return;
    }

    if (resultadoLink.url && !textoLinkLimpo) {
      setErroCard('Preencha o "Texto do link" para o botão de redirecionamento.');
      return;
    }

    if (textoLinkLimpo && !resultadoLink.url && imagensPasso.length === 0) {
      setErroCard(
        'Informe o "Redirecionamento" (WhatsApp, site, Insta, e-mail...) ou deixe o "Texto do link" em branco.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const dados = {
        title: tituloLimpo,
        description: descricaoLimpa,
        icon: formularioCard.icon,
        linkLabel: textoLinkLimpo,
        linkUrl: resultadoLink.url,
        sortOrder: Number(formularioCard.sortOrder) || 0,
        isVisible: formularioCard.isVisible,
      };
      if (idCardEdicao) {
        await api.atualizarCardAjuda(idCardEdicao, dados);
        exibirNotificacao('Card atualizado com sucesso!');
      } else {
        await api.cadastrarCardAjuda(dados);
        exibirNotificacao('Novo card criado com sucesso!');
      }
      setModalCardAberto(false);
      carregarCardsAjuda();
    } catch (erro) {
      setErroCard(erro.message || 'Erro ao salvar card.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const alternarVisibilidadeCard = async (card) => {
    try {
      await api.alternarVisibilidadeCardAjuda(card.id);
      exibirNotificacao(`Visibilidade de "${card.title}" atualizada.`);
      carregarCardsAjuda();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao alterar visibilidade', 'error');
    }
  };

  const excluirCard = async (card) => {
    if (window.confirm(`Deseja realmente excluir o card "${card.title}"?`)) {
      try {
        await api.excluirCardAjuda(card.id);
        exibirNotificacao('Card removido com sucesso.');
        carregarCardsAjuda();
      } catch (erro) {
        exibirNotificacao(erro.message || 'Erro ao excluir card', 'error');
      }
    }
  };

  const carregarImagensPasso = async (idCard) => {
    try {
      setCarregandoImagens(true);
      const dados = await api.buscarImagensCardAjuda(idCard, true);
      setImagensPasso(dados);
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao carregar as imagens.', 'error');
    } finally {
      setCarregandoImagens(false);
    }
  };

  const adicionarImagensPasso = async (e) => {
    const arquivos = Array.from(e.target.files || []);
    e.target.value = '';
    if (!idCardEdicao || arquivos.length === 0) return;

    setEnviandoImagens(true);
    try {
      for (const arquivo of arquivos) {
        const blob = await reduzirImagem(arquivo);
        const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
        const dados = new FormData();
        dados.append('photo', blob, `passo.${ext}`);
        await api.cadastrarImagemCardAjuda(idCardEdicao, dados);
      }
      exibirNotificacao('Imagem(ns) adicionada(s) com sucesso!');
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao enviar imagem', 'error');
    } finally {
      setEnviandoImagens(false);
      await carregarImagensPasso(idCardEdicao);
      carregarCardsAjuda();
    }
  };

  const atualizarImagemPasso = async (img, campos) => {
    try {
      await api.atualizarImagemCardAjuda(idCardEdicao, img.id, campos);
      await carregarImagensPasso(idCardEdicao);
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao atualizar imagem', 'error');
    }
  };

  const excluirImagemPasso = async (img) => {
    if (!window.confirm('Remover esta imagem do passo a passo?')) return;
    try {
      await api.excluirImagemCardAjuda(idCardEdicao, img.id);
      await carregarImagensPasso(idCardEdicao);
      carregarCardsAjuda();
    } catch (erro) {
      exibirNotificacao(erro.message || 'Erro ao excluir imagem', 'error');
    }
  };

  const animaisFiltrados = animais.filter((a) => {
    if (filtroAnimais !== 'todos' && a.status !== filtroAnimais) return false;
    if (!buscaAnimais) return true;
    const q = buscaAnimais.toLowerCase();
    return a.name.toLowerCase().includes(q) || a.breed?.toLowerCase().includes(q);
  });

  const totalDisponiveis = animais.filter((a) => a.status === 'disponivel').length;
  const totalAdotados = animais.filter((a) => a.status === 'adotado').length;

  const totalPaginasAnimais = Math.max(1, Math.ceil(animaisFiltrados.length / ITENS_POR_PAGINA_ANIMAIS));
  const paginaAnimaisSegura = Math.min(paginaAnimais, totalPaginasAnimais);
  const animaisPaginados = animaisFiltrados.slice(
    (paginaAnimaisSegura - 1) * ITENS_POR_PAGINA_ANIMAIS,
    paginaAnimaisSegura * ITENS_POR_PAGINA_ANIMAIS
  );

  const totalPaginasEventos = Math.max(1, Math.ceil(eventos.length / ITENS_POR_PAGINA_OUTROS));
  const paginaEventosSegura = Math.min(paginaEventos, totalPaginasEventos);
  const eventosPaginados = eventos.slice(
    (paginaEventosSegura - 1) * ITENS_POR_PAGINA_OUTROS,
    paginaEventosSegura * ITENS_POR_PAGINA_OUTROS
  );

  const totalPaginasCards = Math.max(1, Math.ceil(cardsAjuda.length / ITENS_POR_PAGINA_OUTROS));
  const paginaCardsSegura = Math.min(paginaCards, totalPaginasCards);
  const cardsPaginados = cardsAjuda.slice(
    (paginaCardsSegura - 1) * ITENS_POR_PAGINA_OUTROS,
    paginaCardsSegura * ITENS_POR_PAGINA_OUTROS
  );

  return (
    <Container className="py-4">
      {/* Cabeçalho do Painel */}
      <Card className="border-0 shadow-sm rounded-4 p-4 mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 bg-apia-dark text-white d-flex align-items-center justify-content-center shadow-sm"
              style={{ width: '48px', height: '48px' }}
            >
              <Shield size={24} className="text-warning" />
            </div>
            <div>
              <h1 className="h4 fw-bold text-apia-dark mb-1">
                Painel Administrativo da APIA
              </h1>
              <p className="small text-muted mb-0">
                Gerencie animais para adoção, finais felizes e eventos.
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2 align-self-start align-self-sm-center">
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={() => {
                setMinhaSenhaAtual('');
                setMinhaNovaSenha('');
                setConfirmarMinhaNovaSenha('');
                setErroMinhaSenha('');
                setModalMinhaSenhaAberto(true);
              }}
              className="d-inline-flex align-items-center gap-1 px-3 py-2 fw-semibold bg-white"
            >
              <KeyRound size={15} />
              Minha Senha
            </Button>

            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => {
                api.logout();
                navigate('/');
              }}
              className="d-inline-flex align-items-center gap-1 px-3 py-2 fw-semibold"
            >
              <LogOut size={16} />
              Sair
            </Button>
          </div>
        </div>
      </Card>

      {/* Alerta de Notificação */}
      {notificacao && (
        <Alert
          variant={notificacao.tipo === 'success' ? 'success' : 'danger'}
          className="d-flex align-items-center gap-2 small fw-semibold py-2 px-3 mb-4"
        >
          {notificacao.tipo === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{notificacao.mensagem}</span>
        </Alert>
      )}

      {/* Estatísticas Rápidas */}
      <Row className="g-3 mb-4">
        <Col xs={6} md={3}>
          <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
            <small className="text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem' }}>
              Total de Pets
            </small>
            <div className="h3 fw-bold text-apia-dark mb-0 mt-1">{animais.length}</div>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
            <small className="text-uppercase fw-bold text-warning" style={{ fontSize: '0.7rem' }}>
              Para Adoção
            </small>
            <div className="h3 fw-bold text-warning mb-0 mt-1">{totalDisponiveis}</div>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
            <small className="text-uppercase fw-bold text-success" style={{ fontSize: '0.7rem' }}>
              Finais Felizes
            </small>
            <div className="h3 fw-bold text-success mb-0 mt-1">{totalAdotados}</div>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="border-0 shadow-sm rounded-4 p-3 h-100">
            <small className="text-uppercase fw-bold text-primary" style={{ fontSize: '0.7rem' }}>
              Eventos Cadastrados
            </small>
            <div className="h3 fw-bold text-primary mb-0 mt-1">{eventos.length}</div>
          </Card>
        </Col>
      </Row>

      {/* Abas */}
      <Nav id="admin-abas-topo" variant="tabs" className="mb-4" style={{ scrollMarginTop: '20px' }}>
        <Nav.Item>
          <Nav.Link
            active={abaAtiva === 'animals'}
            onClick={() => setAbaAtiva('animals')}
            className="fw-bold small d-inline-flex align-items-center gap-2 text-apia-dark"
          >
            <PawPrint size={16} />
            Gerenciar Animais ({animais.length})
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link
            active={abaAtiva === 'events'}
            onClick={() => setAbaAtiva('events')}
            className="fw-bold small d-inline-flex align-items-center gap-2 text-apia-dark"
          >
            <Calendar size={16} />
            Gerenciar Eventos e Notícias ({eventos.length})
          </Nav.Link>
        </Nav.Item>
        <Nav.Item>
          <Nav.Link
            active={abaAtiva === 'helpCards'}
            onClick={() => setAbaAtiva('helpCards')}
            className="fw-bold small d-inline-flex align-items-center gap-2 text-apia-dark"
          >
            <Heart size={16} />
            Gerenciar Como Ajudar ({cardsAjuda.length})
          </Nav.Link>
        </Nav.Item>
        {ehAdminGeral && (
          <Nav.Item>
            <Nav.Link
              active={abaAtiva === 'users'}
              onClick={() => setAbaAtiva('users')}
              className="fw-bold small d-inline-flex align-items-center gap-2 text-apia-dark"
            >
              <Users size={16} />
              Voluntários ({usuarios.length})
            </Nav.Link>
          </Nav.Item>
        )}
      </Nav>

      {/* ABA 1: GERENCIAR ANIMAIS */}
      {abaAtiva === 'animals' && (
        <div>
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <ButtonGroup size="sm">
                <Button
                  variant={filtroAnimais === 'todos' ? 'success' : 'outline-secondary'}
                  onClick={() => {
                    setFiltroAnimais('todos');
                    setPaginaAnimais(1);
                  }}
                >
                  Todos
                </Button>
                <Button
                  variant={filtroAnimais === 'disponivel' ? 'success' : 'outline-secondary'}
                  onClick={() => {
                    setFiltroAnimais('disponivel');
                    setPaginaAnimais(1);
                  }}
                >
                  Disponíveis
                </Button>
                <Button
                  variant={filtroAnimais === 'adotado' ? 'success' : 'outline-secondary'}
                  onClick={() => {
                    setFiltroAnimais('adotado');
                    setPaginaAnimais(1);
                  }}
                >
                  Finais Felizes
                </Button>
              </ButtonGroup>

              <Form.Control
                size="sm"
                type="text"
                placeholder="Buscar por nome..."
                value={buscaAnimais}
                onChange={(e) => {
                  setBuscaAnimais(e.target.value);
                  setPaginaAnimais(1);
                }}
                style={{ width: '210px' }}
                className="bg-white"
              />
            </div>

            <Button
              onClick={() => abrirModalPet()}
              className="btn-apia-orange btn-sm px-4 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2"
            >
              <Plus size={16} />
              Cadastrar Novo Pet
            </Button>
          </div>

          <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
            {carregandoAnimais ? (
              <div className="p-5 text-center text-muted fw-semibold">Carregando animais...</div>
            ) : erroAnimais ? (
              <Alert variant="danger" className="m-3">
                <p className="mb-3">Não foi possível carregar os animais: {erroAnimais}</p>
                <Button variant="outline-danger" size="sm" onClick={carregarAnimais}>
                  Tentar novamente
                </Button>
              </Alert>
            ) : animaisFiltrados.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <PawPrint size={32} className="mb-2 opacity-50" />
                <div className="small fw-semibold">Nenhum animal cadastrado nesta visualização.</div>
              </div>
            ) : (
              <>
                <div className="list-group list-group-flush">
                  {animaisPaginados.map((pet) => (
                    <div
                      key={pet.id}
                      className="list-group-item p-3 p-sm-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={pet.photoUrl}
                          alt={pet.name}
                          loading="lazy"
                          decoding="async"
                          className="rounded-3 object-fit-cover border flex-shrink-0"
                          style={{ width: '72px', height: '72px' }}
                        />
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <h6 className="fw-bold text-apia-dark mb-0">{pet.name}</h6>
                          <Badge bg={pet.status === 'adotado' ? 'success' : 'warning'} text={pet.status === 'adotado' ? 'light' : 'dark'}>
                            {pet.status === 'adotado' ? 'Adotado' : 'Disponível'}
                          </Badge>
                        </div>
                        <div className="small text-muted">
                          {pet.species === 'cachorro' ? 'Cão' : 'Gato'} • Porte {pet.size} • {pet.age} •{' '}
                          {pet.gender === 'macho' ? 'Macho' : 'Fêmea'}
                        </div>
                        <div className="d-flex gap-2 small text-success fw-medium mt-1">
                          {pet.isCastrated && <span>✓ Castrado</span>}
                          {pet.isVaccinated && <span>✓ Vacinado</span>}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2 w-100 w-sm-auto justify-content-sm-end">
                      <Button
                        variant={pet.status === 'disponivel' ? 'success' : 'outline-secondary'}
                        size="sm"
                        onClick={() => alternarStatusAnimal(pet)}
                        className="d-inline-flex align-items-center gap-1 fw-semibold"
                      >
                        {pet.status === 'disponivel' ? 'Marcar como Adotado' : 'Voltar para Disponível'}
                      </Button>

                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => setPetCompartilhar(pet)}
                        title="Compartilhar / Gerar arte para Instagram"
                      >
                        <Share2 size={15} />
                      </Button>

                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => abrirModalPet(pet)}
                        title="Editar cadastro"
                      >
                        <Edit size={15} />
                      </Button>

                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => excluirAnimal(pet)}
                        title="Excluir cadastro"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
                </div>
                <PaginacaoAdmin
                  paginaAtual={paginaAnimaisSegura}
                  totalItens={animaisFiltrados.length}
                  itensPorPagina={ITENS_POR_PAGINA_ANIMAIS}
                  aoMudarPagina={setPaginaAnimais}
                  rotulo="animais"
                />
              </>
            )}
          </Card>
        </div>
      )}

      {/* ABA 2: GERENCIAR EVENTOS */}
      {abaAtiva === 'events' && (
        <div>
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
            <p className="small text-muted mb-0">
              Adicione feirinhas, campanhas e avisos exibidos no mural público.
            </p>
            <Button
              onClick={() => abrirModalEvento()}
              className="btn-apia-orange btn-sm px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2"
            >
              <Plus size={16} />
              Novo Evento / Notícia
            </Button>
          </div>

          <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
            {carregandoEventos ? (
              <div className="p-5 text-center text-muted fw-semibold">Carregando notícias...</div>
            ) : erroEventos ? (
              <Alert variant="danger" className="m-3">
                <p className="mb-3">Não foi possível carregar os eventos: {erroEventos}</p>
                <Button variant="outline-danger" size="sm" onClick={carregarEventos}>
                  Tentar novamente
                </Button>
              </Alert>
            ) : eventos.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <Calendar size={32} className="mb-2 opacity-50" />
                <div className="small fw-semibold">Nenhum evento registrado ainda.</div>
              </div>
            ) : (
              <>
                <div className="list-group list-group-flush">
                  {eventosPaginados.map((ev) => (
                  <div
                    key={ev.id}
                    className={`list-group-item p-3 p-sm-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 ${
                      ev.isVisible ? '' : 'bg-light'
                    }`}
                  >
                    <div style={{ opacity: ev.isVisible ? 1 : 0.7 }}>
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <h6 className="fw-bold text-apia-dark mb-0">{ev.title}</h6>
                      </div>
                      <p className="small text-muted mb-1 line-clamp-2" style={{ maxWidth: '580px' }}>
                        {ev.description}
                      </p>
                      {ev.date && (
                        <small className="text-secondary">
                          Data prevista: {new Date(ev.date).toLocaleDateString('pt-BR')}
                        </small>
                      )}
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <Button
                        variant={ev.isVisible ? 'outline-secondary' : 'success'}
                        size="sm"
                        onClick={() => alternarVisibilidadeEvento(ev)}
                        className="d-inline-flex align-items-center gap-1 fw-semibold"
                      >
                        {ev.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                        {ev.isVisible ? 'Ocultar' : 'Exibir'}
                      </Button>

                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => setEventoCompartilhar(ev)}
                        title="Compartilhar / Gerar arte para Instagram"
                      >
                        <Share2 size={15} />
                      </Button>

                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => abrirModalEvento(ev)}
                        title="Editar evento"
                      >
                        <Edit size={15} />
                      </Button>

                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => excluirEvento(ev)}
                        title="Excluir evento"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>
                ))}
                </div>
                <PaginacaoAdmin
                  paginaAtual={paginaEventosSegura}
                  totalItens={eventos.length}
                  itensPorPagina={ITENS_POR_PAGINA_OUTROS}
                  aoMudarPagina={setPaginaEventos}
                  rotulo="eventos"
                />
              </>
            )}
          </Card>
        </div>
      )}

      {/* ABA 3: GERENCIAR COMO AJUDAR */}
      {abaAtiva === 'helpCards' && (
        <div>
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
            <p className="small text-muted mb-0">
              Gerencie os cards da página "Como Ajudar" (ex.: Nota Fiscal Gaúcha, Bazar). Menor ordem aparece primeiro.
            </p>
            <Button
              onClick={() => abrirModalCard()}
              className="btn-apia-orange btn-sm px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2"
            >
              <Plus size={16} />
              Novo Card
            </Button>
          </div>

          <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
            {carregandoCards ? (
              <div className="p-5 text-center text-muted fw-semibold">Carregando cards...</div>
            ) : erroCards ? (
              <Alert variant="danger" className="m-3">
                <p className="mb-3">Não foi possível carregar os cards: {erroCards}</p>
                <Button variant="outline-danger" size="sm" onClick={carregarCardsAjuda}>
                  Tentar novamente
                </Button>
              </Alert>
            ) : cardsAjuda.length === 0 ? (
              <div className="p-5 text-center text-muted">
                <Heart size={32} className="mb-2 opacity-50" />
                <div className="small fw-semibold">Nenhum card cadastrado ainda.</div>
              </div>
            ) : (
              <>
                <div className="list-group list-group-flush">
                  {cardsPaginados.map((card) => {
                  const Icone = obterIcone(card.icon);
                  return (
                    <div
                      key={card.id}
                      className={`list-group-item p-3 p-sm-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3 ${
                        card.isVisible ? '' : 'bg-light'
                      }`}
                    >
                      <div
                        className="d-flex align-items-start gap-3"
                        style={{ opacity: card.isVisible ? 1 : 0.7 }}
                      >
                        <div
                          className="rounded-3 bg-apia-light text-apia-dark d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{ width: '42px', height: '42px' }}
                        >
                          <Icone size={20} />
                        </div>
                        <div>
                          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <h6 className="fw-bold text-apia-dark mb-0">{card.title}</h6>
                            {card.stepsCount > 0 && (
                              <span
                                className="badge rounded-pill bg-light text-secondary border fw-normal"
                                style={{ fontSize: '0.72rem' }}
                              >
                                Passo a passo ({card.stepsCount})
                              </span>
                            )}
                          </div>
                          <p className="small text-muted mb-1 line-clamp-2" style={{ maxWidth: '580px' }}>
                            {card.description}
                          </p>
                          <small className="text-secondary">Ordem: {card.sortOrder}</small>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <Button
                          variant={card.isVisible ? 'outline-secondary' : 'success'}
                          size="sm"
                          onClick={() => alternarVisibilidadeCard(card)}
                          className="d-inline-flex align-items-center gap-1 fw-semibold"
                        >
                          {card.isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                          {card.isVisible ? 'Ocultar' : 'Exibir'}
                        </Button>
                        <Button variant="outline-primary" size="sm" onClick={() => abrirModalCard(card)} title="Editar card">
                          <Edit size={15} />
                        </Button>
                        <Button variant="outline-danger" size="sm" onClick={() => excluirCard(card)} title="Excluir card">
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </div>
                  );
                })}
                </div>
                <PaginacaoAdmin
                  paginaAtual={paginaCardsSegura}
                  totalItens={cardsAjuda.length}
                  itensPorPagina={ITENS_POR_PAGINA_OUTROS}
                  aoMudarPagina={setPaginaCards}
                  rotulo="cards"
                />
              </>
            )}
          </Card>
        </div>
      )}

      {/* ABA 4: GERENCIAR VOLUNTÁRIOS (RESTRITA AO ADMINISTRADOR GERAL) */}
      {ehAdminGeral && abaAtiva === 'users' && (
        <div>
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-3">
            <p className="small text-muted mb-0">
              Área restrita ao Administrador Geral. Cadastre voluntários para gerenciar animais,
              eventos e formas de doação, ou altere senhas e remova acessos.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setFormularioUsuario({
                  name: '',
                  email: '',
                  password: '',
                  confirmPassword: '',
                });
                setErroNovoUsuario('');
                setModalNovoUsuarioAberto(true);
              }}
              className="btn-apia-orange px-3 py-2 fw-bold d-inline-flex align-items-center gap-1 flex-shrink-0"
            >
              <UserPlus size={16} />
              Novo Voluntário
            </Button>
          </div>

          <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
            {carregandoUsuarios ? (
              <div className="p-5 text-center text-muted small">Carregando usuários...</div>
            ) : erroUsuarios ? (
              <div className="p-4 text-center">
                <p className="small text-danger mb-2">{erroUsuarios}</p>
                <Button size="sm" variant="outline-danger" onClick={carregarUsuarios}>
                  Tentar novamente
                </Button>
              </div>
            ) : usuarios.length === 0 ? (
              <div className="p-5 text-center text-muted small">
                Nenhum usuário cadastrado além da administração.
              </div>
            ) : (
              <div className="list-group list-group-flush">
                {usuarios.map((u) => {
                  const ehAdminItem = u.role === 'admin';
                  const ehProprioUsuario = Number(u.id) === Number(usuarioAtual?.id);
                  const podeTrocarSenha = !ehAdminItem || ehProprioUsuario;
                  return (
                    <div
                      key={u.id}
                      className="list-group-item p-3 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
                    >
                      <div>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                          <span className="fw-bold text-apia-dark">{u.name}</span>
                          <Badge
                            bg={ehAdminItem ? 'success' : 'secondary'}
                            className="rounded-pill fw-semibold"
                            style={{ fontSize: '0.7rem' }}
                          >
                            {ehAdminItem ? 'Administrador Geral' : 'Voluntário'}
                          </Badge>
                          {ehProprioUsuario && (
                            <Badge
                              bg="light"
                              text="dark"
                              className="rounded-pill border fw-semibold"
                              style={{ fontSize: '0.68rem' }}
                            >
                              Você
                            </Badge>
                          )}
                        </div>
                        <div className="small text-muted">{u.email}</div>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        {podeTrocarSenha && (
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => {
                              setUsuarioTrocaSenha(u);
                              setNovaSenhaUsuario('');
                              setConfirmarNovaSenha('');
                              setErroTrocaSenha('');
                            }}
                            className="d-inline-flex align-items-center gap-1"
                          >
                            <KeyRound size={14} />
                            Trocar Senha
                          </Button>
                        )}
                        {!ehAdminItem && (
                          <Button
                            size="sm"
                            variant="outline-danger"
                            title="Remover acesso do voluntário"
                            onClick={() => excluirUsuario(u)}
                          >
                            <Trash2 size={15} />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* MODAL: CADASTRAR / EDITAR PET */}
      <Modal show={modalPetAberto} onHide={() => setModalPetAberto(false)} centered size="lg">
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <PawPrint size={18} color="#DE5A3A" />
            {idPetEdicao ? 'Editar Dados do Pet' : 'Cadastrar Novo Pet para Adoção'}
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={salvarAnimal}>
          <Modal.Body className="p-4">
            {/* Upload de Foto 1:1 */}
            <div className="p-3 bg-light rounded-3 border mb-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-bold text-apia-dark">
                  Foto do Pet * <Badge bg="success" className="ms-1">Formato Fixo: Quadrado (1:1)</Badge>
                </span>
              </div>

              <div className="d-flex flex-column flex-sm-row align-items-center gap-3">
                {formularioPet.photoUrl ? (
                  <img
                    src={formularioPet.photoUrl}
                    alt="Prévia do Pet"
                    className="rounded-3 border object-fit-cover flex-shrink-0"
                    style={{ width: '100px', height: '100px' }}
                  />
                ) : (
                  <div
                    className="rounded-3 border bg-white d-flex flex-column align-items-center justify-content-center text-muted flex-shrink-0"
                    style={{ width: '100px', height: '100px' }}
                  >
                    <Camera size={22} />
                    <small style={{ fontSize: '0.68rem' }}>Sem foto</small>
                  </div>
                )}
                <div>
                  <input
                    type="file"
                    ref={refInputArquivoAnimal}
                    accept="image/*"
                    onChange={(e) => aoSelecionarArquivo('animal', e)}
                    className="d-none"
                  />
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={() => refInputArquivoAnimal.current?.click()}
                    className="d-inline-flex align-items-center gap-2 fw-semibold mb-1 bg-white"
                  >
                    <Camera size={16} color="#DE5A3A" />
                    {formularioPet.photoUrl ? 'Alterar / Ajustar no Quadrado' : 'Escolher Foto do Aparelho'}
                  </Button>
                  <div className="small text-muted" style={{ fontSize: '0.75rem' }}>
                    O tamanho é fixo e quadrado para que todos os animais fiquem padronizados no site.
                  </div>
                </div>
              </div>
            </div>

            <Row className="g-3 mb-3">
              <Col sm={6}>
                <Form.Label className="small fw-bold">Nome do Pet *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  placeholder="Ex: Luna, Thor"
                  value={formularioPet.name}
                  onChange={(e) => setFormularioPet({ ...formularioPet, name: e.target.value })}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-bold">Espécie *</Form.Label>
                <Form.Select
                  value={formularioPet.species}
                  onChange={(e) => setFormularioPet({ ...formularioPet, species: e.target.value })}
                >
                  <option value="cachorro">Cachorro</option>
                  <option value="gato">Gato</option>
                </Form.Select>
              </Col>
            </Row>

            <Row className="g-3 mb-3">
              <Col sm={4}>
                <Form.Label className="small fw-bold">Porte *</Form.Label>
                <Form.Select
                  value={formularioPet.size}
                  onChange={(e) => setFormularioPet({ ...formularioPet, size: e.target.value })}
                >
                  <option value="pequeno">Pequeno</option>
                  <option value="medio">Médio</option>
                  <option value="grande">Grande</option>
                </Form.Select>
              </Col>
              <Col sm={4}>
                <Form.Label className="small fw-bold">Idade *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  placeholder="Ex: 2 anos, Filhote"
                  value={formularioPet.age}
                  onChange={(e) => setFormularioPet({ ...formularioPet, age: e.target.value })}
                />
              </Col>
              <Col sm={4}>
                <Form.Label className="small fw-bold">Sexo *</Form.Label>
                <Form.Select
                  value={formularioPet.gender}
                  onChange={(e) => setFormularioPet({ ...formularioPet, gender: e.target.value })}
                >
                  <option value="macho">Macho</option>
                  <option value="femea">Fêmea</option>
                </Form.Select>
              </Col>
            </Row>

            <Row className="g-3 mb-3">
              <Col sm={6}>
                <Form.Label className="small fw-bold">Raça</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="SRD (Sem Raça Definida)"
                  value={formularioPet.breed}
                  onChange={(e) => setFormularioPet({ ...formularioPet, breed: e.target.value })}
                />
              </Col>
              <Col sm={6}>
                <Form.Label className="small fw-bold">Status na Plataforma</Form.Label>
                <Form.Select
                  value={formularioPet.status}
                  onChange={(e) => setFormularioPet({ ...formularioPet, status: e.target.value })}
                >
                  <option value="disponivel">Disponível para Adoção</option>
                  <option value="adotado">Adotado</option>
                </Form.Select>
              </Col>
            </Row>

            <div className="d-flex gap-4 p-3 bg-light rounded-3 border mb-3">
              <Form.Check
                type="checkbox"
                id="pet-castrado"
                checked={formularioPet.isCastrated}
                onChange={(e) => setFormularioPet({ ...formularioPet, isCastrated: e.target.checked })}
                label={<span className="small fw-bold">Animal Castrado</span>}
              />
              <Form.Check
                type="checkbox"
                id="pet-vacinado"
                checked={formularioPet.isVaccinated}
                onChange={(e) => setFormularioPet({ ...formularioPet, isVaccinated: e.target.checked })}
                label={<span className="small fw-bold">Animal Vacinado</span>}
              />
            </div>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Temperamento (Frase Curta)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Ex: Dócil, carinhosa e brincalhona"
                value={formularioPet.temperament}
                onChange={(e) => setFormularioPet({ ...formularioPet, temperament: e.target.value })}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label className="small fw-bold">História / Descrição Completa</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Conte como foi o resgate, hábitos do pet ou detalhes para a família adotante..."
                value={formularioPet.description}
                onChange={(e) => setFormularioPet({ ...formularioPet, description: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>

          <Modal.Footer className="bg-light">
            <Button
              variant="outline-secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setModalPetAberto(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className={`btn-apia-orange px-4 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={isSubmitting ? { cursor: 'not-allowed', pointerEvents: 'auto' } : undefined}
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Animal'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* MODAL: CADASTRAR / EDITAR EVENTO */}
      <Modal show={modalEventoAberto} onHide={() => setModalEventoAberto(false)} centered>
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <Calendar size={18} color="#DE5A3A" />
            {idEventoEdicao ? 'Editar Evento / Notícia' : 'Cadastrar Novo Evento'}
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={salvarEvento}>
          <Modal.Body className="p-4">
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Título do Evento *</Form.Label>
              <Form.Control
                type="text"
                required
                placeholder="Ex: Feirinha de Adoção na Praça Central"
                value={formularioEvento.title}
                onChange={(e) => setFormularioEvento({ ...formularioEvento, title: e.target.value })}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Data Prevista</Form.Label>
              <Form.Control
                type="date"
                value={formularioEvento.date}
                onChange={(e) => setFormularioEvento({ ...formularioEvento, date: e.target.value })}
              />
            </Form.Group>

            <div className="p-3 bg-light rounded-3 border mb-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="small fw-bold text-apia-dark">
                  Foto do Evento / Notícia <span className="fw-normal text-muted">(Opcional)</span>
                </span>
                {formularioEvento.photoUrl && (
                  <Button
                    variant="link"
                    size="sm"
                    className="text-danger p-0 small text-decoration-none"
                    onClick={() => {
                      setFormularioEvento((prev) => ({ ...prev, photoUrl: '' }));
                      setBlobEventoCortado(null);
                    }}
                  >
                    Remover Foto
                  </Button>
                )}
              </div>

              <div className="d-flex flex-column flex-sm-row align-items-center gap-3">
                {formularioEvento.photoUrl ? (
                  <img
                    src={formularioEvento.photoUrl}
                    alt="Prévia do Evento"
                    className="rounded-3 border bg-white flex-shrink-0"
                    style={{ width: 'auto', height: 'auto', maxWidth: '140px', maxHeight: '100px', objectFit: 'contain' }}
                  />
                ) : (
                  <div
                    className="rounded-3 border bg-white d-flex flex-column align-items-center justify-content-center text-muted flex-shrink-0"
                    style={{ width: '140px', height: '80px' }}
                  >
                    <Camera size={20} />
                    <small style={{ fontSize: '0.68rem' }}>Sem foto</small>
                  </div>
                )}

                <div>
                  <input
                    type="file"
                    ref={refInputArquivoEvento}
                    accept="image/*"
                    onChange={(e) => aoSelecionarArquivo('event', e)}
                    className="d-none"
                  />
                  <Button
                    type="button"
                    variant="outline-dark"
                    size="sm"
                    onClick={() => refInputArquivoEvento.current?.click()}
                    className="d-inline-flex align-items-center gap-2 fw-semibold bg-white mb-1"
                  >
                    <Camera size={15} color="#DE5A3A" />
                    {formularioEvento.photoUrl ? 'Substituir / Ajustar Foto' : 'Escolher Foto do Aparelho'}
                  </Button>
                  <div className="small text-muted" style={{ fontSize: '0.72rem' }}>
                    Mantém o formato original ou permite ajuste na ferramenta de corte.
                  </div>
                </div>
              </div>
            </div>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Descrição / Informações do Evento *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                required
                placeholder="Detalhes de horário, local, como doar ou o que encontrar..."
                value={formularioEvento.description}
                onChange={(e) =>
                  setFormularioEvento({ ...formularioEvento, description: e.target.value })
                }
              />
            </Form.Group>

            <div className="p-2 bg-light rounded-3 border">
              <Form.Check
                type="checkbox"
                id="evento-visivel"
                checked={formularioEvento.isVisible}
                onChange={(e) =>
                  setFormularioEvento({ ...formularioEvento, isVisible: e.target.checked })
                }
                label={
                  <span className="small fw-bold">
                    Publicar e exibir no mural público imediatamente
                  </span>
                }
              />
            </div>
          </Modal.Body>

          <Modal.Footer className="bg-light">
            <Button
              variant="outline-secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setModalEventoAberto(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className={`btn-apia-orange px-4 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              style={isSubmitting ? { cursor: 'not-allowed', pointerEvents: 'auto' } : undefined}
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Evento'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* MODAL: CADASTRAR / EDITAR CARD DE COMO AJUDAR */}
      <Modal show={modalCardAberto} onHide={() => setModalCardAberto(false)} centered size="lg">
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <Heart size={18} color="#DE5A3A" />
            {idCardEdicao ? 'Editar Card' : 'Cadastrar Novo Card'}
          </Modal.Title>
        </Modal.Header>

        <Form onSubmit={salvarCard} noValidate>
          <Modal.Body className="p-4">
            {erroCard && (
              <Alert variant="danger" className="py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span>{erroCard}</span>
              </Alert>
            )}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Título *</Form.Label>
              <Form.Control
                type="text"
                required
                maxLength={100}
                placeholder="Ex: Nota Fiscal Gaúcha"
                value={formularioCard.title}
                onChange={(e) => {
                  setFormularioCard({ ...formularioCard, title: e.target.value });
                  if (erroCard) setErroCard('');
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Descrição *</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                required
                maxLength={1000}
                value={formularioCard.description}
                onChange={(e) => {
                  setFormularioCard({ ...formularioCard, description: e.target.value });
                  if (erroCard) setErroCard('');
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Ícone</Form.Label>
              <Form.Select
                value={formularioCard.icon}
                onChange={(e) => setFormularioCard({ ...formularioCard, icon: e.target.value })}
              >
                {OPCOES_ICONES.map((nome) => (
                  <option key={nome} value={nome}>{ROTULOS_ICONES[nome]}</option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">
                Texto do link {formularioCard.linkUrl.trim() ? '*' : ''}
              </Form.Label>
              <Form.Control
                type="text"
                maxLength={80}
                placeholder="Ex: Chamar no WhatsApp, Acessar site, Baixar PDF..."
                value={formularioCard.linkLabel}
                onChange={(e) => {
                  setFormularioCard({ ...formularioCard, linkLabel: e.target.value });
                  if (erroCard) setErroCard('');
                }}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">
                Redirecionamento (WhatsApp, sites, Insta, etc.)
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Ex: (54) 99654-6910, @ongapia.oficial, https://..., contato@apia.org.br"
                value={formularioCard.linkUrl}
                onChange={(e) => {
                  setFormularioCard({ ...formularioCard, linkUrl: e.target.value });
                  if (erroCard) setErroCard('');
                }}
              />
              {formularioCard.linkUrl.trim() && (() => {
                const previa = normalizarRedirecionamento(formularioCard.linkUrl);
                return previa.valido ? (
                  <div className="small text-success fw-medium mt-1">
                    ✓ {previa.descricaoPreview}
                  </div>
                ) : (
                  <div className="small text-danger fw-medium mt-1">
                    {previa.erro}
                  </div>
                );
              })()}
              <Form.Text className="text-muted d-block mt-1">
                Aceita número de WhatsApp com DDD, link de site ou arquivo para download (PDF, etc.), @ do Instagram, e-mail ou rota interna (/eventos). Deixe em branco se não quiser botão.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="small fw-bold">Ordem de exibição</Form.Label>
              <Form.Control
                type="number"
                min={0}
                max={9999}
                value={formularioCard.sortOrder}
                onChange={(e) => setFormularioCard({ ...formularioCard, sortOrder: e.target.value })}
              />
            </Form.Group>

            <div className="mb-3 p-3 bg-light rounded-3 border">
              <div className="small fw-bold mb-1">Passo a passo em imagens (carrossel)</div>
              <p className="small text-muted mb-2">
                Com imagens cadastradas, o botão do card abre um popup em carrossel e o link acima é ignorado.
              </p>

              {!idCardEdicao ? (
                <p className="small text-secondary mb-0">
                  Salve o card primeiro e depois clique em Editar para adicionar as imagens.
                </p>
              ) : (
                <>
                  {carregandoImagens ? (
                    <p className="small text-muted">Carregando imagens...</p>
                  ) : imagensPasso.length === 0 ? (
                    <p className="small text-muted">Nenhuma imagem cadastrada.</p>
                  ) : (
                    imagensPasso.map((img, i) => (
                      <div key={img.id} className="d-flex align-items-center gap-2 mb-2">
                        <img
                          src={img.imageUrl}
                          alt={`Passo ${i + 1}`}
                          style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                          className="rounded-2 border"
                        />
                        <Form.Control
                          size="sm"
                          type="number"
                          min={0}
                          max={9999}
                          aria-label="Ordem"
                          style={{ width: '70px' }}
                          defaultValue={img.sortOrder}
                          key={`ordem-${img.id}-${img.sortOrder}`}
                          onBlur={(e) => {
                            if (Number(e.target.value) !== img.sortOrder) {
                              atualizarImagemPasso(img, { sortOrder: Number(e.target.value) });
                            }
                          }}
                        />
                        <Form.Control
                          size="sm"
                          type="text"
                          maxLength={200}
                          placeholder="Legenda do passo (opcional)"
                          defaultValue={img.caption || ''}
                          key={`legenda-${img.id}-${img.caption}`}
                          onBlur={(e) => {
                            if (e.target.value !== (img.caption || '')) {
                              atualizarImagemPasso(img, { caption: e.target.value });
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline-danger"
                          size="sm"
                          onClick={() => excluirImagemPasso(img)}
                          title="Remover imagem"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    ))
                  )}

                  <Form.Label
                    className={`btn btn-outline-secondary btn-sm mb-0 d-inline-flex align-items-center gap-2 ${enviandoImagens ? 'disabled' : ''}`}
                  >
                    <ImagePlus size={14} />
                    {enviandoImagens ? 'Enviando...' : 'Adicionar imagens'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      hidden
                      disabled={enviandoImagens}
                      onChange={adicionarImagensPasso}
                    />
                  </Form.Label>
                  <div className="small text-muted mt-2">Menor número aparece primeiro. Máximo de 20 imagens.</div>
                </>
              )}
            </div>

            <div className="p-2 bg-light rounded-3 border">
              <Form.Check
                type="checkbox"
                id="card-visivel"
                checked={formularioCard.isVisible}
                onChange={(e) => setFormularioCard({ ...formularioCard, isVisible: e.target.checked })}
                label={<span className="small fw-bold">Exibir na página "Como Ajudar"</span>}
              />
            </div>
          </Modal.Body>

          <Modal.Footer className="bg-light">
            <Button variant="outline-secondary" size="sm" disabled={isSubmitting} onClick={() => setModalCardAberto(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className={`btn-apia-orange px-4 ${isSubmitting ? 'opacity-50' : ''}`}
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Card'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* MODAL: CADASTRAR NOVO VOLUNTÁRIO + CARTÃO DE PRIMEIRO ACESSO */}
      <Modal
        show={modalNovoUsuarioAberto}
        onHide={fecharModalNovoUsuario}
        centered
      >
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            {acessoRecemCriado ? (
              <>
                <CheckCircle size={18} color="#4ADE80" />
                Conta Criada com Sucesso!
              </>
            ) : (
              <>
                <UserPlus size={18} color="#DE5A3A" />
                Cadastrar Novo Voluntário
              </>
            )}
          </Modal.Title>
        </Modal.Header>

        {acessoRecemCriado ? (
          <>
            <Modal.Body className="p-4">
              <Alert variant="success" className="py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                <CheckCircle size={16} className="flex-shrink-0" />
                <span>
                  A conta de <strong>{acessoRecemCriado.name}</strong> foi criada! Copie a mensagem
                  abaixo e envie ao voluntário para o primeiro acesso.
                </span>
              </Alert>

              <div className="p-3 rounded-3 bg-light border mb-3">
                <div
                  className="small fw-bold text-uppercase text-muted mb-2"
                  style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}
                >
                  Mensagem de primeiro acesso
                </div>
                <pre
                  className="mb-0 small text-dark"
                  style={{
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    lineHeight: 1.5,
                  }}
                >
                  {montarMensagemPrimeiroAcesso(acessoRecemCriado)}
                </pre>
              </div>

              <Button
                type="button"
                onClick={copiarMensagemPrimeiroAcesso}
                className="btn-apia-orange w-100 py-2 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 fw-semibold shadow-sm"
              >
                {acessoCopiado ? (
                  <>
                    <Check size={16} />
                    Mensagem Copiada!
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copiar Mensagem de Acesso
                  </>
                )}
              </Button>

              <p className="small text-muted text-center mt-2 mb-0" style={{ fontSize: '0.75rem' }}>
                Por segurança, esta senha inicial só é exibida neste momento.
              </p>
            </Modal.Body>
            <Modal.Footer className="border-0 pt-0 px-4 pb-3">
              <Button variant="outline-secondary" size="sm" onClick={fecharModalNovoUsuario}>
                Concluir
              </Button>
            </Modal.Footer>
          </>
        ) : (
          <Form onSubmit={salvarNovoUsuario} autoComplete="off">
            <Modal.Body className="p-4">
              {erroNovoUsuario && (
                <Alert variant="danger" className="py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{erroNovoUsuario}</span>
                </Alert>
              )}
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Nome completo *</Form.Label>
                <Form.Control
                  size="sm"
                  type="text"
                  name="novo_usuario_nome"
                  autoComplete="off"
                  required
                  placeholder="Ex.: Maria Silva"
                  value={formularioUsuario.name}
                  onChange={(e) => {
                    setFormularioUsuario({ ...formularioUsuario, name: e.target.value });
                    if (erroNovoUsuario) setErroNovoUsuario('');
                  }}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">E-mail de acesso *</Form.Label>
                <Form.Control
                  size="sm"
                  type="email"
                  name="novo_usuario_email"
                  autoComplete="off"
                  required
                  placeholder="voluntario@email.com"
                  value={formularioUsuario.email}
                  onChange={(e) => {
                    setFormularioUsuario({ ...formularioUsuario, email: e.target.value });
                    if (erroNovoUsuario) setErroNovoUsuario('');
                  }}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold">Senha inicial *</Form.Label>
                <Form.Control
                  size="sm"
                  type="password"
                  name="novo_usuario_senha"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Mínimo 6 caracteres"
                  value={formularioUsuario.password}
                  onChange={(e) => {
                    setFormularioUsuario({ ...formularioUsuario, password: e.target.value });
                    if (erroNovoUsuario) setErroNovoUsuario('');
                  }}
                />
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label className="small fw-semibold">Confirmar senha *</Form.Label>
                <Form.Control
                  size="sm"
                  type="password"
                  name="novo_usuario_confirmar_senha"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  placeholder="Repita a senha"
                  value={formularioUsuario.confirmPassword}
                  onChange={(e) => {
                    setFormularioUsuario({ ...formularioUsuario, confirmPassword: e.target.value });
                    if (erroNovoUsuario) setErroNovoUsuario('');
                  }}
                />
              </Form.Group>
              <p className="small text-muted mb-0">
                Voluntários podem gerenciar apenas animais, eventos e formas de doação.
              </p>
            </Modal.Body>
            <Modal.Footer className="border-0 pt-0 px-4 pb-3">
              <Button
                variant="outline-secondary"
                size="sm"
                disabled={isSubmitting}
                onClick={fecharModalNovoUsuario}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="btn-apia-orange px-4"
              >
                {isSubmitting ? 'Cadastrando...' : 'Cadastrar Voluntário'}
              </Button>
            </Modal.Footer>
          </Form>
        )}
      </Modal>

      {/* MODAL: ALTERAR MINHA PRÓPRIA SENHA (TODOS OS USUÁRIOS AUTENTICADOS) */}
      <Modal
        show={modalMinhaSenhaAberto}
        onHide={() => setModalMinhaSenhaAberto(false)}
        centered
      >
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <KeyRound size={18} color="#DE5A3A" />
            Alterar Minha Senha
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={salvarMinhaPropriaSenha} autoComplete="off">
          <Modal.Body className="p-4">
            {erroMinhaSenha && (
              <Alert variant="danger" className="py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span>{erroMinhaSenha}</span>
              </Alert>
            )}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Senha atual *</Form.Label>
              <Form.Control
                size="sm"
                type="password"
                name="minha_senha_atual"
                autoComplete="current-password"
                required
                placeholder="Digite sua senha atual"
                value={minhaSenhaAtual}
                onChange={(e) => {
                  setMinhaSenhaAtual(e.target.value);
                  if (erroMinhaSenha) setErroMinhaSenha('');
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Nova senha *</Form.Label>
              <Form.Control
                size="sm"
                type="password"
                name="minha_nova_senha"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={minhaNovaSenha}
                onChange={(e) => {
                  setMinhaNovaSenha(e.target.value);
                  if (erroMinhaSenha) setErroMinhaSenha('');
                }}
              />
            </Form.Group>
            <Form.Group className="mb-0">
              <Form.Label className="small fw-semibold">Confirmar nova senha *</Form.Label>
              <Form.Control
                size="sm"
                type="password"
                name="minha_confirmar_nova_senha"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Repita a nova senha"
                value={confirmarMinhaNovaSenha}
                onChange={(e) => {
                  setConfirmarMinhaNovaSenha(e.target.value);
                  if (erroMinhaSenha) setErroMinhaSenha('');
                }}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0 px-4 pb-3">
            <Button
              variant="outline-secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setModalMinhaSenhaAberto(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="btn-apia-orange px-4"
            >
              {isSubmitting ? 'Salvando...' : 'Atualizar Minha Senha'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* MODAL: TROCAR SENHA DE USUÁRIO */}
      <Modal
        show={!!usuarioTrocaSenha}
        onHide={() => setUsuarioTrocaSenha(null)}
        centered
      >
        <Modal.Header closeButton closeVariant="white" className="bg-apia-dark text-white border-0">
          <Modal.Title className="fs-6 fw-bold d-flex align-items-center gap-2">
            <KeyRound size={18} color="#DE5A3A" />
            Alterar Senha — {usuarioTrocaSenha?.name}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={salvarNovaSenha} autoComplete="off">
          <Modal.Body className="p-4">
            {erroTrocaSenha && (
              <Alert variant="danger" className="py-2 px-3 small d-flex align-items-center gap-2 mb-3">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span>{erroTrocaSenha}</span>
              </Alert>
            )}
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold">Nova senha *</Form.Label>
              <Form.Control
                size="sm"
                type="password"
                name="alterar_nova_senha"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                value={novaSenhaUsuario}
                onChange={(e) => {
                  setNovaSenhaUsuario(e.target.value);
                  if (erroTrocaSenha) setErroTrocaSenha('');
                }}
              />
            </Form.Group>
            <Form.Group className="mb-0">
              <Form.Label className="small fw-semibold">Confirmar nova senha *</Form.Label>
              <Form.Control
                size="sm"
                type="password"
                name="alterar_confirmar_nova_senha"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="Repita a nova senha"
                value={confirmarNovaSenha}
                onChange={(e) => {
                  setConfirmarNovaSenha(e.target.value);
                  if (erroTrocaSenha) setErroTrocaSenha('');
                }}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0 px-4 pb-3">
            <Button
              variant="outline-secondary"
              size="sm"
              disabled={isSubmitting}
              onClick={() => setUsuarioTrocaSenha(null)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSubmitting}
              className="btn-apia-orange px-4"
            >
              {isSubmitting ? 'Salvando...' : 'Atualizar Senha'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* MODAL DE CORTE DE IMAGEM */}
      <ImageCropperModal
        title={
          alvoCorte === 'animal'
            ? 'Ajustar Foto do Pet (Tamanho Fixo Obrigatório: Quadrado 1:1)'
            : 'Ajustar Foto do Evento / Notícia'
        }
        imageSrc={imagemOriginalUrl || ''}
        initialAspectRatio={alvoCorte === 'animal' ? '1:1' : 'original'}
        lockAspectRatio={alvoCorte === 'animal'}
        isOpen={modalCorteAberto}
        onClose={() => setModalCorteAberto(false)}
        onCropComplete={aoConcluirCorte}
      />

      {/* MODAL DE COMPARTILHAMENTO DO PET */}
      <SharePetModal
        pet={petCompartilhar}
        isOpen={!!petCompartilhar}
        onClose={() => setPetCompartilhar(null)}
      />

      {/* MODAL DE COMPARTILHAMENTO DO EVENTO / NOTÍCIA */}
      <ShareEventModal
        event={eventoCompartilhar}
        isOpen={!!eventoCompartilhar}
        onClose={() => setEventoCompartilhar(null)}
      />
    </Container>
  );
};

export default AdminDashboard;
