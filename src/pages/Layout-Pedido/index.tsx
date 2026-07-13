import React, { useEffect, useState } from 'react';
import '../Grupo-Produto/CadastroGrupoProd.scss';
import '../../styles/global.scss';
import SideNavBar from '../../components/Navbar/SideNavBar';
import NavbarDashHeader from '../../components/Navbar/NavbarDashHeader/index';
import Footer from '../../components/Footer/Footer';
import FooterMobile from '../../components/Footer/FooterMobile';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import OverlayTrigger from 'react-bootstrap/esm/OverlayTrigger';
import { Tooltip } from 'react-bootstrap';
import { HiOutlinePencilSquare } from 'react-icons/hi2';
import { RiDeleteBin5Line } from 'react-icons/ri';
import { TfiNewWindow } from 'react-icons/tfi';
import { AiOutlineClear } from 'react-icons/ai';
import { FaSearchPlus } from 'react-icons/fa';
import Select from 'react-select';
import Paginacao from '../../components/Paginacao/index';
import Alert from '../../components/Alert';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { iDadosUsuario } from '../../@types';
import logoAlyne from '../../assets/logo-dark.png';
import ProgressBar from 'react-bootstrap/ProgressBar';

interface ILayoutColuna {
  id?: number;
  nomeColuna: string;
  ligacao: string;
}

interface ILayoutParceiro {
  id?: number;
  parceiroId: number;
  parceiroNome?: string;
  parceiroCnpj?: string;
}

interface ILayoutPedido {
  id: number;
  nome: string;
  titulo: string;
  codVend: number;
  ativo: string;
  modeloPadrao?: boolean;
  parceiros: ILayoutParceiro[];
  colunas: ILayoutColuna[];
}

interface IParceiroOption {
  value: number;
  label: string;
  nome: string;
  cnpj: string;
  codParceiro: number;
}

const LIGACOES_CODIGO = [
  { value: 'CODBARRAS', label: 'CODBARRAS' },
  { value: 'CODPROD', label: 'CODPROD' },
  { value: 'DESCRPROD', label: 'DESCRPROD' },
];

const LIGACOES_QUANT = [
  { value: 'QUANT_UN', label: 'QUANT. UN' },
  { value: 'QUANT_UN2', label: 'Quant. CX' },
];

const COLUNAS_PADRAO: ILayoutColuna[] = [
  { nomeColuna: '', ligacao: 'CODPROD' },
  { nomeColuna: '', ligacao: 'QUANT_UN' },
];

const SELECT_MENU_PORTAL_STYLES = {
  menuPortal: (base: Record<string, unknown>) => ({
    ...base,
    zIndex: 9999,
  }),
};

function normalizarColunasForm(itemColunas: ILayoutColuna[] = []): ILayoutColuna[] {
  const cod = itemColunas.find(
    (c) =>
      c.ligacao === 'CODPROD' ||
      c.ligacao === 'CODBARRAS' ||
      c.ligacao === 'DESCRPROD'
  );
  const quant = itemColunas.find(
    (c) => c.ligacao === 'QUANT_UN' || c.ligacao === 'QUANT_UN2'
  );
  return [
    {
      id: cod?.id,
      nomeColuna: cod?.nomeColuna || '',
      ligacao: cod?.ligacao || 'CODPROD',
    },
    {
      id: quant?.id,
      nomeColuna: quant?.nomeColuna || '',
      ligacao: quant?.ligacao || 'QUANT_UN',
    },
  ];
}

const LIGACAO_LABEL: Record<string, string> = {
  CODBARRAS: 'CODBARRAS',
  CODPROD: 'CODPROD',
  DESCRPROD: 'DESCRPROD',
  QUANT_UN: 'QUANT. UN',
  QUANT_UN2: 'Quant. CX',
};

const FORMATOS_IMPORTACAO =
  'Importação aceita apenas Excel (.xlsx ou .xls). Os nomes das colunas abaixo devem ser iguais aos do arquivo (maiúsculas ou minúsculas). CODPROD aceita o código completo (ex.: 1206789) ou os últimos 4, 6 ou 8 dígitos (ex.: 6789). DESCRPROD busca por LIKE na descrição (TGFPRO) e escolhe o produto com a descrição mais longa correspondente.';

function resumoParceiros(parceiros: ILayoutParceiro[] = []) {
  if (!parceiros.length) return '-';
  const nomes = parceiros
    .map((p) => p.parceiroNome || String(p.parceiroId))
    .slice(0, 3);
  const extra = parceiros.length > 3 ? ` +${parceiros.length - 3}` : '';
  return nomes.join(', ') + extra;
}

function resumoColunas(colunas: ILayoutColuna[] = []) {
  if (!colunas.length) return '-';
  return colunas
    .map((c) => `${c.nomeColuna} (${LIGACAO_LABEL[c.ligacao] || c.ligacao})`)
    .join(' | ');
}

export default function CadastroLayoutPedidos() {
  const history = useNavigate();
  const usuariolog: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );
  const codVend = Number(usuariolog.username || 0);

  const [layouts, setLayouts] = useState<ILayoutPedido[]>([]);
  const [totalRegistros, setTotalRegistros] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [qtdePagina] = useState(20);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sucess, setSucess] = useState(0);
  const [layoutSelecionadoId, setLayoutSelecionadoId] = useState(0);

  const [show, setShow] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showMensageDelete, setShowMensageDelete] = useState(false);
  const [showMensage, setShowMensage] = useState(false);
  const [msgErro, setMsgErro] = useState('');
  const [alertErroMensage, setAlertErroMensage] = useState(false);
  const [alertSucesso, setAlertSucesso] = useState(false);

  const [layoutId, setLayoutId] = useState(0);
  const [nome, setNome] = useState('');
  const [ativo, setAtivo] = useState('S');
  const [modeloPadrao, setModeloPadrao] = useState(false);
  const [colunas, setColunas] = useState<ILayoutColuna[]>(COLUNAS_PADRAO);
  const [parceirosSelecionados, setParceirosSelecionados] = useState<
    IParceiroOption[]
  >([]);
  const [parceirosDisponiveis, setParceirosDisponiveis] = useState<
    IParceiroOption[]
  >([]);

  const totalPaginas = Math.max(1, Math.ceil(totalRegistros / qtdePagina));

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!usuariolog.token) history('/');
  }, []);

  useEffect(() => {
    carregarLayouts();
  }, [pagina]);

  useEffect(() => {
    carregarParceiros();
  }, []);

  async function carregarParceiros() {
    try {
      const resp = await api.get(
        `/api/Parceiro/filter/Vendedor?codVendedor=${codVend}&pagina=1&totalpagina=9999`
      );
      const lista = (resp.data?.data || []).filter(
        (p: any) =>
          String(p?.vendedorId ?? p?.VendedorId ?? '') === String(codVend) &&
          String(p?.status ?? p?.Status ?? '').trim().toUpperCase() === 'S'
      );
      setParceirosDisponiveis(
        lista.map((p: any) => ({
          value: p.id,
          codParceiro: p.codParceiro ?? p.id,
          nome: p.nome || '',
          cnpj: p.cnpj_Cpf || p.cnpj || '',
          label: `${p.codParceiro ?? p.id} - ${p.nome} - CNPJ: ${p.cnpj_Cpf || ''}`,
        }))
      );
    } catch {
      setParceirosDisponiveis([]);
    }
  }

  async function carregarLayouts(comFiltro = filter, termo = search) {
    setLoading(true);
    setSucess(30);
    try {
      const params = new URLSearchParams({
        codVend: String(codVend),
        pagina: String(pagina),
        totalpagina: String(qtdePagina),
      });
      if (comFiltro && termo.trim()) {
        params.set('filtro', termo.trim());
      }
      const resp = await api.get(`/api/LayoutPedido?${params.toString()}`);
      setLayouts(resp.data?.data || []);
      setTotalRegistros(resp.data?.total || 0);
      setSucess(100);
    } catch {
      setLayouts([]);
      setTotalRegistros(0);
      setSucess(100);
    } finally {
      setLoading(false);
    }
  }

  function limparFormulario() {
    setLayoutId(0);
    setLayoutSelecionadoId(0);
    setNome('');
    setAtivo('S');
    setModeloPadrao(false);
    setColunas(COLUNAS_PADRAO);
    setParceirosSelecionados([]);
  }

  function fecharModalFormulario() {
    setShow(false);
    setShowEdit(false);
  }

  function abrirNovo() {
    limparFormulario();
    setShow(true);
  }

  function preencherFormulario(item: ILayoutPedido) {
    setLayoutId(item.id);
    setLayoutSelecionadoId(item.id);
    setNome(item.nome || item.titulo || '');
    setAtivo('S');
    setModeloPadrao(!!item.modeloPadrao);
    setColunas(
      (item.colunas || []).length
        ? normalizarColunasForm(item.colunas)
        : COLUNAS_PADRAO
    );
    setParceirosSelecionados(
      (item.parceiros || []).map((p) => ({
        value: p.parceiroId,
        codParceiro: p.parceiroId,
        nome: p.parceiroNome || '',
        cnpj: p.parceiroCnpj || '',
        label: `${p.parceiroId} - ${p.parceiroNome || ''} - CNPJ: ${p.parceiroCnpj || ''}`,
      }))
    );
  }

  async function abrirEditar(item: ILayoutPedido) {
    try {
      const resp = await api.get(
        `/api/LayoutPedido/${item.id}?codVend=${codVend}`
      );
      preencherFormulario(resp.data);
    } catch {
      preencherFormulario(item);
    }
    setShowEdit(true);
  }

  const handleCloseMensageDelete = () => setShowMensageDelete(false);
  const handleCloseMensage = () => setShowMensage(false);

  function atualizarColuna(
    index: number,
    campo: keyof ILayoutColuna,
    valor: string
  ) {
    const novas = [...colunas];
    novas[index] = { ...novas[index], [campo]: valor };
    setColunas(novas);
  }

  async function salvarLayout(editando: boolean) {
    if (!nome.trim()) {
      setAlertErroMensage(true);
      setAlertSucesso(false);
      setMsgErro('Informe o nome do layout.');
      setShowMensage(true);
      return;
    }
    if (!parceirosSelecionados.length) {
      setAlertErroMensage(true);
      setAlertSucesso(false);
      setMsgErro('Selecione ao menos um parceiro.');
      setShowMensage(true);
      return;
    }

    let colunasValidas: ILayoutColuna[] = [];
    if (!modeloPadrao) {
      colunasValidas = colunas.map((c) => ({
        ...c,
        nomeColuna: c.nomeColuna.trim(),
      }));
      if (colunasValidas.some((c) => !c.nomeColuna)) {
        setAlertErroMensage(true);
        setAlertSucesso(false);
        setMsgErro('Informe o nome das duas colunas do arquivo (código e quantidade).');
        setShowMensage(true);
        return;
      }
    }

    const nomeLayout = nome.trim();
    const payload = {
      nome: nomeLayout,
      titulo: nomeLayout,
      codVend,
      ativo,
      modeloPadrao,
      parceiroIds: parceirosSelecionados.map((p) => p.value),
      colunas: modeloPadrao
        ? []
        : colunasValidas.map((c) => ({
            nomeColuna: c.nomeColuna.trim(),
            ligacao: c.ligacao,
          })),
    };

    try {
      if (editando) {
        await api.put(`/api/LayoutPedido/${layoutId}`, payload);
      } else {
        await api.post('/api/LayoutPedido', payload);
      }
      setShow(false);
      setShowEdit(false);
      limparFormulario();
      setAlertErroMensage(false);
      setAlertSucesso(true);
      setMsgErro(
        editando
          ? 'Layout atualizado com sucesso.'
          : 'Layout cadastrado com sucesso.'
      );
      setShowMensage(true);
      carregarLayouts();
    } catch (err: any) {
      setAlertErroMensage(true);
      setAlertSucesso(false);
      setMsgErro(err?.response?.data || 'Erro ao salvar layout.');
      setShowMensage(true);
    }
  }

  async function DeleteLayoutPedido() {
    try {
      await api.delete(`/api/LayoutPedido/${layoutId}?codVend=${codVend}`);
      setShowEdit(false);
      if (layoutSelecionadoId === layoutId) {
        limparFormulario();
      }
      setAlertErroMensage(false);
      setAlertSucesso(true);
      setMsgErro('Registro excluído com sucesso.');
      setShowMensage(true);
      carregarLayouts();
    } catch (err: any) {
      setAlertErroMensage(true);
      setAlertSucesso(false);
      setMsgErro(err?.response?.data || 'Erro ao excluir layout.');
      setShowMensage(true);
    }
  }

  function pesquisar() {
    setFilter(true);
    setPagina(1);
    carregarLayouts(true, search);
  }

  function limparPesquisa() {
    setSearch('');
    setFilter(false);
    setPagina(1);
    carregarLayouts(false, '');
  }

  function renderFormularioModal(
    showModal: boolean,
    onHide: () => void,
    editando: boolean
  ) {
    return (
      <Modal
        className="modal-cadastro-tabela-edit"
        show={showModal}
        onHide={onHide}
        backdrop="static"
        enforceFocus={false}
        restoreFocus={false}
      >
        <Modal.Header closeButton>
          <h1>{editando ? 'Editar Layout de Pedido' : 'Novo Layout de Pedido'}</h1>
        </Modal.Header>
        <Modal.Body>
          <div className="form-cadastro-user">
            <div className="layout-nome-row">
              <div className="bloco-input layout-nome-field">
                <p className="title-input">
                  Nome do Layout <span style={{ color: 'red' }}>*</span>
                </p>
                <input
                  className="form-control select inputparceiro inputlogin"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  maxLength={300}
                />
              </div>
              <div className="bloco-input layout-toggle-field">
                <p className="title-input layout-toggle-title">&nbsp;</p>
                <label className="layout-toggle-pga">
                  <input
                    type="checkbox"
                    checked={modeloPadrao}
                    onChange={(e) => setModeloPadrao(e.target.checked)}
                  />
                  <span className="layout-toggle-slider" />
                  <span className="layout-toggle-label">Modelo PGA</span>
                </label>
              </div>
            </div>

            <div className="coluna-dupla">
              <div className="bloco-input">
                <p className="title-input">
                  Parceiros <span style={{ color: 'red' }}>*</span>
                </p>
                {showModal && (
                  <Select
                    isMulti
                    className="select-comp"
                    classNamePrefix="select-comp"
                    options={parceirosDisponiveis}
                    value={parceirosSelecionados}
                    onChange={(vals) =>
                      setParceirosSelecionados((vals as IParceiroOption[]) || [])
                    }
                    placeholder="Digite ou selecione"
                    noOptionsMessage={() => 'Nenhum parceiro encontrado'}
                    closeMenuOnSelect
                    menuPortalTarget={document.body}
                    menuPosition="fixed"
                    styles={SELECT_MENU_PORTAL_STYLES}
                  />
                )}
              </div>
            </div>

            <div
              className="coluna-dupla"
              style={{
                opacity: modeloPadrao ? 0.45 : 1,
                pointerEvents: modeloPadrao ? 'none' : 'auto',
              }}
            >
              <div className="bloco-input">
                <p className="title-input">Colunas do arquivo</p>
                {modeloPadrao && (
                  <p style={{ marginBottom: 12, fontSize: 13, color: '#666' }}>
                    Modelo PGA utiliza layout fixo de exportação/importação. A configuração
                    manual de colunas fica desabilitada.
                  </p>
                )}
                <p style={{ marginBottom: 12, fontSize: 13, color: '#666' }}>
                  {FORMATOS_IMPORTACAO}
                </p>
                {colunas.map((col, index) => (
                  <div key={index} className="layout-coluna-row">
                    <input
                      className="form-control select inputparceiro layout-coluna-nome"
                      placeholder={
                        index === 0
                          ? 'Nome da coluna de código no Excel'
                          : 'Nome da coluna de quantidade no Excel'
                      }
                      value={col.nomeColuna}
                      onChange={(e) =>
                        atualizarColuna(index, 'nomeColuna', e.target.value)
                      }
                    />
                    <select
                      className="form-select select inputparceiro campo-select layout-coluna-tipo"
                      value={col.ligacao}
                      onChange={(e) =>
                        atualizarColuna(index, 'ligacao', e.target.value)
                      }
                    >
                      {(index === 0 ? LIGACOES_CODIGO : LIGACOES_QUANT).map(
                        (l) => (
                          <option key={l.value} value={l.value}>
                            {l.label}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="coluna-dupla">
              <div className="bloco-input boco-botoes-grupo">
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => salvarLayout(editando)}
                >
                  Salvar
                </button>
                <button type="button" className="btn btn-danger" onClick={onHide}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </Modal.Body>
      </Modal>
    );
  }

  return (
    <>
      <div className="content-global">
        <div className="conteudo-cotainner">
          <div className="">
            <SideNavBar />
          </div>
          <div>
            <NavbarDashHeader />
            <div className="titulo-page">
              <h1>Cadastro de Layout Pedidos</h1>
              <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14, color: '#555' }}>
                {FORMATOS_IMPORTACAO}
              </p>
            </div>

            {loading ? (
              <div className="loadingGeral">
                <div className="loadingModal">
                  <img id="logoSankhya" src={logoAlyne} alt="" />
                  <h1 style={{ marginTop: 15 }}>Carregando layouts...</h1>
                  <ProgressBar className="progress" animated now={sucess} />
                </div>
              </div>
            ) : (
              <div
                style={{ justifyContent: 'center' }}
                className="contain d-flex"
              >
                <div className="conteudo">
                  <div style={{ height: 50 }} className="div-button-top">
                    <OverlayTrigger
                      placement="top"
                      delay={{ show: 100, hide: 250 }}
                      overlay={<Tooltip>Novo Layout</Tooltip>}
                    >
                      <button
                        type="button"
                        className="btn btn-dark btn-direito btn-acao-sm"
                        onClick={abrirNovo}
                      >
                        Novo
                        <TfiNewWindow
                          style={{ marginLeft: 8, marginBottom: 5 }}
                        />
                      </button>
                    </OverlayTrigger>
                  </div>
                  <div
                    style={{ marginTop: 10, width: '100%' }}
                    className="conteudo-botoes"
                  >
                    <div className="coluna-cad">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          pesquisar();
                        }}
                        className="div-input-grupo"
                      >
                        <p className="title-input">
                          Pesquisar por nome:
                        </p>
                        <input
                          type="text"
                          className="form-control select inputparceiro input-grupo"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </form>
                    </div>
                    <div className="pesquisa-div">
                      <button
                        type="button"
                        style={{ marginTop: 20, height: 45 }}
                        className="btn btn-dark btn-pesquisas btn-pesquisar"
                        onClick={pesquisar}
                      >
                        Pesquisar
                        <FaSearchPlus style={{ marginLeft: 6 }} fontSize={12} />
                      </button>
                      <button
                        type="button"
                        style={{ marginTop: 20, height: 45 }}
                        className="btn btn-danger btn-pesquisas"
                        onClick={limparPesquisa}
                      >
                        Limpar
                        <AiOutlineClear style={{ marginLeft: 6 }} fontSize={13} />
                      </button>
                    </div>
                  </div>

                  <div className="table-responsive table-scroll tabela-responsiva">
                    <div className="table-wrap">
                      <Table
                        responsive
                        className="table-global table main-table"
                      >
                        <thead>
                          <tr className="tituloTab">
                            <th
                              style={{ textAlign: 'center' }}
                              className="th1 id-grupo"
                            >
                              ID
                            </th>
                            <th className="th2 nome-grupo">Nome</th>
                            <th className="th2 nome-grupo">Modelo PGA</th>
                            <th className="th2 nome-grupo">Parceiros</th>
                            <th className="th2 nome-grupo">Colunas</th>
                            <th
                              style={{ textAlign: 'center' }}
                              className="th4 fixed-table"
                            >
                              Ações
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {layouts.length > 0 ? (
                            layouts.map((l) => (
                              <tr
                                key={l.id}
                                className={
                                  layoutSelecionadoId === l.id
                                    ? 'table-active'
                                    : ''
                                }
                                style={{ cursor: 'pointer' }}
                                onClick={() => abrirEditar(l)}
                                title="Clique para editar"
                              >
                                <td
                                  style={{ textAlign: 'center' }}
                                  className="id-grupo"
                                >
                                  {l.id}
                                </td>
                                <td className="nome-grupo">
                                  {l.nome || l.titulo || '-'}
                                </td>
                                <td className="nome-grupo" style={{ textAlign: 'center' }}>
                                  {l.modeloPadrao ? 'Sim' : 'Não'}
                                </td>
                                <td
                                  className="nome-grupo"
                                  title={resumoParceiros(l.parceiros)}
                                >
                                  {resumoParceiros(l.parceiros)}
                                </td>
                                <td
                                  className="nome-grupo"
                                  style={{ fontSize: 12 }}
                                  title={resumoColunas(l.colunas)}
                                >
                                  {resumoColunas(l.colunas)}
                                </td>
                                <td
                                  style={{ textAlign: 'center' }}
                                  className="fixed-table td-fixo"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <OverlayTrigger
                                    placement="top"
                                    delay={{ show: 100, hide: 250 }}
                                    overlay={<Tooltip>Editar</Tooltip>}
                                  >
                                    <button
                                      type="button"
                                      className="btn btn-table btn-edit"
                                      style={{
                                        marginRight: 15,
                                        marginLeft: 15,
                                      }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        abrirEditar(l);
                                      }}
                                    >
                                      <HiOutlinePencilSquare />
                                    </button>
                                  </OverlayTrigger>
                                  <OverlayTrigger
                                    placement="top"
                                    delay={{ show: 100, hide: 250 }}
                                    overlay={<Tooltip>Excluir</Tooltip>}
                                  >
                                    <button
                                      type="button"
                                      className="btn btn-table btn-delete"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setLayoutId(l.id);
                                        setShowMensageDelete(true);
                                        setAlertErroMensage(true);
                                        setMsgErro(
                                          'Deseja realmente excluir esse registro?'
                                        );
                                      }}
                                    >
                                      <RiDeleteBin5Line />
                                    </button>
                                  </OverlayTrigger>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={6}>
                                <div
                                  style={{ margin: 'auto' }}
                                  className="alert alert-warning alerta-grupo"
                                  role="alert"
                                >
                                  Nenhum layout cadastrado para este vendedor.
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                      <Paginacao
                        total={totalPaginas}
                        limit={1}
                        paginaAtual={pagina}
                        setPagina={setPagina}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

      {renderFormularioModal(show || showEdit, fecharModalFormulario, showEdit)}

      <Modal
        className="modal-confirm"
        show={showMensageDelete}
        onHide={handleCloseMensageDelete}
      >
        <Modal.Header closeButton>
          <h1>Status da solicitação</h1>
        </Modal.Header>
        <Modal.Body>
          {alertErroMensage && (
            <div className="mt-3 mb-0">
              <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
            </div>
          )}
          <div style={{ justifyContent: 'space-around' }} className="d-flex">
            <button
              style={{ width: 130 }}
              className="btn btn-dark"
              onClick={() => {
                setAlertErroMensage(false);
                DeleteLayoutPedido();
                handleCloseMensageDelete();
              }}
            >
              Sim
            </button>
            <button
              style={{ width: 130 }}
              className="btn btn-danger"
              onClick={() => {
                setAlertErroMensage(false);
                handleCloseMensageDelete();
              }}
            >
              Não
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal
        className="modal-confirm"
        show={showMensage}
        onHide={handleCloseMensage}
      >
        <Modal.Header closeButton>
          <h1>Status da solicitação</h1>
        </Modal.Header>
        <Modal.Body>
          {alertErroMensage && (
            <div className="mt-3 mb-0">
              <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
            </div>
          )}
          {!alertErroMensage && alertSucesso && (
            <div className="alert alert-success" role="alert">
              {msgErro}
            </div>
          )}
          <button
            style={{ width: 130 }}
            className="btn btn-dark btn-acao-sm"
            onClick={handleCloseMensage}
          >
            Ok
          </button>
        </Modal.Body>
      </Modal>
      </div>
      <FooterMobile />
      <Footer />
    </>
  );
}
