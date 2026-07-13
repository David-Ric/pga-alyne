export interface FiltrosVendasLancamentos {
  uf: string;
  codGerente: number | null;
  codCliente: string;
  codProduto: string;
}

export interface RestricaoPerfilVendasLancamentos {
  codGerenteFixo: number | null;
  codVendedorFixo: number | null;
}

export const LISTA_UF = [
  { value: '', label: 'TODOS' },
  { value: 'AC', label: 'AC' },
  { value: 'AL', label: 'AL' },
  { value: 'AP', label: 'AP' },
  { value: 'AM', label: 'AM' },
  { value: 'BA', label: 'BA' },
  { value: 'CE', label: 'CE' },
  { value: 'DF', label: 'DF' },
  { value: 'ES', label: 'ES' },
  { value: 'GO', label: 'GO' },
  { value: 'MA', label: 'MA' },
  { value: 'MT', label: 'MT' },
  { value: 'MS', label: 'MS' },
  { value: 'MG', label: 'MG' },
  { value: 'PA', label: 'PA' },
  { value: 'PB', label: 'PB' },
  { value: 'PR', label: 'PR' },
  { value: 'PE', label: 'PE' },
  { value: 'PI', label: 'PI' },
  { value: 'RJ', label: 'RJ' },
  { value: 'RN', label: 'RN' },
  { value: 'RS', label: 'RS' },
  { value: 'RO', label: 'RO' },
  { value: 'RR', label: 'RR' },
  { value: 'SC', label: 'SC' },
  { value: 'SP', label: 'SP' },
  { value: 'SE', label: 'SE' },
  { value: 'TO', label: 'TO' },
];

const MESES_ABREV = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export function labelsMesesAnoAtual(): string[] {
  return [...MESES_ABREV];
}

function escSql(valor: string): string {
  return String(valor || '').replace(/'/g, "''").trim();
}

const SQL_VENDAS_AGREGADAS = `
  FROM (
    SELECT
      PAR.CODPARC,
      V.CODVEND,
      V.CODPROD,
      V.ANOMES,
      SUM(ISNULL(V.FIN, 0)) AS FIN
    FROM TGFPAR PAR (NOLOCK)
    JOIN AD_VVENDAS55_NOVA V (NOLOCK) ON V.CGC_CPF = PAR.CGC_CPF
    WHERE PAR.CLIENTE = 'S'
      AND PAR.CODPARC NOT IN (SELECT CODPARC FROM TGFPAR (NOLOCK) WHERE CODPARC BETWEEN 300000 AND 399999)
      AND V.CODVEND NOT IN (SELECT CODVEND FROM TGFVEN (NOLOCK) WHERE CODVEND BETWEEN 30001 AND 39999)
      AND V.ANOMES >= YEAR(GETDATE()) * 100 + 1
      AND V.ANOMES <= YEAR(GETDATE()) * 100 + 12
    GROUP BY PAR.CODPARC, V.CODVEND, V.CODPROD, V.ANOMES
  ) VENDAS
  JOIN TGFPAR PAR (NOLOCK) ON PAR.CODPARC = VENDAS.CODPARC
  JOIN TGFVEN VEN (NOLOCK) ON VEN.CODVEND = VENDAS.CODVEND
  JOIN TGFVEN GER (NOLOCK) ON GER.CODVEND = CASE WHEN VEN.CODGER = 0 THEN 14657 ELSE VEN.CODGER END
  LEFT JOIN TGFPAR PARV (NOLOCK) ON PARV.CODPARC = VEN.CODPARC AND PARV.VENDEDOR = 'S'
  LEFT JOIN TSICID CID (NOLOCK) ON CID.CODCID = PAR.CODCID
  LEFT JOIN TSIUFS UFS (NOLOCK) ON UFS.CODUF = CID.UF
  LEFT JOIN TGFPRO PRO (NOLOCK) ON CONVERT(VARCHAR, PRO.CODPROD) = '1' + VENDAS.CODPROD
  WHERE 1 = 1`;

function buildWherePerfil(restricao: RestricaoPerfilVendasLancamentos): string {
  let whereExtra = '';
  if (restricao.codGerenteFixo != null && !Number.isNaN(restricao.codGerenteFixo)) {
    whereExtra += ` AND GER.CODVEND = ${restricao.codGerenteFixo} `;
  }
  if (restricao.codVendedorFixo != null && !Number.isNaN(restricao.codVendedorFixo)) {
    whereExtra += ` AND VENDAS.CODVEND = ${restricao.codVendedorFixo} `;
  }
  return whereExtra;
}

function buildWherePerfilLista(
  restricao: RestricaoPerfilVendasLancamentos,
  aliasVend: string
): string {
  let whereExtra = '';
  if (restricao.codVendedorFixo != null && !Number.isNaN(restricao.codVendedorFixo)) {
    whereExtra += ` AND ${aliasVend}.CODVEND = ${restricao.codVendedorFixo} `;
  }
  if (restricao.codGerenteFixo != null && !Number.isNaN(restricao.codGerenteFixo)) {
    whereExtra += ` AND EXISTS (
      SELECT 1 FROM TGFVEN VEN2 (NOLOCK)
      WHERE VEN2.CODVEND = ${aliasVend}.CODVEND
      AND CASE WHEN VEN2.CODGER = 0 THEN 14657 ELSE VEN2.CODGER END = ${restricao.codGerenteFixo}
    ) `;
  }
  return whereExtra;
}

function buildWhereFiltros(filtros: FiltrosVendasLancamentos): string {
  let whereExtra = '';

  if (filtros.uf.trim()) {
    whereExtra += ` AND ISNULL(UFS.UF, '') = '${escSql(filtros.uf)}' `;
  }
  if (filtros.codGerente != null && !Number.isNaN(filtros.codGerente)) {
    whereExtra += ` AND GER.CODVEND = ${filtros.codGerente} `;
  }
  if (filtros.codCliente.trim()) {
    const codCli = parseInt(filtros.codCliente.trim(), 10);
    if (!Number.isNaN(codCli)) {
      whereExtra += ` AND PAR.CODPARC = ${codCli} `;
    }
  }
  if (filtros.codProduto.trim()) {
    whereExtra += ` AND VENDAS.CODPROD = '${escSql(filtros.codProduto)}' `;
  }

  return whereExtra;
}

function buildSelectMeses(): string {
  const partes: string[] = [];
  for (let m = 1; m <= 12; m += 1) {
    const idx = String(m).padStart(2, '0');
    partes.push(
      `SUM(CASE WHEN VENDAS.ANOMES % 100 = ${m} THEN VENDAS.FIN ELSE 0 END) AS M${idx}`
    );
  }
  partes.push(`SUM(VENDAS.FIN) AS MTOTAL`);
  return partes.join(',\n    ');
}

export function buildVendasLancamentosSql(
  filtros: FiltrosVendasLancamentos,
  restricao: RestricaoPerfilVendasLancamentos
): string {
  const whereExtra =
    buildWherePerfil(restricao) + buildWhereFiltros(filtros);

  return `SELECT
    ISNULL(UFS.UF, '') AS UFCLI,
    GER.CODVEND AS CODSUP,
    GER.APELIDO AS NOMESUP,
    ISNULL(PARV.RAZAOSOCIAL, VEN.APELIDO) AS NOMEVEND,
    PAR.CODPARC AS CODPARC,
    PAR.RAZAOSOCIAL AS NOMECLI,
    VENDAS.CODPROD,
    ISNULL(PRO.DESCRPROD, '') AS DESCPROD,
    ${buildSelectMeses()}
  ${SQL_VENDAS_AGREGADAS}
    ${whereExtra}
  GROUP BY
    ISNULL(UFS.UF, ''),
    GER.CODVEND,
    GER.APELIDO,
    ISNULL(PARV.RAZAOSOCIAL, VEN.APELIDO),
    PAR.CODPARC,
    PAR.RAZAOSOCIAL,
    VENDAS.CODPROD,
    ISNULL(PRO.DESCRPROD, '')
  ORDER BY UFCLI, NOMESUP, NOMEVEND, NOMECLI, VENDAS.CODPROD`;
}

export {
  SQL_LISTA_COORD,
} from './pedidosCarteiraSql';

export function sqlListaClientesLancamentos(
  restricao: RestricaoPerfilVendasLancamentos
): string {
  return `SELECT DISTINCT PAR.CODPARC, PAR.RAZAOSOCIAL
  FROM TGFPAR PAR (NOLOCK)
  JOIN AD_VVENDAS55_NOVA V (NOLOCK) ON V.CGC_CPF = PAR.CGC_CPF
  WHERE PAR.CLIENTE = 'S'
    AND PAR.CODPARC NOT IN (SELECT CODPARC FROM TGFPAR (NOLOCK) WHERE CODPARC BETWEEN 300000 AND 399999)
    AND V.CODVEND NOT IN (SELECT CODVEND FROM TGFVEN (NOLOCK) WHERE CODVEND BETWEEN 30001 AND 39999)
    AND V.ANOMES >= YEAR(GETDATE()) * 100 + 1
    AND V.ANOMES <= YEAR(GETDATE()) * 100 + 12
    ${buildWherePerfilLista(restricao, 'V')}
  ORDER BY PAR.RAZAOSOCIAL`;
}

export function sqlListaProdutosLancamentos(
  restricao: RestricaoPerfilVendasLancamentos
): string {
  return `SELECT DISTINCT V.CODPROD, ISNULL(PRO.DESCRPROD, '') AS DESCRPROD
  FROM AD_VVENDAS55_NOVA V (NOLOCK)
  JOIN TGFPAR PAR (NOLOCK) ON PAR.CGC_CPF = V.CGC_CPF AND PAR.CLIENTE = 'S'
  LEFT JOIN TGFPRO PRO (NOLOCK) ON CONVERT(VARCHAR, PRO.CODPROD) = '1' + V.CODPROD
  WHERE PAR.CODPARC NOT IN (SELECT CODPARC FROM TGFPAR (NOLOCK) WHERE CODPARC BETWEEN 300000 AND 399999)
    AND V.CODVEND NOT IN (SELECT CODVEND FROM TGFVEN (NOLOCK) WHERE CODVEND BETWEEN 30001 AND 39999)
    AND V.ANOMES >= YEAR(GETDATE()) * 100 + 1
    AND V.ANOMES <= YEAR(GETDATE()) * 100 + 12
    ${buildWherePerfilLista(restricao, 'V')}
  ORDER BY DESCRPROD`;
}
