type RecebimentoNavBarHandler = (origem?: string) => Promise<void> | void;

declare global {
  interface Window {
    __portalRecebimentoNavBar?: RecebimentoNavBarHandler;
  }
}

export function registrarRecebimentoNavBarHandler(
  handler: RecebimentoNavBarHandler
) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  window.__portalRecebimentoNavBar = handler;

  return () => {
    if (window.__portalRecebimentoNavBar === handler) {
      delete window.__portalRecebimentoNavBar;
    }
  };
}

export async function chamarRecebimentoNavBar(origem = 'externo') {
  if (
    typeof window === 'undefined' ||
    typeof window.__portalRecebimentoNavBar !== 'function'
  ) {
    throw new Error('Fluxo de recebimento do SideNavBar indisponivel.');
  }

  await window.__portalRecebimentoNavBar(origem);
}
