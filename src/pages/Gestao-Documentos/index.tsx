import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../Vendedor/CadastroVendedores.scss';
import '../../styles/global.scss';
import { useNavigate } from 'react-router-dom';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import Select from 'react-select';
import SideNavBar from '../../components/Navbar/SideNavBar';
import NavbarDashHeader from '../../components/Navbar/NavbarDashHeader';
import Alert from '../../components/Alert';
import api from '../../services/api';
import { iDadosUsuario, iDataSelect } from '../../@types';

interface iGestaoDocumento {
  id: number;
  dataArquivado: string;
  nomeArquivo: string;
  contentType: string;
}

/** yyyy-MM-dd da data local do navegador (para selects de período / backup). */
function dataLocalHoje(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function GestaoDocumentos() {
  const history = useNavigate();
  const usuariolog: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );

  const [loading, setLoading] = useState(false);
  const [loadingSalvar, setLoadingSalvar] = useState(false);
  const [documentos, setDocumentos] = useState<iGestaoDocumento[]>([]);

  const [filtroNomeArquivo, setFiltroNomeArquivo] = useState('');
  const [filtroInicio, setFiltroInicio] = useState('');
  const [filtroFim, setFiltroFim] = useState('');

  const [showNovo, setShowNovo] = useState(false);
  const [showVisualizar, setShowVisualizar] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  const [showExcluir, setShowExcluir] = useState(false);
  const [showStatusSalvar, setShowStatusSalvar] = useState(false);
  const [statusSalvarMsg, setStatusSalvarMsg] = useState('');
  const [statusSalvarSucesso, setStatusSalvarSucesso] = useState(false);
  const [msgErro, setMsgErro] = useState('');
  const [alertErroMensage, setAlertErroMensage] = useState(false);

  const [arquivosNovo, setArquivosNovo] = useState<File[]>([]);
  const [docSelecionado, setDocSelecionado] = useState<iGestaoDocumento | null>(null);
  const [idExcluir, setIdExcluir] = useState(0);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [backupInicio, setBackupInicio] = useState(() => dataLocalHoje());
  const [backupFim, setBackupFim] = useState(() => dataLocalHoje());
  const [backupDiretorio, setBackupDiretorio] = useState('');
  /** Quando o navegador suporta, grava o ZIP diretamente na pasta escolhida. */
  const backupDirHandleRef = useRef<FileSystemDirectoryHandle | null>(null);
  const [backupGerando, setBackupGerando] = useState(false);

  const nomesArquivosSelect = useMemo(() => {
    const unique = Array.from(new Set((documentos || []).map((d) => d.nomeArquivo)));
    return [
      { value: '', label: 'Todos' } as iDataSelect,
      ...unique.map((n) => ({ value: n, label: n } as iDataSelect)),
    ];
  }, [documentos]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!usuariolog?.token) {
      history('/');
      return;
    }
    if (![1, 6, 7].includes(Number(usuariolog?.grupoId || 0))) {
      history('/dashboard');
      return;
    }
    Buscar();
  }, []);

  async function Buscar() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtroNomeArquivo.trim()) params.append('nomeArquivo', filtroNomeArquivo.trim());
      if (filtroInicio) params.append('inicio', filtroInicio);
      if (filtroFim) params.append('fim', filtroFim);
      const response = await api.get(`/api/gestao-documentos?${params.toString()}`);
      setDocumentos(response.data || []);
    } catch {
      setDocumentos([]);
    } finally {
      setLoading(false);
    }
  }

  async function SalvarNovo() {
    if (!arquivosNovo.length) {
      return abrirStatusSalvar('Selecione um ou mais arquivos.', false);
    }

    setLoadingSalvar(true);
    const formData = new FormData();
    arquivosNovo.forEach((arquivo) => formData.append('arquivos', arquivo));

    try {
      await api.post('/api/gestao-documentos', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setShowNovo(false);
      setArquivosNovo([]);
      await Buscar();
      abrirStatusSalvar('Documento(s) salvo(s) com sucesso.', true);
    } catch (error: any) {
      abrirStatusSalvar(
        String(error?.response?.data || 'Não foi possível salvar os arquivos.'),
        false
      );
    } finally {
      setLoadingSalvar(false);
    }
  }

  async function Visualizar(doc: iGestaoDocumento) {
    setDocSelecionado(doc);
    setPreviewUrl('');
    setShowVisualizar(true);
    setLoadingPreview(true);
    try {
      const response = await api.get(`/api/gestao-documentos/${doc.id}/arquivo`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], {
        type: doc.contentType || 'application/octet-stream',
      });
      const url = window.URL.createObjectURL(blob);
      setPreviewUrl(url);
    } catch (error: any) {
      exibirErro(
        String(
          error?.response?.data || 'Não foi possível carregar a visualização do documento.'
        )
      );
    } finally {
      setLoadingPreview(false);
    }
  }

  async function AbrirArquivo(download: boolean) {
    if (!docSelecionado) return;
    await baixarOuAbrirDocumento(docSelecionado, download);
  }

  async function baixarOuAbrirDocumento(
    doc: iGestaoDocumento,
    download: boolean
  ) {
    if (!doc) return;
    try {
      const response = await api.get(
        `/api/gestao-documentos/${doc.id}/arquivo${
          download ? '?download=true' : ''
        }`,
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], {
        type: doc.contentType || 'application/octet-stream',
      });
      const url = window.URL.createObjectURL(blob);

      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.nomeArquivo || 'documento';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }

      setTimeout(() => window.URL.revokeObjectURL(url), 1500);
    } catch (error: any) {
      exibirErro(
        String(error?.response?.data || 'Não foi possível baixar o documento.')
      );
    }
  }

  function podeVisualizarDocumento(doc: iGestaoDocumento) {
    const nome = String(doc?.nomeArquivo || '').toLowerCase();
    return (
      nome.endsWith('.pdf') ||
      nome.endsWith('.png') ||
      nome.endsWith('.jpg') ||
      nome.endsWith('.jpeg') ||
      nome.endsWith('.gif') ||
      nome.endsWith('.webp') ||
      nome.endsWith('.bmp')
    );
  }

  function FecharVisualizacao() {
    if (previewUrl) {
      window.URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl('');
    setDocSelecionado(null);
    setShowVisualizar(false);
  }

  function confirmarExcluir(id: number) {
    setIdExcluir(id);
    setShowExcluir(true);
  }

  async function Excluir() {
    if (!idExcluir) return;
    try {
      await api.delete(`/api/gestao-documentos/${idExcluir}`);
      setShowExcluir(false);
      setIdExcluir(0);
      Buscar();
    } catch {
      exibirErro('Não foi possível excluir o documento.');
    }
  }

  /** Data/hora gravada no servidor (horário de Fortaleza ao arquivar). */
  function formatarDataArquivado(iso: string) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium' });
    } catch {
      return iso;
    }
  }

  function abrirModalBackup() {
    const h = dataLocalHoje();
    setBackupInicio(h);
    setBackupFim(h);
    backupDirHandleRef.current = null;
    setBackupDiretorio('');
    setShowBackup(true);
  }

  async function parseErroBackup(error: any): Promise<string> {
    const data = error?.response?.data;
    if (data instanceof Blob) {
      try {
        const text = await data.text();
        try {
          const j = JSON.parse(text);
          if (typeof j === 'string') return j;
          if (j?.errors) {
            const e = j.errors;
            if (typeof e === 'string') return e;
            return JSON.stringify(e);
          }
          return j?.message || j?.title || text;
        } catch {
          return text || 'Não foi possível gerar o backup.';
        }
      } catch {
        return 'Não foi possível gerar o backup.';
      }
    }
    if (typeof data === 'string') return data;
    return 'Não foi possível gerar o backup.';
  }

  async function RealizarBackup() {
    if (!backupInicio || !backupFim) {
      return exibirErro('Selecione o período inicial e final do backup.');
    }

    setBackupGerando(true);
    try {
      const response = await api.get(
        `/api/gestao-documentos/backup?inicio=${backupInicio}&fim=${backupFim}`,
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], { type: 'application/zip' });
      let nomeArquivo = `backup-documentos-${Date.now()}.zip`;
      const cd =
        (response.headers['content-disposition'] as string | undefined) ||
        (response.headers['Content-Disposition'] as string | undefined);
      if (cd) {
        const utf = /filename\*=UTF-8''([^;]+)/i.exec(cd);
        const plain = /filename="?([^";]+)"?/i.exec(cd);
        if (utf?.[1]) nomeArquivo = decodeURIComponent(utf[1].trim());
        else if (plain?.[1]) nomeArquivo = plain[1].trim();
      }

      const dirHandle = backupDirHandleRef.current;
      if (dirHandle?.getFileHandle) {
        const fileHandle = await dirHandle.getFileHandle(nomeArquivo, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(blob);
        await writable.close();
        setShowBackup(false);
        abrirStatusSalvar(
          `Backup concluído com sucesso. O arquivo foi salvo na pasta escolhida: ${nomeArquivo}.`,
          true
        );
      } else {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nomeArquivo;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        setShowBackup(false);
        abrirStatusSalvar(
          'Backup concluído com sucesso. O arquivo ZIP foi baixado; use o destino padrão do navegador (em geral a pasta Downloads) ou clique em Escolher Diretório se o navegador permitir salvar direto na pasta.',
          true
        );
      }
    } catch (error: any) {
      exibirErro(await parseErroBackup(error));
    } finally {
      setBackupGerando(false);
    }
  }

  async function EscolherDiretorioBackup() {
    try {
      const picker = (window as unknown as { showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle> })
        .showDirectoryPicker;
      if (!picker) {
        backupDirHandleRef.current = null;
        setBackupDiretorio(
          'Este navegador não permite escolher pasta. O backup será baixado como arquivo ZIP (normalmente em Downloads).'
        );
        return;
      }
      const handle = await picker();
      backupDirHandleRef.current = handle;
      setBackupDiretorio(handle.name ? `Pasta selecionada: ${handle.name}` : 'Pasta selecionada');
    } catch {
      backupDirHandleRef.current = null;
    }
  }

  function exibirErro(msg: string) {
    setMsgErro(String(msg));
    setAlertErroMensage(true);
  }

  function abrirStatusSalvar(msg: string, sucesso: boolean) {
    setStatusSalvarMsg(msg);
    setStatusSalvarSucesso(sucesso);
    setShowStatusSalvar(true);
  }

  return (
    <div className="content-global">
      <div className="conteudo-cotainner">
        <div>
          <SideNavBar />
        </div>
        <div>
          <NavbarDashHeader />
          <div className="titulo-page">
            <h1>Gestão de Documentos</h1>
          </div>

          {alertErroMensage && (
            <div className="mt-3 mb-0">
              <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
            </div>
          )}

          <div style={{ justifyContent: 'center' }} className="contain d-flex">
            <div className="conteudo">
              <div className="pesBloco" style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div className="input-box" style={{ minWidth: 280 }}>
                  <p className="title-input">Nome do arquivo:</p>
                  <Select
                    classNamePrefix="react-select"
                    options={nomesArquivosSelect}
                    value={
                      nomesArquivosSelect.find(
                        (o) => String(o.value || '') === filtroNomeArquivo
                      ) || nomesArquivosSelect[0]
                    }
                    onChange={(opt) => setFiltroNomeArquivo(String(opt?.value || ''))}
                  />
                </div>
                <div className="input-box">
                  <p className="title-input">Período Inicial:</p>
                  <input
                    type="date"
                    className="form-control"
                    value={filtroInicio}
                    onChange={(e) => setFiltroInicio(e.target.value)}
                  />
                </div>
                <div className="input-box">
                  <p className="title-input">Período Final:</p>
                  <input
                    type="date"
                    className="form-control"
                    value={filtroFim}
                    onChange={(e) => setFiltroFim(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10, paddingBottom: 2 }}>
                  <button className="btn btn-dark btn-acao-sm" onClick={Buscar}>
                    Buscar
                  </button>
                  <button
                    className="btn btn-dark btn-acao-sm"
                    onClick={() => setShowNovo(true)}
                  >
                    Novo
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="d-flex justify-content-center total-loading">
                  <div className="div-loading">
                    <div className="spinner-border" role="status"></div>
                  </div>
                </div>
              ) : (
                <div className="table-responsive table-scroll tabela-responsiva">
                  <div className="table-wrap">
                    <Table responsive className="table-global table main-table">
                      <thead>
                        <tr className="tituloTab">
                          <th>Nome do arquivo</th>
                          <th>Data Arquivado</th>
                          <th className="fixed-table">Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documentos.map((doc) => (
                          <tr key={doc.id}>
                            <td>{doc.nomeArquivo}</td>
                            <td>{formatarDataArquivado(doc.dataArquivado)}</td>
                            <td className="fixed-table td-fixo">
                              {podeVisualizarDocumento(doc) ? (
                                <button
                                  className="btn btn-table btn-edit"
                                  style={{ minWidth: 90, height: 26, paddingTop: 2, paddingBottom: 2 }}
                                  onClick={() => Visualizar(doc)}
                                >
                                  Visualizar
                                </button>
                              ) : (
                                <button
                                  className="btn btn-table btn-edit"
                                  style={{ minWidth: 90, height: 26, paddingTop: 2, paddingBottom: 2 }}
                                  onClick={() => baixarOuAbrirDocumento(doc, true)}
                                >
                                  Baixar
                                </button>
                              )}
                              <button
                                style={{ marginLeft: 8 }}
                                className="btn btn-danger btn-acao-sm"
                                style={{
                                  marginLeft: 8,
                                  minWidth: 90,
                                  height: 26,
                                  paddingTop: 2,
                                  paddingBottom: 2,
                                }}
                                onClick={() => confirmarExcluir(doc.id)}
                              >
                                Excluir
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 12 }}>
                <button className="btn btn-dark btn-acao-sm" onClick={abrirModalBackup}>
                  Backup
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal show={showNovo} onHide={() => setShowNovo(false)}>
        <Modal.Header closeButton>
          <h1>Novo Documento</h1>
        </Modal.Header>
        <Modal.Body>
          <p className="title-input">
            Arquivos:
          </p>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            className="form-control"
            onChange={(e) => setArquivosNovo(Array.from(e.target.files || []))}
          />
          <div style={{ marginTop: 10 }}>
            <button className="btn btn-dark btn-acao-sm" onClick={SalvarNovo} disabled={loadingSalvar}>
              {loadingSalvar ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal show={showVisualizar} onHide={FecharVisualizacao} size="xl" centered>
        <Modal.Header closeButton>
          <h1>Visualizar Documento</h1>
        </Modal.Header>
        <Modal.Body>
          <p>
            <strong>Nome do arquivo:</strong> {docSelecionado?.nomeArquivo}
          </p>
          {loadingPreview ? (
            <div className="d-flex justify-content-center total-loading">
              <div className="div-loading">
                <div className="spinner-border" role="status"></div>
              </div>
            </div>
          ) : previewUrl ? (
            <div
              style={{
                width: '100%',
                height: '70vh',
                border: '1px solid #ddd',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <iframe
                title="preview-documento"
                src={previewUrl}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          ) : (
            <div className="alert alert-warning alerta-user" role="alert">
              Não foi possível exibir o conteúdo no visualizador. Use o botão Baixar.
            </div>
          )}
          <button style={{ marginTop: 10 }} className="btn btn-dark btn-acao-sm" onClick={() => AbrirArquivo(true)}>
            Baixar
          </button>
        </Modal.Body>
      </Modal>

      <Modal
        show={showBackup}
        onHide={() => {
          setShowBackup(false);
          backupDirHandleRef.current = null;
          const h = dataLocalHoje();
          setBackupInicio(h);
          setBackupFim(h);
        }}
      >
        <Modal.Header closeButton>
          <h1>Backup de Documentos</h1>
        </Modal.Header>
        <Modal.Body>
          <p className="title-input">Período Inicial:</p>
          <input type="date" className="form-control" value={backupInicio} onChange={(e) => setBackupInicio(e.target.value)} />
          <p className="title-input" style={{ marginTop: 10 }}>
            Período Final:
          </p>
          <input type="date" className="form-control" value={backupFim} onChange={(e) => setBackupFim(e.target.value)} />
          <p className="title-input" style={{ marginTop: 10 }}>
            Pasta de destino (quando o navegador permitir, o ZIP é gravado nela):
          </p>
          <input type="text" className="form-control" value={backupDiretorio} readOnly placeholder="Opcional — Chrome/Edge em HTTPS" />
          <button style={{ marginTop: 8 }} className="btn btn-dark btn-acao-sm" onClick={EscolherDiretorioBackup}>
            Escolher pasta
          </button>
          <div style={{ marginTop: 10 }}>
            <button
              className="btn btn-dark btn-acao-sm"
              onClick={RealizarBackup}
              disabled={backupGerando}
            >
              {backupGerando ? 'Gerando backup...' : 'Realizar backup'}
            </button>
          </div>
        </Modal.Body>
      </Modal>

      <Modal show={showExcluir} onHide={() => setShowExcluir(false)}>
        <Modal.Header closeButton>
          <h1>Confirmação</h1>
        </Modal.Header>
        <Modal.Body>
          <p>Deseja realmente apagar esse documento?</p>
          <button className="btn btn-danger btn-acao-sm" onClick={Excluir}>
            Sim
          </button>
          <button
            style={{ marginLeft: 8 }}
            className="btn btn-dark btn-acao-sm"
            onClick={() => setShowExcluir(false)}
          >
            Não
          </button>
        </Modal.Body>
      </Modal>

      <Modal show={showStatusSalvar} onHide={() => setShowStatusSalvar(false)}>
        <Modal.Header closeButton>
          <h1>Status da solicitação</h1>
        </Modal.Header>
        <Modal.Body>
          <div
            className={
              statusSalvarSucesso
                ? 'alert alert-success alerta-user'
                : 'alert alert-danger alerta-user'
            }
            style={{
              width: '100%',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              wordBreak: 'break-word',
              maxHeight: 260,
              overflowY: 'auto',
            }}
            role="alert"
          >
            {statusSalvarMsg}
          </div>
          <button
            className="btn btn-dark btn-acao-sm"
            onClick={() => setShowStatusSalvar(false)}
          >
            Ok
          </button>
        </Modal.Body>
      </Modal>
    </div>
  );
}
