import React, { useEffect, useMemo, useRef, useState } from 'react';
import Table from 'react-bootstrap/Table';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Select from 'react-select';
import { IoIosArrowDown, IoIosArrowUp } from 'react-icons/io';
import { AiOutlineClear } from 'react-icons/ai';
import { SiMicrosoftexcel } from 'react-icons/si';
import api from '../../../services/api';
import logoAlyne from '../../../assets/logo-dark.png';
import { moeda } from '../../../Masks/Masks';
import Paginacao from '../../Paginacao/index';
import { iDataSelect } from '../../../@types';
import {
  buildVendasLancamentosSql,
  labelsMesesAnoAtual,
  LISTA_UF,
  RestricaoPerfilVendasLancamentos,
  SQL_LISTA_COORD,
} from '../../../functions/vendasLancamentosSql';
import { exportarTabelaExcel } from '../../../functions/exportarTabelaExcel';

export interface IVendaLancamentoRow {
  ufCli: string;
  codSup: number;
  nomeSup: string;
  nomeVend: string;
  codParc: number;
  nomeCli: string;
  codProd: string;
  descProd: string;
  meses: number[];
  total: number;
}

interface CardVendasLancamentosProps {
  isOnline?: boolean;
  showCoordFilter?: boolean;
  codGerenteFixo?: number | null;
  codVendedorFixo?: number | null;
  inModal?: boolean;
}

const QTDE_PAGINA = 15;
const LABELS_MESES = labelsMesesAnoAtual();

function mapRow(row: any[]): IVendaLancamentoRow {
  const meses: number[] = [];
  for (let i = 8; i <= 19; i += 1) {
    meses.push(Number(row[i] || 0));
  }
  return {
    ufCli: String(row[0] || ''),
    codSup: Number(row[1] || 0),
    nomeSup: String(row[2] || ''),
    nomeVend: String(row[3] || ''),
    codParc: Number(row[4] || 0),
    nomeCli: String(row[5] || ''),
    codProd: String(row[6] || ''),
    descProd: String(row[7] || ''),
    meses,
    total: Number(row[20] || 0),
  };
}

function filtrarLinhas(
  linhas: IVendaLancamentoRow[],
  uf: string,
  codGerente: number | null,
  codCliente: string,
  codProduto: string
): IVendaLancamentoRow[] {
  return linhas.filter((row) => {
    if (uf.trim() && row.ufCli !== uf.trim()) return false;
    if (codGerente != null && !Number.isNaN(codGerente) && row.codSup !== codGerente) {
      return false;
    }
    if (codCliente.trim() && String(row.codParc) !== String(codCliente).trim()) {
      return false;
    }
    if (codProduto.trim() && row.codProd !== codProduto.trim()) return false;
    return true;
  });
}

function montarOpcoesCoord(
  linhas: IVendaLancamentoRow[],
  coordCadastro: iDataSelect[]
): iDataSelect[] {
  const map = new Map<number, string>();
  coordCadastro.forEach((opt) => {
    const cod = Number(opt.value);
    if (!Number.isNaN(cod) && cod > 0) {
      map.set(cod, String(opt.label).replace(/^\d+\s*-\s*/, ''));
    }
  });
  linhas.forEach((row) => {
    if (row.codSup) map.set(row.codSup, row.nomeSup);
  });
  const options: iDataSelect[] = [{ value: '', label: 'TODOS' }];
  Array.from(map.entries())
    .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
    .forEach(([cod, nome]) => {
      options.push({ value: String(cod), label: `${cod} - ${nome}` });
    });
  return options;
}

function montarOpcoesCliente(linhas: IVendaLancamentoRow[]): iDataSelect[] {
  const map = new Map<number, string>();
  linhas.forEach((row) => {
    if (row.codParc) map.set(row.codParc, row.nomeCli);
  });
  const options: iDataSelect[] = [{ value: '', label: 'TODOS' }];
  Array.from(map.entries())
    .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
    .forEach(([cod, nome]) => {
      options.push({ value: String(cod), label: `${cod} - ${nome}` });
    });
  return options;
}

function montarOpcoesProduto(linhas: IVendaLancamentoRow[]): iDataSelect[] {
  const map = new Map<string, string>();
  linhas.forEach((row) => {
    if (row.codProd) map.set(row.codProd, row.descProd);
  });
  const options: iDataSelect[] = [{ value: '', label: 'TODOS' }];
  Array.from(map.entries())
    .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
    .forEach(([cod, nome]) => {
      options.push({ value: cod, label: `${cod} - ${nome}` });
    });
  return options;
}

export default function CardVendasLancamentos({
  isOnline = true,
  showCoordFilter = false,
  codGerenteFixo = null,
  codVendedorFixo = null,
  inModal = false,
}: CardVendasLancamentosProps) {
  const [visivelFiltros, setVisivelFiltros] = useState(inModal);
  const [carregandoInicial, setCarregandoInicial] = useState(inModal);
  const [dadosBrutos, setDadosBrutos] = useState<IVendaLancamentoRow[]>([]);
  const [coordCadastro, setCoordCadastro] = useState<iDataSelect[]>([]);
  const [pagina, setPagina] = useState(1);

  const [uf, setUf] = useState('');
  const [codGerente, setCodGerente] = useState<number | null>(
    codGerenteFixo ?? null
  );
  const [codCliente, setCodCliente] = useState('');
  const [codProduto, setCodProduto] = useState('');

  const buscaInicialFeita = useRef(false);

  const restricao: RestricaoPerfilVendasLancamentos = useMemo(
    () => ({
      codGerenteFixo,
      codVendedorFixo,
    }),
    [codGerenteFixo, codVendedorFixo]
  );

  const coordPesquisa = useMemo(
    () => montarOpcoesCoord(dadosBrutos, coordCadastro),
    [dadosBrutos, coordCadastro]
  );

  const clientePesquisa = useMemo(
    () => montarOpcoesCliente(dadosBrutos),
    [dadosBrutos]
  );

  const produtoPesquisa = useMemo(
    () => montarOpcoesProduto(dadosBrutos),
    [dadosBrutos]
  );

  const dadosFiltrados = useMemo(
    () => filtrarLinhas(dadosBrutos, uf, codGerente, codCliente, codProduto),
    [dadosBrutos, uf, codGerente, codCliente, codProduto]
  );

  const totalLinhas = dadosFiltrados.length;
  const totalPaginas = Math.max(1, Math.ceil(totalLinhas / QTDE_PAGINA));
  const dadosPagina = dadosFiltrados.slice(
    (pagina - 1) * QTDE_PAGINA,
    pagina * QTDE_PAGINA
  );

  const totaisMeses = useMemo(() => {
    const meses = Array(12).fill(0);
    let total = 0;
    dadosFiltrados.forEach((row) => {
      row.meses.forEach((valor, idx) => {
        meses[idx] += valor || 0;
      });
      total += row.total || 0;
    });
    return { meses, total };
  }, [dadosFiltrados]);

  async function carregarCoordCadastro(): Promise<iDataSelect[]> {
    if (!showCoordFilter) return [];
    try {
      const respCoord = await api.post(
        `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(SQL_LISTA_COORD)}`
      );
      const rowsCoord = respCoord.data?.responseBody?.rows || [];
      return rowsCoord.map((curr: any) => ({
        value: String(curr[0]),
        label: `${curr[0]} - ${curr[1]}`,
      }));
    } catch (error) {
      console.log('erro ao carregar coord v. lançamentos', error);
      return [];
    }
  }

  async function carregarDadosIniciais(): Promise<IVendaLancamentoRow[]> {
    if (!isOnline) return [];

    const sql = buildVendasLancamentosSql(
      {
        uf: '',
        codGerente: null,
        codCliente: '',
        codProduto: '',
      },
      restricao
    );

    const response = await api.post(
      `/api/Sankhya/DadosDashSankhya?sql=${encodeURIComponent(sql)}`
    );
    const rows = response.data?.responseBody?.rows;
    if (!Array.isArray(rows)) {
      console.log('resposta inválida v. lançamentos', response.data);
      return [];
    }
    return rows.map((row: any) => mapRow(row));
  }

  function limparFiltros() {
    setUf('');
    if (codGerenteFixo == null) setCodGerente(null);
    setCodCliente('');
    setCodProduto('');
    setPagina(1);
  }

  async function handleDownloadExcel() {
    if (!dadosFiltrados.length) return;

    const headers = [
      'UF',
      'Coordenador',
      'Vendedor',
      'Cliente',
      'Cod. Produto',
      'Produto',
      ...LABELS_MESES,
      'Total',
    ];

    const rows = dadosFiltrados.map((row) => [
      row.ufCli,
      row.nomeSup,
      row.nomeVend,
      row.nomeCli,
      row.codProd,
      row.descProd,
      ...row.meses.map((v) => moeda(v)),
      moeda(row.total),
    ]);

    rows.push([
      '',
      '',
      '',
      '',
      '',
      'TOTAL',
      ...totaisMeses.meses.map((v) => moeda(v)),
      moeda(totaisMeses.total),
    ]);

    await exportarTabelaExcel(
      headers,
      rows,
      'vendas-lancamentos.xlsx',
      Array.from({ length: 18 }, (_, i) => i).slice(6)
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
        const [coords, dados] = await Promise.all([
          carregarCoordCadastro(),
          carregarDadosIniciais(),
        ]);
        if (!ativo) return;
        setCoordCadastro(coords);
        setDadosBrutos(dados);
        buscaInicialFeita.current = true;
      } catch (error) {
        console.log('erro ao iniciar v. lançamentos', error);
        if (ativo) {
          setDadosBrutos([]);
          setCoordCadastro([]);
        }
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
    setPagina(1);
  }, [uf, codGerente, codCliente, codProduto]);

  const clienteSelecionado = codCliente
    ? clientePesquisa.find((o) => String(o.value) === String(codCliente)) || {
        value: codCliente,
        label: codCliente,
      }
    : clientePesquisa[0] || null;

  const produtoSelecionado = codProduto
    ? produtoPesquisa.find((o) => String(o.value) === String(codProduto)) || {
        value: codProduto,
        label: codProduto,
      }
    : produtoPesquisa[0] || null;

  const exibirOverlayLoading = inModal && carregandoInicial;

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
                <p className="title-input">UF:</p>
                <Select
                  className="inputparceiro"
                  placeholder="TODAS"
                  isSearchable
                  isClearable
                  options={LISTA_UF}
                  value={
                    LISTA_UF.find((o) => String(o.value) === String(uf)) ||
                    LISTA_UF[0] ||
                    null
                  }
                  onChange={(value: any) => {
                    setUf(String(value?.value || ''));
                  }}
                />
              </div>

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
                    }}
                  />
                </div>
              ) : null}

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
                    setCodCliente(String(value?.value || ''));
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
                    setCodProduto(String(value?.value || ''));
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
          {dadosFiltrados.length > 0 ? (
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
                  <th className="th2">UF</th>
                  <th className="th2">Coordenador</th>
                  <th className="th2">Vendedor</th>
                  <th className="th2">Cliente</th>
                  <th className="th2">Cod. Prod.</th>
                  <th className="th2">Produto</th>
                  {LABELS_MESES.map((label) => (
                    <th key={label} style={{ textAlign: 'right' }} className="th2">
                      {label}
                    </th>
                  ))}
                  <th style={{ textAlign: 'right' }} className="th2">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {dadosPagina.length > 0 ? (
                  dadosPagina.map((row, index) => (
                    <tr key={`${row.codProd}-${row.codParc}-${index}`}>
                      <td>{row.ufCli}</td>
                      <td>{row.nomeSup}</td>
                      <td>{row.nomeVend}</td>
                      <td>{row.nomeCli}</td>
                      <td>{row.codProd}</td>
                      <td>{row.descProd}</td>
                      {row.meses.map((valor, idx) => (
                        <td key={`m-${idx}`} style={{ textAlign: 'right' }}>
                          {valor ? `R$ ${moeda(valor)}` : '-'}
                        </td>
                      ))}
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        R$ {moeda(row.total)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={19} style={{ textAlign: 'center', padding: 24 }}>
                      {buscaInicialFeita.current
                        ? 'Nenhum lançamento encontrado.'
                        : 'Carregando lançamentos...'}
                    </td>
                  </tr>
                )}
                {dadosFiltrados.length > 0 ? (
                  <tr id="trBody" style={{ fontWeight: 'bold' }}>
                    <td colSpan={6}>TOTAL</td>
                    {totaisMeses.meses.map((valor, idx) => (
                      <td key={`t-${idx}`} style={{ textAlign: 'right' }}>
                        R$ {moeda(valor)}
                      </td>
                    ))}
                    <td style={{ textAlign: 'right' }}>R$ {moeda(totaisMeses.total)}</td>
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
    </>
  );
}
