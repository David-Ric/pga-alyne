import React, { useEffect, useMemo, useState } from 'react';
import '../Vendedor/CadastroVendedores.scss';
import './CadastroApi.scss';
import '../../styles/global.scss';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Alert from '../../components/Alert';
import SideNavBar from '../../components/Navbar/SideNavBar';
import NavbarDashHeader from '../../components/Navbar/NavbarDashHeader/index';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import OverlayTrigger from 'react-bootstrap/esm/OverlayTrigger';
import { Tooltip } from 'react-bootstrap';
import { FaSearchPlus, FaRegCopy, FaRegEye } from 'react-icons/fa';
import { AiOutlineClear } from 'react-icons/ai';
import { RiDeleteBin5Line } from 'react-icons/ri';
import { TfiNewWindow } from 'react-icons/tfi';
import { HiOutlinePencilSquare } from 'react-icons/hi2';
import { IoMdAddCircle } from 'react-icons/io';
import { iDadosUsuario } from '../../@types';
import Paginacao from '../../components/Paginacao/index';

interface iApiProjetoParametro {
  id: number;
  parametro: string;
}

interface iApiProjeto {
  id: number;
  titulo: string;
  descricao?: string;
  url?: string;
  sql?: string;
  parametros?: iApiProjetoParametro[];
}

export default function CadastroApi() {
  const history = useNavigate();
  const usuariolog: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );

  const [loading, setLoading] = useState(false);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const [alertErroRegister, setAlertErroRegister] = useState(false);
  const [alertErroMensage, setAlertErroMensage] = useState(false);
  const [msgErro, setMsgErro] = useState('');
  const [urlGerada, setUrlGerada] = useState('');

  const [show, setShow] = useState(false);
  const [showUrl, setShowUrl] = useState(false);
  const [showMensage, setShowMensage] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [qtdePagina] = useState(10);
  const [totalPaginas, setTotalPaginas] = useState(0);

  const [apis, setApis] = useState<iApiProjeto[]>([]);
  const [idEdit, setIdEdit] = useState(0);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [sql, setSql] = useState('');
  const [parametros, setParametros] = useState<string[]>(['']);
  const [urlVisualizar, setUrlVisualizar] = useState('');

  const descricaoGrid = useMemo(() => {
    return (item: iApiProjeto) => {
      if (item.descricao && item.descricao.trim()) return item.descricao;
      return item.titulo;
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!usuariolog.token) {
      history('/');
      return;
    }
    carregarLista();
  }, [pagina]);

  function handleClose() {
    setShow(false);
    setAlertErroRegister(false);
    limparForm();
  }

  function handleCloseUrl() {
    setShowUrl(false);
  }

  function handleCloseMensage() {
    setShowMensage(false);
    setUrlGerada('');
  }

  function limparForm() {
    setIdEdit(0);
    setTitulo('');
    setDescricao('');
    setSql('');
    setParametros(['']);
    setUrlGerada('');
  }

  function handleNovo() {
    limparForm();
    setShow(true);
  }

  function handleShowMensage(mensagem: string, url?: string) {
    setMsgErro(mensagem);
    if (url) setUrlGerada(url);
    setShowMensage(true);
  }

  async function carregarLista() {
    setLoading(true);
    const busca =
      filter && search.trim() ? `&busca=${encodeURIComponent(search.trim())}` : '';
    await api
      .get(`/api/ApiProjeto?pagina=${pagina}&totalpagina=${qtdePagina}${busca}`)
      .then((response) => {
        setApis(response.data.data || []);
        setTotalPaginas(Math.ceil((response.data.total || 0) / qtdePagina));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  async function carregarPorId(id: number) {
    await api
      .get(`/api/ApiProjeto/${id}`)
      .then((response) => {
        const data = response.data as iApiProjeto;
        setIdEdit(data.id);
        setTitulo(data.titulo || '');
        setDescricao(data.descricao || '');
        setSql(data.sql || '');
        const nomes =
          data.parametros && data.parametros.length > 0
            ? data.parametros.map((p) => p.parametro)
            : [''];
        setParametros(nomes);
        setUrlGerada(data.url || '');
      })
      .catch(() => {});
  }

  function handleEditar(item: iApiProjeto, e?: React.MouseEvent) {
    e?.stopPropagation();
    carregarPorId(item.id);
    setShow(true);
  }

  function handleVisualizar(item: iApiProjeto, e?: React.MouseEvent) {
    e?.stopPropagation();
    setUrlVisualizar(item.url || '');
    setShowUrl(true);
  }

  function adicionarParametro() {
    setParametros([...parametros, '']);
  }

  function removerParametro(index: number) {
    if (parametros.length <= 1) {
      setParametros(['']);
      return;
    }
    setParametros(parametros.filter((_, i) => i !== index));
  }

  function alterarParametro(index: number, valor: string) {
    const copia = [...parametros];
    copia[index] = valor;
    setParametros(copia);
  }

  async function salvar() {
    if (!titulo.trim()) {
      setAlertErroRegister(true);
      setMsgErro('Título é obrigatório.');
      return;
    }
    if (!sql.trim()) {
      setAlertErroRegister(true);
      setMsgErro('SQL é obrigatório.');
      return;
    }

    const payload = {
      id: idEdit,
      titulo: titulo.trim(),
      descricao: descricao.trim() || null,
      sql: sql.trim(),
      parametros: parametros.map((p) => p.trim()).filter((p) => p),
    };

    setLoadingCreate(true);
    const request =
      idEdit > 0
        ? api.put(`/api/ApiProjeto/${idEdit}`, payload)
        : api.post('/api/ApiProjeto', payload);

    await request
      .then((response) => {
        setLoadingCreate(false);
        handleClose();
        carregarLista();
        const url = response.data?.url || response.data?.data?.url || '';
        handleShowMensage(
          response.data?.message || 'API salva com sucesso.',
          url
        );
      })
      .catch((error) => {
        setLoadingCreate(false);
        setAlertErroRegister(true);
        setMsgErro(String(error?.response?.data || 'Não foi possível salvar.'));
      });
  }

  async function excluir(id: number, e?: React.MouseEvent) {
    e?.stopPropagation();
    await api
      .delete(`/api/ApiProjeto/${id}`)
      .then(() => {
        carregarLista();
        handleShowMensage('API excluída com sucesso.');
      })
      .catch((error) => {
        handleShowMensage(
          String(error?.response?.data || 'Não foi possível excluir.')
        );
      });
  }

  function pesquisar(e: React.FormEvent) {
    e.preventDefault();
    setPagina(1);
    setFilter(true);
    carregarLista();
  }

  function limparPesquisa() {
    setSearch('');
    setFilter(false);
    setPagina(1);
    setTimeout(() => carregarLista(), 0);
  }

  async function copiarUrl(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      handleShowMensage('URL copiada para a área de transferência.');
    } catch {
      handleShowMensage(
        'Não foi possível copiar automaticamente. Selecione e copie manualmente.'
      );
    }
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
              <h1>Cadastro de Api</h1>
            </div>

            {alertErroMensage && (
              <div className="mt-3 mb-0">
                <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
              </div>
            )}

            {loading ? (
              <div className="d-flex justify-content-center total-loading">
                <div className="div-loading">
                  <div className="spinner-border" role="status"></div>
                  <h2 className="sr-only">Carregando...</h2>
                </div>
              </div>
            ) : (
              <div style={{ justifyContent: 'center' }} className="contain d-flex">
                <div className="conteudo">
                  <div className="div-button-top">
                    <div className="pesBloco"></div>
                    <div style={{ height: '40px !important' }} className="div-button-top">
                      <OverlayTrigger
                        placement={'top'}
                        delay={{ show: 100, hide: 250 }}
                        overlay={<Tooltip>Novo</Tooltip>}
                      >
                        <button
                          style={{ marginRight: 15 }}
                          className="btn btn-dark btn-direito btn-acao-sm"
                          onClick={handleNovo}
                        >
                          Novo{' '}
                          <TfiNewWindow
                            style={{ marginLeft: 8, marginBottom: 5 }}
                          />
                        </button>
                      </OverlayTrigger>
                    </div>
                  </div>

                  <form
                    onSubmit={pesquisar}
                    style={{ marginTop: 10, width: '100%' }}
                    className="conteudo-botoes"
                  >
                    <div className="bloco-pesquisa-input blocoGrupoInputs">
                      <div className="divinputNome">
                        <p className="title-input">Pesquisar:</p>
                        <input
                          type="text"
                          className="form-control select inputparceiro"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="pesquisa-div">
                      <button
                        style={{ marginTop: 20, height: 45 }}
                        className="btn btn-dark btn-pesquisas btn-pesquisar"
                        type="submit"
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
                  </form>

                  <div className="table-responsive table-scroll tabela-responsiva">
                    <div className="table-wrap">
                      <Table responsive className="table-global table main-table">
                        <thead>
                          <tr className="tituloTab">
                            <th className="th1 Nome-completo">Descrição</th>
                            <th
                              style={{ textAlign: 'center' }}
                              className="th4 fixed-table"
                            >
                              Ações
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {apis.length > 0 ? (
                            apis.map((item) => (
                              <tr key={item.id}>
                                <td className="Nome-completo">
                                  {descricaoGrid(item)}
                                </td>
                                <td
                                  style={{ textAlign: 'center' }}
                                  className="fixed-table td-fixo"
                                >
                                  <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip>Visualizar URL</Tooltip>}
                                  >
                                    <button
                                      className="btn btn-table"
                                      style={{
                                        marginRight: 8,
                                        backgroundColor: '#6c757d',
                                        borderColor: '#6c757d',
                                      }}
                                      onClick={(e) => handleVisualizar(item, e)}
                                    >
                                      <FaRegEye color="#fff" />
                                    </button>
                                  </OverlayTrigger>
                                  <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip>Editar</Tooltip>}
                                  >
                                    <button
                                      className="btn btn-table"
                                      style={{
                                        marginRight: 8,
                                        backgroundColor: '#0d6efd',
                                        borderColor: '#0d6efd',
                                      }}
                                      onClick={(e) => handleEditar(item, e)}
                                    >
                                      <HiOutlinePencilSquare color="#fff" />
                                    </button>
                                  </OverlayTrigger>
                                  <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip>Excluir</Tooltip>}
                                  >
                                    <button
                                      className="btn btn-table btn-excluir"
                                      style={{
                                        backgroundColor: '#dc3545',
                                        borderColor: '#dc3545',
                                      }}
                                      onClick={(e) => excluir(item.id, e)}
                                    >
                                      <RiDeleteBin5Line color="#fff" />
                                    </button>
                                  </OverlayTrigger>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={2}>
                                <div
                                  className="alert alert-warning alerta-Vendedor"
                                  role="alert"
                                >
                                  Nenhuma API cadastrada.
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </Table>
                    </div>
                  </div>

                  {totalPaginas > 1 && (
                    <Paginacao
                      total={totalPaginas}
                      limit={1}
                      paginaAtual={pagina}
                      setPagina={setPagina}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        className="modal-cadastro-api"
        show={show}
        onHide={handleClose}
        size="xl"
        centered
      >
        <Modal.Header closeButton>
          <h1>{idEdit > 0 ? 'Editar API' : 'Nova API'}</h1>
        </Modal.Header>
        <Modal.Body>
          {loadingCreate ? (
            <div className="d-flex justify-content-center total-loading total-loadingCreate">
              <div className="div-loading">
                <div className="spinner-border" role="status"></div>
                <h2 className="sr-only">Salvando...</h2>
              </div>
            </div>
          ) : (
            <>
              {alertErroRegister && (
                <div className="mt-3 mb-0">
                  <Alert msg={msgErro} setAlertErro={setAlertErroRegister} />
                </div>
              )}
              <div className="form-cadastro-user form-api-modal-layout">
                <div className="api-modal-top">
                <div className="api-modal-top-row api-modal-campos-linha">
                <div className="api-modal-campo">
                  <p className="title-input">
                    Título: <span className="text-danger">*</span>
                  </p>
                  <input
                    type="text"
                    className="form-control select inputparceiro"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                  />
                </div>
                <div className="api-modal-campo">
                  <p className="title-input">Descrição:</p>
                  <input
                    type="text"
                    className="form-control select inputparceiro"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                  />
                </div>
                </div>

                <div className="api-modal-top-row api-modal-parametros-linha">
                <div className="api-modal-parametros-wrap">
                  <p className="title-input mb-2">Parâmetros da URL:</p>
                  <div className="api-modal-parametros-lista">
                  {parametros.map((param, index) => (
                    <div key={index} className="api-modal-param-item">
                      <input
                        type="text"
                        className="form-control select inputparceiro"
                        value={param}
                        placeholder="nomeParametro"
                        onChange={(e) => alterarParametro(index, e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removerParametro(index)}
                      >
                        <RiDeleteBin5Line />
                      </button>
                    </div>
                  ))}
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm mt-2"
                    onClick={adicionarParametro}
                  >
                    <IoMdAddCircle style={{ marginRight: 6 }} />
                    Adicionar parâmetro
                  </button>
                </div>
                <div className="api-modal-acoes-topo">
                  <button
                    type="button"
                    className="btn btn-danger btn-acao-sm"
                    onClick={handleClose}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn btn-dark btn-acao-sm"
                    onClick={salvar}
                  >
                    Salvar
                  </button>
                </div>
                </div>

                {urlGerada && (
                  <div className="api-modal-url-row">
                    <p className="title-input mb-1">URL gerada:</p>
                    <div className="d-flex api-modal-url-input-row">
                      <input
                        type="text"
                        readOnly
                        className="form-control input-url-gerada"
                        value={urlGerada}
                      />
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => copiarUrl(urlGerada)}
                      >
                        <FaRegCopy />
                      </button>
                    </div>
                  </div>
                )}
                </div>

                <div className="api-modal-sql">
                  <p className="title-input">
                    SQL: <span className="text-danger">*</span>
                  </p>
                  <textarea
                    className="form-control textarea-sql-api"
                    value={sql}
                    onChange={(e) => setSql(e.target.value)}
                    placeholder="Use ${NomeParametro}, $NomeParametro ou @NomeParametro no SQL"
                  />
                </div>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      <Modal className="modal-confirm" show={showUrl} onHide={handleCloseUrl}>
        <Modal.Header closeButton>
          <h1>URL da API</h1>
        </Modal.Header>
        <Modal.Body>
          <p className="title-input">Copie a URL para usar no dashboard:</p>
          <div className="d-flex" style={{ gap: 8 }}>
            <input
              type="text"
              readOnly
              className="form-control select inputparceiro"
              value={urlVisualizar}
            />
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => copiarUrl(urlVisualizar)}
            >
              <FaRegCopy />
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal className="modal-confirm" show={showMensage} onHide={handleCloseMensage}>
        <Modal.Header closeButton>
          <h1>Mensagem</h1>
        </Modal.Header>
        <Modal.Body>
          <p>{msgErro}</p>
          {urlGerada && (
            <>
              <p className="title-input mt-3">URL gerada:</p>
              <div className="d-flex" style={{ gap: 8 }}>
                <input
                  type="text"
                  readOnly
                  className="form-control select inputparceiro"
                  value={urlGerada}
                />
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() => copiarUrl(urlGerada)}
                >
                  <FaRegCopy />
                </button>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}

