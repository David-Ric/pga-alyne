import React, { useEffect, useRef, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import ProgressBar from 'react-bootstrap/ProgressBar';
import Select from 'react-select';
import api from '../../services/api';
import logoAlyne from '../../assets/logo-dark.png';
import { IItensArrayPedido } from '../../@types';

interface ILayoutOption {
  value: number;
  label: string;
  modeloPadrao?: boolean;
}

interface ImportarPedidoParceiroProps {
  codVend: number;
  parceiroId: number;
  palMPV: string;
  vendedorId: number;
  codEmpresa: number | string;
  nomeCliente?: string;
  disabled?: boolean;
  inline?: boolean;
  tabelaCarregada?: boolean;
  onImportado: (itens: IItensArrayPedido[], avisos?: string[]) => void | Promise<void>;
  onErro?: (msg: string) => void;
}

function sanitizarNomeArquivo(nome?: string) {
  const base = (nome || 'CLIENTE')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return base || 'CLIENTE';
}

function montarNomeArquivoLayoutPedido(nomeCliente?: string) {
  const data = new Date();
  const yyyy = data.getFullYear();
  const mm = String(data.getMonth() + 1).padStart(2, '0');
  const dd = String(data.getDate()).padStart(2, '0');
  return `LAYOUT_PEDIDO_${sanitizarNomeArquivo(nomeCliente)}_${yyyy}${mm}${dd}.xlsx`;
}

function extrairNomeArquivoDownload(resp: any, nomeCliente?: string) {
  const padrao = montarNomeArquivoLayoutPedido(nomeCliente);
  const xFileName = resp?.headers?.['x-file-name'] as string | undefined;
  if (xFileName?.trim()) return xFileName.trim();

  const disposition = resp?.headers?.['content-disposition'] as string | undefined;
  if (disposition) {
    const utf8Match = disposition.match(/filename\*=UTF-8''([^;\n]+)/i);
    if (utf8Match?.[1]) {
      try {
        return decodeURIComponent(utf8Match[1].trim());
      } catch {
        return utf8Match[1].trim();
      }
    }
    const match = disposition.match(/filename="?([^";\n]+)"?/i);
    if (match?.[1]) return match[1].trim();
  }

  return padrao;
}

export default function ImportarPedidoParceiro({
  codVend,
  parceiroId,
  palMPV,
  vendedorId,
  codEmpresa,
  nomeCliente,
  disabled = false,
  inline = true,
  tabelaCarregada = false,
  onImportado,
  onErro,
}: ImportarPedidoParceiroProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [layouts, setLayouts] = useState<ILayoutOption[]>([]);
  const [layoutId, setLayoutId] = useState<number | null>(null);
  const [showEscolhaLayout, setShowEscolhaLayout] = useState(false);
  const [processando, setProcessando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [mensagem, setMensagem] = useState('Processando arquivo...');
  const [importacaoConcluida, setImportacaoConcluida] = useState(false);

  const temModeloPga = layouts.some((l) => l.modeloPadrao);

  useEffect(() => {
    if (parceiroId > 0 && codVend > 0) {
      carregarLayouts();
    } else {
      setLayouts([]);
      setLayoutId(null);
    }
  }, [parceiroId, codVend]);

  async function carregarLayouts() {
    try {
      const resp = await api.get(
        `/api/LayoutPedido/parceiro?codVend=${codVend}&parceiroId=${parceiroId}`
      );
      const lista = resp.data?.data || [];
      const opcoes = lista.map((l: any) => ({
        value: l.id,
        label: l.nome || l.titulo || `Layout ${l.id}`,
        modeloPadrao: !!l.modeloPadrao,
      }));
      setLayouts(opcoes);
      const padrao = opcoes.find((o) => o.modeloPadrao);
      setLayoutId(
        opcoes.length === 1
          ? opcoes[0].value
          : padrao?.value ?? null
      );
    } catch {
      setLayouts([]);
      setLayoutId(null);
    }
  }

  function obterLayoutUsar() {
    return layoutId ?? (layouts.length === 1 ? layouts[0].value : null);
  }

  function abrirSelecaoArquivo() {
    if (disabled || processando || exportando) return;

    if (layouts.length > 1 && !layoutId) {
      setShowEscolhaLayout(true);
      return;
    }

    fileRef.current?.click();
  }

  function confirmarLayoutEscolhido() {
    if (!layoutId) {
      onErro?.('Selecione um layout.');
      return;
    }
    setShowEscolhaLayout(false);
    fileRef.current?.click();
  }

  async function exportarModeloPadrao() {
    if (disabled || processando || exportando) return;

    if (!parceiroId) {
      onErro?.('Selecione um cliente antes de exportar.');
      return;
    }
    if (!codEmpresa || String(codEmpresa) === '0') {
      onErro?.('Selecione a empresa antes de exportar.');
      return;
    }

    setExportando(true);
    setProgresso(15);
    setMensagem('Exportando arquivo...');
    try {
      const resp = await api.get('/api/LayoutPedido/exportar-direto', {
        params: {
          parceiroId,
          codVend,
          empresaId: codEmpresa,
        },
        responseType: 'blob',
        onDownloadProgress: (evt) => {
          if (evt.total) {
            setProgresso(
              Math.min(90, Math.round((evt.loaded / evt.total) * 70) + 20)
            );
          } else {
            setProgresso(50);
          }
        },
      });

      setProgresso(92);
      setMensagem('Preparando download...');

      const blob = new Blob([resp.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = extrairNomeArquivoDownload(resp, nomeCliente);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setProgresso(100);
      setMensagem('Exportação concluída!');
      await new Promise((resolve) => setTimeout(resolve, 800));
    } catch (err: any) {
      onErro?.(
        err?.response?.data?.message ||
          err?.response?.data ||
          'Falha ao exportar layout PGA.'
      );
    } finally {
      setExportando(false);
      setProgresso(0);
    }
  }

  async function processarArquivo(arquivo: File) {
    const layoutUsar = obterLayoutUsar();

    if (!layoutUsar) {
      onErro?.('Selecione um layout.');
      return;
    }
    if (!parceiroId) {
      onErro?.('Selecione um cliente antes de importar.');
      return;
    }
    if (!palMPV) {
      onErro?.('Aguarde a geração do número do pedido.');
      return;
    }
    if (!codEmpresa || String(codEmpresa) === '0') {
      onErro?.('Selecione a empresa antes de importar.');
      return;
    }

    const ext = arquivo.name.toLowerCase().slice(arquivo.name.lastIndexOf('.'));
    if (ext !== '.xlsx' && ext !== '.xls' && ext !== '.xlsm') {
      onErro?.('Formato não suportado. Utilize Excel (.xlsx, .xlsm ou .xls).');
      if (fileRef.current) fileRef.current.value = '';
      return;
    }

    setProcessando(true);
    setImportacaoConcluida(false);
    setProgresso(10);
    setMensagem('Importando arquivo...');

    const formData = new FormData();
    formData.append('layoutId', String(layoutUsar));
    formData.append('parceiroId', String(parceiroId));
    formData.append('codVend', String(codVend));
    formData.append('empresaId', String(codEmpresa));
    formData.append('arquivo', arquivo);

    try {
      setProgresso(35);
      setMensagem('Processando itens com quantidade preenchida...');

      const resp = await api.post('/api/LayoutPedido/importar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 180000,
        onUploadProgress: (evt) => {
          if (evt.total) {
            const pct = Math.min(
              55,
              Math.round((evt.loaded / evt.total) * 35) + 20
            );
            setProgresso(pct);
            setMensagem('Importando arquivo...');
          }
        },
      });

      setProgresso(85);
      setMensagem('Montando itens do pedido...');

      const data = resp.data;
      const itensApi = data?.itens || [];
      const totalImportados = Number(data?.totalImportados ?? itensApi.length);
      const totalLinhas = Number(data?.totalLinhas ?? totalImportados);

      const itensPedido: IItensArrayPedido[] = itensApi.map(
        (item: any, index: number) => ({
          vendedorId,
          palMPV: palMPV,
          produtoId: item.produtoId,
          descProduto: item.descProduto || '',
          quant: item.quant || 0,
          valUnit: item.valUnit || 0,
          valTotal: item.valTotal || 0,
          unidade: item.unidade || item.tipoUnid || 'UN',
          ordemDocumento: Number(item.linha ?? item.Linha ?? index + 1),
          produto: {
            nome: item.descProduto || '',
            aliIpi: Number(item.aliIpi || 0),
            conv: Number(item.conv || 0),
            tipoUnid: item.tipoUnid || 'UN',
            tipoUnid2: item.tipoUnid2 || 'UN2',
          },
        })
      );

      setProgresso(100);
      const avisos: string[] = data?.avisos || [];
      const avisosQuant = avisos.filter((a: string) =>
        /quantidade.*ajustada|ajustada.*quantidade/i.test(a)
      );
      let msgFinal =
        data?.mensagem ||
        `${totalImportados}/${totalLinhas} itens importados com sucesso! Pedido de venda importado com sucesso, favor conferir os itens e valores!`;
      if (avisosQuant.length > 0) {
        msgFinal +=
          '\n\nAtenção: quantidades divergentes foram arredondadas para o múltiplo do fator de conversão.';
        const detalhes = avisosQuant.slice(0, 3).join('\n');
        const extra =
          avisosQuant.length > 3
            ? `\n... e mais ${avisosQuant.length - 3} linha(s).`
            : '';
        msgFinal += `\n${detalhes}${extra}`;
      }
      setMensagem(msgFinal);
      setImportacaoConcluida(true);

      await new Promise((resolve) => setTimeout(resolve, 2800));
      await onImportado(itensPedido, avisos);
    } catch (err: any) {
      const respData = err?.response?.data;
      let msg =
        respData?.mensagem ||
        (typeof respData === 'string' ? respData : 'Falha ao importar pedido.');
      if (respData?.totalImportados != null && respData?.totalLinhas != null) {
        msg = `${respData.totalImportados}/${respData.totalLinhas} importados com sucesso!\n${msg}`;
      }
      if (respData?.avisos?.length) {
        const avisos = respData.avisos.slice(0, 5);
        const extra =
          respData.avisos.length > 5
            ? `\n... e mais ${respData.avisos.length - 5} linha(s).`
            : '';
        msg = `${msg}\n${avisos.join('\n')}${extra}`;
      }
      onErro?.(msg);
      setProgresso(100);
      setMensagem('Importação não concluída.');
    } finally {
      setProcessando(false);
      setImportacaoConcluida(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  function handleArquivoSelecionado(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    if (arquivo) {
      processarArquivo(arquivo);
    }
  }

  if (!parceiroId) {
    return null;
  }

  const btnClass = inline
    ? 'btn btn-dark btn-acao-sm'
    : 'btn btn-dark btn-direito btn-acao-sm';

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls,.xlsm"
        style={{ display: 'none' }}
        onChange={handleArquivoSelecionado}
      />
      <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          className={btnClass}
          disabled={disabled || processando || exportando || !tabelaCarregada}
          onClick={exportarModeloPadrao}
        >
          {exportando ? 'Exportando...' : 'Exportar'}
        </button>
        {layouts.length > 0 && (
          <button
            type="button"
            className={btnClass}
            disabled={disabled || processando || exportando}
            onClick={abrirSelecaoArquivo}
          >
            Importar
          </button>
        )}
      </div>

      <Modal
        className="modal-confirm"
        show={showEscolhaLayout}
        onHide={() => setShowEscolhaLayout(false)}
        backdrop="static"
      >
        <Modal.Header closeButton>
          <h1>Importar pedido</h1>
        </Modal.Header>
        <Modal.Body>
          <Select
            className="select-comp mb-3"
            options={layouts}
            value={layouts.find((l) => l.value === layoutId) || null}
            onChange={(opt) => setLayoutId(opt?.value ?? null)}
            placeholder="Digite ou selecione"
            isDisabled={processando}
          />
          <button
            type="button"
            className="btn btn-dark btn-acao-sm"
            onClick={confirmarLayoutEscolhido}
          >
            Continuar
          </button>
        </Modal.Body>
      </Modal>

      <Modal
        className="modalLoading"
        show={processando || exportando}
        backdrop="static"
        centered
      >
        <Modal.Body>
          <div className="loadingModal text-center">
            <img id="logoSankhya" src={logoAlyne} alt="Alyne" />
            <h1 style={{ marginTop: 15, fontSize: importacaoConcluida ? 22 : 18 }}>
              {mensagem}
            </h1>
            {importacaoConcluida && processando && (
              <p style={{ marginTop: 10, color: '#198754', fontWeight: 600 }}>
                Importação concluída. Confira os itens do pedido.
              </p>
            )}
            {exportando && progresso >= 100 && (
              <p style={{ marginTop: 10, color: '#198754', fontWeight: 600 }}>
                Download iniciado. Verifique o arquivo Excel.
              </p>
            )}
            <ProgressBar
              className="progress mt-3"
              animated={!importacaoConcluida && !(exportando && progresso >= 100)}
              now={progresso}
              variant={
                importacaoConcluida || (exportando && progresso >= 100)
                  ? 'success'
                  : undefined
              }
            />
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
