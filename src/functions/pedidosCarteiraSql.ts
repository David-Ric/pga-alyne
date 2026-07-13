export interface FiltrosPedidosCarteira {
  codGerente: number | null;
  codVendedor: number | null;
  clienteModo: 'codigo' | 'nome';
  clienteBusca: string;
  codOperacao: number | null;
  numPedido: string;
  numOrcamento: string;
  produtoModo: 'codigo' | 'nome';
  produtoBusca: string;
  codGrupo: string;
  dataEntradaInicio: string;
  dataEntradaFim: string;
}

export interface RestricaoPerfilCarteira {
  codGerenteFixo: number | null;
  codVendedorFixo: number | null;
}

function escSql(valor: string): string {
  return String(valor || '').replace(/'/g, "''").trim();
}

const SQL_BASE_WHERE = `
    AND CAB.CODEMP <> 6
    AND VEN.CODVEND < 30000
    AND (VEN.CODGER IS NULL OR VEN.CODGER < 30000)`;

function buildWherePerfil(
  restricao: RestricaoPerfilCarteira,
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
  restricao: RestricaoPerfilCarteira,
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

const SQL_FROM_CARTEIRA = `
  FROM TGFITE ITE (NOLOCK)
  JOIN TGFCAB CAB (NOLOCK) ON CAB.NUNOTA = ITE.NUNOTA
  JOIN TGFPRO PRO (NOLOCK) ON PRO.CODPROD = ITE.CODPROD
  JOIN TGFPAR PAR (NOLOCK) ON PAR.CODPARC = CAB.CODPARC
  JOIN TGFVEN VEN (NOLOCK) ON VEN.CODVEND = CAB.CODVEND
  JOIN TGFTOP TOP1 (NOLOCK) ON TOP1.CODTIPOPER = CAB.CODTIPOPER AND CAB.DHTIPOPER = TOP1.DHALTER
  ${SQL_JOIN_ORCAMENTO}
  WHERE CAB.TIPMOV = 'P'
    AND CAB.CODTIPOPER BETWEEN 3000 AND 3999
    AND CAB.CODPARC NOT IN (471,512,1293)
    AND SUBSTRING(CONVERT(VARCHAR,ITE.CODPROD),2,2)='20'
    AND CAB.DTENTSAI >= '2018-01-01'
    AND ITE.PENDENTE = 'S'
    AND ITE.QTDNEG - ITE.QTDENTREGUE > 0
    ${SQL_BASE_WHERE}`;

export function buildPedidosCarteiraSql(
  filtros: FiltrosPedidosCarteira,
  restricao: RestricaoPerfilCarteira
): string {
  const codGer =
    restricao.codGerenteFixo != null
      ? restricao.codGerenteFixo
      : filtros.codGerente;
  const codVend =
    restricao.codVendedorFixo != null
      ? restricao.codVendedorFixo
      : filtros.codVendedor;

  let whereExtra = '';

  if (codGer != null && !Number.isNaN(codGer)) {
    whereExtra += ` AND VEN.CODGER = ${codGer} `;
  }
  if (codVend != null && !Number.isNaN(codVend)) {
    whereExtra += ` AND CAB.CODVEND = ${codVend} `;
  }
  if (filtros.codOperacao != null && !Number.isNaN(filtros.codOperacao)) {
    whereExtra += ` AND CAB.CODTIPOPER = ${filtros.codOperacao} `;
  }
  if (filtros.numPedido.trim()) {
    whereExtra += buildWherePedido('ITE.NUNOTA', filtros.numPedido);
  }
  if (filtros.numOrcamento.trim()) {
    whereExtra += buildWhereOrcamento('ITE.NUNOTA', filtros.numOrcamento);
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
    DATEDIFF(DAY, CAB.DTNEG, GETDATE()) AS DIAS,
    CAB.DTNEG,
    ITE.NUNOTA,
    MAX(VAR.NUNOTAORIG) AS NUNOTAORIG,
    UFS.UF,
    CID.NOMECID,
    VEN.CODVEND,
    VEN.APELIDO,
    PAR.CODPARC,
    PAR.NOMEPARC,
    SUBSTRING(LTRIM(RTRIM(PRO.CODGRUPOPROD)),2,10) AS CODGRUPO,
    GRU.DESCRGRUPOPROD,
    SUBSTRING(LTRIM(RTRIM(PRO.CODPROD)),2,10) AS CODPROD,
    PRO.DESCRPROD,
    SUM(ITE.QTDNEG - ITE.QTDENTREGUE) AS QTDPED,
    ROUND(SUM((ITE.QTDNEG - ITE.QTDENTREGUE) * ITE.VLRUNIT), 2) AS VLRPED,
    CAB.CODTIPOPER
  FROM TGFITE ITE (NOLOCK)
  JOIN TGFCAB CAB (NOLOCK) ON CAB.NUNOTA = ITE.NUNOTA
  JOIN TGFPRO PRO (NOLOCK) ON PRO.CODPROD = ITE.CODPROD
  JOIN TGFGRU GRU (NOLOCK) ON GRU.CODGRUPOPROD = PRO.CODGRUPOPROD
  JOIN TGFPAR PAR (NOLOCK) ON PAR.CODPARC = CAB.CODPARC
  JOIN TGFVEN VEN (NOLOCK) ON VEN.CODVEND = CAB.CODVEND
  JOIN TSICID CID (NOLOCK) ON CID.CODCID = PAR.CODCID
  JOIN TSIUFS UFS (NOLOCK) ON UFS.CODUF = CID.UF
  JOIN TGFTOP TOP1 (NOLOCK) ON TOP1.CODTIPOPER = CAB.CODTIPOPER AND CAB.DHTIPOPER = TOP1.DHALTER
  ${SQL_JOIN_ORCAMENTO}
  WHERE CAB.TIPMOV = 'P'
    AND CAB.CODTIPOPER BETWEEN 3000 AND 3999
    AND CAB.CODPARC NOT IN (471,512,1293)
    AND SUBSTRING(CONVERT(VARCHAR,ITE.CODPROD),2,2)='20'
    AND CAB.DTENTSAI >= '2018-01-01'
    AND ITE.PENDENTE = 'S'
    AND ITE.QTDNEG - ITE.QTDENTREGUE > 0
    ${SQL_BASE_WHERE}
    ${whereExtra}
  GROUP BY
    CAB.DTNEG, ITE.NUNOTA, UFS.UF, CID.NOMECID, VEN.CODVEND, VEN.APELIDO,
    PAR.CODPARC, PAR.NOMEPARC,
    SUBSTRING(LTRIM(RTRIM(PRO.CODGRUPOPROD)),2,10), GRU.DESCRGRUPOPROD,
    SUBSTRING(LTRIM(RTRIM(PRO.CODPROD)),2,10), PRO.DESCRPROD, CAB.CODTIPOPER
  ORDER BY DATEDIFF(DAY, CAB.DTNEG, GETDATE()) DESC, CAB.DTNEG, ITE.NUNOTA, PRO.DESCRPROD`;
}

export const SQL_LISTA_COORD = `SELECT DISTINCT
  VDO.CODGER AS SUPER,
  GER.APELIDO AS NOMESUP
FROM TGFVEN VDO (NOLOCK)
LEFT JOIN TGFVEN GER (NOLOCK) ON GER.CODVEND = VDO.CODGER
WHERE VDO.CODGER IS NOT NULL
  AND VDO.CODGER < 30000
  AND VDO.CODGER <> 15048
  AND VDO.CODGER <> 15086
  AND VDO.CODGER <> 15014
  AND VDO.CODGER <> 15064
  AND VDO.CODGER <> 30092
  AND UPPER(GER.APELIDO) NOT LIKE '%MARKET%'
ORDER BY GER.APELIDO`;

export function sqlListaConsultores(codGer: number | null): string {
  if (codGer == null || Number.isNaN(codGer)) {
    return `SELECT VEN.CODVEND, VEN.APELIDO
      FROM TGFVEN VEN (NOLOCK)
      WHERE VEN.TIPVEND <> 'G'
      AND VEN.CODVEND < 30000
      ORDER BY VEN.APELIDO`;
  }
  return `SELECT VEN.CODVEND, VEN.APELIDO
    FROM TGFVEN VEN (NOLOCK)
    WHERE VEN.CODGER = ${codGer}
    AND VEN.TIPVEND <> 'G'
    AND VEN.CODVEND < 30000
    ORDER BY VEN.APELIDO`;
}

export const SQL_LISTA_OPERACOES = `SELECT DISTINCT CODTIPOPER, DESCROPER
  FROM TGFTOP (NOLOCK)
  WHERE CODTIPOPER BETWEEN 3000 AND 3999
  ORDER BY CODTIPOPER`;

export const SQL_LISTA_GRUPOS = `SELECT DISTINCT SUBSTRING(LTRIM(RTRIM(CODGRUPOPROD)),2,10) CODGRUPOPROD, DESCRGRUPOPROD
  FROM TGFGRU (NOLOCK)
  WHERE ANALITICO = 'S'
  AND SUBSTRING(LTRIM(RTRIM(CODGRUPOPROD)),1,1) = 1
  ORDER BY DESCRGRUPOPROD`;

export function sqlListaPedidos(
  restricao: RestricaoPerfilCarteira,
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

  return `SELECT DISTINCT ITE.NUNOTA
  ${SQL_FROM_CARTEIRA}
    ${whereLista}
  ORDER BY ITE.NUNOTA DESC`;
}

export function sqlListaOrcamentos(
  restricao: RestricaoPerfilCarteira,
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
  ${SQL_FROM_CARTEIRA}
    AND VAR.NUNOTAORIG IS NOT NULL
    ${whereLista}
  ORDER BY VAR.NUNOTAORIG DESC`;
}

export function sqlListaClientes(
  restricao: RestricaoPerfilCarteira,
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

  return `SELECT DISTINCT PAR.CODPARC, PAR.NOMEPARC
  ${SQL_FROM_CARTEIRA}
    ${whereLista}
  ORDER BY PAR.NOMEPARC`;
}

export function sqlListaProdutos(
  restricao: RestricaoPerfilCarteira,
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
  ${SQL_FROM_CARTEIRA}
    ${whereLista}
  ORDER BY PRO.DESCRPROD`;
}
