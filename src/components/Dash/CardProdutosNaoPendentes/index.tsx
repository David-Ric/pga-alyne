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
  buildProdutosNaoPendentesSql,
  FiltrosProdutosNaoPendentes,
  RestricaoPerfilProdutosNaoPendentes,
  SQL_LISTA_COORD,
  SQL_LISTA_GRUPOS,
  SQL_LISTA_OPERACOES,
  sqlListaConsultores,
  sqlListaPedidosCancelados,
  sqlListaOrcamentosCancelados,
  sqlListaClientesCancelados,
  sqlListaProdutosCancelados,
} from '../../../functions/produtosNaoPendentesSql';
import { exportarTabelaExcel } from '../../../functions/exportarTabelaExcel';

export interface IProdutoNaoPendenteRow {
  dtNeg: string;
  nunota: number;
  numOrcamento: number | null;
  vendedor: string;
  regional: string;
  cliente: string;
  descrProd: string;
  pendente: string;
  qtdNeg: number;
  qtdEntregue: number;
  vlrUnit: number;
  vlrQtdNeg: number;
  vlrQtdEnt: number;
  vlrNota: number;
}

interface CardProdutosNaoPendentesProps {
  isOnline?: boolean;
  showCoordFilter?: boolean;
  showConsultorFilter?: boolean;
  codGerenteFixo?: number | null;
  codVendedorFixo?: number | null;
  inModal?: boolean;
}

type AgrupamentoProdutosNaoPendentes = 'produto' | 'pedido';

interface IVendaAgrupada {
  dtNeg: string;
  nunota: number;
  numOrcamento: number | null;
  vendedor: string;
  regional: string;
  cliente: string;
  qtdNeg: number;
  qtdEntregue: number;
  vlrQtdNeg: number;
  vlrQtdEnt: number;
  vlrNota: number;
  qtdItens: number;
  itens: IProdutoNaoPendenteRow[];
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

  return raw.split(' ')[0] || raw;
}

function mapRow(row: any): IProdutoNaoPendenteRow {
  return {
    dtNeg: row[0],
    nunota: Number(row[1]) || 0,
    numOrcamento: row[2] != null && row[2] !== '' ? Number(row[2]) : null,
    vendedor: String(row[3] || ''),
    regional: String(row[4] || ''),
    cliente: String(row[5] || ''),
    descrProd: String(row[6] || ''),
    pendente: String(row[7] || ''),
    qtdNeg: Number(row[8]) || 0,
    qtdEntregue: Number(row[9]) || 0,
    vlrUnit: Number(row[10]) || 0,
    vlrQtdNeg: Number(row[11]) || 0,
    vlrQtdEnt: Number(row[12]) || 0,
    vlrNota: Number(row[13]) || 0,
  };
}

function agruparPorVenda(rows: IProdutoNaoPendenteRow[]): IVendaAgrupada[] {
  const map = new Map<number, IVendaAgrupada>();

  rows.forEach((row) => {
    const existente = map.get(row.nunota);
    if (existente) {
      existente.qtdNeg += row.qtdNeg || 0;
      existente.qtdEntregue += row.qtdEntregue || 0;
      existente.vlrQtdNeg += row.vlrQtdNeg || 0;
      existente.vlrQtdEnt += row.vlrQtdEnt || 0;
      existente.qtdItens += 1;
      existente.itens.push(row);
    } else {
      map.set(row.nunota, {
        dtNeg: row.dtNeg,
        nunota: row.nunota,
        numOrcamento: row.numOrcamento,
        vendedor: row.vendedor,
        regional: row.regional,
        cliente: row.cliente,
        qtdNeg: row.qtdNeg || 0,
        qtdEntregue: row.qtdEntregue || 0,
        vlrQtdNeg: row.vlrQtdNeg || 0,
        vlrQtdEnt: row.vlrQtdEnt || 0,
        vlrNota: row.vlrNota || 0,
        qtdItens: 1,
        itens: [row],
      });
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    const dtA = String(a.dtNeg || '');
    const dtB = String(b.dtNeg || '');
    if (dtB !== dtA) return dtB.localeCompare(dtA);
    return b.nunota - a.nunota;
  });
}

export default function CardProdutosNaoPendentes({
  isOnline = true,
  showCoordFilter = false,
  showConsultorFilter = false,
  codGerenteFixo = null,
  codVendedorFixo = null,
  inModal = false,
}: CardProdutosNaoPendentesProps) {
  const [visivelFiltros, setVisivelFiltros] = useState(inModal);
  const [carregando, setCarregando] = useState(false);
  const [carregandoInicial, setCarregandoInicial] = useState(inModal);
  const [dadosCompletos, setDadosCompletos] = useState<IProdutoNaoPendenteRow[]>([]);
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
  const [clienteBusca, setClienteBusca] = useState('');
  const [codOperacao, setCodOperacao] = useState<number | null>(null);
  const [numPedido, setNumPedido] = useState('');
  const [numOrcamento, setNumOrcamento] = useState('');
  const [produtoBusca, setProdutoBusca] = useState('');
  const [codGrupo, setCodGrupo] = useState('');
  const [dataEntradaInicio, setDataEntradaInicio] = useState(PERIODO_PADRAO.inicio);
  const [dataEntradaFim, setDataEntradaFim] = useState(PERIODO_PADRAO.fim);
  const [agruparPor, setAgruparPor] = useState<AgrupamentoProdutosNaoPendentes>('pedido');
  const [vendaDetalhe, setVendaDetalhe] = useState<IVendaAgrupada | null>(null);
  const buscaInicialFeita = useRef(false);

  const restricao: RestricaoPerfilProdutosNaoPendentes = useMemo(
    () => ({
      codGerenteFixo,
      codVendedorFixo,
    }),
    [codGerenteFixo, codVendedorFixo]
  );

  const dadosVendaAgrupados = useMemo(
    () => agruparPorVenda(dadosCompletos),
    [dadosCompletos]
  );

  const totalLinhas =
    agruparPor === 'produto' ? dadosCompletos.length : dadosVendaAgrupados.length;

  const totalPaginas = Math.max(1, Math.ceil(totalLinhas / QTDE_PAGINA));

  const dadosPaginaProduto = dadosCompletos.slice(
    (pagina - 1) * QTDE_PAGINA,
    pagina * QTDE_PAGINA
  );

  const dadosPaginaVenda = dadosVendaAgrupados.slice(
    (pagina - 1) * QTDE_PAGINA,
    pagina * QTDE_PAGINA
  );

  const totaisDetalheVenda = useMemo(() => {
    if (!vendaDetalhe) {
      return { qtdNeg: 0, qtdEntregue: 0, vlrQtdNeg: 0, vlrQtdEnt: 0 };
    }
    return vendaDetalhe.itens.reduce(
      (acc, item) => ({
        qtdNeg: acc.qtdNeg + (item.qtdNeg || 0),
        qtdEntregue: acc.qtdEntregue + (item.qtdEntregue || 0),
        vlrQtdNeg: acc.vlrQtdNeg + (item.vlrQtdNeg || 0),
        vlrQtdEnt: acc.vlrQtdEnt + (item.vlrQtdEnt || 0),
      }),
      { qtdNeg: 0, qtdEntregue: 0, vlrQtdNeg: 0, vlrQtdEnt: 0 }
    );
  }, [vendaDetalhe]);

  const totais = useMemo(
    () =>
      dadosCompletos.reduce(
        (acc, row) => ({
          qtdNeg: acc.qtdNeg + (row.qtdNeg || 0),
          qtdEntregue: acc.qtdEntregue + (row.qtdEntregue || 0),
          vlrQtdNeg: acc.vlrQtdNeg + (row.vlrQtdNeg || 0),
          vlrQtdEnt: acc.vlrQtdEnt + (row.vlrQtdEnt || 0),
        }),
        { qtdNeg: 0, qtdEntregue: 0, vlrQtdNeg: 0, vlrQtdEnt: 0 }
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

      await carregarFiltrosDependentes(
        codGerente,
        codVendedor,
        dataEntradaInicio,
        dataEntradaFim
      );
    } catch (error) {
      console.log('erro ao carregar filtros itens cancelados', error);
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

  async function carregarPedidos(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlPed = sqlListaPedidosCancelados(
        restricao,
        gerente,
        vendedor,
        dtInicio,
        dtFim
      );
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
      const sqlOrc = sqlListaOrcamentosCancelados(
        restricao,
        gerente,
        vendedor,
        dtInicio,
        dtFim
      );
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

  async function carregarClientes(
    gerente: number | null = codGerente,
    vendedor: number | null = codVendedor,
    dtInicio: string = dataEntradaInicio,
    dtFim: string = dataEntradaFim
  ) {
    try {
      const sqlCli = sqlListaClientesCancelados(
        restricao,
        gerente,
        vendedor,
        dtInicio,
        dtFim
      );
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
      const sqlProd = sqlListaProdutosCancelados(
        restricao,
        gerente,
        vendedor,
        dtInicio,
        dtFim
      );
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

    const filtros: FiltrosProdutosNaoPendentes = {
      codGerente,
      codVendedor,
      clienteBusca,
      codOperacao,
      numPedido,
      numOrcamento,
      produtoBusca,
      codGrupo,
      dataEntradaInicio,
      dataEntradaFim,
    };

    const sql = buildProdutosNaoPendentesSql(filtros, restricao);

    try {
      const response = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sql)}`
      );
      const rows = response.data?.responseBody?.rows || [];
      setDadosCompletos(rows.map((row: any) => mapRow(row)));
    } catch (error) {
      console.log('erro itens cancelados', error);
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
    setVendaDetalhe(null);
    setPagina(1);
  }

  async function handleDownloadExcel() {
    if (!dadosCompletos.length) return;

    if (agruparPor === 'produto') {
      const headers = [
        'Dt. Negociação',
        'Pedido',
        'Orçamento',
        'Vendedor',
        'Regional',
        'Cliente',
        'Produto',
        'Pendente',
        'Quant.',
        'Quant. entregue',
        'Valor unitário',
        'Valor qtd. negociada',
        'Valor qtd. entregue',
        'Valor da nota',
      ];
      const rows = dadosCompletos.map((row) => [
        formataDataSankhya(row.dtNeg),
        row.nunota,
        row.numOrcamento ?? '',
        row.vendedor,
        row.regional,
        row.cliente,
        row.descrProd,
        row.pendente,
        moeda(row.qtdNeg),
        moeda(row.qtdEntregue),
        moeda(row.vlrUnit),
        moeda(row.vlrQtdNeg),
        moeda(row.vlrQtdEnt),
        moeda(row.vlrNota),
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
        moeda(totais.qtdNeg),
        moeda(totais.qtdEntregue),
        '',
        moeda(totais.vlrQtdNeg),
        moeda(totais.vlrQtdEnt),
        '',
      ]);
      await exportarTabelaExcel(
        headers,
        rows,
        'itens-cancelados.xlsx',
        [8, 9, 10, 11, 12, 13]
      );
      return;
    }

    const headers = [
      'Dt. Negociação',
      'Pedido',
      'Orçamento',
      'Vendedor',
      'Regional',
      'Cliente',
      'Qtd. itens',
      'Quant.',
      'Quant. entregue',
      'Valor qtd. negociada',
      'Valor qtd. entregue',
      'Valor da nota',
    ];
    const rows = dadosVendaAgrupados.map((row) => [
      formataDataSankhya(row.dtNeg),
      row.nunota,
      row.numOrcamento ?? '',
      row.vendedor,
      row.regional,
      row.cliente,
      row.qtdItens,
      moeda(row.qtdNeg),
      moeda(row.qtdEntregue),
      moeda(row.vlrQtdNeg),
      moeda(row.vlrQtdEnt),
      moeda(row.vlrNota),
    ]);
    rows.push([
      '',
      '',
      '',
      '',
      '',
      'TOTAL',
      '',
      moeda(totais.qtdNeg),
      moeda(totais.qtdEntregue),
      moeda(totais.vlrQtdNeg),
      moeda(totais.vlrQtdEnt),
      '',
    ]);
    await exportarTabelaExcel(
      headers,
      rows,
      'itens-cancelados.xlsx',
      [6, 7, 8, 9, 10, 11]
    );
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
    carregarFiltrosDependentes(
      codGerente,
      codVendedor,
      dataEntradaInicio,
      dataEntradaFim
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataEntradaInicio, dataEntradaFim]);

  useEffect(() => {
    if (codGerenteFixo != null) return;
    if (!showConsultorFilter) return;
    carregarConsultores(codGerente);
    carregarFiltrosDependentes(
      codGerente,
      codVendedorFixo,
      dataEntradaInicio,
      dataEntradaFim
    );
    if (codVendedorFixo == null) setCodVendedor(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codGerente]);

  useEffect(() => {
    if (codVendedorFixo != null) return;
    carregarFiltrosDependentes(
      codGerente,
      codVendedor,
      dataEntradaInicio,
      dataEntradaFim
    );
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
        style={
          exibirOverlayLoading
            ? { visibility: 'hidden', minHeight: 200 }
            : undefined
        }
      >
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
                      setVendaDetalhe(null);
                      setPagina(1);
                    }}
                  >
                    <input
                      type="radio"
                      name="agruparProdutosNaoPendentes"
                      checked={agruparPor === 'pedido'}
                      onChange={() => {
                        setAgruparPor('pedido');
                        setVendaDetalhe(null);
                        setPagina(1);
                      }}
                    />
                    <p style={{ marginLeft: 8, marginBottom: 0 }}>Pedido</p>
                  </div>
                  <div
                    className="divradio"
                    onClick={() => {
                      setAgruparPor('produto');
                      setVendaDetalhe(null);
                      setPagina(1);
                    }}
                  >
                    <input
                      type="radio"
                      name="agruparProdutosNaoPendentes"
                      checked={agruparPor === 'produto'}
                      onChange={() => {
                        setAgruparPor('produto');
                        setVendaDetalhe(null);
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

        <div className="table-responsive table-scroll tableCoord">
          <div className="table-wrap">
            <Table responsive className="table-global table main-table">
              <thead>
                <tr className="tituloTab">
                  <th className="th2">Dt. Negociação</th>
                  <th className="th2">Pedido</th>
                  <th className="th2">Orçamento</th>
                  <th className="th2">Vendedor</th>
                  <th className="th2">Regional</th>
                  <th className="th2">Cliente</th>
                  <th className="th2">Produto</th>
                  <th className="th2">Pendente</th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Quant.
                  </th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Quant. entregue
                  </th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Valor unitário
                  </th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Valor qtd. negociada
                  </th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Valor qtd. entregue
                  </th>
                  <th style={{ textAlign: 'right' }} className="th2">
                    Valor da nota
                  </th>
                </tr>
              </thead>
              <tbody>
                {carregando ? (
                  <tr>
                    <td colSpan={14} style={{ textAlign: 'center', padding: 24 }}>
                      Carregando itens cancelados...
                    </td>
                  </tr>
                ) : agruparPor === 'produto' && dadosPaginaProduto.length > 0 ? (
                  dadosPaginaProduto.map((row, index) => (
                    <tr key={`${row.nunota}-${index}`}>
                      <td>{formataDataSankhya(row.dtNeg)}</td>
                      <td>{row.nunota}</td>
                      <td>{row.numOrcamento ?? ''}</td>
                      <td>{row.vendedor}</td>
                      <td>{row.regional}</td>
                      <td>{row.cliente}</td>
                      <td>{row.descrProd}</td>
                      <td>{row.pendente}</td>
                      <td style={{ textAlign: 'right' }}>{moeda(row.qtdNeg)}</td>
                      <td style={{ textAlign: 'right' }}>{moeda(row.qtdEntregue)}</td>
                      <td style={{ textAlign: 'right' }}>R$ {moeda(row.vlrUnit)}</td>
                      <td style={{ textAlign: 'right' }}>R$ {moeda(row.vlrQtdNeg)}</td>
                      <td style={{ textAlign: 'right' }}>R$ {moeda(row.vlrQtdEnt)}</td>
                      <td style={{ textAlign: 'right' }}>R$ {moeda(row.vlrNota)}</td>
                    </tr>
                  ))
                ) : agruparPor === 'pedido' && dadosPaginaVenda.length > 0 ? (
                  dadosPaginaVenda.map((row) => (
                    <tr
                      key={`venda-${row.nunota}`}
                      className="linha-pedido-clicavel"
                      onClick={() => setVendaDetalhe(row)}
                      title="Clique para ver produtos da venda"
                    >
                      <td>{formataDataSankhya(row.dtNeg)}</td>
                      <td style={{ fontWeight: 600, textDecoration: 'underline' }}>
                        {row.nunota}
                      </td>
                      <td>{row.numOrcamento ?? ''}</td>
                      <td>{row.vendedor}</td>
                      <td>{row.regional}</td>
                      <td>{row.cliente}</td>
                      <td colSpan={2} style={{ fontStyle: 'italic', color: '#555' }}>
                        {row.qtdItens} produto(s) — clique para detalhar
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {moeda(row.qtdNeg)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {moeda(row.qtdEntregue)}
                      </td>
                      <td></td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        R$ {moeda(row.vlrQtdNeg)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        R$ {moeda(row.vlrQtdEnt)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        R$ {moeda(row.vlrNota)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={14} style={{ textAlign: 'center', padding: 24 }}>
                      Nenhum item cancelado encontrado.
                    </td>
                  </tr>
                )}
                {!carregando && dadosCompletos.length > 0 ? (
                  <tr id="trBody" style={{ fontWeight: 'bold' }}>
                    <td colSpan={8}>TOTAL</td>
                    <td style={{ textAlign: 'right' }}>{moeda(totais.qtdNeg)}</td>
                    <td style={{ textAlign: 'right' }}>{moeda(totais.qtdEntregue)}</td>
                    <td></td>
                    <td style={{ textAlign: 'right' }}>R$ {moeda(totais.vlrQtdNeg)}</td>
                    <td style={{ textAlign: 'right' }}>R$ {moeda(totais.vlrQtdEnt)}</td>
                    <td></td>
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
      </div>

      <Modal
        className="modal-pedidos-carteira modal-clientes-60d"
        show={vendaDetalhe != null}
        onHide={() => setVendaDetalhe(null)}
        backdrop="static"
        centered
        size="lg"
      >
        <Modal.Header closeButton>
          <h1 style={{ fontSize: 18, margin: 0 }}>
            Venda {vendaDetalhe?.nunota} — Detalhes
          </h1>
        </Modal.Header>
        <Modal.Body>
          {vendaDetalhe ? (
            <>
              <div style={{ marginBottom: 12, fontSize: 14 }}>
                <strong>Cliente:</strong> {vendaDetalhe.cliente}
                {' | '}
                <strong>Vendedor:</strong> {vendaDetalhe.vendedor}
                {' | '}
                <strong>Regional:</strong> {vendaDetalhe.regional}
                {' | '}
                <strong>Dt. Negociação:</strong> {formataDataSankhya(vendaDetalhe.dtNeg)}
              </div>
              <div className="table-responsive table-scroll tableCoord">
                <Table responsive className="table-global table main-table">
                  <thead>
                    <tr className="tituloTab">
                      <th className="th2">Produto</th>
                      <th className="th2">Pendente</th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Quant.
                      </th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Quant. entregue
                      </th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Valor unitário
                      </th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Valor qtd. negociada
                      </th>
                      <th style={{ textAlign: 'right' }} className="th2">
                        Valor qtd. entregue
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendaDetalhe.itens.map((item, index) => (
                      <tr key={`${item.descrProd}-${index}`}>
                        <td>{item.descrProd}</td>
                        <td>{item.pendente}</td>
                        <td style={{ textAlign: 'right' }}>{moeda(item.qtdNeg)}</td>
                        <td style={{ textAlign: 'right' }}>{moeda(item.qtdEntregue)}</td>
                        <td style={{ textAlign: 'right' }}>R$ {moeda(item.vlrUnit)}</td>
                        <td style={{ textAlign: 'right' }}>R$ {moeda(item.vlrQtdNeg)}</td>
                        <td style={{ textAlign: 'right' }}>R$ {moeda(item.vlrQtdEnt)}</td>
                      </tr>
                    ))}
                    <tr style={{ fontWeight: 'bold' }}>
                      <td colSpan={2}>TOTAL DA VENDA</td>
                      <td style={{ textAlign: 'right' }}>{moeda(totaisDetalheVenda.qtdNeg)}</td>
                      <td style={{ textAlign: 'right' }}>
                        {moeda(totaisDetalheVenda.qtdEntregue)}
                      </td>
                      <td></td>
                      <td style={{ textAlign: 'right' }}>
                        R$ {moeda(totaisDetalheVenda.vlrQtdNeg)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        R$ {moeda(totaisDetalheVenda.vlrQtdEnt)}
                      </td>
                    </tr>
                  </tbody>
                </Table>
              </div>
            </>
          ) : null}
        </Modal.Body>
      </Modal>
    </>
  );
}
