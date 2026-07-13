import React, { useEffect, useMemo, useRef, useState } from 'react';
import Table from 'react-bootstrap/Table';
import Modal from 'react-bootstrap/Modal';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { AiOutlineClear } from 'react-icons/ai';
import { SiMicrosoftexcel } from 'react-icons/si';
import api from '../../../services/api';
import logoAlyne from '../../../assets/logo-dark.png';
import { moeda } from '../../../Masks/Masks';
import Paginacao from '../../Paginacao/index';
import { iDataSelect } from '../../../@types';
import {
  buildPedidosCarteiraSql,
  FiltrosPedidosCarteira,
  RestricaoPerfilCarteira,
  SQL_LISTA_COORD,
  SQL_LISTA_GRUPOS,
  SQL_LISTA_OPERACOES,
  sqlListaConsultores,
  sqlListaPedidos,
  sqlListaOrcamentos,
  sqlListaClientes,
  sqlListaProdutos,
} from '../../../functions/pedidosCarteiraSql';
import { exportarTabelaExcel } from '../../../functions/exportarTabelaExcel';

export interface IPedidoCarteiraRow {
  dias: number;
  dtEntrada: string;
  numPed: number;
  numOrcamento: number | null;
  uf: string;
  cidade: string;
  codVend: number;
  vendedor: string;
  codCli: number;
  nomeCli: string;
  codGrupo: string;
  descGrupo: string;
  codProd: string;
  itemPedido: string;
  qtdPedido: number;
  vlrPedido: number;
}

interface CardPedidosPorDiaCarteiraProps {
  display?: boolean;
  isOnline?: boolean;
  showCoordFilter?: boolean;
  showConsultorFilter?: boolean;
  codGerenteFixo?: number | null;
  codVendedorFixo?: number | null;
  sufixoTitulo?: string;
  inModal?: boolean;
}

type AgrupamentoCarteira = 'produto' | 'pedido';

interface IPedidoAgrupado {
  dias: number;
  dtEntrada: string;
  numPed: number;
  numOrcamento: number | null;
  uf: string;
  cidade: string;
  codVend: number;
  vendedor: string;
  codCli: number;
  nomeCli: string;
  qtdPedido: number;
  vlrPedido: number;
  qtdItens: number;
  itens: IPedidoCarteiraRow[];
}

const QTDE_PAGINA = 15;

function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function periodoPadraoUmMes(): { inicio: string; fim: string } {
  const fim = new Date();
  const inicio = new Date();
  inicio.setMonth(inicio.getMonth() - 1);
  return {
    inicio: formatDateInput(inicio),
    fim: formatDateInput(fim),
  };
}

const PERIODO_PADRAO = periodoPadraoUmMes();

function formataDataSankhya(date: any): string {
  if (date == null || date === '') return '';

  const raw = String(date).trim();
  if (!raw) return '';

  const formatado = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (formatado) return `${formatado[1]}/${formatado[2]}/${formatado[3]}`;

  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;

  const limpo = raw.replace(/\D/g, '');
  if (limpo.length >= 8) {
    const dia = limpo.substring(0, 2);
    const mes = limpo.substring(2, 4);
    const ano = limpo.substring(4, 8);
    return `${dia}/${mes}/${ano}`;
  }

  return raw;
}

function mapRow(curr: any[]): IPedidoCarteiraRow {
  return {
    dias: Number(curr[0] || 0),
    dtEntrada: String(curr[1] || ''),
    numPed: Number(curr[2] || 0),
    numOrcamento: curr[3] != null && curr[3] !== '' ? Number(curr[3]) : null,
    uf: String(curr[4] || ''),
    cidade: String(curr[5] || ''),
    codVend: Number(curr[6] || 0),
    vendedor: String(curr[7] || ''),
    codCli: Number(curr[8] || 0),
    nomeCli: String(curr[9] || ''),
    codGrupo: String(curr[10] || ''),
    descGrupo: String(curr[11] || ''),
    codProd: String(curr[12] || ''),
    itemPedido: String(curr[13] || ''),
    qtdPedido: Number(curr[14] || 0),
    vlrPedido: Number(curr[15] || 0),
  };
}

function agruparPorPedido(rows: IPedidoCarteiraRow[]): IPedidoAgrupado[] {
  const map = new Map<number, IPedidoAgrupado>();

  rows.forEach((row) => {
    const existente = map.get(row.numPed);
    if (existente) {
      existente.qtdPedido += row.qtdPedido || 0;
      existente.vlrPedido += row.vlrPedido || 0;
      existente.qtdItens += 1;
      existente.itens.push(row);
      if (row.dias > existente.dias) existente.dias = row.dias;
    } else {
      map.set(row.numPed, {
        dias: row.dias,
        dtEntrada: row.dtEntrada,
        numPed: row.numPed,
        numOrcamento: row.numOrcamento,
        uf: row.uf,
        cidade: row.cidade,
        codVend: row.codVend,
        vendedor: row.vendedor,
        codCli: row.codCli,
        nomeCli: row.nomeCli,
        qtdPedido: row.qtdPedido || 0,
        vlrPedido: row.vlrPedido || 0,
        qtdItens: 1,
        itens: [row],
      });
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    if (b.dias !== a.dias) return b.dias - a.dias;
    return b.numPed - a.numPed;
  });
}

export default function CardPedidosPorDiaCarteira({
  display = false,
  isOnline = true,
  showCoordFilter = false,
  showConsultorFilter = false,
  codGerenteFixo = null,
  codVendedorFixo = null,
  sufixoTitulo = '',
  inModal = false,
}: CardPedidosPorDiaCarteiraProps) {
  const [visivelFiltros, setVisivelFiltros] = useState(inModal);
  const [carregando, setCarregando] = useState(false);
  const [carregandoInicial, setCarregandoInicial] = useState(inModal);
  const [dadosCompletos, setDadosCompletos] = useState<IPedidoCarteiraRow[]>([]);
  const [pagina, setPagina] = useState(1);

  const [coordPesquisa, setCoordPesquisa] = useState<iDataSelect[]>([]);
  const [consultorPesquisa, setConsultorPesquisa] = useState<iDataSelect[]>([]);
  const [operacaoPesquisa, setOperacaoPesquisa] = useState<iDataSelect[]>([]);
  const [grupoPesquisa, setGrupoPesquisa] = useState<iDataSelect[]>([]);
  const [pedidoPesquisa, setPedidoPesquisa] = useState<iDataSelect[]>([]);
  const [orcamentoPesquisa, setOrcamentoPesquisa] = useState<iDataSelect[]>([]);
  const [clientePesquisa, setClientePesquisa] = useState<iDataSelect[]>([]);
  const [produtoPesquisa, setProdutoPesquisa] = useState<iDataSelect[]>([]);

  const [codGerente, setCodGerente] = useState<number | null>(
    codGerenteFixo ?? null
  );
  const [codVendedor, setCodVendedor] = useState<number | null>(
    codVendedorFixo ?? null
  );
  const [clienteModo] = useState<'codigo' | 'nome'>('codigo');
  const [clienteBusca, setClienteBusca] = useState('');
  const [codOperacao, setCodOperacao] = useState<number | null>(null);
  const [numPedido, setNumPedido] = useState('');
  const [numOrcamento, setNumOrcamento] = useState('');
  const [produtoModo] = useState<'codigo' | 'nome'>('codigo');
  const [produtoBusca, setProdutoBusca] = useState('');
  const [codGrupo, setCodGrupo] = useState('');
  const [dataEntradaInicio, setDataEntradaInicio] = useState(PERIODO_PADRAO.inicio);
  const [dataEntradaFim, setDataEntradaFim] = useState(PERIODO_PADRAO.fim);
  const [agruparPor, setAgruparPor] = useState<AgrupamentoCarteira>('pedido');
  const [pedidoDetalhe, setPedidoDetalhe] = useState<IPedidoAgrupado | null>(null);
  const buscaInicialFeita = useRef(false);

  const restricao: RestricaoPerfilCarteira = useMemo(
    () => ({
      codGerenteFixo: codGerenteFixo,
      codVendedorFixo: codVendedorFixo,
    }),
    [codGerenteFixo, codVendedorFixo]
  );

  const dadosPedidoAgrupados = useMemo(
    () => agruparPorPedido(dadosCompletos),
    [dadosCompletos]
  );

  const totalLinhas =
    agruparPor === 'produto' ? dadosCompletos.length : dadosPedidoAgrupados.length;

  const totalPaginas = Math.max(1, Math.ceil(totalLinhas / QTDE_PAGINA));

  const dadosPaginaProduto = dadosCompletos.slice(
    (pagina - 1) * QTDE_PAGINA,
    pagina * QTDE_PAGINA
  );

  const dadosPaginaPedido = dadosPedidoAgrupados.slice(
    (pagina - 1) * QTDE_PAGINA,
    pagina * QTDE_PAGINA
  );

  const totaisDetalhePedido = useMemo(() => {
    if (!pedidoDetalhe) return { qtd: 0, vlr: 0 };
    return pedidoDetalhe.itens.reduce(
      (acc, item) => ({
        qtd: acc.qtd + (item.qtdPedido || 0),
        vlr: acc.vlr + (item.vlrPedido || 0),
      }),
      { qtd: 0, vlr: 0 }
    );
  }, [pedidoDetalhe]);

  const totais = useMemo(
    () =>
      dadosCompletos.reduce(
        (acc, row) => ({
          qtd: acc.qtd + (row.qtdPedido || 0),
          vlr: acc.vlr + (row.vlrPedido || 0),
        }),
        { qtd: 0, vlr: 0 }
      ),
    [dadosCompletos]
  );

  async function carregarSelects() {
    try {
      if (showCoordFilter) {
        const respCoord = await api.post(
          `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(SQL_LISTA_COORD)}`
        );
        const rowsCoord = respCoord.data?.responseBody?.rows || [];
        const optionsCoord: iDataSelect[] = [{ value: '', label: 'TODOS' }];
        rowsCoord.forEach((curr: any) => {
          optionsCoord.push({
            value: String(curr[0]),
            label: `${curr[0]} - ${curr[1]}`,
          });
        });
        setCoordPesquisa(optionsCoord);
      }

      const gerParaConsultor =
        codGerenteFixo != null ? codGerenteFixo : codGerente;
      if (showConsultorFilter) {
        const sqlCons = sqlListaConsultores(gerParaConsultor);
        const respCons = await api.post(
          `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlCons)}`
        );
        const rowsCons = respCons.data?.responseBody?.rows || [];
        const optionsCons: iDataSelect[] = [{ value: '', label: 'TODOS' }];
        rowsCons.forEach((curr: any) => {
          optionsCons.push({
            value: String(curr[0]),
            label: `${curr[0]} - ${curr[1]}`,
          });
        });
        setConsultorPesquisa(optionsCons);
      }

      const respOp = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(SQL_LISTA_OPERACOES)}`
      );
      const rowsOp = respOp.data?.responseBody?.rows || [];
      const optionsOp: iDataSelect[] = [{ value: '', label: 'TODAS' }];
      rowsOp.forEach((curr: any) => {
        optionsOp.push({
          value: String(curr[0]),
          label: `${curr[0]} - ${curr[1]}`,
        });
      });
      setOperacaoPesquisa(optionsOp);

      const respGru = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(SQL_LISTA_GRUPOS)}`
      );
      const rowsGru = respGru.data?.responseBody?.rows || [];
      const optionsGru: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsGru.forEach((curr: any) => {
        optionsGru.push({
          value: String(curr[0]),
          label: `${curr[0]} - ${curr[1]}`,
        });
      });
      setGrupoPesquisa(optionsGru);
      await carregarFiltrosDependentes(codGerente, codVendedor, dataEntradaInicio, dataEntradaFim);
    } catch (error) {
      console.log('erro ao carregar filtros pedidos carteira', error);
    }
  }

  async function carregarFiltrosDependentes(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    await Promise.all([
      carregarPedidos(gerente, vendedor, dtInicio, dtFim),
      carregarOrcamentos(gerente, vendedor, dtInicio, dtFim),
      carregarClientes(gerente, vendedor, dtInicio, dtFim),
      carregarProdutos(gerente, vendedor, dtInicio, dtFim),
    ]);
  }

  async function carregarClientes(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlCli = sqlListaClientes(restricao, gerente, vendedor, dtInicio, dtFim);
      const respCli = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlCli)}`
      );
      const rowsCli = respCli.data?.responseBody?.rows || [];
      const optionsCli: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsCli.forEach((curr: any) => {
        optionsCli.push({
          value: String(curr[0]),
          label: `${curr[0]} - ${curr[1]}`,
        });
      });
      setClientePesquisa(optionsCli);
    } catch (error) {
      console.log('erro ao carregar clientes', error);
    }
  }

  async function carregarProdutos(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlProd = sqlListaProdutos(restricao, gerente, vendedor, dtInicio, dtFim);
      const respProd = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlProd)}`
      );
      const rowsProd = respProd.data?.responseBody?.rows || [];
      const optionsProd: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsProd.forEach((curr: any) => {
        optionsProd.push({
          value: String(curr[0]),
          label: `${curr[0]} - ${curr[1]}`,
        });
      });
      setProdutoPesquisa(optionsProd);
    } catch (error) {
      console.log('erro ao carregar produtos', error);
    }
  }

  async function carregarPedidos(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlPed = sqlListaPedidos(restricao, gerente, vendedor, dtInicio, dtFim);
      const respPed = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlPed)}`
      );
      const rowsPed = respPed.data?.responseBody?.rows || [];
      const optionsPed: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsPed.forEach((curr: any) => {
        optionsPed.push({
          value: String(curr[0]),
          label: String(curr[0]),
        });
      });
      setPedidoPesquisa(optionsPed);
    } catch (error) {
      console.log('erro ao carregar pedidos', error);
    }
  }

  async function carregarOrcamentos(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlOrc = sqlListaOrcamentos(restricao, gerente, vendedor, dtInicio, dtFim);
      const respOrc = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlOrc)}`
      );
      const rowsOrc = respOrc.data?.responseBody?.rows || [];
      const optionsOrc: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsOrc.forEach((curr: any) => {
        optionsOrc.push({
          value: String(curr[0]),
          label: String(curr[0]),
        });
      });
      setOrcamentoPesquisa(optionsOrc);
    } catch (error) {
      console.log('erro ao carregar orçamentos', error);
    }
  }

  async function carregarConsultores(codGer: number | null) {
    if (!showConsultorFilter) return;
    try {
      const sqlCons = sqlListaConsultores(codGer);
      const respCons = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sqlCons)}`
      );
      const rowsCons = respCons.data?.responseBody?.rows || [];
      const optionsCons: iDataSelect[] = [{ value: '', label: 'TODOS' }];
      rowsCons.forEach((curr: any) => {
        optionsCons.push({
          value: String(curr[0]),
          label: `${curr[0]} - ${curr[1]}`,
        });
      });
      setConsultorPesquisa(optionsCons);
      setCodVendedor(codVendedorFixo);
    } catch (error) {
      console.log('erro ao carregar consultores', error);
    }
  }

  async function buscarDados() {
    if (!isOnline) return;
    setCarregando(true);
    setPagina(1);

    const filtros: FiltrosPedidosCarteira = {
      codGerente,
      codVendedor,
      clienteModo,
      clienteBusca,
      codOperacao,
      numPedido,
      numOrcamento,
      produtoModo,
      produtoBusca,
      codGrupo,
      dataEntradaInicio,
      dataEntradaFim,
    };

    const sql = buildPedidosCarteiraSql(filtros, restricao);

    try {
      const response = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sql)}`
      );
      const rows = response.data?.responseBody?.rows || [];
      setDadosCompletos(rows.map((row: any) => mapRow(row)));
    } catch (error) {
      console.log('erro pedidos por dia em carteira', error);
      setDadosCompletos([]);
    } finally {
      setCarregando(false);
    }
  }

  function limparFiltros() {
    if (codGerenteFixo == null) setCodGerente(null);
    if (codVendedorFixo == null) setCodVendedor(null);
    setClienteBusca('');
    setCodOperacao(null);
    setNumPedido('');
    setNumOrcamento('');
    setProdutoBusca('');
    setCodGrupo('');
    const periodo = periodoPadraoUmMes();
    setDataEntradaInicio(periodo.inicio);
    setDataEntradaFim(periodo.fim);
    setAgruparPor('pedido');
    setPedidoDetalhe(null);
    setPagina(1);
  }

  async function handleDownloadExcel() {
    if (!dadosCompletos.length) return;

    if (agruparPor === 'produto') {
      const headers = [
        'Dias',
        'Dt. Entrada',
        'Num. Ped.',
        'Orçamento',
        'UF - Cidade',
        'Vendedor',
        'Cod. - Cliente',
        'Grupo',
        'Itens do pedido',
        'Qtd. Pedido',
        'Vlr. do Pedido',
      ];
      const rows = dadosCompletos.map((row) => [
        row.dias,
        formataDataSankhya(row.dtEntrada),
        row.numPed,
        row.numOrcamento ?? '',
        `${row.uf} - ${row.cidade}`,
        `${row.codVend} - ${row.vendedor}`,
        `${row.codCli} - ${row.nomeCli}`,
        `${row.codGrupo} - ${row.descGrupo}`,
        `${row.codProd} - ${row.itemPedido}`,
        moeda(row.qtdPedido),
        moeda(row.vlrPedido),
      ]);
      rows.push([
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        'TOTAL',
        '',
        moeda(totais.qtd),
        moeda(totais.vlr),
      ]);
      await exportarTabelaExcel(headers, rows, 'pedidos-carteira.xlsx', [9, 10]);
      return;
    }

    const headers = [
      'Dias',
      'Dt. Entrada',
      'Num. Ped.',
      'Orçamento',
      'UF - Cidade',
      'Vendedor',
      'Cod. - Cliente',
      'Qtd. itens',
      'Qtd. Pedido',
      'Vlr. do Pedido',
    ];
    const rows = dadosPedidoAgrupados.map((row) => [
      row.dias,
      formataDataSankhya(row.dtEntrada),
      row.numPed,
      row.numOrcamento ?? '',
      `${row.uf} - ${row.cidade}`,
      `${row.codVend} - ${row.vendedor}`,
      `${row.codCli} - ${row.nomeCli}`,
      row.qtdItens,
      moeda(row.qtdPedido),
      moeda(row.vlrPedido),
    ]);
    rows.push([
      '',
      '',
      '',
      '',
      '',
      '',
      'TOTAL',
      '',
      moeda(totais.qtd),
      moeda(totais.vlr),
    ]);
    await exportarTabelaExcel(headers, rows, 'pedidos-carteira.xlsx', [7, 8, 9]);
  }

  useEffect(() => {
    if (!isOnline) {
      setCarregandoInicial(false);
      return;
    }

    let ativo = true;

    async function iniciar() {
      if (inModal) setCarregandoInicial(true);
      try {
        await carregarSelects();
        if (!ativo) return;
        buscaInicialFeita.current = true;
        await buscarDados();
      } finally {
        if (ativo && inModal) setCarregandoInicial(false);
      }
    }

    iniciar();

    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isOnline || !buscaInicialFeita.current) return;
    buscarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    codGerente,
    codVendedor,
    codOperacao,
    numPedido,
    numOrcamento,
    codGrupo,
    clienteBusca,
    produtoBusca,
    dataEntradaInicio,
    dataEntradaFim,
  ]);

  useEffect(() => {
    if (!buscaInicialFeita.current) return;
    carregarFiltrosDependentes(codGerente, codVendedor, dataEntradaInicio, dataEntradaFim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataEntradaInicio, dataEntradaFim]);

  useEffect(() => {
    if (codGerenteFixo != null) return;
    if (!showConsultorFilter) return;
    carregarConsultores(codGerente);
    carregarFiltrosDependentes(codGerente, codVendedorFixo, dataEntradaInicio, dataEntradaFim);
    if (codVendedorFixo == null) setCodVendedor(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codGerente]);

  useEffect(() => {
    if (codVendedorFixo != null) return;
    carregarFiltrosDependentes(codGerente, codVendedor, dataEntradaInicio, dataEntradaFim);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codVendedor]);

  const pedidoSelecionado = numPedido
    ? { value: numPedido, label: numPedido }
    : pedidoPesquisa[0] || null;

  const orcamentoSelecionado = numOrcamento
    ? { value: numOrcamento, label: numOrcamento }
    : orcamentoPesquisa[0] || null;

  const clienteSelecionado = clienteBusca
    ? clientePesquisa.find((o) => String(o.value) === String(clienteBusca)) || {
        value: clienteBusca,
        label: clienteBusca,
      }
    : clientePesquisa[0] || null;

  const produtoSelecionado = produtoBusca
    ? produtoPesquisa.find((o) => String(o.value) === String(produtoBusca)) || {
        value: produtoBusca,
        label: produtoBusca,
      }
    : produtoPesquisa[0] || null;

  const exibirOverlayLoading = inModal && (carregandoInicial || carregando);

  return (
    <>
      {exibirOverlayLoading ? (
        <div className="loadingOverlayPedidosCarteira">
          <div className="loadingModal">
            <img id="logoSankhya" src={logoAlyne} alt="" />
            <h1 style={{ marginTop: 15 }}>Carregando dados...</h1>
            <ProgressBar className="progress" animated now={100} />
          </div>
        </div>
      ) : null}

    <div
      className={display ? 'bloco-graficoBlack' : 'bloco-grafico'}
      style={
        exibirOverlayLoading
          ? { visibility: 'hidden', minHeight: 200 }
          : undefined
      }
    >
      {!inModal ? (
        <div
          style={{
            width: '100%',
            marginLeft: 10,
            marginTop: 10,
            marginBottom: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <h1 className="textTit" style={{ margin: 0 }}>
            PEDIDOS POR DIA EM CARTEIRA {sufixoTitulo}
          </h1>
          {isOnline ? (
            <button
              className="btn btn-outline-dark"
              onClick={buscarDados}
              disabled={carregando}
            >
              {carregando ? 'Carregando...' : 'Atualizar'}
            </button>
          ) : null}
        </div>
      ) : null}

      {visivelFiltros ? (
        <div className="barraPesquCoord filtros-pedidos-carteira">
          <div className="filtros-linha">
            <div className="filtro-campo">
              <p className="title-input">Dt. Entrada De:</p>
              <input
                type="date"
                className="form-control select inputparceiro inputlogin"
                value={dataEntradaInicio}
                onChange={(e) => {
                  setDataEntradaInicio(e.target.value);
                  setPagina(1);
                }}
              />
            </div>
            <div className="filtro-campo">
              <p className="title-input">Dt. Entrada Até:</p>
              <input
                type="date"
                className="form-control select inputparceiro inputlogin"
                value={dataEntradaFim}
                onChange={(e) => {
                  setDataEntradaFim(e.target.value);
                  setPagina(1);
                }}
              />
            </div>
            <div className="filtro-campo filtro-campo-agrupamento">
              <p className="title-input">Agrupar por:</p>
              <div className="filtros-agrupamento">
                <div
                  className="divradio"
                  onClick={() => {
                    setAgruparPor('pedido');
                    setPedidoDetalhe(null);
                    setPagina(1);
                  }}
                >
                  <input
                    type="radio"
                    name="agruparCarteira"
                    checked={agruparPor === 'pedido'}
                    onChange={() => {
                      setAgruparPor('pedido');
                      setPedidoDetalhe(null);
                      setPagina(1);
                    }}
                  />
                  <p style={{ marginLeft: 8, marginBottom: 0 }}>Pedido</p>
                </div>
                <div
                  className="divradio"
                  onClick={() => {
                    setAgruparPor('produto');
                    setPedidoDetalhe(null);
                    setPagina(1);
                  }}
                >
                  <input
                    type="radio"
                    name="agruparCarteira"
                    checked={agruparPor === 'produto'}
                    onChange={() => {
                      setAgruparPor('produto');
                      setPedidoDetalhe(null);
                      setPagina(1);
                    }}
                  />
                  <p style={{ marginLeft: 8, marginBottom: 0 }}>Produto</p>
                </div>
              </div>
            </div>
          </div>
          <div className="filtros-linha">
            {showCoordFilter ? (
              <div className="filtro-campo">
                <p className="title-input">Coord:</p>
                <Select
                  className="inputparceiro"
                  placeholder="TODOS"
                  isSearchable
                  isClearable
                  noOptionsMessage={() => 'Nenhum coordenador encontrado'}
                  options={coordPesquisa}
                  value={
                    coordPesquisa.find(
                      (o) => String(o.value) === String(codGerente ?? '')
                    ) ||
                    coordPesquisa[0] ||
                    null
                  }
                  onChange={(value: any) => {
                    const selected = value?.value;
                    setCodGerente(selected ? Number(selected) : null);
                    setPagina(1);
                  }}
                />
              </div>
            ) : null}

            {showConsultorFilter ? (
              <div className="filtro-campo">
                <p className="title-input">Consultor:</p>
                <Select
                  className="inputparceiro"
                  placeholder="TODOS"
                  isSearchable
                  isClearable
                  noOptionsMessage={() => 'Nenhum consultor encontrado'}
                  options={consultorPesquisa}
                  value={
                    consultorPesquisa.find(
                      (o) => String(o.value) === String(codVendedor ?? '')
                    ) ||
                    consultorPesquisa[0] ||
                    null
                  }
                  onChange={(value: any) => {
                    const selected = value?.value;
                    setCodVendedor(selected ? Number(selected) : null);
                    setPagina(1);
                  }}
                />
              </div>
            ) : null}

            <div className="filtro-campo">
              <p className="title-input">Operação:</p>
              <Select
                className="inputparceiro"
                placeholder="TODAS"
                isSearchable
                isClearable
                noOptionsMessage={() => 'Nenhuma operação encontrada'}
                options={operacaoPesquisa}
                value={
                  operacaoPesquisa.find(
                    (o) => String(o.value) === String(codOperacao ?? '')
                  ) ||
                  operacaoPesquisa[0] ||
                  null
                }
                onChange={(value: any) => {
                  const selected = value?.value;
                  setCodOperacao(selected ? Number(selected) : null);
                  setPagina(1);
                }}
              />
            </div>

            <div className="filtro-campo">
              <p className="title-input">Pedido:</p>
              <CreatableSelect
                className="inputparceiro"
                placeholder="TODOS"
                isSearchable
                isClearable
                formatCreateLabel={(input) => `Buscar pedido ${input}`}
                noOptionsMessage={() => 'Nenhum pedido encontrado'}
                options={pedidoPesquisa}
                value={pedidoSelecionado}
                onChange={(value: any) => {
                  setNumPedido(String(value?.value || ''));
                  setPagina(1);
                }}
                onCreateOption={(input) => {
                  const valor = input.trim();
                  setNumPedido(valor);
                  setPagina(1);
                }}
              />
            </div>

            <div className="filtro-campo">
              <p className="title-input">Orçamento:</p>
              <CreatableSelect
                className="inputparceiro"
                placeholder="TODOS"
                isSearchable
                isClearable
                formatCreateLabel={(input) => `Buscar orçamento ${input}`}
                noOptionsMessage={() => 'Nenhum orçamento encontrado'}
                options={orcamentoPesquisa}
                value={orcamentoSelecionado}
                onChange={(value: any) => {
                  setNumOrcamento(String(value?.value || ''));
                  setPagina(1);
                }}
                onCreateOption={(input) => {
                  const valor = input.trim();
                  setNumOrcamento(valor);
                  setPagina(1);
                }}
              />
            </div>

          </div>

          <div className="filtros-linha">
            <div className="filtro-campo">
              <p className="title-input">Cliente:</p>
              <Select
                className="inputparceiro"
                placeholder="TODOS"
                isSearchable
                isClearable
                noOptionsMessage={() => 'Nenhum cliente encontrado'}
                options={clientePesquisa}
                value={clienteSelecionado}
                onChange={(value: any) => {
                  setClienteBusca(String(value?.value || ''));
                  setPagina(1);
                }}
              />
            </div>

            <div className="filtro-campo">
              <p className="title-input">Produto:</p>
              <Select
                className="inputparceiro"
                placeholder="TODOS"
                isSearchable
                isClearable
                noOptionsMessage={() => 'Nenhum produto encontrado'}
                options={produtoPesquisa}
                value={produtoSelecionado}
                onChange={(value: any) => {
                  setProdutoBusca(String(value?.value || ''));
                  setPagina(1);
                }}
              />
            </div>

            <div className="filtro-campo">
              <p className="title-input">Grupo de produto:</p>
              <Select
                className="inputparceiro"
                placeholder="TODOS"
                isSearchable
                isClearable
                noOptionsMessage={() => 'Nenhum grupo encontrado'}
                options={grupoPesquisa}
                value={
                  grupoPesquisa.find((o) => String(o.value) === String(codGrupo)) ||
                  grupoPesquisa[0] ||
                  null
                }
                onChange={(value: any) => {
                  setCodGrupo(String(value?.value || ''));
                  setPagina(1);
                }}
              />
            </div>
          </div>

          <div className="filtros-acoes">
            <button
              className="btn btn-outline-secondary btnCoord2"
              onClick={limparFiltros}
            >
              <AiOutlineClear style={{ marginRight: 6 }} />
              Limpar
            </button>
          </div>
        </div>
      ) : null}

      <div className="pedidos-carteira-toolbar">
        <button
          className="buttondropTitle"
          onClick={() => setVisivelFiltros(!visivelFiltros)}
        >
          Filtros{' '}
          {visivelFiltros ? (
            <IoIosArrowUp fontSize={20} />
          ) : (
            <IoIosArrowDown fontSize={20} />
          )}
        </button>
        {dadosCompletos.length > 0 && !carregando ? (
          <SiMicrosoftexcel
            fontSize={35}
            onClick={handleDownloadExcel}
            className="btn-export-carteira"
            title="Exportar para Excel"
          />
        ) : null}
      </div>

      <div className="separador"></div>

      <div className={'table-responsive table-scroll tableCoord'}>
        <div className="table-wrap">
          <Table responsive className="table-global table main-table">
            <thead>
              <tr className="tituloTab">
                <th className="th2">Dias</th>
                <th className="th2">Dt. Entrada</th>
                <th className="th2">Num. Ped.</th>
                <th className="th2">Orçamento</th>
                <th className="th2">UF - Cidade</th>
                <th className="th2">Vendedor</th>
                <th className="th2">Cod. - Cliente</th>
                <th className="th2">Grupo</th>
                <th className="th2">Itens do pedido</th>
                <th style={{ textAlign: 'right' }} className="th2">
                  Qtd. Pedido
                </th>
                <th style={{ textAlign: 'right' }} className="th2">
                  Vlr. do Pedido
                </th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 24 }}>
                    Carregando pedidos em carteira...
                  </td>
                </tr>
              ) : agruparPor === 'produto' && dadosPaginaProduto.length > 0 ? (
                dadosPaginaProduto.map((row, index) => (
                  <tr key={`${row.numPed}-${row.codProd}-${index}`}>
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{row.dias}</td>
                    <td>{formataDataSankhya(row.dtEntrada)}</td>
                    <td>{row.numPed}</td>
                    <td>{row.numOrcamento ?? ''}</td>
                    <td>
                      {row.uf} - {row.cidade}
                    </td>
                    <td>
                      {row.codVend} - {row.vendedor}
                    </td>
                    <td>
                      {row.codCli} - {row.nomeCli}
                    </td>
                    <td>
                      {row.codGrupo} - {row.descGrupo}
                    </td>
                    <td>
                      {row.codProd} - {row.itemPedido}
                    </td>
                    <td style={{ textAlign: 'right' }}>{moeda(row.qtdPedido)}</td>
                    <td style={{ textAlign: 'right' }}>R$ {moeda(row.vlrPedido)}</td>
                  </tr>
                ))
              ) : agruparPor === 'pedido' && dadosPaginaPedido.length > 0 ? (
                dadosPaginaPedido.map((row) => (
                  <tr
                    key={`ped-${row.numPed}`}
                    className="linha-pedido-clicavel"
                    onClick={() => setPedidoDetalhe(row)}
                    title="Clique para ver grupos e produtos do pedido"
                  >
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{row.dias}</td>
                    <td>{formataDataSankhya(row.dtEntrada)}</td>
                    <td style={{ fontWeight: 600, textDecoration: 'underline' }}>{row.numPed}</td>
                    <td>{row.numOrcamento ?? ''}</td>
                    <td>
                      {row.uf} - {row.cidade}
                    </td>
                    <td>
                      {row.codVend} - {row.vendedor}
                    </td>
                    <td>
                      {row.codCli} - {row.nomeCli}
                    </td>
                    <td colSpan={2} style={{ fontStyle: 'italic', color: '#555' }}>
                      {row.qtdItens} produto(s) — clique para detalhar
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      {moeda(row.qtdPedido)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>
                      R$ {moeda(row.vlrPedido)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: 24 }}>
                    Nenhum pedido em carteira encontrado.
                  </td>
                </tr>
              )}
              {!carregando && dadosCompletos.length > 0 ? (
                <tr id="trBody" style={{ fontWeight: 'bold' }}>
                  <td colSpan={9}>TOTAL</td>
                  <td style={{ textAlign: 'right' }}>{moeda(totais.qtd)}</td>
                  <td style={{ textAlign: 'right' }}>R$ {moeda(totais.vlr)}</td>
                </tr>
              ) : null}
            </tbody>
          </Table>
          {totalLinhas > QTDE_PAGINA ? (
            <Paginacao
              total={totalPaginas}
              limit={1}
              paginaAtual={pagina}
              setPagina={setPagina}
            />
          ) : null}
        </div>
      </div>

      <Modal
        className="modal-pedidos-carteira modal-clientes-60d"
        show={pedidoDetalhe != null}
        onHide={() => setPedidoDetalhe(null)}
        backdrop="static"
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <h1 style={{ fontSize: 18, margin: 0 }}>
            Pedido {pedidoDetalhe?.numPed} — Detalhes
          </h1>
        </Modal.Header>
        <Modal.Body>
          {pedidoDetalhe ? (
            <>
              <div style={{ marginBottom: 12, fontSize: 14 }}>
                <strong>Cliente:</strong> {pedidoDetalhe.codCli} - {pedidoDetalhe.nomeCli}
                {' | '}
                <strong>Vendedor:</strong> {pedidoDetalhe.codVend} - {pedidoDetalhe.vendedor}
                {' | '}
                <strong>Dt. Entrada:</strong> {formataDataSankhya(pedidoDetalhe.dtEntrada)}
              </div>
              <div className="table-responsive table-scroll tableCoord">
                <Table responsive className="table-global table main-table">
                  <thead>
                    <tr className="tituloTab">
                      <th className="th2">Grupo</th>
                      <th className="th2">Produto</th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Qtd. Pedido
                      </th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Vlr. do Pedido
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidoDetalhe.itens.map((item, index) => (
                      <tr key={`${item.codProd}-${index}`}>
                        <td>
                          {item.codGrupo} - {item.descGrupo}
                        </td>
                        <td>
                          {item.codProd} - {item.itemPedido}
                        </td>
                        <td style={{ textAlign: 'right' }}>{moeda(item.qtdPedido)}</td>
                        <td style={{ textAlign: 'right' }}>R$ {moeda(item.vlrPedido)}</td>
                      </tr>
                    ))}
                    <tr style={{ fontWeight: 'bold' }}>
                      <td colSpan={2}>TOTAL DO PEDIDO</td>
                      <td style={{ textAlign: 'right' }}>
                        {moeda(totaisDetalhePedido.qtd)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        R$ {moeda(totaisDetalhePedido.vlr)}
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </>
          ) : null}
        </Modal.Body>
      </Modal>

      <div className="separador"></div>
    </div>
    </>
  );
}
