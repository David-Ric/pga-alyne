import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../../styles/global.scss';
import SideNavBar from '../../components/Navbar/SideNavBar';
import NavbarDashHeader from '../../components/Navbar/NavbarDashHeader/index';
import Footer from '../../components/Footer/Footer';
import FooterMobile from '../../components/Footer/FooterMobile';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import Nav from 'react-bootstrap/Nav';
import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import AsyncSelect from 'react-select/async';
import api from '../../services/api';
import Alert from '../../components/Alert';
import { iDadosUsuario, iVendedores } from '../../@types';
import logoSankhya from '../../assets/logosankhya.png';
import logoAlyne from '../../assets/logo-dark.png';
import moment from 'moment';
import { cnpjMask, cpfMask, moeda } from '../../Masks/Masks';
import Paginacao from '../../components/Paginacao';

type Option = { value: number; label: string };

const TABELAS_DISPONIVEIS = [
  { value: 'Vendedor', label: 'Vendedor' },
  { value: 'TipoNegociacao', label: 'Tipo de Negociação' },
  { value: 'Parceiro', label: 'Parceiro' },
  { value: 'GrupoProduto', label: 'Grupo de Produtos' },
  { value: 'Produto', label: 'Produto' },
  { value: 'TabelaPreco', label: 'Tabela de Preço' },
  { value: 'ItemTabela', label: 'Item da Tabela' },
  { value: 'TabelaPrecoParceiro', label: 'Tabela de Preço (Parceiro)' },
  { value: 'Titulo', label: 'Título' },
] as const;

type SankhyaAtualizacaoHistoricoItem = {
  id: string;
  createdAtIso: string;
  usuarioId: number;
  usuarioUsername: string;
  vendedorIds: number[];
  tabelas: string[];
  totalExecucoes?: number;
  sucesso?: number;
  falha?: number;
  erros?: string[];
  erroMsg?: string;
};

type TransferenciaCarteiraEtapa = {
  etapa: string;
  status: string;
  detalhe: string;
};

type TransferenciaCarteiraResposta = {
  vendedorOrigemId: number;
  vendedorOrigemNome: string;
  vendedorDestinoId: number;
  vendedorDestinoNome: string;
  parceirosAtualizados: number;
  pedidosAtualizados: number;
  itensAtualizados: number;
  etapas: TransferenciaCarteiraEtapa[];
};

export default function AtualizacaoSankhya() {

  const usuario: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );

  const [loading, setLoading] = useState(false);
  const [sucess, setSucess] = useState(30);
  const [alertErro, setAlertErro] = useState(false);
  const [msgErro, setMsgErro] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [modalMsg, setModalMsg] = useState('');
  const [modalAlertErro, setModalAlertErro] = useState(false);
  const [modalErroMsg, setModalErroMsg] = useState('');

  const [aba, setAba] = useState<
    'ORCAMENTOS' | 'RECEBER' | 'FILA_PEDIDOS' | 'TRANSFERIR_CARTEIRA' | 'RESET_SENHA'
  >(
    'ORCAMENTOS'
  );

  const [resetVendedor, setResetVendedor] = useState<Option | null>(null);
  const [showConfirmarResetModal, setShowConfirmarResetModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState('');
  const [resetErro, setResetErro] = useState(false);

  const [vendedores, setVendedores] = useState<iVendedores[]>([]);
  const [vendedoresSelecionados, setVendedoresSelecionados] = useState<Option[]>(
    []
  );
  const [tabelasSelecionadas, setTabelasSelecionadas] = useState<string[]>([]);
  const [tabelasPreco, setTabelasPreco] = useState<
    Array<{ id: number; descricao?: string; codigo?: number }>
  >([]);
  const [tabelasPrecoSelecionadas, setTabelasPrecoSelecionadas] = useState<Option[]>([]);
  const [resultado, setResultado] = useState<any>(null);

  const [showHistoricoModal, setShowHistoricoModal] = useState(false);
  const [historico, setHistorico] = useState<SankhyaAtualizacaoHistoricoItem[]>(
    []
  );
  const [historicoTotal, setHistoricoTotal] = useState(0);
  const [historicoLoading, setHistoricoLoading] = useState(false);
  const [historicoVendedor, setHistoricoVendedor] = useState<Option | null>(null);
  const [historicoInicio, setHistoricoInicio] = useState('');
  const [historicoFim, setHistoricoFim] = useState('');
  const [paginaHistorico, setPaginaHistorico] = useState(1);
  const qtdePaginaHistorico = 10;
  const historicoFiltrosKeyRef = useRef<string>('');
  const podeVerFilaPedidos = true;

  type PedidoFilaRow = {
    id: number;
    palMPV: string;
    vendedorId: number;
    vendedorNome: string | null;
    parceiroId: number;
    parceiroNome: string | null;
    data: string;
    status: string | null;
    pedido: string | null;
    logEnvio: string | null;
  };

  const [filaPedidos, setFilaPedidos] = useState<PedidoFilaRow[]>([]);
  const [filaLoading, setFilaLoading] = useState(false);
  const [filaPagina, setFilaPagina] = useState(1);
  const filaQtdePagina = 10;
  const [filaTotal, setFilaTotal] = useState(0);
  const [filtroFilaVendedor, setFiltroFilaVendedor] = useState<Option | null>(
    null
  );
  const [filtroFilaParceiro, setFiltroFilaParceiro] = useState<Option | null>(
    null
  );
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const toYmdLocal = (d: Date) =>
    `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const [filtroFilaInicio, setFiltroFilaInicio] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toYmdLocal(d);
  });
  const [filtroFilaFim, setFiltroFilaFim] = useState(() => toYmdLocal(new Date()));
  const [showReprocessarModal, setShowReprocessarModal] = useState(false);
  const [reprocessarPalmpv, setReprocessarPalmpv] = useState('');
  const [reprocessarLoading, setReprocessarLoading] = useState(false);
  const [reprocessarMsg, setReprocessarMsg] = useState('');
  const [reprocessarErro, setReprocessarErro] = useState(false);
  const [vendedorOrigemId, setVendedorOrigemId] = useState('');
  const [vendedorDestinoId, setVendedorDestinoId] = useState('');
  const [showConfirmarCarteiraModal, setShowConfirmarCarteiraModal] =
    useState(false);
  const [showStatusCarteiraModal, setShowStatusCarteiraModal] = useState(false);
  const [carteiraLoading, setCarteiraLoading] = useState(false);
  const [carteiraErro, setCarteiraErro] = useState('');
  const [carteiraResultado, setCarteiraResultado] =
    useState<TransferenciaCarteiraResposta | null>(null);
  const [carteiraEtapas, setCarteiraEtapas] = useState<
    TransferenciaCarteiraEtapa[]
  >([]);

  type CabecalhoOrcamentoResumo = {
    id: number;
    vendedorId: number;
    pedidoId: string;
    cnpjCpf?: string | null;
    nomeParceiro?: string | null;
    data?: string | null;
    valor?: number | null;
    filial?: string | null;
    tipoNegociacaoId?: number | null;
    tipPed?: string | null;
    ativo?: string | null;
  };
  type ItemOrcamento = {
    id: number;
    produtoId: number;
    produto?: { id: number; nome?: string | null } | null;
    quant?: number | null;
    valUnit?: number | null;
    valTotal?: number | null;
    filial?: string | null;
    inativo?: string | null;
    baixado?: string | null;
  };
  type OrcamentoDetalhe = {
    cabecalho: CabecalhoOrcamentoResumo;
    itens: ItemOrcamento[];
  };

  const getAxiosErrorMessage = (e: any) => {
    const data = e?.response?.data;
    if (typeof data === 'string' && data.trim().length > 0) return data;
    if (data && typeof data === 'object') {
      const msg =
        data?.message ||
        data?.erro ||
        data?.error ||
        data?.title ||
        data?.detail;
      if (typeof msg === 'string' && msg.trim().length > 0) return msg;
      try {
        const json = JSON.stringify(data);
        if (json && json !== '{}' && json !== '[]') return json;
      } catch {}
    }

    const status = e?.response?.status;
    if (typeof status === 'number') return `Erro HTTP ${status}.`;
    const message = e?.message;
    if (typeof message === 'string' && message.trim().length > 0) return message;
    return 'Erro ao executar atualização. Tente novamente.';
  };

  const extrairErrosResultado = (data: any): string[] => {
    const erros: string[] = [];
    const push = (v: any) => {
      if (v == null) return;
      if (typeof v === 'string' && v.trim()) erros.push(v.trim());
      else if (typeof v === 'object') {
        try {
          const json = JSON.stringify(v);
          if (json && json !== '{}' && json !== '[]') erros.push(json);
        } catch {}
      }
    };
    if (Array.isArray(data?.erros)) for (const e of data.erros) push(e);
    if (Array.isArray(data?.errors)) for (const e of data.errors) push(e);
    if (Array.isArray(data?.resultados)) {
      for (const r of data.resultados) {
        if (r && r.sucesso === false) {
          const tabela = r?.tabela ? String(r.tabela) : '';
          const vendedorId = r?.vendedorId != null ? String(r.vendedorId) : '';
          const tabelaPrecoId = r?.tabelaPrecoId != null ? String(r.tabelaPrecoId) : '';
          const resposta = r?.resposta ? String(r.resposta) : '';
          const sufixoTabelaPreco = tabelaPrecoId ? ` (Tabela preço ${tabelaPrecoId})` : '';
          const sufixoVendedor = vendedorId && vendedorId !== '0' ? ` (Vendedor ${vendedorId})` : '';
          const msg = `${tabela}${sufixoTabelaPreco}${sufixoVendedor}: ${resposta}`.trim();
          if (msg && msg !== ':') erros.push(msg);
        }
      }
    }
    push(data?.erro);
    push(data?.error);
    return Array.from(new Set(erros));
  };

  const fecharStatusModal = () => {
    if (loading) return;
    setShowStatusModal(false);
    setModalAlertErro(false);
    setModalErroMsg('');
    setModalMsg('');
  };

  const formatarDataFila = (raw: any) => {
    try {
      const dt = new Date(raw);
      if (Number.isNaN(dt.getTime())) return String(raw ?? '');
      return dt.toLocaleString('pt-BR');
    } catch {
      return String(raw ?? '');
    }
  };

  const formatarStatusFila = (row: PedidoFilaRow) => {
    const s = String(row?.status ?? '').trim();
    const statusBase = s ? s : 'Não Enviado';
    const pedido = String(row?.pedido ?? '').trim();
    if (pedido.toLowerCase() === 'aguardando') return `${statusBase} (Aguardando)`;
    return statusBase;
  };

  const corStatusFila = (row: PedidoFilaRow) => {
    const statusRaw = String(row?.status ?? '').trim();
    const statusBase = statusRaw ? statusRaw : 'Não Enviado';
    const statusLower = statusBase.toLowerCase();
    if (statusLower === 'enviado') return '#1b7f3a';
    if (statusLower === 'falhou') return '#c62828';
    if (statusLower === 'processar') return '#ef6c00';
    if (statusLower === 'não enviado' || statusLower === 'nao enviado') return '#f9a825';
    return undefined;
  };

  const limparTextoNavbar = (valor: any) => {
    const v = String(valor ?? '');
    return v.replace(/#Navbar\b/gi, '').trim();
  };

  const toIsoDateStart = (dateStr: string) => {
    const d = String(dateStr || '').trim();
    if (!d) return '';
    return `${d}T00:00:00`;
  };
  const toIsoDateEnd = (dateStr: string) => {
    const d = String(dateStr || '').trim();
    if (!d) return '';
    return `${d}T23:59:59`;
  };

  const carregarOpcoesParceiros = async (inputValue: string): Promise<Option[]> => {
    const q = String(inputValue || '').trim();
    if (q.length < 2) return [];
    const maskDoc = (raw: any) => {
      const v = String(raw ?? '').replace(/\D/g, '').trim();
      if (!v) return '';
      if (v.length <= 11) return cpfMask(v);
      return cnpjMask(v);
    };
    const resp = await api.get(
      `/api/Parceiro/filter?pagina=1&totalpagina=50&filter=${encodeURIComponent(q)}`
    );
    const lista = (resp?.data?.data ?? []) as any[];
    const opts = (lista || [])
      .map((p) => {
        const id =
          Number(p?.codParceiro ?? p?.cod_Parceiro ?? p?.codparceiro ?? p?.id ?? 0) ||
          0;
        const nome = String(p?.nomeFantasia ?? p?.nome ?? '').trim();
        const doc = maskDoc(p?.cnpj_Cpf ?? p?.Cnpj_Cpf ?? p?.cnpjCpf ?? p?.cpfCnpj ?? p?.cpf_Cnpj);
        if (!id) return null;
        return {
          value: id,
          label: `${id} - ${nome || 'Sem nome'}${doc ? ` (${doc})` : ''}`,
        } as Option;
      })
      .filter(Boolean) as Option[];
    return opts;
  };

  const carregarFilaPedidos = async () => {
    try {
      setFilaLoading(true);
      const params: any = {
        pagina: filaPagina,
        totalpagina: filaQtdePagina,
      };
      if (filtroFilaVendedor?.value) params.vendedor = Number(filtroFilaVendedor.value);
      if (filtroFilaParceiro?.value) params.parceiro = Number(filtroFilaParceiro.value);
      const i = toIsoDateStart(filtroFilaInicio);
      const f = toIsoDateEnd(filtroFilaFim);
      if (i) params.inicio = i;
      if (f) params.fim = f;
      const resp = await api.get('/api/CabecalhoPedidoVenda/v2/fila', { params });
      const rows = ((resp as any)?.data?.data ?? []) as PedidoFilaRow[];
      const total = Number((resp as any)?.data?.total ?? 0) || 0;
      setFilaPedidos(rows);
      setFilaTotal(total);
    } catch {
      setFilaPedidos([]);
      setFilaTotal(0);
    } finally {
      setFilaLoading(false);
    }
  };

  useEffect(() => {
    if (aba !== 'FILA_PEDIDOS') return;
    if (!podeVerFilaPedidos) return;
    carregarFilaPedidos();
  }, [aba, filaPagina]);

  const abrirReprocessar = (palmpv: string) => {
    setReprocessarPalmpv(String(palmpv || '').trim());
    setReprocessarMsg('');
    setReprocessarErro(false);
    setShowReprocessarModal(true);
  };

  const executarReprocessar = async (modo: 'api' | 'bot') => {
    try {
      setReprocessarLoading(true);
      setReprocessarErro(false);
      setReprocessarMsg('');
      const resp = await api.post('/api/CabecalhoPedidoVenda/v2/fila/reprocessar', {
        palMPV: reprocessarPalmpv,
        modo,
      });
      setReprocessarMsg(String((resp as any)?.data?.message ?? 'OK'));
      await carregarFilaPedidos();
    } catch (e: any) {
      setReprocessarErro(true);
      setReprocessarMsg(getAxiosErrorMessage(e));
    } finally {
      setReprocessarLoading(false);
    }
  };

  const limparTransferenciaCarteira = () => {
    setVendedorOrigemId('');
    setVendedorDestinoId('');
    setCarteiraErro('');
    setCarteiraResultado(null);
    setCarteiraEtapas([]);
  };

  const cancelarTransferenciaCarteira = () => {
    setShowConfirmarCarteiraModal(false);
    limparTransferenciaCarteira();
  };

  const fecharStatusCarteira = () => {
    if (carteiraLoading) return;
    setShowStatusCarteiraModal(false);
  };

  const confirmarTransferenciaCarteira = async () => {
    if (!podeMigrarCarteira) return;

    setShowConfirmarCarteiraModal(false);
    setShowStatusCarteiraModal(true);
    setCarteiraLoading(true);
    setCarteiraErro('');
    setCarteiraResultado(null);
    setCarteiraEtapas([
      {
        etapa: 'Preparação',
        status: 'concluido',
        detalhe: 'Solicitação enviada para a API.',
      },
      {
        etapa: 'Processamento',
        status: 'processando',
        detalhe: 'Migrando parceiros, pedidos e itens vinculados...',
      },
    ]);

    try {
      const resp = await api.post('/api/Vendedor/transferir-carteira', {
        vendedorOrigemId: Number(vendedorOrigemId),
        vendedorDestinoId: Number(vendedorDestinoId),
      });

      const data = (resp?.data ?? null) as TransferenciaCarteiraResposta | null;
      setCarteiraResultado(data);
      setCarteiraEtapas(data?.etapas ?? []);
    } catch (e: any) {
      const message =
        e?.response?.data?.message ||
        e?.response?.data?.detalhe ||
        getAxiosErrorMessage(e);
      const etapasApi = e?.response?.data?.etapas;
      setCarteiraErro(String(message || 'Erro ao transferir carteira.'));
      setCarteiraEtapas(
        Array.isArray(etapasApi) && etapasApi.length > 0
          ? etapasApi
          : [
              {
                etapa: 'Erro',
                status: 'falha',
                detalhe: String(message || 'Erro ao transferir carteira.'),
              },
            ]
      );
    } finally {
      setCarteiraLoading(false);
    }
  };

  const opcoesVendedores: Option[] = useMemo(() => {
    return (vendedores || []).map((v) => ({
      value: Number(v.id),
      label: `${v.id} - ${v.nome}`,
    }));
  }, [vendedores]);

  const opcoesTabelasPreco: Option[] = useMemo(() => {
    return (tabelasPreco || [])
      .map((t) => ({
        value: Number(t.id),
        label: `${t.id} - ${String(t.descricao ?? '').trim() || 'Sem descrição'}`,
      }))
      .sort((a, b) => a.value - b.value);
  }, [tabelasPreco]);

  const itemTabelaMarcado = tabelasSelecionadas.includes('ItemTabela');

  const vendedorOrigemSelecionado = useMemo(
    () => (vendedores || []).find((v) => Number(v.id) === Number(vendedorOrigemId)),
    [vendedores, vendedorOrigemId]
  );

  const vendedorDestinoSelecionado = useMemo(
    () =>
      (vendedores || []).find((v) => Number(v.id) === Number(vendedorDestinoId)),
    [vendedores, vendedorDestinoId]
  );

  const podeMigrarCarteira =
    Number(vendedorOrigemId) > 0 &&
    Number(vendedorDestinoId) > 0 &&
    vendedorOrigemId !== vendedorDestinoId;

  const opcaoVendedorOrigem = useMemo(
    () =>
      opcoesVendedores.find((opcao) => Number(opcao.value) === Number(vendedorOrigemId)) ||
      null,
    [opcoesVendedores, vendedorOrigemId]
  );

  const opcaoVendedorDestino = useMemo(
    () =>
      opcoesVendedores.find((opcao) => Number(opcao.value) === Number(vendedorDestinoId)) ||
      null,
    [opcoesVendedores, vendedorDestinoId]
  );

  const historicoFiltrosKey = useMemo(() => {
    const vend = historicoVendedor?.value ?? '';
    return `${vend}|${historicoInicio}|${historicoFim}`;
  }, [historicoVendedor, historicoInicio, historicoFim]);

  const carregarHistorico = async () => {
    try {
      setHistoricoLoading(true);
      const params: any = {
        pagina: paginaHistorico,
        totalpagina: qtdePaginaHistorico,
      };
      if (historicoVendedor?.value) params.vendedorId = Number(historicoVendedor.value);
      if (historicoInicio) params.inicio = new Date(historicoInicio).toISOString();
      if (historicoFim) params.fim = new Date(historicoFim).toISOString();
      const resp = await api.get('/api/SankhyaAtualizacao/historico', { params });
      setHistorico((resp?.data?.data ?? []) as SankhyaAtualizacaoHistoricoItem[]);
      setHistoricoTotal(Number(resp?.data?.total ?? 0) || 0);
    } catch {
      setHistorico([]);
      setHistoricoTotal(0);
    } finally {
      setHistoricoLoading(false);
    }
  };

  useEffect(() => {
    if (!showHistoricoModal) {
      historicoFiltrosKeyRef.current = '';
      return;
    }
    const filtrosMudaram =
      historicoFiltrosKeyRef.current !== '' &&
      historicoFiltrosKeyRef.current !== historicoFiltrosKey;
    historicoFiltrosKeyRef.current = historicoFiltrosKey;
    if (filtrosMudaram && paginaHistorico !== 1) {
      setPaginaHistorico(1);
      return;
    }
    carregarHistorico();
  }, [showHistoricoModal, paginaHistorico, historicoFiltrosKey]);

  const todasTabelasSelecionadas =
    tabelasSelecionadas.length === TABELAS_DISPONIVEIS.length;

  const toggleTabela = (tabela: string, checked: boolean) => {
    if (tabela === 'ItemTabela' && !checked) {
      setTabelasPrecoSelecionadas([]);
    }
    setTabelasSelecionadas((prev) => {
      const set = new Set(prev);
      if (checked) set.add(tabela);
      else set.delete(tabela);
      return Array.from(set);
    });
  };

  const toggleTodas = (checked: boolean) => {
    if (checked) {
      setTabelasSelecionadas(TABELAS_DISPONIVEIS.map((t) => t.value));
    } else {
      setTabelasPrecoSelecionadas([]);
      setTabelasSelecionadas([]);
    }
  };

  const carregarVendedores = async () => {
    try {
      const response = await api.get('/api/Vendedor?pagina=1&totalpagina=9999');
      const ativos = ((response?.data?.data ?? []) as iVendedores[]).filter(
        (v) => String(v?.status ?? '').trim().toUpperCase() === 'S'
      );
      setVendedores(ativos);
    } catch (e: any) {
      setAlertErro(true);
      setMsgErro('Erro ao carregar vendedores.');
    }
  };

  const carregarTabelasPreco = async () => {
    try {
      const response = await api.get('/api/TabelaPreco/total');
      const dados = (response?.data?.data ?? []) as Array<{
        id: number;
        descricao?: string;
        codigo?: number;
      }>;
      setTabelasPreco((dados || []).filter((t) => Number(t?.id) > 0));
    } catch {
      setAlertErro(true);
      setMsgErro('Erro ao carregar tabelas de preço.');
    }
  };

  const mapVendedorNome = useMemo(() => {
    const m = new Map<number, string>();
    for (const v of vendedores || []) {
      m.set(Number(v.id), String(v.nome));
    }
    return m;
  }, [vendedores]);

  const [listaOrcamentos, setListaOrcamentos] = useState<CabecalhoOrcamentoResumo[]>([]);
  const [listaLoading, setListaLoading] = useState(false);
  const [paginaList, setPaginaList] = useState(1);
  const [qtdePaginaList, setQtdePaginaList] = useState(10);
  const [totalPaginasList, setTotalPaginasList] = useState(0);

  const carregarListaOrcamentos = async (paginaBusca?: number) => {
    setListaLoading(true);
    setListaOrcamentos([]);
    try {
      const pag = paginaBusca || paginaList;
      const response = await api.get(`/api/CabecalhoOrcamento?pagina=${pag}&totalpagina=${qtdePaginaList}`);
      const dados = (response?.data?.data ?? []) as CabecalhoOrcamentoResumo[];
      const total = Number(response?.data?.total ?? 0);
      const somenteAtivos = (dados || []).filter(
        (d) => String(d?.ativo ?? 'S').toUpperCase() !== 'N'
      );
      setListaOrcamentos(somenteAtivos);
      const maxPages = Math.ceil(total / qtdePaginaList);
      setTotalPaginasList(maxPages);
    } catch {
      setListaOrcamentos([]);
    } finally {
      setListaLoading(false);
    }
  };

  useEffect(() => {
    if (aba === 'ORCAMENTOS') {
      carregarListaOrcamentos();
    }
  }, [aba, paginaList, qtdePaginaList]);

  const [showDetalheSelecionado, setShowDetalheSelecionado] = useState(false);
  const [orcamentoSelecionado, setOrcamentoSelecionado] = useState<CabecalhoOrcamentoResumo | null>(null);
  const [itensSelecionados, setItensSelecionados] = useState<ItemOrcamento[]>([]);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [orcamentoTransfer, setOrcamentoTransfer] = useState<CabecalhoOrcamentoResumo | null>(null);

  const selecionarOrcamento = async (pedidoId: string) => {
    try {
      const resp = await api.get(`/api/CabecalhoOrcamento/pedidoId/${encodeURIComponent(pedidoId)}`);
      const cab = resp?.data?.cabecalho as CabecalhoOrcamentoResumo;
      const itens = (resp?.data?.itens ?? []) as ItemOrcamento[];
      setOrcamentoSelecionado(cab);
      setItensSelecionados(itens);
      setShowDetalheSelecionado(true);
    } catch {
      setOrcamentoSelecionado(null);
      setItensSelecionados([]);
    }
  };

  const docMask = (doc?: string | null) => {
    const v = String(doc || '').trim();
    if (v.length <= 11) return cpfMask(v);
    return cnpjMask(v);
  };

  const validarParceiroPorCnpj = async (cnpj: string) => {
    const cnpjLimpo = String(cnpj || '').replace(/\D/g, '');
    const resp = await api.get(`/api/Parceiro/filter?pagina=1&totalpagina=50&filter=${cnpjLimpo}`);
    const lista = (resp?.data?.data ?? []) as any[];
    const encontrado = lista.find((p) => String(p?.cnpj_Cpf || p?.Cnpj_Cpf || '').replace(/\D/g, '') === cnpjLimpo);
    return encontrado || null;
  };

  const abrirTransferencia = async (orc: CabecalhoOrcamentoResumo) => {
    try {
      setAlertErro(false);
      setMsgErro('');
      const doc = String(orc?.cnpjCpf || '').replace(/\D/g, '');
      if (!doc) {
        setAlertErro(true);
        setMsgErro('Documento do orçamento vazio.');
        return;
      }
      const parceiro = await validarParceiroPorCnpj(String(orc.cnpjCpf || ''));
      if (!parceiro) {
        setAlertErro(true);
        setMsgErro('Parceiro não cadastrado.');
        return;
      }
      const ativoRaw = String(parceiro?.ativo ?? parceiro?.Ativo ?? parceiro?.status ?? parceiro?.Status ?? '').trim().toUpperCase();
      const isAtivo = ativoRaw === 'S' || ativoRaw === 'ATIVO' || ativoRaw === '1' || ativoRaw === 'TRUE';
      if (!isAtivo) {
        setAlertErro(true);
        setMsgErro('Parceiro inativo.');
        return;
      }
      setOrcamentoTransfer(orc);
      setShowTransferModal(true);
    } catch (e: any) {
      setAlertErro(true);
      setMsgErro(getAxiosErrorMessage(e));
    }
  };

  const transferirOrcamento = async (status: 'Não Enviado' | 'AProcessar') => {
    if (!orcamentoTransfer) return;
    try {
      setAlertErro(false);
      setMsgErro('');
      const parceiro = await validarParceiroPorCnpj(String(orcamentoTransfer.cnpjCpf || ''));
      if (!parceiro) {
        setAlertErro(true);
        setMsgErro('Parceiro não cadastrado.');
        return;
      }
      const detResp = await api.get(`/api/CabecalhoOrcamento/pedidoId/${encodeURIComponent(String(orcamentoTransfer.pedidoId))}`);
      const cab = detResp?.data?.cabecalho as CabecalhoOrcamentoResumo;
      const itens = (detResp?.data?.itens ?? []) as ItemOrcamento[];
      const agora = new Date();
      const dia = String(agora.getDate()).padStart(2, '0');
      const mes = String(agora.getMonth() + 1).padStart(2, '0');
      const anoFinal = String(agora.getFullYear()).slice(-2);
      const hora = String(agora.getHours()).padStart(2, '0');
      const minutos = String(agora.getMinutes()).padStart(2, '0');
      const segundos = String(agora.getSeconds()).padStart(2, '0');
      const dataFilt = `${dia}${mes}${anoFinal}${hora}${minutos}${segundos}`;
      const vendedorIdGeracao = Number(cab?.vendedorId || (orcamentoTransfer as any)?.vendedorId || usuario.username || 0);
      const pal = `${vendedorIdGeracao}${dataFilt}`;
      const itensParaEnvio = itens.map((i) => ({
        produtoId: Number(i.produtoId),
        quant: Number(i.quant || 0),
        valUnit: Number(i.valUnit || 0),
        valTotal: Number(i.valTotal || 0),
        palMPV: pal,
        filial: String(i.filial || cab.filial || '1'),
        inativo: String(i.inativo || 'N').toUpperCase() === 'S' ? 'S' : 'N',
        baixado: String(i.baixado || 'N'),
      }));
      const quantItensAtivos = itensParaEnvio.filter((i) => String(i.inativo || 'N').toUpperCase() !== 'S').length;
      const dataAtual = moment().toDate();
      const dataIso = moment(dataAtual).toISOString();
      const cabecalhoPedidoVenda = {
        vendedorId: Number(cab?.vendedorId || usuario.username || 0),
        parceiroId: Number(parceiro?.id ?? parceiro?.Id ?? 0),
        filial: String(cab?.filial || '1'),
        palMPV: pal,
        status: status,
        tipPed: String(cab?.tipPed || '1'),
        tipoNegociacaoId: Number(cab?.tipoNegociacaoId || parceiro?.tipoNegociacao || parceiro?.TipoNegociacao || 0),
        data: dataIso,
        pedido: '',
        valor: Number(cab?.valor || 0),
        dataEntrega: String(cab?.data || dataIso),
        observacao: String(cab?.nomeParceiro || ''),
        ativo: 'S',
        versao: '',
        Quant_Itens: quantItensAtivos,
        quant_Itens: quantItensAtivos,
        Log_Envio: null,
        log_Envio: null,
      };
      await api.post('/api/CabecalhoPedidoVenda/envio', {
        CabecalhoPedidoVenda: cabecalhoPedidoVenda,
        ItensPedidoVenda: itensParaEnvio,
        Envio: status === 'AProcessar',
      });

      try {
        await api.put(`/api/CabecalhoOrcamento/pedidoId/${encodeURIComponent(String(orcamentoTransfer.pedidoId))}/cancelar`);
      } catch {
        setAlertErro(true);
        setMsgErro('Pedido criado, mas não foi possível inativar o orçamento.');
        setShowTransferModal(false);
        setOrcamentoTransfer(null);
        await carregarListaOrcamentos(1);
        setPaginaList(1);
        return;
      }

      setShowTransferModal(false);
      setOrcamentoTransfer(null);
      await carregarListaOrcamentos(1);
      setPaginaList(1);
      setAlertErro(true);
      setMsgErro(status === 'AProcessar' ? 'Pedido enviado para processamento.' : 'Pedido salvo como Não Enviado.');
    } catch (e: any) {
      setAlertErro(true);
      setMsgErro(getAxiosErrorMessage(e));
    }
  };

  const executarAtualizacao = async () => {
    setAlertErro(false);
    setMsgErro('');
    setResultado(null);
    setModalAlertErro(false);
    setModalErroMsg('');

    if (tabelasSelecionadas.length === 0) {
      setAlertErro(true);
      setMsgErro('Selecione ao menos uma tabela.');
      return;
    }

    const vendedorIds = (vendedoresSelecionados || [])
      .map((v) => Number(v.value))
      .filter((v) => v > 0);

    const tabelaPrecoIds = (tabelasPrecoSelecionadas || [])
      .map((t) => Number(t.value))
      .filter((v) => v > 0);

    setShowStatusModal(true);
    setModalMsg('Atualizando dados...');
    setSucess(20);
    let progressTimer: any = null;
    progressTimer = setInterval(() => {
      setSucess((p) => {
        if (p >= 90) return 90;
        return p + 5;
      });
    }, 500);

    try {
      setLoading(true);
      const response = await api.post('/api/SankhyaAtualizacao/executar', {
        tabelas: tabelasSelecionadas,
        vendedorIds,
        tabelaPrecoIds: tabelaPrecoIds.length > 0 ? tabelaPrecoIds : undefined,
      });
      setResultado(response?.data ?? null);
      setSucess(100);
      const falha = Number(response?.data?.falha ?? 0);
      if (falha > 0) setModalMsg('Atualização concluída com falhas.');
      else setModalMsg('Atualização concluída com sucesso.');

    } catch (e: any) {
      setModalMsg('Erro ao atualizar dados.');
      setModalAlertErro(true);
      setModalErroMsg(getAxiosErrorMessage(e));
    } finally {
      if (progressTimer) clearInterval(progressTimer);
      setLoading(false);
      setTimeout(() => setSucess(30), 500);
    }
  };

  useEffect(() => {
    carregarVendedores();
    carregarTabelasPreco();
  }, []);

  return (
    <>
      <Modal
        className="modal-confirm"
        show={showStatusModal}
        onHide={fecharStatusModal}
        backdrop="static"
      >
        <Modal.Body>
          <div className="div-sankhya">
            <img id="logoSankhya" src={logoSankhya} alt="" />
            <h1>{modalMsg}</h1>
            {modalAlertErro && (
              <div className="mt-3 mb-0">
                <Alert msg={modalErroMsg} setAlertErro={setModalAlertErro} />
              </div>
            )}
            {loading ? (
              <ProgressBar className="progress" animated now={sucess} />
            ) : (
              <>
                {resultado && (
                  <div style={{ fontSize: 14, marginTop: 10 }}>
                    <div>Execuções: {resultado?.totalExecucoes ?? 0}</div>
                    <div>Sucesso: {resultado?.sucesso ?? 0}</div>
                    <div>Falha: {resultado?.falha ?? 0}</div>
                    {Number(resultado?.falha ?? 0) > 0 && (
                      <div style={{ marginTop: 10, color: '#b00020' }}>
                        <div style={{ fontWeight: 700 }}>Erros:</div>
                        {(extrairErrosResultado(resultado) || []).length ? (
                          <div style={{ whiteSpace: 'pre-wrap' }}>
                            {(extrairErrosResultado(resultado) || []).join('\n')}
                          </div>
                        ) : (
                          <div>Sem detalhes.</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={fecharStatusModal}
                  style={{
                    backgroundColor: '#000',
                    color: '#fff',
                    borderRadius: 16,
                    padding: '10px 18px',
                    border: '1px solid #000',
                    fontWeight: 700,
                    width: 120,
                    marginTop: 15,
                  }}
                >
                  Ok
                </button>
              </>
            )}
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        className="modal-confirm"
        show={showReprocessarModal}
        onHide={() => {
          if (reprocessarLoading) return;
          setShowReprocessarModal(false);
          setReprocessarMsg('');
          setReprocessarErro(false);
        }}
        backdrop="static"
        centered
      >
        <Modal.Header closeButton>
          <h1>Reprocessar</h1>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <h1 className="title-input">PalMPV:</h1>
              <div>{reprocessarPalmpv}</div>
            </div>
            {reprocessarMsg ? (
              <div
                className={`alert ${reprocessarErro ? 'alert-danger' : 'alert-success'}`}
                role="alert"
                style={{ marginBottom: 0 }}
              >
                {reprocessarMsg}
              </div>
            ) : null}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-dark"
                disabled={reprocessarLoading}
                onClick={() => executarReprocessar('api')}
              >
                Envio API
              </button>
              <button
                type="button"
                className="btn btn-dark"
                disabled={reprocessarLoading}
                onClick={() => executarReprocessar('bot')}
              >
                Envio Bot
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={reprocessarLoading}
                onClick={() => setShowReprocessarModal(false)}
              >
                Fechar
              </button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <div className="content-global">
        <div className="conteudo-cotainner">
          <div className="">
            <SideNavBar />
          </div>
          <NavbarDashHeader />
          <div className="titulo-page">
            <h1>Gerência Comercial</h1>
          </div>
          <div className="contain">
            <div className="conteudo">
              {/* Mensagens agora usam modal padrão com logo Alyne */}

              <Nav variant="tabs" activeKey={aba} onSelect={(k) => setAba((k as any) || 'ORCAMENTOS')} style={{ marginBottom: 12 }}>
                <Nav.Item>
                  <Nav.Link eventKey="ORCAMENTOS">Gerenciamento de Orçamentos</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="RECEBER">Receber dados Sankhya</Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="TRANSFERIR_CARTEIRA">Transferir Carteira</Nav.Link>
                </Nav.Item>
                {podeVerFilaPedidos ? (
                  <Nav.Item>
                    <Nav.Link eventKey="FILA_PEDIDOS">Pedidos em fila</Nav.Link>
                  </Nav.Item>
                ) : null}
                <Nav.Item>
                  <Nav.Link eventKey="RESET_SENHA">Reset de Senha</Nav.Link>
                </Nav.Item>
              </Nav>

              {aba === 'ORCAMENTOS' ? (
                <div className="divApontamento">
                  <div className="table-responsive tabela-responsiva-pedido-realizado">
                    <div className="table-wrap">
                      <Table responsive className="table-global table  main-table">
                        <thead>
                          <tr className="tituloTab">
                            <th>Vendedor</th>
                            <th style={{ textAlign: 'center' }}>CNPJ</th>
                            <th style={{ textAlign: 'center' }}>Data</th>
                            <th style={{ textAlign: 'right' }}>Valor</th>
                            <th style={{ textAlign: 'center' }}>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {listaLoading ? (
                            <tr>
                              <td colSpan={4} style={{ textAlign: 'center', padding: 24 }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  <h1 style={{ marginTop: 15 }}>Carregando...</h1>
                                  <div className="spinner-border" role="status" />
                                </div>
                              </td>
                            </tr>
                          ) : (listaOrcamentos || []).length > 0 ? (
                            <>
                              {listaOrcamentos.map((o) => (
                                <tr key={o.id}>
                                  <td>{mapVendedorNome.get(Number(o.vendedorId)) || o.vendedorId}</td>
                                  <td style={{ textAlign: 'center' }}>{o.cnpjCpf ? docMask(String(o.cnpjCpf)) : ''}</td>
                                  <td style={{ textAlign: 'center' }}>
                                    {o.data ? moment(o.data).format('DD/MM/YYYY HH:mm') : ''}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    {moeda(Number(o.valor || 0))}
                                  </td>
                                  <td style={{ textAlign: 'center' }}>
                                    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                                      <button
                                        className="btn btn-sm"
                                        style={{ backgroundColor: '#fff', color: '#000', border: '1px solid #000' }}
                                        onClick={() => selecionarOrcamento(String(o.pedidoId))}
                                      >
                                        Visualizar
                                      </button>
                                      <button
                                        className="btn btn-dark btn-sm"
                                        onClick={() => abrirTransferencia(o)}
                                      >
                                        Transf. Pedido
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </>
                          ) : (
                            <tr>
                              <td colSpan={4} style={{ textAlign: 'center', padding: 18 }}>
                                Nenhum orçamento encontrado.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                      <Paginacao
                        total={totalPaginasList * qtdePaginaList}
                        limit={qtdePaginaList}
                        paginaAtual={paginaList}
                        setPagina={setPaginaList}
                        maxPaginas={totalPaginasList}
                      />
                    </div>
                  </div>
                </div>
              ) : aba === 'RESET_SENHA' ? (
                <div className="divApontamento">
                  <div className="div-controles" style={{ maxWidth: 500 }}>
                    <div style={{ marginTop: 12 }}>
                      <h1 className="title-input">Vendedor / Representante:</h1>
                      <Select
                        options={opcoesVendedores}
                        value={resetVendedor}
                        onChange={(v) => { setResetVendedor((v as Option) || null); setResetMsg(''); setResetErro(false); }}
                        isClearable
                        placeholder="Selecionar vendedor..."
                      />
                    </div>
                    <div style={{ marginTop: 18 }}>
                      <button
                        type="button"
                        disabled={!resetVendedor || resetLoading}
                        onClick={() => { setResetMsg(''); setResetErro(false); setShowConfirmarResetModal(true); }}
                        style={{ backgroundColor: '#c62828', color: '#fff', borderRadius: 16, padding: '10px 24px', border: 'none', fontWeight: 700, fontSize: 15 }}
                      >
                        Resetar Senha
                      </button>
                    </div>
                    {resetMsg && (
                      <div className={`alert ${resetErro ? 'alert-danger' : 'alert-success'}`} style={{ marginTop: 16 }}>
                        {resetMsg}
                      </div>
                    )}
                  </div>

                  <Modal
                    show={showConfirmarResetModal}
                    onHide={() => { if (!resetLoading) setShowConfirmarResetModal(false); }}
                    centered
                    backdrop="static"
                  >
                    <Modal.Header closeButton>
                      <h1 style={{ fontSize: 18, margin: 0 }}>Confirmar Reset de Senha</h1>
                    </Modal.Header>
                    <Modal.Body>
                      <p style={{ fontSize: 15 }}>
                        Deseja realmente resetar a senha do vendedor <strong>{resetVendedor?.label}</strong> para <strong>cigel@123</strong>?
                      </p>
                    </Modal.Body>
                    <Modal.Footer>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={resetLoading}
                        onClick={() => setShowConfirmarResetModal(false)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={resetLoading}
                        onClick={async () => {
                          if (!resetVendedor) return;
                          setResetLoading(true);
                          setResetErro(false);
                          setResetMsg('');
                          try {
                            const usuarioResp = await api.get(`/api/Usuario/filter/userName?pagina=1&totalpagina=10&filter=${resetVendedor.value}`);
                            const lista = (usuarioResp?.data?.data ?? []) as any[];
                            const usuario = lista.find((u) => String(u?.username ?? '') === String(resetVendedor.value));
                            if (!usuario) {
                              setResetErro(true);
                              setResetMsg('Usuário não encontrado para este vendedor.');
                              setShowConfirmarResetModal(false);
                              return;
                            }
                            await api.post(`/api/Usuario/${usuario.id}/reset-senha`);
                            setResetMsg('Senha resetada com sucesso!');
                            setResetErro(false);
                            setResetVendedor(null);
                          } catch (e: any) {
                            setResetErro(true);
                            setResetMsg(getAxiosErrorMessage(e));
                          } finally {
                            setResetLoading(false);
                            setShowConfirmarResetModal(false);
                          }
                        }}
                        style={{ backgroundColor: '#c62828', color: '#fff', borderRadius: 8, padding: '8px 20px', border: 'none', fontWeight: 700 }}
                      >
                        {resetLoading ? 'Resetando...' : 'Sim, resetar'}
                      </button>
                    </Modal.Footer>
                  </Modal>
                </div>
              ) : aba === 'RECEBER' ? (
                <div className="divApontamento">
                  <div className="div-controles">
                    <div style={{ marginTop: 12 }}>
                      <h1 className="title-input">Vendedores (opcional):</h1>
                      <CreatableSelect
                        isMulti
                        options={opcoesVendedores}
                        value={vendedoresSelecionados}
                        onChange={(v) => setVendedoresSelecionados((v as any) || [])}
                        onCreateOption={(inputValue) => {
                          const cod = parseInt(inputValue.trim(), 10);
                          if (!cod || cod <= 0) return;
                          const existe = (vendedores || []).some((v) => Number(v.id) === cod);
                          const novaOpcao: Option = { value: cod, label: existe ? `${cod} - (novo)` : `${cod} - (não cadastrado)` };
                          setVendedoresSelecionados((prev) => [...(prev || []), novaOpcao]);
                        }}
                        formatOptionLabel={(option: any) => {
                          const existe = (vendedores || []).some((v) => Number(v.id) === Number(option.value));
                          const isDigitado = !(opcoesVendedores || []).some((o) => o.value === option.value);
                          return (
                            <span style={{ color: isDigitado && !existe ? '#c62828' : undefined, fontWeight: isDigitado && !existe ? 700 : undefined }}>
                              {option.label}
                            </span>
                          );
                        }}
                        placeholder="Selecionar ou digitar código..."
                        formatCreateLabel={(v) => `Adicionar código: ${v}`}
                      />
                    </div>

                    <div style={{ marginTop: 18 }}>
                      <h1 className="title-input">Tabelas:</h1>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={todasTabelasSelecionadas}
                          onChange={(e) => toggleTodas(e.target.checked)}
                          id="tb-todos"
                        />
                        <label className="form-check-label" htmlFor="tb-todos">
                          Todos
                        </label>
                      </div>

                      {TABELAS_DISPONIVEIS.map((t) => {
                        const checked = tabelasSelecionadas.includes(t.value);
                        const id = `tb-${t.value}`;
                        return (
                          <div className="form-check" key={t.value}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => toggleTabela(t.value, e.target.checked)}
                              id={id}
                            />
                            <label className="form-check-label" htmlFor={id}>
                              {t.label}
                            </label>
                          </div>
                        );
                      })}
                    </div>

                    {itemTabelaMarcado && (
                      <div style={{ marginTop: 18 }}>
                        <h1 className="title-input">Tabelas de preço:</h1>
                        <p style={{ marginBottom: 8, fontSize: 14 }}>
                          Opcional. Selecione uma ou mais tabelas para receber apenas os itens
                          delas. Sem seleção, sincroniza todas as tabelas do vendedor.
                        </p>
                        <Select
                          isMulti
                          options={opcoesTabelasPreco}
                          value={tabelasPrecoSelecionadas}
                          onChange={(v) => setTabelasPrecoSelecionadas((v as Option[]) || [])}
                          placeholder="Selecionar tabelas de preço..."
                          isClearable
                        />
                      </div>
                    )}

                    <div style={{ marginTop: 18 }}>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={executarAtualizacao}
                          disabled={loading}
                          style={{
                            backgroundColor: '#000',
                            color: '#fff',
                            borderRadius: 16,
                            padding: '10px 18px',
                            border: '1px solid #000',
                            fontWeight: 700,
                            width: 140,
                          }}
                        >
                          {loading ? 'Atualizando...' : 'Atualizar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPaginaHistorico(1);
                            setShowHistoricoModal(true);
                          }}
                          style={{
                            backgroundColor: '#000',
                            color: '#fff',
                            borderRadius: 16,
                            padding: '10px 18px',
                            border: '1px solid #000',
                            fontWeight: 700,
                            width: 140,
                          }}
                        >
                          Histórico
                        </button>
                      </div>
                    </div>

                    {resultado && (
                      <div style={{ marginTop: 18 }}>
                        <h1 className="title-input">Resultado:</h1>
                        <div style={{ fontSize: 14 }}>
                          <div>Execuções: {resultado?.totalExecucoes ?? 0}</div>
                          <div>Sucesso: {resultado?.sucesso ?? 0}</div>
                          <div>Falha: {resultado?.falha ?? 0}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : aba === 'TRANSFERIR_CARTEIRA' ? (
                <div className="divApontamento">
                  <div className="div-controles" style={{ maxWidth: 980 }}>
                    <div style={{ marginTop: 12 }}>
                      <h1 className="title-input">Vendedor Origem:</h1>
                      <Select
                        options={opcoesVendedores}
                        isClearable
                        value={opcaoVendedorOrigem}
                        onChange={(opcao) => {
                          setVendedorOrigemId(
                            opcao?.value != null ? String(opcao.value) : ''
                          );
                          setCarteiraErro('');
                          setCarteiraResultado(null);
                        }}
                        placeholder="Digite ou selecione"
                        noOptionsMessage={() => 'Nenhum vendedor encontrado'}
                      />
                    </div>

                    <div style={{ marginTop: 18 }}>
                      <h1 className="title-input">Vendedor Destino:</h1>
                      <Select
                        options={opcoesVendedores}
                        isClearable
                        value={opcaoVendedorDestino}
                        onChange={(opcao) => {
                          setVendedorDestinoId(
                            opcao?.value != null ? String(opcao.value) : ''
                          );
                          setCarteiraErro('');
                          setCarteiraResultado(null);
                        }}
                        placeholder="Digite ou selecione"
                        noOptionsMessage={() => 'Nenhum vendedor encontrado'}
                      />
                    </div>

                    {vendedorOrigemId &&
                    vendedorDestinoId &&
                    vendedorOrigemId === vendedorDestinoId ? (
                      <div className="alert alert-warning" style={{ marginTop: 18 }}>
                        O vendedor de origem deve ser diferente do vendedor de destino.
                      </div>
                    ) : null}

                    <div style={{ marginTop: 18 }}>
                      <button
                        type="button"
                        className="btn btn-dark"
                        disabled={!podeMigrarCarteira}
                        onClick={() => setShowConfirmarCarteiraModal(true)}
                      >
                        Migrar dados
                      </button>
                    </div>
                  </div>
                </div>
              ) : aba === 'FILA_PEDIDOS' && podeVerFilaPedidos ? (
                <>
                  <div className="divApontamento" style={{ width: '100%' }}>
                    <div style={{ width: '100%' }}>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 10,
                          alignItems: 'end',
                        }}
                      >
                        <div style={{ flex: '1 1 260px', minWidth: 220 }}>
                          <h1 className="title-input">Vendedor:</h1>
                          <Select
                            isClearable
                            options={opcoesVendedores}
                            value={filtroFilaVendedor}
                            onChange={(v) => setFiltroFilaVendedor((v as any) || null)}
                            placeholder="Todos"
                          />
                        </div>
                        <div style={{ flex: '1 1 260px', minWidth: 220 }}>
                          <h1 className="title-input">Parceiro:</h1>
                          <AsyncSelect
                            isClearable
                            cacheOptions
                            defaultOptions={false}
                            loadOptions={carregarOpcoesParceiros}
                            value={filtroFilaParceiro}
                            onChange={(v) => setFiltroFilaParceiro((v as any) || null)}
                            placeholder="Digite para buscar (mín. 2)"
                          />
                        </div>
                        <div style={{ flex: '0 1 220px', minWidth: 180 }}>
                          <h1 className="title-input">Data início:</h1>
                          <input
                            value={filtroFilaInicio}
                            type="date"
                            className="form-control select inputparceiro inputApont"
                            onChange={(e) => setFiltroFilaInicio(e.target.value)}
                          />
                        </div>
                        <div style={{ flex: '0 1 220px', minWidth: 180 }}>
                          <h1 className="title-input">Data fim:</h1>
                          <input
                            value={filtroFilaFim}
                            type="date"
                            className="form-control select inputparceiro inputApont"
                            onChange={(e) => setFiltroFilaFim(e.target.value)}
                          />
                        </div>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-dark"
                            disabled={filaLoading}
                            onClick={() => {
                              if (filaPagina !== 1) setFilaPagina(1);
                              else carregarFilaPedidos();
                            }}
                            style={{ height: 45, minWidth: 120 }}
                          >
                            {filaLoading ? 'Carregando...' : 'Pesquisar'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-dark"
                            disabled={filaLoading}
                            onClick={() => {
                              setFiltroFilaVendedor(null);
                              setFiltroFilaParceiro(null);
                              setFiltroFilaInicio('');
                              setFiltroFilaFim('');
                              setFilaPagina(1);
                            }}
                            style={{ height: 45, minWidth: 120 }}
                          >
                            Limpar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="table-responsive table-scroll tabela-responsiva" style={{ width: '100%' }}>
                    <div className="table-wrap">
                      <Table responsive className="table-global table main-table">
                        <thead>
                          <tr className="tituloTab">
                            <th style={{ textAlign: 'left', width: '16%' }} className="th2 nome-grupo">
                              PalMPV
                            </th>
                            <th style={{ width: '20%' }} className="th1">
                              Vendedor
                            </th>
                            <th style={{ width: '28%' }} className="th1">
                              Parceiro
                            </th>
                            <th style={{ width: '16%' }} className="th1">
                              Data
                            </th>
                            <th style={{ width: '12%' }} className="th1">
                              Status
                            </th>
                            <th style={{ textAlign: 'center', width: '8%', whiteSpace: 'nowrap' }} className="th4">
                              Ações
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filaLoading ? (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center' }}>
                                Carregando...
                              </td>
                            </tr>
                          ) : filaPedidos.length ? (
                            filaPedidos.map((row) => (
                              <tr key={row.id}>
                                <td style={{ textAlign: 'left' }} className="id-grupo">
                                  {row.palMPV}
                                </td>
                                <td className="id-grupo">
                                  {row.vendedorId}
                                  {row.vendedorNome ? ` - ${row.vendedorNome}` : ''}
                                </td>
                                <td className="id-grupo">
                                  {row.parceiroId}
                                  {limparTextoNavbar(row.parceiroNome)
                                    ? ` - ${limparTextoNavbar(row.parceiroNome)}`
                                    : ''}
                                </td>
                                <td className="id-grupo">{formatarDataFila(row.data)}</td>
                                <td className="id-grupo">
                                  <OverlayTrigger
                                    placement="top"
                                    overlay={
                                      <Tooltip id={`log-${row.id}`}>
                                        {row.logEnvio ? row.logEnvio : 'Sem log.'}
                                      </Tooltip>
                                    }
                                  >
                                    <span style={{ cursor: 'help', fontWeight: 700, color: corStatusFila(row) }}>
                                      {formatarStatusFila(row)}
                                    </span>
                                  </OverlayTrigger>
                                </td>
                                <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                                  <button
                                    type="button"
                                    className="btn btn-dark"
                                    onClick={() => abrirReprocessar(row.palMPV)}
                                  >
                                    Reprocessar
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={6} style={{ textAlign: 'center' }}>
                                Nenhum pedido encontrado.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                      {filaTotal > filaQtdePagina && (
                        <Paginacao
                          total={filaTotal}
                          limit={filaQtdePagina}
                          paginaAtual={filaPagina}
                          setPagina={setFilaPagina}
                        />
                      )}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <Modal
        className="modal-confirm"
        show={showHistoricoModal}
        onHide={() => setShowHistoricoModal(false)}
        backdrop="static"
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <h1>Histórico</h1>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 240, flex: 1 }}>
              <h1 className="title-input">Vendedor:</h1>
              <Select
                isClearable
                options={opcoesVendedores}
                value={historicoVendedor}
                onChange={(v) => setHistoricoVendedor((v as any) || null)}
                placeholder="Todos"
              />
            </div>
            <div style={{ minWidth: 200 }}>
              <h1 className="title-input">Início:</h1>
              <input
                className="form-control"
                type="datetime-local"
                value={historicoInicio}
                onChange={(e) => setHistoricoInicio(e.target.value)}
              />
            </div>
            <div style={{ minWidth: 200 }}>
              <h1 className="title-input">Fim:</h1>
              <input
                className="form-control"
                type="datetime-local"
                value={historicoFim}
                onChange={(e) => setHistoricoFim(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button
                type="button"
                onClick={() => {
                  setHistoricoVendedor(null);
                  setHistoricoInicio('');
                  setHistoricoFim('');
                }}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  borderRadius: 16,
                  padding: '10px 18px',
                  border: '1px solid #000',
                  fontWeight: 700,
                }}
              >
                Limpar
              </button>
            </div>
          </div>

          <div style={{ marginTop: 15 }}>
            <Table responsive className="table-global table main-table">
              <thead>
                <tr className="tituloTab">
                  <th>Data/Hora</th>
                  <th>Vendedores</th>
                  <th>Tabelas</th>
                  <th style={{ textAlign: 'center' }}>Sucesso</th>
                  <th style={{ textAlign: 'center' }}>Falha</th>
                  <th>Erros</th>
                </tr>
              </thead>
              <tbody>
                {historicoLoading ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 16, textAlign: 'center' }}>
                      Carregando...
                    </td>
                  </tr>
                ) : historico.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: 16, textAlign: 'center' }}>
                      Nenhum registro.
                    </td>
                  </tr>
                ) : (
                  historico.map((h) => {
                    const falha = Number(h?.falha ?? 0);
                    const erros = Array.isArray(h?.erros) ? h.erros : [];
                    return (
                      <tr key={h.id}>
                        <td>
                          {h.createdAtIso
                            ? moment(h.createdAtIso).format('DD/MM/YYYY HH:mm')
                            : ''}
                        </td>
                        <td>{(h.vendedorIds || []).length ? (h.vendedorIds || []).join(', ') : 'Todos'}</td>
                        <td>{(h.tabelas || []).join(', ')}</td>
                        <td style={{ textAlign: 'center' }}>{h.sucesso ?? 0}</td>
                        <td style={{ textAlign: 'center' }}>{h.falha ?? 0}</td>
                        <td style={{ color: falha > 0 ? '#b00020' : undefined, whiteSpace: 'pre-wrap', maxWidth: 420 }}>
                          {falha > 0
                            ? (erros.length ? erros.join('\n') : h.erroMsg || 'Sem detalhes.')
                            : ''}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </Table>
            {historicoTotal > qtdePaginaHistorico && (
              <Paginacao
                total={historicoTotal}
                limit={qtdePaginaHistorico}
                paginaAtual={paginaHistorico}
                setPagina={setPaginaHistorico}
              />
            )}
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        className="modal-confirm"
        show={showConfirmarCarteiraModal}
        onHide={cancelarTransferenciaCarteira}
        backdrop="static"
        centered
      >
        <Modal.Header closeButton>
          <h1>Confirmar transferência</h1>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              Deseja realmente migra a carteira do vendedor{' '}
              <strong>{vendedorOrigemSelecionado?.nome || '-'}</strong> para o
              vendedor <strong>{vendedorDestinoSelecionado?.nome || '-'}</strong>?
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cancelarTransferenciaCarteira}
              >
                Não
              </button>
              <button
                type="button"
                className="btn btn-dark"
                onClick={confirmarTransferenciaCarteira}
              >
                Sim
              </button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        className="modal-confirm"
        show={showStatusCarteiraModal}
        onHide={fecharStatusCarteira}
        backdrop={carteiraLoading ? 'static' : true}
        keyboard={!carteiraLoading}
        centered
      >
        <Modal.Header closeButton={!carteiraLoading}>
          <h1>Status do processo</h1>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div>
                <strong>Origem:</strong> {vendedorOrigemSelecionado?.nome || '-'}
              </div>
              <div>
                <strong>Destino:</strong> {vendedorDestinoSelecionado?.nome || '-'}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(carteiraEtapas || []).map((etapa, index) => {
                const cor =
                  etapa.status === 'falha'
                    ? '#c62828'
                    : etapa.status === 'processando'
                    ? '#ef6c00'
                    : '#1b7f3a';

                return (
                  <div
                    key={`${etapa.etapa}-${index}`}
                    style={{
                      border: `1px solid ${cor}`,
                      borderRadius: 8,
                      padding: 12,
                    }}
                  >
                    <div style={{ color: cor, fontWeight: 700 }}>{etapa.etapa}</div>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{etapa.detalhe}</div>
                  </div>
                );
              })}
            </div>

            {carteiraResultado ? (
              <div className="alert alert-success" style={{ marginBottom: 0 }}>
                <div>Parceiros atualizados: {carteiraResultado.parceirosAtualizados}</div>
                <div>Pedidos atualizados: {carteiraResultado.pedidosAtualizados}</div>
                <div>Itens atualizados: {carteiraResultado.itensAtualizados}</div>
              </div>
            ) : null}

            {carteiraErro ? (
              <div className="alert alert-danger" style={{ marginBottom: 0 }}>
                {carteiraErro}
              </div>
            ) : null}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={fecharStatusCarteira}
                disabled={carteiraLoading}
              >
                Fechar
              </button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        className="modal-confirm"
        show={showDetalheSelecionado}
        onHide={() => setShowDetalheSelecionado(false)}
        backdrop="static"
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <h1>PEDIDO SELECIONADO</h1>
        </Modal.Header>
        <Modal.Body>
          {orcamentoSelecionado ? (
            <>
              <div className="row">
                <div className="col-md-4">
                  <div>
                    <strong>PedidoId:</strong> {orcamentoSelecionado.pedidoId}
                  </div>
                  <div>
                    <strong>Cliente:</strong> {orcamentoSelecionado.nomeParceiro || ''}
                  </div>
                  <div>
                    <strong>Cnpj:</strong>{' '}
                    {orcamentoSelecionado.cnpjCpf ? docMask(String(orcamentoSelecionado.cnpjCpf)) : ''}
                  </div>
                </div>
                <div className="col-md-4">
                  <div>
                    <strong>Data:</strong>{' '}
                    {orcamentoSelecionado.data
                      ? moment(orcamentoSelecionado.data).format('DD/MM/YYYY HH:mm')
                      : ''}
                  </div>
                  <div>
                    <strong>Total:</strong> {moeda(Number(orcamentoSelecionado.valor || 0))}
                  </div>
                </div>
                <div
                  className="col-md-4 d-flex"
                  style={{
                    gap: 8,
                    alignItems: 'flex-start',
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    className="btn btn-outline-dark"
                    onClick={() => setShowDetalheSelecionado(false)}
                  >
                    Fechar
                  </button>
                </div>
              </div>

              <div style={{ marginTop: 12 }}>
                <Table bordered responsive>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Descrição</th>
                      <th style={{ textAlign: 'right' }}>Qtd</th>
                      <th style={{ textAlign: 'right' }}>Vlr Unit</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(Array.isArray(itensSelecionados) ? itensSelecionados : []).map((it: any) => (
                      <tr key={it.id}>
                        <td>{it.produtoId}</td>
                        <td>{it?.produto?.nome || ''}</td>
                        <td style={{ textAlign: 'right' }}>{it.quant}</td>
                        <td style={{ textAlign: 'right' }}>{moeda(Number(it.valUnit || 0))}</td>
                        <td style={{ textAlign: 'right' }}>{moeda(Number(it.valTotal || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 18 }}>Nenhum orçamento selecionado.</div>
          )}

          <button
            style={{ width: 130, marginTop: 15 }}
            className="btn btn-primary"
            onClick={() => setShowDetalheSelecionado(false)}
          >
            Sair
          </button>
        </Modal.Body>
      </Modal>
      <Modal
        className="modal-confirm"
        show={showTransferModal}
        onHide={() => setShowTransferModal(false)}
        backdrop="static"
        centered
      >
        <Modal.Body>
          <div className="div-sankhya">
            <img id="logoSankhya" src={logoAlyne} alt="" />
            <h1>Transferir Orçamento para Pedido</h1>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 12 }}>
              <button
                type="button"
                onClick={() => transferirOrcamento('Não Enviado')}
                className="btn btn-outline-dark"
              >
                Salvar como não Enviado
              </button>
              <button
                type="button"
                onClick={() => transferirOrcamento('AProcessar')}
                className="btn btn-dark"
              >
                Enviar
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowTransferModal(false)}
              style={{
                backgroundColor: '#000',
                color: '#fff',
                borderRadius: 16,
                padding: '10px 18px',
                border: '1px solid #000',
                fontWeight: 700,
                width: 120,
                marginTop: 15,
              }}
            >
              Sair
            </button>
          </div>
        </Modal.Body>
      </Modal>
      <Modal
        className="modal-confirm"
        show={alertErro}
        onHide={() => setAlertErro(false)}
        backdrop="static"
      >
        <Modal.Body>
          <div className="div-sankhya">
            <img id="logoSankhya" src={logoAlyne} alt="" />
            <h1 className="super-texto3">{msgErro}</h1>
            <button
              style={{ width: 130, marginTop: 10 }}
              className="btn btn-primary"
              onClick={() => setAlertErro(false)}
            >
              Ok
            </button>
          </div>
        </Modal.Body>
      </Modal>
      <FooterMobile />
      <Footer />
    </>
  );
}
