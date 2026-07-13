export interface FiltrosProdutosNaoPendentes {
  codGerente: number | null;
  codVendedor: number | null;
  clienteBusca: string;
  codOperacao: number | null;
  numPedido: string;
  numOrcamento: string;
  produtoBusca: string;
  codGrupo: string;
  dataEntradaInicio: string;
  dataEntradaFim: string;
}

export interface RestricaoPerfilProdutosNaoPendentes {
  codGerenteFixo: number | null;
  codVendedorFixo: number | null;
}

function escSql(valor: string): string {
  return String(valor || '').replace(/'/g, "''").trim();
}

const SQL_BASE_WHERE_CANCELADOS = `
    AND CAB.CODEMP <> 6
    AND VEN.CODVEND < 30000
    AND (VEN.CODGER IS NULL OR VEN.CODGER < 30000)`;

const SQL_JOIN_ORCAMENTO = `
  LEFT JOIN TGFVAR VAR (NOLOCK) ON VAR.NUNOTA = ITE.NUNOTA AND VAR.SEQUENCIA = ITE.SEQUENCIA`;

function buildWherePedido(
  nunotaCol: 'ITE.NUNOTA' | 'CAB.NUNOTA',
  numPedido: string
): string {
  if (!numPedido.trim()) return '';
  const ped = parseInt(numPedido.trim(), 10);
  if (Number.isNaN(ped)) return '';
  return ` AND (
    ${nunotaCol} = ${ped}
    OR EXISTS (
      SELECT 1 FROM TGFVAR VARF (NOLOCK)
      WHERE VARF.NUNOTA = ${nunotaCol} AND VARF.NUNOTAORIG = ${ped}
    )
  ) `;
}

function buildWhereOrcamento(
  nunotaCol: 'ITE.NUNOTA' | 'CAB.NUNOTA',
  numOrcamento: string
): string {
  if (!numOrcamento.trim()) return '';
  const orc = parseInt(numOrcamento.trim(), 10);
  if (Number.isNaN(orc)) return '';
  return ` AND EXISTS (
    SELECT 1 FROM TGFVAR VARF (NOLOCK)
    WHERE VARF.NUNOTA = ${nunotaCol} AND VARF.NUNOTAORIG = ${orc}
  ) `;
}

const SQL_FROM_CANCELADOS = `
  FROM TGFITE ITE (NOLOCK)
  JOIN TGFCAB CAB (NOLOCK) ON CAB.NUNOTA = ITE.NUNOTA
  JOIN AD_VGFPAR PAR (NOLOCK)
    ON PAR.CODPARC = CAB.CODPARC
    AND PAR.CLIENTE = 'S'
    AND PAR.CODPARC < 300000
  LEFT JOIN TGFPRO PRO (NOLOCK) ON PRO.CODPROD = ITE.CODPROD
  LEFT JOIN TGFGRU GRU (NOLOCK) ON GRU.CODGRUPOPROD = PRO.CODGRUPOPROD
  JOIN TGFTOP TOP1 (NOLOCK)
    ON TOP1.CODTIPOPER = CAB.CODTIPOPER
    AND CAB.DHTIPOPER = TOP1.DHALTER
  LEFT JOIN TGFVEN VEN (NOLOCK) ON VEN.CODVEND = CAB.CODVEND
  ${SQL_JOIN_ORCAMENTO}
  WHERE CAB.AD_TIPPED NOT IN (4,9)
    AND CAB.TIPMOV = 'P'
    AND CAB.CODTIPOPER BETWEEN 3001 AND 3999
    AND TOP1.ATUALFIN = '1'
    AND CAB.CODPARC NOT IN (471,512,589,1293,8489,8578)
    AND CAB.CODPARC NOT IN (8051,7956,9109)
    AND ITE.PENDENTE = 'N'
    AND ITE.QTDNEG <> ITE.QTDENTREGUE
    ${SQL_BASE_WHERE_CANCELADOS}`;

function buildWherePerfil(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null
): string {
  const codGer =
    restricao.codGerenteFixo != null
      ? restricao.codGerenteFixo
      : codGerente;
  const codVend =
    restricao.codVendedorFixo != null
      ? restricao.codVendedorFixo
      : codVendedor;

  let whereExtra = '';

  if (codGer != null && !Number.isNaN(codGer)) {
    whereExtra += ` AND VEN.CODGER = ${codGer} `;
  }
  if (codVend != null && !Number.isNaN(codVend)) {
    whereExtra += ` AND CAB.CODVEND = ${codVend} `;
  }

  return whereExtra;
}

function buildWherePeriodo(dataInicio: string, dataFim: string): string {
  let whereExtra = '';
  const inicio = escSql(dataInicio);
  const fim = escSql(dataFim);

  if (inicio) {
    whereExtra += ` AND CONVERT(DATE, CAB.DTNEG) >= '${inicio}' `;
  }
  if (fim) {
    whereExtra += ` AND CONVERT(DATE, CAB.DTNEG) <= '${fim}' `;
  }

  return whereExtra;
}

function buildWhereLista(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null,
  dataEntradaInicio: string,
  dataEntradaFim: string
): string {
  return (
    buildWherePerfil(restricao, codGerente, codVendedor) +
    buildWherePeriodo(dataEntradaInicio, dataEntradaFim)
  );
}

export {
  SQL_LISTA_COORD,
  SQL_LISTA_GRUPOS,
  SQL_LISTA_OPERACOES,
  sqlListaConsultores,
} from './pedidosCarteiraSql';

export function sqlListaPedidosCancelados(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null,
  dataEntradaInicio: string = '',
  dataEntradaFim: string = ''
): string {
  const whereLista = buildWhereLista(
    restricao,
    codGerente,
    codVendedor,
    dataEntradaInicio,
    dataEntradaFim
  );

  return `SELECT DISTINCT CAB.NUNOTA
  ${SQL_FROM_CANCELADOS}
    ${whereLista}
  ORDER BY CAB.NUNOTA DESC`;
}

export function sqlListaOrcamentosCancelados(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null,
  dataEntradaInicio: string = '',
  dataEntradaFim: string = ''
): string {
  const whereLista = buildWhereLista(
    restricao,
    codGerente,
    codVendedor,
    dataEntradaInicio,
    dataEntradaFim
  );

  return `SELECT DISTINCT VAR.NUNOTAORIG
  ${SQL_FROM_CANCELADOS}
    AND VAR.NUNOTAORIG IS NOT NULL
    ${whereLista}
  ORDER BY VAR.NUNOTAORIG DESC`;
}

export function sqlListaClientesCancelados(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null,
  dataEntradaInicio: string = '',
  dataEntradaFim: string = ''
): string {
  const whereLista = buildWhereLista(
    restricao,
    codGerente,
    codVendedor,
    dataEntradaInicio,
    dataEntradaFim
  );

  return `SELECT DISTINCT PAR.CODPARC, PAR.RAZAOSOCIAL
  ${SQL_FROM_CANCELADOS}
    ${whereLista}
  ORDER BY PAR.RAZAOSOCIAL`;
}

export function sqlListaProdutosCancelados(
  restricao: RestricaoPerfilProdutosNaoPendentes,
  codGerente: number | null,
  codVendedor: number | null,
  dataEntradaInicio: string = '',
  dataEntradaFim: string = ''
): string {
  const whereLista = buildWhereLista(
    restricao,
    codGerente,
    codVendedor,
    dataEntradaInicio,
    dataEntradaFim
  );

  return `SELECT DISTINCT
    SUBSTRING(LTRIM(RTRIM(PRO.CODPROD)),2,10) AS CODPROD,
    PRO.DESCRPROD
  ${SQL_FROM_CANCELADOS}
    AND PRO.CODPROD IS NOT NULL
    ${whereLista}
  ORDER BY PRO.DESCRPROD`;
}

export function buildProdutosNaoPendentesSql(
  filtros: FiltrosProdutosNaoPendentes,
  restricao: RestricaoPerfilProdutosNaoPendentes
): string {
  let whereExtra = buildWherePerfil(
    restricao,
    filtros.codGerente,
    filtros.codVendedor
  );

  if (filtros.codOperacao != null && !Number.isNaN(filtros.codOperacao)) {
    whereExtra += ` AND CAB.CODTIPOPER = ${filtros.codOperacao} `;
  }
  if (filtros.numPedido.trim()) {
    whereExtra += buildWherePedido('CAB.NUNOTA', filtros.numPedido);
  }
  if (filtros.numOrcamento.trim()) {
    whereExtra += buildWhereOrcamento('CAB.NUNOTA', filtros.numOrcamento);
  }
  if (filtros.codGrupo.trim()) {
    whereExtra += ` AND SUBSTRING(LTRIM(RTRIM(PRO.CODGRUPOPROD)),2,10) = '${escSql(filtros.codGrupo)}' `;
  }

  const clienteBusca = escSql(filtros.clienteBusca);
  if (clienteBusca) {
    const codCli = parseInt(clienteBusca, 10);
    if (!Number.isNaN(codCli)) {
      whereExtra += ` AND PAR.CODPARC = ${codCli} `;
    }
  }

  const produtoBusca = escSql(filtros.produtoBusca);
  if (produtoBusca) {
    whereExtra += ` AND SUBSTRING(LTRIM(RTRIM(PRO.CODPROD)),2,10) = '${produtoBusca}' `;
  }

  whereExtra += buildWherePeriodo(
    filtros.dataEntradaInicio,
    filtros.dataEntradaFim
  );

  return `SELECT
    CAB.DTNEG,
    CAB.NUNOTA,
    VAR.NUNOTAORIG,
    VEN.APELIDO AS VENDEDOR,
    GER.APELIDO AS REGIONAL,
    PAR.RAZAOSOCIAL AS CLIENTE,
    PRO.DESCRPROD,
    CASE WHEN ITE.PENDENTE = 'S' THEN 'Sim' ELSE 'Não' END PENDENTE,
    ITE.QTDNEG,
    ITE.QTDENTREGUE,
    ITE.VLRUNIT,
    ITE.QTDNEG * ITE.VLRUNIT AS VLR_QTDNEG,
    ITE.QTDENTREGUE * ITE.VLRUNIT AS VLR_QTDENT,
    CAB.VLRNOTA
  FROM TGFITE ITE (NOLOCK)
  JOIN TGFCAB CAB (NOLOCK) ON CAB.NUNOTA = ITE.NUNOTA
  JOIN AD_VGFPAR PAR (NOLOCK)
    ON PAR.CODPARC = CAB.CODPARC
    AND PAR.CLIENTE = 'S'
    AND PAR.CODPARC < 300000
  LEFT JOIN TGFPRO PRO (NOLOCK) ON PRO.CODPROD = ITE.CODPROD
  JOIN TGFTOP TOP1 (NOLOCK)
    ON TOP1.CODTIPOPER = CAB.CODTIPOPER
    AND CAB.DHTIPOPER = TOP1.DHALTER
  LEFT JOIN TGFVEN VEN (NOLOCK) ON VEN.CODVEND = CAB.CODVEND
  LEFT JOIN TGFVEN GER (NOLOCK) ON GER.CODVEND = VEN.CODGER
  ${SQL_JOIN_ORCAMENTO}
  WHERE CAB.AD_TIPPED NOT IN (4,9)
    AND CAB.TIPMOV = 'P'
    AND CAB.CODTIPOPER BETWEEN 3001 AND 3999
    AND TOP1.ATUALFIN = '1'
    AND CAB.CODPARC NOT IN (471,512,589,1293,8489,8578)
    AND CAB.CODPARC NOT IN (8051,7956,9109)
    AND ITE.PENDENTE = 'N'
    AND ITE.QTDNEG <> ITE.QTDENTREGUE
    ${SQL_BASE_WHERE_CANCELADOS}
    ${whereExtra}
  ORDER BY CAB.DTNEG DESC, CAB.NUNOTA, PRO.DESCRPROD`;
}
