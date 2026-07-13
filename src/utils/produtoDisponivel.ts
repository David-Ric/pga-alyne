/** Prefixo CODPROD: 1=Indústria (120), 2=Distribuidora (220), 3=Distribuidora SP (320). */
export function obterPrefixoCodProdEmpresa(
  empresaId: number | string
): string | null {
  const id = Number(empresaId);
  if (id === 1) return '120';
  if (id === 2) return '220';
  if (id === 3) return '320';
  return null;
}

export function produtoPertenceEmpresa(
  produtoId: number | string,
  empresaId: number | string
): boolean {
  if (!empresaId || String(empresaId) === '0') return true;
  const idProdString = String(produtoId);
  const prefixo = obterPrefixoCodProdEmpresa(empresaId);
  if (prefixo) return idProdString.startsWith(prefixo);
  const regex = new RegExp(`^0*${empresaId}`);
  return regex.test(idProdString);
}

export function obterCodigosProdutosInativosLocal(): Set<number> {
  try {
    const raw = localStorage.getItem('@Portal/produtosInativos');
    const lista = raw ? JSON.parse(raw) : [];
    return new Set(
      (Array.isArray(lista) ? lista : [])
        .map((x: any) => Number(x?.codigo ?? x?.Codigo ?? 0))
        .filter((n: number) => n > 0)
    );
  } catch {
    return new Set();
  }
}

/** Produto disponível para venda: Ativo=S, Descontinuado≠S e fora de ProdutoInativo. */
export function produtoDisponivelParaVenda(produto: any): boolean {
  if (!produto) return false;

  const ativo = String(produto?.ativo ?? produto?.Ativo ?? 'S')
    .trim()
    .toUpperCase();
  if (ativo === 'N') return false;

  const descontinuado = String(
    produto?.descontinuado ?? produto?.Descontinuado ?? 'N'
  )
    .trim()
    .toUpperCase();
  if (descontinuado === 'S') return false;

  const codigo = Number(produto?.id ?? produto?.Id ?? 0);
  if (codigo > 0 && obterCodigosProdutosInativosLocal().has(codigo)) {
    return false;
  }

  return true;
}

export function filtrarItensTabelaProdutosDisponiveis<T extends { produtos?: any }>(
  itens: T[]
): T[] {
  return (Array.isArray(itens) ? itens : []).filter((item) =>
    produtoDisponivelParaVenda(item?.produtos)
  );
}
