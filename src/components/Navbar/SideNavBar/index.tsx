import React, { useState, useEffect, useMemo, useRef } from 'react';
import './SideNavBar.scss';
import {
  MdArrowForwardIos,
  MdGroups,
  MdMenuBook,
  MdOutlineAdminPanelSettings,
  MdOutlinePriceChange,
  MdOutlineRequestPage,
  MdTableView,
} from 'react-icons/md';

import './navbarDashDark.scss';
import { Link, useLocation } from 'react-router-dom';
import {
  AiFillPrinter,
  AiOutlinePieChart,
  AiOutlineUsergroupAdd,
  AiTwotoneBank,
} from 'react-icons/ai';
import {
  ImBriefcase,
  ImNewspaper,
  ImUngroup,
  ImUserPlus,
  ImUsers,
} from 'react-icons/im';
import {
  BsBuilding,
  BsPlusSquare,
  BsFillFileEarmarkRichtextFill,
  BsCardImage,
  BsMenuButtonWideFill,
  BsMap,
  BsCalculator,
  BsArrowUpRightSquareFill,
  BsNewspaper,
  BsSearch,
} from 'react-icons/bs';
import { GoFileSubmodule, GoGraph } from 'react-icons/go';
import { IoIosClose } from 'react-icons/io';
import { BsCoin } from 'react-icons/bs';
import { FiUsers } from 'react-icons/fi';
import {
  FaHospitalUser,
  FaLayerGroup,
  FaIndustry,
  FaSearchMinus,
  FaRegAddressCard,
  FaSearchPlus,
  FaRegObjectUngroup,
  FaCogs,
  FaRegCreditCard,
  FaUserTie,
  FaUserTimes,
  FaRegMoneyBillAlt,
  FaUserCheck,
  FaBars,
} from 'react-icons/fa';
import { TiShoppingCart } from 'react-icons/ti';
import { useAppOnlineStatus } from '../../../provider/PortalContext';
import { RiPagesLine, RiShoppingBag3Line } from 'react-icons/ri';
import { TbBusinessplan, TbReport, TbReportSearch } from 'react-icons/tb';
import api from '../../../services/api';
import Modal from 'react-bootstrap/Modal';
import Accordion from 'react-bootstrap/Accordion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCoffee } from '@fortawesome/free-solid-svg-icons';
import Alert from '../../Alert';
import { MdOutlineAppRegistration } from 'react-icons/md';
import {
  IComunicadocomercial,
  iDadosUsuario,
  iGrupoUsuario,
  iMenu,
  IMenuPermissao,
  iPaginaPermissao,
  iPaginas,
  iSubMenuPermissao,
  iTipoNegociacao,
  iUsuarios,
} from '../../../@types';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { GrDocumentPerformance, GrTableAdd } from 'react-icons/gr';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'font-awesome/css/font-awesome.min.css';
import { useNavigate } from 'react-router-dom';
import logoSankhya from '../../../assets/logosankhya.png';
import logoAlyne from '../../../assets/logo-dark.png';
import logoComunicado from '../../../assets/logoComunicado.png';
import ProgressBar from 'react-bootstrap/ProgressBar';
import { HiRefresh, HiShoppingBag } from 'react-icons/hi';
import { BsGraphUp } from 'react-icons/bs';
import { HiOutlineDocumentChartBar } from 'react-icons/hi2';
import {
  BiIdCard,
  BiLogIn,
  BiMessageDetail,
  BiMessageSquareDots,
  BiMessageSquareEdit,
  BiMoney,
  BiUserVoice,
} from 'react-icons/bi';
import { openDB, DBSchema } from 'idb';

import {
  criarBancoDados,
  limparBancoLocalMantendoPedidos,
  versao,
} from '../../../data/indexedDB';
import { registrarRecebimentoNavBarHandler } from '../../../services/recebimentoNavBar';

//import path from 'path';
interface PostLido {
  comunicadoId: number;
  titulo: string;
  lidoEm: string;
  usuarioID: number;
}

interface PgamobileDB extends DBSchema {
  usuario: {
    key: number;
    value: {
      id: number;
      username: string;
      email: string;
      grupoId: number;
      status: string;
      funcao: string;
      password: string;
      nomeCompleto: string;
      token: string;
      imagemURL: string;
      primeiroLoginAdm: boolean;
    };
  };
  usuarioPermissaoMenu: {
    key: number;
    value: {
      id: number;
      codigo: number;
      nome: string;
      paginaPermissao: [
        {
          id: number;
          codigo: number;
          nome: string;
          menuPermissaoId: number;
          subMenuPermissaoId: number;
          usuarioId: number;
        }
      ];
      usuarioId: number;
    };
  };
  usuarioPermissaoPagina: {
    key: number;
    value: {
      id: number;
      codigo: number;
      nome: string;
      menuPermissaoId: number;
      subMenuPermissaoId: number;
      usuarioId: number;
    };
  };
  grupoPermissaoMenu: {
    key: number;
    value: {
      id: number;
      codigo: number;
      nome: string;
      paginaPermissao: [
        {
          id: number;
          codigo: number;
          nome: string;
          menuPermissaoId: number;
          subMenuPermissaoId: number;
          grupoUsuarioId: number;
        }
      ];
      grupoUsuarioId: number;
    };
  };
  grupoPermissaoPagina: {
    key: number;
    value: {
      id: number;
      codigo: number;
      nome: string;
      menuPermissaoId: number;
      subMenuPermissaoId: number;
      grupoUsuarioId: number;
    };
  };
  grafico: {
    key: number;
    value: {
      id: number;
      Mes: string;
      AnoAtual: number;
      AnoAnterior: number;
    };
  };
  vendaMeta: {
    key: number;
    value: {
      id: number;
      month: string;
      meta: number;
      actual: number;
      color: string;
    };
  };
  valorAnterior: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  valorAtual: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  metaMes: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  vendaMes: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  quantFaturar: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  valorFaturar: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  quantPedidoOrcamento: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  valorPedidoOrcamento: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  quantPedidos: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  valorTotalAno: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  valorPedidos: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  clienteSemVenda: {
    key: number;
    value: {
      id: number;
      valor: number;
    };
  };
  vendedor: {
    key: number;
    value: {
      id: number;
      codVendedor: number;
      nome: string;
      status: string;
      regiao: string;
      email: string;
      tipo: string;
      atuaCompras: boolean;
      atualizadoEm: string;
    };
  };
  tipoNegociacao: {
    key: number;
    value: {
      id: number;
      descricao: string;
      atualizadoEm: string;
      Natureza: string;
    };
  };
  parceiro: {
    key: number;
    value: {
      id: number;
      codParceiro: number;
      nome: string;
      tipoPessoa: string;
      nomeFantasia: string;
      cnpj_Cpf: string;
      email: string;
      fone: string;
      canal: string;
      classificacao: string;
      tamanhoLoja: string;
      endereco: string;
      bairro: string;
      municipio: string;
      uf: string;
      lat: string;
      long: string;
      lc: number;
      sc: number;
      status: string;
      semVisita: boolean;
      primeiraSem: boolean;
      segundaSem: boolean;
      terceiraSem: boolean;
      quartaSem: boolean;
      quintaSem: boolean;
      segunda: boolean;
      terca: boolean;
      quarta: boolean;
      quinta: boolean;
      sexta: boolean;
      sabado: boolean;
      tipoNegociacao: string;
      empresa: string;
      vendedorId: number;
      vendedor: {
        id: number;
        nome: string;
        status: string;
        regiao: string;
        email: string;
        tipo: string;
        atuaCompras: boolean;
        atualizadoEm: string;
      };
      descTipoNegociacao: string;
      tabelaPrecoParceiro: [
        {
          id: number;
          empresaId: number;
          empresa: {
            id: number;
            descricao: string;
            atualizadoEm: string;
          };
          parceiroId: number;
          tabelaPrecoId: number;
          tabelaPreco: {
            id: number;
            codigo: number;
            descricao: string;
            dataInicial: string;
            dataFinal: string;
            itemTabela: [
              {
                id: number;
                tabelaPrecoId: number;
                idProd: number;
                preco: number;
                produtos: {
                  id: number;
                  nome: string;
                  tipoUnid: string;
                  tipoUnid2: string;
                  conv: number;
                  ipi: number;
                  grupoProdutoId: number;
                  grupoProduto: {
                    id: number;
                    nome: string;
                    atualizadoEm: string;
                  };
                  atualizadoEm: string;
                };
                atualizadoEm: string;
              }
            ];
            atualizadoEm: string;
          };
          atualizadoEm: string;
        }
      ];
      titulo: [
        {
          id: number;
          empresaId: number;
          parceiroId: number;
          nuUnico: number;
          parcela: number;
          dataEmissao: string;
          dataVencim: string;
          valor: number;
        }
      ];
      atualizadoEm: string;
    };
  };
  grupoProduto: {
    key: number;
    value: {
      id: number;
      nome: string;
      atualizadoEm: string;
    };
  };
  produto: {
    key: number;
    value: {
      id: number;
      codigo: string;
      nome: string;
      grupoProdutoId: number;
      ipi: number;
      grupoProduto: {
        id: number;
        nome: string;
        atualizadoEm: string;
      };
      atualizadoEm: string;
      conv: number;
      tipoUnid: string;
      tipoUnid2: string;
    };
  };
  tabelaPreco: {
    key: number;
    value: {
      id: number;
      codigo: number;
      descricao: string;
      dataInicial: string;
      dataFinal: string;
      atualizadoEm: string;
      itemTabela: [
        {
          id: number;
          idTabelaPreco: number;
          idProd: number;
          atualizadoEm: string;
          produtos: {
            id: number;
            codigo: string;
            nome: string;
            idGrupo: string;
            nomeGrupo: string;
          };
          preco: number;
        }
      ];
    };
  };
  itemTabela: {
    key: number;
    value: {
      id: number;
      tabelaPrecoId: number;
      idProd: number;
      preco: number;
      produtos: {
        id: number;
        nome: string;
        tipoUnid: string;
        tipoUnid2: string;
        conv: number;
        grupoProdutoId: number;
        ipi: number;
        grupoProduto: {
          id: number;
          nome: string;
          atualizadoEm: string;
        };
        atualizadoEm: string;
      };
      atualizadoEm: string;
    };
  };
  tabelaPrecoParceiro: {
    key: number;
    value: {
      id: number;
      empresaId: number;
      empresa: {
        id: number;
        descricao: string;
        atualizadoEm: string;
      };
      parceiroId: number;
      tabelaPrecoId: number;
      tabelaPreco: {
        id: number;
        codigo: number;
        descricao: string;
        dataInicial: string;
        dataFinal: string;
        itemTabela: [
          {
            id: number;
            tabelaPrecoId: number;
            idProd: number;
            preco: number;
            produtos: {
              id: number;
              nome: string;
              tipoUnid: string;
              tipoUnid2: string;
              conv: number;
              grupoProdutoId: number;
              ipi: number;
              grupoProduto: {
                id: number;
                nome: string;
                atualizadoEm: string;
              };
              atualizadoEm: string;
            };
            atualizadoEm: string;
          }
        ];
        atualizadoEm: string;
      };
      atualizadoEm: string;
    };
  };
  titulo: {
    key: number;
    value: {
      dataEmissao: string;
      dataVencim: string;
      empresaId: number;
      id: number;
      nuUnico: number;
      parceiroId: number;
      parcela: number;
      valor: number;
    };
  };
  cabecalhoPedidoVenda: {
    key: number;
    value: {
      id: number;
      filial: string;
      lote: string;
      vendedorId: number;
      palMPV: string;
      tipoNegociacaoId: number;
      parceiroId: number;
      data: string;
      valor: number;
      dataEntrega: string;
      observacao: string;
      baixado: string;
      pedido: string;
      status: string;
      tipPed: string;
      sincronizado?: string;
    };
  };
  itemPedidoVenda: {
    key: number;
    value: {
      id: number;
      vendedorId: number;
      palMPV: string;
      produtoId: number;
      descProduto: string;
      quant: number;
      valUnit: number;
      valTotal: number;
      unidade: string;
      sincronizado?: string;
    };
  };
  tabelaPrecoAdicional: {
    key: number;
    value: {
      id: number;
      empresaId: number;
      idProd: number;
      parceiroId: number;
      preco: number;
      atualizadoem: string;
    };
  };
}
interface IcabecalhoPedido {
  id: number;
  filial: string;
  lote: string;
  vendedorId: number;
  palMPV: string;
  tipoNegociacaoId: number;
  parceiroId: number;
  data: string;
  valor: number;
  dataEntrega: string;
  observacao: string;
  baixado: string;
  pedido: string;
  status: string;
  tipPed: string;
  sincronizado?: string;
}

interface iItemPedido {
  id: number;
  vendedorId: number;
  palMPV: string;
  produtoId: number;
  descProduto: string;
  quant: number;
  valUnit: number;
  valTotal: number;
  unidade: string;
  sincronizado?: string;
}

export default function SideNavBar() {
  const usuario: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );

  const COD_PAGINA_ATUALIZACAO_SANKHYA = 5000;
  const COD_PAGINA_GESTAO_DOCUMENTOS = 300;
  const COD_PAGINA_CADASTRO_API = 302;
  const COD_PAGINA_LAYOUT_PEDIDOS = 303;

  const menuPrincipal: iMenu[] = JSON.parse(
    localStorage.getItem('@Portal/menuPrincipal') || '{}'
  );
  const permissoes: iMenu[] = JSON.parse(
    localStorage.getItem('@Portal/usuarioPermissaoMenu') || '{}'
  );

  const subMenuPermissoes: iSubMenuPermissao[] = JSON.parse(
    localStorage.getItem('@Portal/usuarioPermissaoSubMenu') || '{}'
  );

  const pagPermissoes: iPaginaPermissao[] = JSON.parse(
    localStorage.getItem('@Portal/usuarioPermissaoPagina') || '{}'
  );

  const grupopermissoes: iMenu[] = JSON.parse(
    localStorage.getItem('@Portal/grupoPermissaoMenu') || '{}'
  );

  const subMenugrupoPermissoes: iSubMenuPermissao[] = JSON.parse(
    localStorage.getItem('@Portal/grupoPermissaoSubMenu') || '{}'
  );

  const paggrupoPermissoes: iPaginaPermissao[] = JSON.parse(
    localStorage.getItem('@Portal/grupoPermissaoPagina') || '{}'
  );
  const location = useLocation();
  const userId = usuario.id;
  const vendedorCod = usuario.username;
  const history = useNavigate();
  const [isExpanded, setExpendState] = useState(false);
  const [espand, setespand] = useState(false);
  const [menuExpanded, setmenuExpendState] = useState(false);
  const [menuBar, setMenuBar] = useState(false);
  const [menuFotos, setmenuFotos] = useState(false);
  const [textMenu, settextMenu] = useState(true);
  const [active, setMode] = useState(false);
  const [openTrade, setOpenTrade] = useState(false);
  const [filter, setFilter] = useState(false);
  const [ismobile, setismobile] = useState(false);
  let [isMobile, setIsMobile] = useState(false);
  let [menuPermitido, setMenuPermitido] = useState<iMenu[]>([]);
  let [paginasMenu, setPaginasMenu] = useState<iPaginas[]>([]);
  let [paginasPermitidas, setPaginasPermitidas] = useState<iPaginas[]>([]);
  let [usuarioPermissao, setUsuarioPermissao] = useState<iUsuarios[]>([]);
  let [grupoPermissao, setGrupoPermissao] = useState<iGrupoUsuario[]>([]);
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);
  const [activeAccordionAdmin, setActiveAccordionAdmin] = useState<
    string | null
  >(null);
  const handleCloseloading = () => setShowloading(false);
  const [showloading, setShowloading] = useState(false);
  const handleCloseloadingApi = () => setShowloadingApi(false);
  const [showloadingApi, setShowloadingApi] = useState(false);
  const [showupdatePromotor, setShowupdatePromotor] = useState(false);
  const [vendedorTipo, setVendedorTipo] = useState('');
  const [pagina, setPagina] = useState(1);
  const [qtdePagina, setQtdePagina] = useState(10);
  let [totalPaginas, setTotalPaginas] = useState(0);
  const menuGet = localStorage.getItem('@Portal/usuario/atualiza-menu');
  const [icone, setIcone] = useState('fa fa-eye');
  const [loading, setLoading] = useState(false);
  const [msgErro, setMsgErro] = useState('');
  const [alertErro, setAlertErro] = useState(false);
  const [showMensage, setShowMensage] = useState(false);
  const handleCloseMensage = () => setShowMensage(false);
  const [showComunicado, setShowComunicado] = useState(false);
  const handleCloseComunicado = () => setShowComunicado(false);
  const [alertErroMensage, setAlertErroMensage] = useState(false);
  const [showMensageSankhya, setShowMensageSankhya] = useState(false);
  const [modoRecebRapidoModal, setModoRecebRapidoModal] = useState(false);
  const [showMensageDelete, setShowMensageDelete] = useState(false);
  const [showResetLocalData, setShowResetLocalData] = useState(false);
  const [showResetLocalDataConfirm, setShowResetLocalDataConfirm] =
    useState(false);
  const [resetLocalDataLoading, setResetLocalDataLoading] = useState(false);
  let [erroSankhya, setErroSankhya] = useState(false);
  const handleCloseMensageDelete = () => setShowMensageDelete(false);
  const [showupdate, setShowupdate] = useState(false);
  const handleCloseupdate = () => setShowupdate(false);
  const [tabelarro, setTabelarro] = useState('');
  const [tabelarro2, setTabelarro2] = useState('');
  const [tabelarro3, setTabelarro3] = useState('');
  const [tabelarro4, setTabelarro4] = useState('');
  const [tabelarro5, setTabelarro5] = useState('');
  const [tabelarro6, setTabelarro6] = useState('');
  const [tabelarro7, setTabelarro7] = useState('');
  const [tabelarro8, setTabelarro8] = useState('');
  const [tabelarro9, setTabelarro9] = useState('');
  const [tabelarro11, setTabelarro11] = useState('');
  const [alertErroSankhya, setAlertErroSankhya] = useState(false);
  const [alertErroSankhya2, setAlertErroSankhya2] = useState(false);
  const [alertErroSankhya3, setAlertErroSankhya3] = useState(false);
  const [alertErroSankhya4, setAlertErroSankhya4] = useState(false);
  const [alertErroSankhya5, setAlertErroSankhya5] = useState(false);
  const [alertErroSankhya6, setAlertErroSankhya6] = useState(false);
  const [alertErroSankhya7, setAlertErroSankhya7] = useState(false);
  const [alertErroSankhya8, setAlertErroSankhya8] = useState(false);
  const [alertErroSankhyaBD, setAlertErroSankhyaBD] = useState(false);
  const [alertErroSankhyaBD2, setAlertErroSankhyaBD2] = useState(false);
  const [alertErroSankhyaBD3, setAlertErroSankhyaBD3] = useState(false);
  const [alertErroSankhyaBD4, setAlertErroSankhyaBD4] = useState(false);
  const [alertErroSankhyaBD5, setAlertErroSankhyaBD5] = useState(false);
  const [alertErroSankhyaBD6, setAlertErroSankhyaBD6] = useState(false);
  const [alertErroSankhyaBD7, setAlertErroSankhyaBD7] = useState(false);
  const [alertErroSankhyaBD8, setAlertErroSankhyaBD8] = useState(false);
  const [alertErroSankhyaBD9, setAlertErroSankhyaBD9] = useState(false);
  const [alertErroSankhyaBD11, setAlertErroSankhyaBD11] = useState(false);
  let [dadosRecebidos, setDadosRecebidos] = useState(false);
  const [showMensageSankhyaErro, setShowMensageSankhyaErro] = useState(false);
  const [showMensageSankhyaErro2, setShowMensageSankhyaErro2] = useState(false);
  const [msgErroSakhya, setMsgErroSankhya] = useState('');
  const [msgErroSakhya2, setMsgErroSankhya2] = useState('');
  const [msgErroSakhya3, setMsgErroSankhya3] = useState('');
  const [msgErroSakhya4, setMsgErroSankhya4] = useState('');
  const [msgErroSakhya5, setMsgErroSankhya5] = useState('');
  const [msgErroSakhya6, setMsgErroSankhya6] = useState('');
  const [msgErroSakhya7, setMsgErroSankhya7] = useState('');
  const [msgErroSakhya8, setMsgErroSankhya8] = useState('');
  const [msgErroSakhya9, setMsgErroSankhya9] = useState('');
  const [msgErroSakhya11, setMsgErroSankhya11] = useState('');
  let [respostaSank, setrespostaSank] = useState('');
  let [sucess, setSucess] = useState(0);
  let [utilizando, setUtulizando] = useState(false);
  let [permitirMenu, setUPermitirMenu] = useState(false);
  let [permitirPagina, setUPermitirPagina] = useState(false);
  let [permitirMenuGrupo, setUPermitirMenuGrupo] = useState(false);
  let [permitirPaginaGrupo, setUPermitirPaginaGrupo] = useState(false);
  let [postLidos, setPostLidos] = useState<PostLido[]>([]);
  let [comunicadoLista, setcomunicadosLista] = useState<IComunicadocomercial[]>(
    []
  );
  const navbarRef = useRef<HTMLDivElement>(null);

  function handleCloseupdatePromotor() {
    setShowupdatePromotor(false);
  }

  const { appOnline } = useAppOnlineStatus();
  const isOnline = appOnline;
  const receberDadosEventRef = useRef<null | (() => void)>(null);
  type OrigemFalhaRecebimento = 'API' | 'IndexedDB' | 'Desconhecido';
  type FalhaRecebimento = {
    tabela: string;
    mensagem: string;
    origem: OrigemFalhaRecebimento;
    detalhe?: string;
  };

  const recebimentoFalhasRef = useRef<Map<string, FalhaRecebimento>>(new Map());
  const [tabelasComErroLocal, setTabelasComErroLocal] = useState<FalhaRecebimento[]>([]);
  const [mostrarRetryLocal, setMostrarRetryLocal] = useState(false);
  const [retryLocalLoading, setRetryLocalLoading] = useState(false);
  const [retryLocalConcluido, setRetryLocalConcluido] = useState(false);
  const receberDadosSankhyaRef = useRef<(origem?: string) => Promise<void>>(async () => {});

  function erroParaTexto(error: any): string {
    try {
      if (!error) return '';
      if (typeof error === 'string') return error;
      const respData = error?.response?.data;
      if (respData != null) {
        if (typeof respData === 'string') return respData;
        try {
          return JSON.stringify(respData);
        } catch {}
      }
      if (typeof error?.message === 'string') return error.message;
      try {
        return JSON.stringify(error);
      } catch {}
      return String(error);
    } catch {
      return '';
    }
  }

  function limitarTexto(valor: string, max: number) {
    const v = String(valor ?? '');
    if (!max || max <= 0) return v;
    if (v.length <= max) return v;
    return `${v.slice(0, max)}...`;
  }

  function registrarFalhaTabela(
    tabela: string,
    mensagem: string,
    opts?: { origem?: OrigemFalhaRecebimento; detalhe?: string }
  ) {
    const chave = String(tabela || '').trim();
    if (!chave) return;
    const origem = (opts?.origem ?? 'Desconhecido') as OrigemFalhaRecebimento;
    const detalhe = opts?.detalhe ? limitarTexto(opts.detalhe, 900) : undefined;

    const existente = recebimentoFalhasRef.current.get(chave);
    if (!existente) {
      recebimentoFalhasRef.current.set(chave, { tabela: chave, mensagem, origem, detalhe });
      return;
    }

    if (existente.origem === 'Desconhecido' && origem !== 'Desconhecido') {
      existente.origem = origem;
    }
    if (!existente.detalhe && detalhe) {
      existente.detalhe = detalhe;
    }
    if (!existente.mensagem && mensagem) {
      existente.mensagem = mensagem;
    }
    recebimentoFalhasRef.current.set(chave, existente);
  }

  function limparFalhasTabela() {
    recebimentoFalhasRef.current.clear();
    setTabelasComErroLocal([]);
    setMostrarRetryLocal(false);
    setRetryLocalLoading(false);
    setRetryLocalConcluido(false);
  }

  async function finalizarTransacaoSemQuebrar(transaction: any) {
    try {
      await transaction?.done;
    } catch {
    }
  }

  async function fecharDbSemQuebrar(db: any) {
    try {
      await db?.close?.();
    } catch {
    }
  }

  async function contarRegistrosStore(storeName: string): Promise<number> {
    try {
      const db = await openDB<PgamobileDB>('pgamobile', versao);
      const tx = db.transaction(storeName as any, 'readonly');
      const store = tx.objectStore(storeName as any);
      const qtd = await store.count();
      await finalizarTransacaoSemQuebrar(tx);
      await fecharDbSemQuebrar(db);
      return Number(qtd ?? 0) || 0;
    } catch {
      return -1;
    }
  }

  async function finalizarRecebimentoComResumo() {
    finalizarRecebimentoGlobal();
    setDadosRecebidos(true);
    dadosRecebidos = true;
    setSucess(100);
    sucess = 100;

    const falhas = Array.from(recebimentoFalhasRef.current.values()).sort((a, b) =>
      a.tabela.localeCompare(b.tabela)
    );

    const tabelas = falhas.map((f) => f.tabela);

    try {
      localStorage.setItem('@Portal/RecebimentoLocal/tabelasComErro', JSON.stringify(tabelas));
    } catch {}

    if (falhas.length === 0) {
      setrespostaSank('Dados Recebidos!');
      respostaSank = 'Dados Recebidos!';
      try {
        localStorage.setItem(
          '@Portal/RecebimentoLocal/ultimoSucessoEm',
          new Date().toISOString()
        );
      } catch {}
      setTimeout(() => {
        window.location.reload();
      }, 800);
      return;
    }

    setrespostaSank('Dados recebidos com pendências.');
    respostaSank = 'Dados recebidos com pendências.';
    setTabelasComErroLocal(falhas);
    setMostrarRetryLocal(true);
  }

  async function repopularTabelaNoIndexedDb(tabela: string) {
    const t = String(tabela || '').trim();
    if (!t) return;

    if (t === 'TipoNegociacao') {
      try {
        const response = await api.get(`/api/TipoNegociacao?pagina=1&totalpagina=999`);
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('tipoNegociacao', 'readwrite');
        const store = tx.objectStore('tipoNegociacao');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('TipoNegociacao', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('TipoNegociacao', 'Falha ao carregar TipoNegociacao.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'GrupoProduto') {
      try {
        const response = await api.get('/api/GrupoProduto?pagina=1&totalpagina=999');
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('grupoProduto', 'readwrite');
        const store = tx.objectStore('grupoProduto');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('GrupoProduto', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('GrupoProduto', 'Falha ao carregar GrupoProduto.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'Produto') {
      try {
        const response = await api.get('/api/Produto/total');
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('produto', 'readwrite');
        const store = tx.objectStore('produto');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('Produto', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('Produto', 'Falha ao carregar Produto.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'TabelaPreco') {
      try {
        const response = await api.get('/api/TabelaPreco/total');
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('tabelaPreco', 'readwrite');
        const store = tx.objectStore('tabelaPreco');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('TabelaPreco', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('TabelaPreco', 'Falha ao carregar TabelaPreco.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'TabelaPrecoAdicional') {
      try {
        const response = await api.get(
          `/api/ItemTabelaPreco/tabelaAdicional?vendedorId=${usuario.username}`
        );
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('tabelaPrecoAdicional', 'readwrite');
        const store = tx.objectStore('tabelaPrecoAdicional');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('TabelaPrecoAdicional', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('TabelaPrecoAdicional', 'Falha ao carregar TabelaPrecoAdicional.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'ItemTabela') {
      try {
        const response = await api.get(
          `/api/ItemTabelaPreco/ItensTotais?vendedorId=${usuario.username}`
        );
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('itemTabela', 'readwrite');
        const store = tx.objectStore('itemTabela');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('ItemTabela', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('ItemTabela', 'Falha ao carregar Itens de Tabela de Preço.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'TabelaPrecoParceiro') {
      try {
        const response = await api.get(`/api/TabelaPrecoParceiro/total`);
        const rows = (response as any)?.data?.data ?? [];
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('tabelaPrecoParceiro', 'readwrite');
        const store = tx.objectStore('tabelaPrecoParceiro');
        try {
          await replaceStoreInChunks(store, rows as any[], { chunkSize: 500 });
        } catch (e: any) {
          registrarFalhaTabela('TabelaPrecoParceiro', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }
      } catch (e: any) {
        registrarFalhaTabela('TabelaPrecoParceiro', 'Falha ao carregar TabelaPrecoParceiro.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'Titulo') {
      try {
        const codVend = usuario.username;
        const response = await api.get(`/api/Parceiro/titulos?codVendedor=${codVend}`);
        const rows = (response as any)?.data?.data ?? [];
        prefixoMensagemTabelaRef.current = 'Inserindo';
        setrespostaSank('Preparando inclusão de dados no banco local...');
        respostaSank = 'Preparando inclusão de dados no banco local...';
        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('titulo', 'readwrite');
        const store = tx.objectStore('titulo');
        try {
          await replaceStoreInChunks(store, rows as any[], {
            chunkSize: 500,
            beforeWrite: (r: any, index: number) => {
              r.id = index + 1;
            },
          });
        } catch (e: any) {
          registrarFalhaTabela('Titulo', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }

        const expected = Array.isArray(rows) ? rows.length : 0;
        const count = await contarRegistrosStore('titulo');
        if (expected > 0 && count >= 0 && count < expected) {
          registrarFalhaTabela('Titulo', `Incompleto (${count}/${expected}).`, {
            origem: 'IndexedDB',
          });
        }
      } catch (e: any) {
        registrarFalhaTabela('Titulo', 'Falha ao carregar Titulo.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
      return;
    }

    if (t === 'Parceiro') {
      try {
        const response = await api.get(`/api/Parceiro/total?codVendedor=${vendedorCod}`);
        const lista = (response as any)?.data?.data ?? [];
        const parceiros = Array.isArray(lista)
          ? lista.filter(
              (p: any) => p?.vendedorId == usuario.username && p?.status == 'S'
            )
          : [];

        const dataPedidoAtual = new Date();
        const ano = dataPedidoAtual.getFullYear();
        const mes = String(dataPedidoAtual.getMonth() + 1).padStart(2, '0');
        const dia = String(dataPedidoAtual.getDate()).padStart(2, '0');
        const horas = String(dataPedidoAtual.getHours()).padStart(2, '0');
        const minutos = String(dataPedidoAtual.getMinutes()).padStart(2, '0');
        const segundos = String(dataPedidoAtual.getSeconds()).padStart(2, '0');
        const dataPedidoNovo = `${ano}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;

        const db = await openDB<PgamobileDB>('pgamobile', versao);
        const tx = db.transaction('parceiro', 'readwrite');
        const store = tx.objectStore('parceiro');
        try {
          await replaceStoreInChunks(store, parceiros as any[], {
            chunkSize: 500,
            beforeWrite: (parceiro) => {
              parceiro.atualizadoEm = dataPedidoNovo;
            },
          });
        } catch (e: any) {
          registrarFalhaTabela('Parceiro', 'Erro ao popular dados.', {
            origem: 'IndexedDB',
            detalhe: erroParaTexto(e),
          });
        } finally {
          await finalizarTransacaoSemQuebrar(tx);
          await fecharDbSemQuebrar(db);
        }

        const expected = Array.isArray(parceiros) ? parceiros.length : 0;
        const count = await contarRegistrosStore('parceiro');
        if (expected > 0 && count >= 0 && count < expected) {
          registrarFalhaTabela('Parceiro', `Incompleto (${count}/${expected}).`, {
            origem: 'IndexedDB',
          });
        }
      } catch (e: any) {
        registrarFalhaTabela('Parceiro', 'Falha ao carregar Parceiros.', {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }
    }
  }

  async function tentarRecarregarTabelasComErro() {
    const tabelas = tabelasComErroLocal.map((t) => t.tabela).filter(Boolean);
    if (tabelas.length === 0) {
      window.location.reload();
      return;
    }

    setRetryLocalLoading(true);
    setRetryLocalConcluido(false);
    recebimentoFalhasRef.current.clear();
    setTabelasComErroLocal([]);
    setMostrarRetryLocal(false);

    prefixoMensagemTabelaRef.current = 'Atualizando';
    setDadosRecebidos(false);
    dadosRecebidos = false;
    setSucess(0);
    sucess = 0;

    for (const tabela of tabelas) {
      setrespostaSank(`Recarregando ${tabela}...`);
      respostaSank = `Recarregando ${tabela}...`;

      try {
        const resp = await api.post(
          `/api/Sankhya/ReceberDados?tabela=${encodeURIComponent(
            tabela
          )}&vendedorId=${vendedorCod}`
        );
        if ((resp as any)?.data != 'Sucesso') {
          registrarFalhaTabela(tabela, 'Erro ao receber dados do Sankhya.', {
            origem: 'API',
            detalhe: String((resp as any)?.data ?? '').substring(0, 900),
          });
        }
      } catch (e: any) {
        registrarFalhaTabela(tabela, `Falha ao receber dados para a tabela ${tabela}.`, {
          origem: 'API',
          detalhe: erroParaTexto(e),
        });
      }

      await repopularTabelaNoIndexedDb(tabela);
    }

    setRetryLocalLoading(false);
    setRetryLocalConcluido(true);
    await finalizarRecebimentoComResumo();
  }

  useEffect(() => {
    receberDadosEventRef.current = () => {
      if (isOnline) {
        receberDadosSankhya();
      }
    };
  });

  useEffect(() => {
    const handler = () => {
      receberDadosEventRef.current?.();
    };
    window.addEventListener('pga-receber-dados', handler);
    return () => {
      window.removeEventListener('pga-receber-dados', handler);
    };
  }, []);

  useEffect(() => {
    if (
      window.innerWidth <= 1024 ||
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      )
    ) {
      setIsMobile(true);
      isMobile = true;
      console.log('estou no mobile.....', isMobile);
    }
  }, []);

  useEffect(() => {}, []);

  useEffect(() => {
    if (isOnline) {
    } else {
    }
  }, [isOnline]);

  useEffect(() => {
    async function carregarTipoVendedor() {
      try {
        const resp = await api.get(`/api/Vendedor/${vendedorCod}`);
        setVendedorTipo(String(resp?.data?.tipo ?? '').trim());
      } catch {}
    }
    if (vendedorCod) {
      carregarTipoVendedor();
    }
  }, [vendedorCod]);

  const validPagina = [
    ...(pagPermissoes?.length
      ? pagPermissoes.slice(0, pagPermissoes.length).map((p) => p?.codigo)
      : []),
    ...(paggrupoPermissoes?.length
      ? paggrupoPermissoes
          .slice(0, paggrupoPermissoes.length)
          .map((p) => p?.codigo)
      : []),
  ];

  const funcaoUsuario = String(usuario?.funcao || '').trim().toUpperCase();
  const isRepresentante =
    usuario?.grupoId === 3 ||
    funcaoUsuario === 'R' ||
    funcaoUsuario === 'REPRESENTANTE' ||
    funcaoUsuario.includes('REP') ||
    String(vendedorTipo || '').trim().toUpperCase() === 'R';

  const validPaginaFinal = useMemo(() => {
    const base = [
      ...validPagina,
      207,
      COD_PAGINA_LAYOUT_PEDIDOS,
      ...([1, 6, 7].includes(Number(usuario?.grupoId || 0))
        ? [COD_PAGINA_GESTAO_DOCUMENTOS]
        : []),
      ...([1, 7].includes(Number(usuario?.grupoId || 0)) || usuario?.id === 1
        ? [COD_PAGINA_CADASTRO_API]
        : []),
      ...(usuario?.grupoId === 1 ? [COD_PAGINA_ATUALIZACAO_SANKHYA] : []),
    ];
    return Array.from(new Set(base));
  }, [isRepresentante, validPagina, usuario?.grupoId]);

  const podeVerAcompanhamentos = useMemo(() => {
    return isRepresentante || usuario?.id === 1;
  }, [isRepresentante, usuario?.id]);

  const podeVerGestaoDocumentosForcado = useMemo(() => {
    return [1, 6, 7].includes(Number(usuario?.grupoId || 0));
  }, [usuario?.grupoId]);

  const podeVerCadastroApiForcado = useMemo(() => {
    const grupoId = Number(usuario?.grupoId || 0);
    return [1, 7].includes(grupoId) || usuario?.id === 1;
  }, [usuario?.grupoId, usuario?.id]);

  const menuPrincipalFinal = useMemo(() => {
    const menuArray = Array.isArray(menuPrincipal) ? menuPrincipal : [];

    return menuArray.map((m) => {
      if ([1, 6, 7].includes(Number(usuario?.grupoId || 0)) && (m?.id === 5 || m?.id === 1)) {
        const paginasMenu = Array.isArray(m.pagina) ? m.pagina : [];
        const jaExisteGestaoDocumentos = paginasMenu.some(
          (p) => p?.codigo === COD_PAGINA_GESTAO_DOCUMENTOS
        );
        if (!jaExisteGestaoDocumentos) {
          return {
            ...m,
            pagina: [
              ...paginasMenu,
              {
                id: COD_PAGINA_GESTAO_DOCUMENTOS,
                codigo: COD_PAGINA_GESTAO_DOCUMENTOS,
                nome: 'Gestão de Documentos',
                url: '/gestao-documentos',
                icon: 'fa fa-folder-open-o',
                menuId: m?.id,
                subMenuId: 0,
              },
            ],
          };
        }
      }

      if (usuario?.id === 1 && m?.id === 1) {
        const subMenus = Array.isArray(m.subMenu) ? m.subMenu : [];
        const idxCad = subMenus.findIndex((s) => s?.id === 1);
        if (idxCad >= 0) {
          const sub = subMenus[idxCad];
          const paginas = Array.isArray(sub.pagina) ? sub.pagina : [];
          const jaExisteEmail = paginas.some((p) => p?.codigo === 44);
          const jaExisteApi = paginas.some(
            (p) => p?.codigo === COD_PAGINA_CADASTRO_API
          );

          let paginasAtualizadas = [...paginas];
          if (!jaExisteEmail) {
            paginasAtualizadas.push({
              id: 208,
              codigo: 44,
              nome: 'Emails Envio Pedidos',
              url: '/emails-envio-pedidos',
              icon: 'fa fa-envelope',
              menuId: 1,
              subMenuId: 1,
            });
          }
          if (!jaExisteApi) {
            paginasAtualizadas.push({
              id: COD_PAGINA_CADASTRO_API,
              codigo: COD_PAGINA_CADASTRO_API,
              nome: 'Cadastro de Api',
              url: '/cadastro-api',
              icon: 'fa fa-plug',
              menuId: 1,
              subMenuId: 1,
            });
          }

          if (!jaExisteEmail || !jaExisteApi) {
            return {
              ...m,
              subMenu: subMenus.map((s, i) =>
                i === idxCad
                  ? {
                      ...s,
                      pagina: paginasAtualizadas,
                    }
                  : s
              ),
            };
          }
        }
      }

      if (
        [1, 7].includes(Number(usuario?.grupoId || 0)) &&
        (m?.id === 1 || m?.id === 4)
      ) {
        const subMenus = Array.isArray(m.subMenu) ? m.subMenu : [];
        const idxCad = subMenus.findIndex((s) => s?.id === 1);
        let menuAtualizado = m;

        if (idxCad >= 0) {
          const sub = subMenus[idxCad];
          const paginas = Array.isArray(sub.pagina) ? sub.pagina : [];
          const jaExisteApi = paginas.some(
            (p) => p?.codigo === COD_PAGINA_CADASTRO_API
          );
          if (!jaExisteApi) {
            menuAtualizado = {
              ...menuAtualizado,
              subMenu: subMenus.map((s, i) =>
                i === idxCad
                  ? {
                      ...s,
                      pagina: [
                        ...paginas,
                        {
                          id: COD_PAGINA_CADASTRO_API,
                          codigo: COD_PAGINA_CADASTRO_API,
                          nome: 'Cadastro de Api',
                          url: '/cadastro-api',
                          icon: 'fa fa-plug',
                          menuId: m?.id,
                          subMenuId: 1,
                        },
                      ],
                    }
                  : s
              ),
            };
          }
        }

        const paginasMenu = Array.isArray(menuAtualizado.pagina)
          ? menuAtualizado.pagina
          : [];
        const jaExisteApiMenu = paginasMenu.some(
          (p) => p?.codigo === COD_PAGINA_CADASTRO_API
        );
        if (!jaExisteApiMenu) {
          return {
            ...menuAtualizado,
            pagina: [
              ...paginasMenu,
              {
                id: COD_PAGINA_CADASTRO_API,
                codigo: COD_PAGINA_CADASTRO_API,
                nome: 'Cadastro de Api',
                url: '/cadastro-api',
                icon: 'fa fa-plug',
                menuId: m?.id,
                subMenuId: 0,
              },
            ],
          };
        }

        if (menuAtualizado !== m) {
          return menuAtualizado;
        }
      }

      if (usuario?.grupoId === 1 && false) {
        const subMenus = Array.isArray(m.subMenu) ? m.subMenu : [];
        const idxConfig = subMenus.findIndex((s) => {
          const nome = String(s?.nome || '').toUpperCase();
          return s?.id === 10 || (nome.includes('CONFIGURA') && nome.includes('AVAN'));
        });
        if (idxConfig >= 0) {
          const sub = subMenus[idxConfig];
          const paginas = Array.isArray(sub.pagina) ? sub.pagina : [];
          const jaExiste = paginas.some(
            (p) => p?.codigo === COD_PAGINA_ATUALIZACAO_SANKHYA
          );
          if (!jaExiste) {
            const novo = {
              id: 209,
              codigo: COD_PAGINA_ATUALIZACAO_SANKHYA,
                  nome: 'Gerência Comercial',
              url: '/atualizacao-sankhya',
              icon: 'fa fa-refresh',
              menuId: m?.id,
              subMenuId: 10,
            };

            return {
              ...m,
              subMenu: subMenus.map((s, i) =>
                i === idxConfig
                  ? {
                      ...s,
                      pagina: [...paginas, novo],
                    }
                  : s
              ),
            };
          }
        }
      }

      if (m?.id !== 3) {
        return m;
      }

      const paginas = Array.isArray(m.pagina) ? m.pagina : [];
      const extras: any[] = [];

      if (!paginas.some((p) => p?.codigo === 207)) {
        extras.push({
          id: 207,
          codigo: 207,
          nome: 'Orçamento',
          url: '/orcamento',
          icon: 'fa fa-file-text-o',
          menuId: 3,
          subMenuId: 0,
        });
      }

      if (!paginas.some((p) => p?.codigo === COD_PAGINA_LAYOUT_PEDIDOS)) {
        extras.push({
          id: COD_PAGINA_LAYOUT_PEDIDOS,
          codigo: COD_PAGINA_LAYOUT_PEDIDOS,
          nome: 'Cadastro de Layout Pedidos',
          url: '/cadastro-layout-pedidos',
          icon: 'fa fa-file-excel-o',
          menuId: 3,
          subMenuId: 0,
        });
      }

      if (!extras.length) {
        return m;
      }

      return {
        ...m,
        pagina: [...paginas, ...extras],
      };
    });
  }, [menuPrincipal, usuario?.id, usuario?.grupoId]);

  const validSubMenu = [
    ...(subMenuPermissoes?.length
      ? subMenuPermissoes
          .slice(0, subMenuPermissoes.length)
          .map((p) => p?.codigo)
      : []),
    ...(subMenugrupoPermissoes?.length
      ? subMenugrupoPermissoes
          .slice(0, subMenugrupoPermissoes.length)
          .map((p) => p?.codigo)
      : []),
  ];

  const validMenu = [
    ...(permissoes.length
      ? permissoes.slice(0, permissoes.length).map((p) => p?.codigo)
      : []),
    ...(grupopermissoes?.length
      ? grupopermissoes.slice(0, grupopermissoes.length).map((p) => p?.codigo)
      : []),
  ];

  function handleCloseMensageSankhyaErro2() {
    setShowMensageSankhyaErro2(false);
  }

  function handleCloseMensageSankhyaErro() {
    setShowMensageSankhyaErro(false);
  }
  function handleCloseMensageSankhya() {
    setShowMensageSankhya(false);
    setModoRecebRapidoModal(false);
  }

  useEffect(() => {
    document.addEventListener('click', handleClickOutside);

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  function handleClickOutside(event: MouseEvent) {
    if (
      navbarRef.current &&
      !navbarRef.current.contains(event.target as Node)
    ) {
      setExpendState(false);
      setespand(false);
      setActiveAccordion(null);
      setActiveAccordionAdmin(null);
    }
  }

  async function GetMontarMenu() {
    localStorage.removeItem('@Portal/menuPrincipal');
    localStorage.removeItem('@Portal/usuario/atualiza-menu');
    await api

      .get(`/api/Menu?pagina=1&totalpagina=999`)
      .then((response) => {
        localStorage.setItem(
          '@Portal/menuPrincipal',
          JSON.stringify(response.data.data)
        );
        const emDigitacao =
          localStorage.getItem('@Portal/PedidoEmDigitacao') === 'true';
        const onPedido =
          String(window.location.pathname || '').toLowerCase().includes('pedido');
        if (!(emDigitacao && onPedido)) {
          window.location.reload();
        }
        setLoading(false);
        console.log(response);

        setShowupdate(true);
        setAlertErroMensage(true);
        setMsgErro('Dados atualizados com sucesso!!!');
        console.log('menu', response.data.data);

        setLoading(false);
      })
      .catch((error) => {
        console.log('Ocorreu um erro');
        setLoading(false);
      });
  }

  const ToggleMode = () => {
    setMode(!active);
  };
  useEffect(() => {
    setTimeout(function () {}, 5000);
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    console.log('paginas', validPagina);
    console.log('menus', menuPrincipal);
    PostsLidos();
  }, []);

  async function getComunicados() {
    setcomunicadosLista([]);
    comunicadoLista = [];
    setShowComunicado(false);
  }

  const handleMarcarComLidos = async () => {
    try {
      const postsLidos: PostLido[] = comunicadoLista.map((comunicado) => ({
        comunicadoId: comunicado.id,
        titulo: comunicado.titulo,
        lidoEm: new Date().toISOString(),
        usuarioID: usuario.id,
      }));

      const response = await api.post('/api/ComunicadoLido', postsLidos);
      console.log(response.data);
      setShowComunicado(false);
      PostsLidos();
    } catch (error) {
      console.error(error);
    }
  };
  async function PostsLidos() {
    setLoading(true);
    setSucess(30);
    await api
      .get(`/api/Usuario/${usuario.id}`)
      .then((response) => {
        console.log('dados do usuario', response.data);
      })
      .catch((error) => {
        console.log('Ocorreu um erro');
      });
  }

  function debounce(func: Function, wait: number) {
    let timeout: any;
    return function executedFunction(...args: any[]) {
      const later = () => {
        timeout = null;
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  let timeoutID: any;
  const inactivityTime = 60000;

  const resetTimer = () => {
    clearTimeout(timeoutID);
    timeoutID = setTimeout(() => {}, inactivityTime);

    document.addEventListener('mousemove', resetTimer);
    document.addEventListener('mousedown', resetTimer);
    document.addEventListener('keypress', resetTimer);
  };

  useEffect(() => {
    resetTimer();

    return () => {
      document.removeEventListener('mousemove', resetTimer);
      document.removeEventListener('mousedown', resetTimer);
      document.removeEventListener('keypress', resetTimer);
    };
  }, []);

  function Sucess() {
    setTimeout(function () {
      setSucess(20);
      sucess = 20;
      Sucess2();
    }, 1200);
  }
  function Sucess2() {
    setTimeout(function () {
      setSucess(40);
      sucess = 40;
      Sucess3();
    }, 1000);
  }
  function Sucess3() {
    setTimeout(function () {
      setSucess(100);
      sucess = 100;
      Sucess();
    }, 1000);
  }

  function Verifica() {
    console.log('verificando..');
    if (location.pathname == '/pedido_vendas') {
      if (isOnline && !isMobile) {
      }
    }
  }

  async function VerificarDadosRecebidos() {
    try {
      const dataPedidoAtual = new Date();
      const anoPedidoAtual = dataPedidoAtual.getFullYear();
      const mesPedidoAtual = dataPedidoAtual.getMonth() + 1;
      const diaPedidoAtual = dataPedidoAtual.getDate();

      const parteDaData1 = `${anoPedidoAtual}-${mesPedidoAtual
        .toString()
        .padStart(2, '0')}-${diaPedidoAtual.toString().padStart(2, '0')}`;

      const db = await openDB<PgamobileDB>('pgamobile', versao);
      const transaction = db.transaction('parceiro', 'readonly');
      const store = transaction.objectStore('parceiro');

      const registros = await store.getAll();
      if (registros.length > 0) {
        console.log('registros', registros[0]);
        const parteDaData2 = registros[0].atualizadoEm.split('T')[0];
        console.log(
          'verificar anos',
          parteDaData1,
          'verificar anos Parceiro',
          parteDaData2
        );

        if (parteDaData1 !== parteDaData2) {
          setTimeout(function () {}, 2000);
        }
      } else {
        setTimeout(function () {}, 2000);
      }
    } catch (error) {
      console.error('Erro ao verificar dados:', error);
    }
  }
  async function deleteIndexedDBDelete() {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('pgamobileDelete');

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Erro ao excluir o banco de dados.'));
      };

      request.onblocked = () => {
        reject(
          new Error('O banco de dados está bloqueado por outra transação.')
        );
      };
    });
  }

  async function deleteIndexedDB() {
    return new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('pgamobile');

      request.onsuccess = () => {
        resolve();
      };

      request.onerror = () => {
        reject(new Error('Erro ao excluir o banco de dados.'));
      };

      request.onblocked = () => {
        reject(new Error('O banco de dados está bloqueado por outra transação.'));
      };
    });
  }

  function fecharResetLocalData() {
    setShowResetLocalDataConfirm(false);
    setShowResetLocalData(false);
    setResetLocalDataLoading(false);
  }

  async function limparBancoLocal() {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    try {
      const storeNames = Array.from(db.objectStoreNames).filter(
        (s) => s !== 'cabecalhoPedidoVenda' && s !== 'itemPedidoVenda'
      );
      if (storeNames.length === 0) {
        return;
      }
      const tx = db.transaction(storeNames, 'readwrite');
      await Promise.all(storeNames.map((s) => tx.objectStore(s).clear()));
      await finalizarTransacaoSemQuebrar(tx);
    } finally {
      await fecharDbSemQuebrar(db);
    }
  }

  async function resetarDadosLocais() {
    try {
      setResetLocalDataLoading(true);
      let resetou = false;
      try {
        await limparBancoLocalMantendoPedidos();
        resetou = true;
      } catch {}
      if (!resetou) {
        try {
          const db = await openDB<PgamobileDB>('pgamobile', versao);
          await fecharDbSemQuebrar(db);
        } catch {}
        try {
          await limparBancoLocalMantendoPedidos();
        } catch {}
      }
      try {
        await deleteIndexedDBDelete();
      } catch {}
      try {
        await criarBancoDados();
      } catch {}
      fecharResetLocalData();
      window.location.reload();
    } finally {
      setResetLocalDataLoading(false);
    }
  }

  async function usarRecebimentoRapido(): Promise<boolean> {
    try {
      const usuarioId = Number((usuario as any)?.id ?? 0);
      if (!usuarioId) return false;

      const resp = await api.get(`/api/ConfigUsuario/usuario/${usuarioId}`);
      const data = (resp as any)?.data;

      if (!data) return false;
      if (data?.usuarioId != null && Number(data.usuarioId) !== usuarioId) {
        return false;
      }

      const raw = data?.recebRapido ?? data?.RecebRapido;
      if (raw == null) return false;

      if (typeof raw === 'boolean') return raw;
      if (typeof raw === 'number') return raw === 1;
      if (typeof raw === 'string') {
        const v = raw.trim().toLowerCase();
        if (['true', '1', 's', 'sim', 'y', 'yes'].includes(v)) return true;
        if (['false', '0', 'n', 'nao', 'não', 'no'].includes(v)) return false;
        return false;
      }

      return false;
    } catch {
      return false;
    }
  }

  //======dados do sankhya  ===================================
  const prefixoMensagemTabelaRef = useRef<'Atualizando' | 'Inserindo'>('Atualizando');

  function mensagemTabela(nome: string, tag?: string) {
    const prefixo = prefixoMensagemTabelaRef.current;
    const sufixo = prefixo === 'Inserindo' ? ' no banco local' : '';
    const extra = tag ? `...${tag}` : '...';
    return `${prefixo} ${nome}${sufixo}${extra}`;
  }

  function limparRecebimentoTravado(force?: boolean): boolean {
    try {
      const startedAtRaw = localStorage.getItem('RecebendoDadosStartedAt');
      const startedAt = startedAtRaw != null ? Number(startedAtRaw) : NaN;
      const stale =
        !Number.isFinite(startedAt) || Date.now() - startedAt > 10 * 60 * 1000;
      if (force || stale) {
        localStorage.removeItem('RecebendoDados');
        localStorage.removeItem('RecebendoDadosSource');
        localStorage.removeItem('RecebendoDadosStartedAt');
        localStorage.removeItem('RecebendoDadosModal');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  function iniciarRecebimentoGlobal(origem: string): boolean {
    try {
      if (localStorage.getItem('RecebendoDados') === 'true') {
        const limpou = limparRecebimentoTravado();
        if (!limpou) return false;
      }
      localStorage.setItem('RecebendoDados', 'true');
      localStorage.setItem('RecebendoDadosSource', origem);
      localStorage.setItem('RecebendoDadosStartedAt', String(Date.now()));
      return true;
    } catch {
      return true;
    }
  }

  function finalizarRecebimentoGlobal() {
    try {
      localStorage.removeItem('RecebendoDados');
      localStorage.removeItem('RecebendoDadosSource');
      localStorage.removeItem('RecebendoDadosStartedAt');
      localStorage.removeItem('RecebendoDadosModal');
    } catch {}
    prefixoMensagemTabelaRef.current = 'Atualizando';
  }

  function falharRecebimentoRapido(mensagem: string) {
    finalizarRecebimentoGlobal();
    setLoading(false);
    setShowMensageSankhya(false);
    setShowMensageSankhyaErro2(true);
    setrespostaSank(mensagem);
    respostaSank = mensagem;
  }

  async function receberDadosSankhya() {
    limparFalhasTabela();
    const iniciou = iniciarRecebimentoGlobal('SideNavBar');
    if (!iniciou) {
      setModoRecebRapidoModal(false);
      setDadosRecebidos(true);
      dadosRecebidos = true;
      setShowMensageSankhya(true);
      setrespostaSank('Já existe um recebimento de dados em andamento. Aguarde finalizar.');
      respostaSank = 'Já existe um recebimento de dados em andamento. Aguarde finalizar.';
      return;
    }
    prefixoMensagemTabelaRef.current = 'Atualizando';
    const usarFluxoLeve = await usarRecebimentoRapido();
    setModoRecebRapidoModal(usarFluxoLeve);
    if (usarFluxoLeve) {
      setSucess(0);
      sucess = 0;
      try {
        await deleteIndexedDBDelete();
      } catch {}
      try {
        await criarBancoDados();
      } catch {}
      setShowMensageSankhya(true);
      setrespostaSank('Atualizando Banco...');
      respostaSank = 'Atualizando Banco...';
      await GetTipoNegociacao();
      return;
    }

    console.log('recebendo dados', vendedorCod);
    setSucess(0);
    sucess = 0;
    try {
      await criarBancoDados();
    } catch {}
    try {
      await deleteIndexedDBDelete();
    } catch {}
    setShowMensageSankhya(true);
    setrespostaSank('Acessando servidor...');
    respostaSank = 'Acessando servidor...';

    const senha = localStorage.getItem('@Portal/exit');
    await api
      .post('/api/Auth/login', {
        username: usuario.username,
        password: senha,
      })
      .then((response) => {
        localStorage.removeItem('@Portal/usuario');
        console.log('logou antes de receber dados', response.data);
        localStorage.setItem('@Portal/usuario', JSON.stringify(response.data));
        setTimeout(function () {
          LoginSankhyaerro();

          setLoading(false);
        }, 3000);
      })
      .catch((error) => {
        setrespostaSank('Você Esta sem conexão de internet...');
        setShowMensageSankhya(false);
        finalizarRecebimentoGlobal();

        console.log('erro ao efetuar login');
      });
  }

  async function LoginSankhyaerro() {
    console.log('recebendo dados login erro', vendedorCod);
    console.log('entrou no login Sankhya');
    setrespostaSank('Verificando conexão...');
    respostaSank = 'Verificando conexão...';
    try {
      await receberDadosSankhyaVendedor();
    } catch (error) {
      setLoading(false);
      if (isMobile) {
        setShowMensageSankhyaErro2(true);
        GetParceiro();
      } else {
        console.log('erro ao efetuar login não mobile');
        setShowMensageSankhya(false);
        setShowMensageSankhyaErro(true);
      }
    }
  }

  function ReceberDadosAutomatico() {
    const iniciou = iniciarRecebimentoGlobal('SideNavBarAuto');
    if (!iniciou) {
      return;
    }
    setShowMensageSankhya(true);
    setrespostaSank('Você Recebeu dados a mais de 12hs...');
    respostaSank = 'Você Recebeu dados a mais de 12hs...';
    setTimeout(function () {
      receberDadosSankhyaVendedorAuto();
    }, 3000);
  }

  async function receberDadosSankhyaVendedorAuto() {
    setrespostaSank('Acessando Servidor...');
    respostaSank = 'Acessando Servidor...';
    if (isOnline) {
      setErroSankhya(false);
      erroSankhya = false;
      setAlertErroSankhyaBD(false);
      setDadosRecebidos(false);
      dadosRecebidos = false;
      setrespostaSank('Atualizando Vendedor...');
      respostaSank = 'Atualizando Vendedor...';
      await receberVendedorAntesDeVerificar();
    } else {
      setShowupdatePromotor(true);
      finalizarRecebimentoGlobal();
    }
  }

  async function receberDadosSankhyaVendedor() {
    console.log('recebendo dados vendedor', vendedorCod);
    if (isOnline) {
      setErroSankhya(false);
      erroSankhya = false;
      setAlertErroSankhyaBD(false);
      setDadosRecebidos(false);
      dadosRecebidos = false;
      setSucess(10);
      sucess = 10;

      setrespostaSank('Atualizando Vendedor...');
      respostaSank = 'Atualizando Vendedor...';
      await receberVendedorAntesDeVerificar();
    } else {
      setShowupdatePromotor(true);
      finalizarRecebimentoGlobal();
    }
  }

  async function receberVendedorAntesDeVerificar() {
    try {
      const response = await api.post(
        `/api/Sankhya/ReceberDados?tabela=Vendedor&vendedorId=${vendedorCod}`
      );
      const resposta = String(response?.data ?? '');
      if (!resposta.toLowerCase().startsWith('sucesso')) {
        setErroSankhya(true);
        erroSankhya = true;
        setAlertErroSankhyaBD(true);
        setMsgErroSankhya(resposta.substring(0, 300));
        setTabelarro('Erro ao receber dados para a tabela Vendedor');
        finalizarRecebimentoGlobal();
        return;
      }
      await VerificaRepresentante();
    } catch (error) {
      setLoading(false);
      setAlertErroSankhya(true);
      setMsgErro('Erro ao receber dados Sankhya, erro de conexão!');
      finalizarRecebimentoGlobal();
    }
  }

  async function VerificaRepresentante() {
    await api
      .get(`/api/Vendedor/${vendedorCod}`)
      .then((response) => {
        const tipo = String(response?.data?.tipo ?? '').trim();
        setVendedorTipo(tipo);
        console.log(
          'dados do vendedor.........................',
          response?.data?.tipo
        );
        if (tipo == 'R' || tipo == 'V') {
          receberDadosSankhyaLote();
        } else {
          setAlertErroSankhya(true);
          setMsgErro('Erro ao receber dados Sankhya, erro de conexão!');
          finalizarRecebimentoGlobal();
        }
      })
      .catch((error) => {
        setLoading(false);
        setAlertErroSankhya(true);
        setMsgErro('Erro ao receber dados Sankhya, erro de conexão!');
        finalizarRecebimentoGlobal();
      });
  }
  //==============================================================
  async function receberDadosSankhyaLote() {
    const tabelas = [
      'Vendedor',
      'TipoNegociacao',
      'Parceiro',
      'GrupoProduto',
      'Produto',
      'TabelaPreco',
      'TabelaPrecoAdicional',
      'ItemTabela',
      'TabelaPrecoParceiro',
      'Titulo',
    ];
    prefixoMensagemTabelaRef.current = 'Atualizando';
    const passos = [
      { msg: mensagemTabela('Vendedor'), p: 10 },
      { msg: mensagemTabela('TipoNegociacao'), p: 20 },
      { msg: mensagemTabela('Parceiro'), p: 30 },
      { msg: mensagemTabela('GrupoProduto'), p: 40 },
      { msg: mensagemTabela('Produto'), p: 50 },
      { msg: mensagemTabela('TabelaPreco'), p: 60 },
      { msg: mensagemTabela('TabelaPrecoAdicional'), p: 70 },
      { msg: mensagemTabela('ItemTabela'), p: 80 },
      { msg: mensagemTabela('TabelaPrecoParceiro'), p: 90 },
      { msg: mensagemTabela('Titulo'), p: 100 },
    ];
    let idx = 0;
    setSucess(passos[idx].p);
    sucess = passos[idx].p;
    setrespostaSank(passos[idx].msg);
    respostaSank = passos[idx].msg;
    const intervalId = window.setInterval(() => {
      if (idx >= passos.length - 1) {
        try {
          window.clearInterval(intervalId);
        } catch {}
        return;
      }
      idx += 1;
      const step = passos[idx];
      setSucess(step.p);
      sucess = step.p;
      setrespostaSank(step.msg);
      respostaSank = step.msg;
    }, 1200);
    try {
      const response = await api.post(
        `/api/Sankhya/ReceberDadosLote?vendedorId=${vendedorCod}&tabelas=${encodeURIComponent(
          tabelas.join(',')
        )}`
      );
      const data = (response as any)?.data;
      const resultados = Array.isArray(data?.resultados) ? data.resultados : [];
      const teveErro = resultados.some((r: any) => r && r.sucesso === false);
      const tabelasErro = Array.from(
        new Set(
          resultados
            .filter((r: any) => r && r.sucesso === false)
            .map((r: any) => String(r?.tabela ?? '').trim())
            .filter((t: string) => t.length > 0)
        )
      );
      if (teveErro) {
        setErroSankhya(true);
        erroSankhya = true;
        setAlertErroSankhyaBD(true);
        setTabelarro('Erro ao receber dados no lote');
        setMsgErroSankhya(
          `Falha ao atualizar: ${tabelasErro.join(', ') || 'tabelas do lote'}.`
        );
        for (const resultado of resultados.filter((r: any) => r && r.sucesso === false)) {
          const tabela = String(resultado?.tabela ?? '').trim();
          registrarFalhaTabela(tabela || 'RecebimentoLote', 'Falha no recebimento pela API.', {
            origem: 'API',
            detalhe: erroParaTexto(resultado?.resposta),
          });
        }
        await finalizarRecebimentoComResumo();
        return;
      }
    } catch (error) {
      setErroSankhya(true);
      erroSankhya = true;
      registrarFalhaTabela('RecebimentoLote', 'Falha ao receber dados em lote.', {
        origem: 'API',
        detalhe: erroParaTexto(error),
      });
      await finalizarRecebimentoComResumo();
      return;
    } finally {
      try {
        window.clearInterval(intervalId);
      } catch {}
    }
    setrespostaSank('Verificando dados a serem inclusos no banco...');
    respostaSank = 'Verificando dados a serem inclusos no banco...';
    await new Promise((r) => setTimeout(r, 400));
    setrespostaSank('Inserindo dados no banco local...');
    respostaSank = 'Inserindo dados no banco local...';
    prefixoMensagemTabelaRef.current = 'Inserindo';
    await GetTipoNegociacao();
  }

  useEffect(() => {
    receberDadosSankhyaRef.current = async () => {
      await receberDadosSankhya();
    };
  });

  useEffect(() => {
    return registrarRecebimentoNavBarHandler((origem?: string) => {
      console.log('recebimento solicitado pelo nav bar', origem ?? 'externo');
      return receberDadosSankhyaRef.current(origem);
    });
  }, []);

  async function receberDadosSankhyaTipoNegociacao() {
    setSucess(20);
    sucess = 20;

    setrespostaSank('Atualizando TipoNegociacao...');
    respostaSank = 'Atualizando TipoNegociacao...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=TipoNegociacao&vendedorId=${vendedorCod}`
      )
      .then(async (response) => {
        console.log(response.data);
        setLoading(false);

        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD2(true);
          const mensagem2 = response.data;
          setMsgErroSankhya2(mensagem2.substring(0, 900));
          setTabelarro2('Erro ao receber dados para a tabela TipoNegociacao');
        }

        receberDadosSankhyaParceiro();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function SalvarNaturezaPadraoTipoNegociacao(codVend: string | number) {
    const sql = `SELECT 
         CPL.SUGTIPNEGSAID AS Id, 
         RTRIM(LTRIM(TPV.DESCRTIPVENDA)) AS Descricao, 
         TPV.DHALTER AS AtualizadoEm, 
         CAST(NAT.CODNAT AS VARCHAR) + ' - ' + NAT.DESCRNAT AS NaturezaPadrao 
       FROM TGFCPL CPL 
       LEFT JOIN ( 
         SELECT 
           CODTIPVENDA, 
           DESCRTIPVENDA, 
           MAX(DHALTER) AS DHALTER 
         FROM TGFTPV 
         GROUP BY CODTIPVENDA, DESCRTIPVENDA 
       ) TPV ON TPV.CODTIPVENDA = CPL.SUGTIPNEGSAID 
       JOIN TGFPAR PAR ON PAR.CODPARC = CPL.CODPARC 
       LEFT JOIN TGFPPG PPG ON PPG.CODTIPVENDA = TPV.CODTIPVENDA 
       LEFT JOIN TGFNAT NAT ON NAT.CODNAT = PPG.CODNATPAD 
       WHERE PAR.CODVEND = ${codVend} 
         AND PAR.ATIVO = 'S' 
         AND PAR.CLIENTE = 'S'
         AND NAT.CODNAT = 110102 
       GROUP BY 
         CPL.SUGTIPNEGSAID, 
         RTRIM(LTRIM(TPV.DESCRTIPVENDA)), 
         TPV.DHALTER, 
         NAT.CODNAT, 
         NAT.DESCRNAT`;
    const sqlEncoded = encodeURIComponent(sql);
    await api
      .post(`/api/Sankhya/DadosDashSankhya?sql=${sqlEncoded}`)
      .then((response) => {
        const rows = response?.data?.responseBody?.rows || [];
        try { console.log('TIPO DE NATUREZA', 'SANKHYA SQL rows', rows); } catch {}
        const data = Array.isArray(rows)
          ? rows.map((r: any) => ({
              id: Array.isArray(r) ? r[0] : r?.Id ?? r?.ID ?? r?.id,
              descricao: Array.isArray(r) ? r[1] : r?.Descricao ?? '',
              atualizadoEm: Array.isArray(r) ? r[2] : r?.AtualizadoEm ?? '',
              NaturezaPadrao:
                Array.isArray(r) ? r[3] : r?.NaturezaPadrao ?? null,
            }))
          : [];
        try { console.log('TIPO DE NATUREZA', 'SANKHYA mapped', data); } catch {}
        try {
          localStorage.setItem(
            '@Portal/tipoNegociacaoNaturezaPadrao',
            JSON.stringify(data)
          );
        } catch {}
      })
      .catch(() => {});
  }
  async function receberDadosSankhyaParceiro() {
    setSucess(30);
    sucess = 30;

    setrespostaSank('Atualizando Parceiro...');
    respostaSank = 'Atualizando Parceiro...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=Parceiro&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        setLoading(false);

        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD3(true);
          const mensagem3 = response.data;
          setMsgErroSankhya3(mensagem3.substring(0, 900));
          setTabelarro3('Erro ao receber dados para a tabela Parceiro');
        }

        receberDadosSankhyaGrupoProd();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function receberDadosSankhyaGrupoProd() {
    setSucess(40);
    sucess = 40;

    setrespostaSank('Atualizando GrupoProduto...');
    respostaSank = 'Atualizando GrupoProduto...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=GrupoProduto&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        setLoading(false);
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD4(true);
          const mensagem4 = response.data;
          setMsgErroSankhya4(mensagem4.substring(0, 900));
          setTabelarro4('Erro ao receber dados para a tabela GrupoProduto');
        }

        receberDadosSankhyaProduto();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function receberDadosSankhyaProduto() {
    setSucess(50);
    sucess = 50;

    setrespostaSank('Atualizando Produto...');
    respostaSank = 'Atualizando Produto...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=Produto&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        setLoading(false);

        setrespostaSank(response.data);
        respostaSank = response.data;
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD5(true);
          const mensagem5 = response.data;
          setMsgErroSankhya5(mensagem5.substring(0, 900));
          setTabelarro5('Erro ao receber dados para a tabela Produto');
        }

        receberDadosSankhyaTabelaPreco();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function receberDadosSankhyaTabelaPreco() {
    setSucess(60);
    sucess = 60;

    setrespostaSank('Atualizando TabelaPreco...');
    respostaSank = 'Atualizando TabelaPreco...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=TabelaPreco&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        setLoading(false);

        setrespostaSank(response.data);
        respostaSank = response.data;
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD6(true);
          const mensagem6 = response.data;
          setMsgErroSankhya6(mensagem6.substring(0, 900));
          setTabelarro6('Erro ao receber dados para a tabela TabelaPreco');
        }

        receberDadosSankhyaTabelaPrecoAdicional();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  //===================Receber dados tabela adicional =====================
  async function receberDadosSankhyaTabelaPrecoAdicional() {
    setSucess(70);
    sucess = 70;

    setrespostaSank('Atualizando TabelaPrecoAdicional...');
    respostaSank = 'Atualizando TabelaPrecoAdicional...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=TabelaPrecoAdicional&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        console.log('TabelaPrecoAdicional', response);
        setLoading(false);

        setrespostaSank(response.data);
        respostaSank = response.data;
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD11(true);
          const mensagem11 = response.data;
          setMsgErroSankhya11(mensagem11.substring(0, 900));
          setTabelarro11(
            'Erro ao receber dados para a tabela TabelaPrecoAdicinal'
          );
        }

        receberDadosSankhyaItemTabela();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  //========================================================================

  async function receberDadosSankhyaItemTabela() {
    setSucess(80);
    sucess = 80;

    setrespostaSank('Atualizando ItemTabela...');
    respostaSank = 'Atualizando ItemTabela...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=ItemTabela&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        console.log(response.data);
        setLoading(false);

        console.log('resposta', response);
        setrespostaSank(response.data);
        respostaSank = response.data;
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD7(true);
          const mensagem7 = response.data;
          setMsgErroSankhya7(mensagem7.substring(0, 900));
          setTabelarro7('Erro ao receber dados para a tabela ItemTabela');
        }
        receberDadosSankhyaTabelaPrecoParceiro();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function receberDadosSankhyaTabelaPrecoParceiro() {
    console.log('codigo do vendedor', vendedorCod);
    setSucess(90);
    sucess = 90;

    setrespostaSank('Atualizando TabelaPrecoParceiro...');
    respostaSank = 'Atualizando TabelaPrecoParceiro...';
    await api
      .post(
        `/api/Sankhya/ReceberDados?tabela=TabelaPrecoParceiro&vendedorId=${vendedorCod}`
      )
      .then((response) => {
        console.log('Tabela de Preço Parceiros');
        console.log(response.data);
        setLoading(false);

        console.log('resposta', response);
        setrespostaSank(response.data);
        respostaSank = response.data;
        if (response.data != 'Sucesso') {
          setErroSankhya(true);
          erroSankhya = true;
          setAlertErroSankhyaBD8(true);
          const mensagem8 = response.data;
          setMsgErroSankhya8(mensagem8.substring(0, 900));
          setTabelarro8(
            'Erro ao receber dados para a tabela TabelaPrecoParceiro'
          );
        }
        receberDadosSankhyaTitulo();
      })
      .catch((error) => {
        setLoading(false);
      });
  }
  async function receberDadosSankhyaTitulo() {
    console.log('codigo do vendedor', vendedorCod);
    setSucess(100);
    sucess = 100;

    setrespostaSank('Atualizando Titulo...');
    respostaSank = 'Atualizando Titulo...';

    let finalizado = false;
    const timerId = window.setTimeout(() => {
      if (finalizado) return;
      setrespostaSank('Preparando inclusão de dados no banco local...');
      respostaSank = 'Preparando inclusão de dados no banco local...';
    }, 2000);

    try {
      const response = await api.post(
        `/api/Sankhya/ReceberDados?tabela=Titulo&vendedorId=${vendedorCod}`
      );
      console.log('Tabela Titulo');
      console.log((response as any)?.data);
      console.log('resposta', response);

      if ((response as any)?.data != 'Sucesso') {
        setErroSankhya(true);
        erroSankhya = true;
        setAlertErroSankhyaBD9(true);
        const mensagem9 = (response as any)?.data;
        setMsgErroSankhya9(String(mensagem9 ?? '').substring(0, 900));
        setTabelarro9('Erro ao receber dados para a tabela Titulo');
      }
    } catch (error) {
      setLoading(false);
    } finally {
      finalizado = true;
      window.clearTimeout(timerId);
    }

    if (erroSankhya == false) {
      await GetTipoNegociacao();
    }
  }
  //====== GET PARA INSERT NO BANCO INDEXEDDB =====================//

  const [parceiros, setParceiro] = useState<iParceiro[]>([]);
  const [idParceiros, setidParceiros] = useState<Number[]>([]);

  async function GetParceiro() {
    setSucess(30);
    sucess = 30;
    const msg = mensagemTabela('Parceiro');
    setrespostaSank(msg);
    respostaSank = msg;
    console.log('entrou no receber dados para banco off');
    try {
      const response = await api.get(
        `/api/Parceiro/total?codVendedor=${vendedorCod}`
      );
      console.log('Parceiro', response.data.data);
      const parceiro = response.data.data.filter(
        (parceiro: any) =>
          parceiro.vendedorId == usuario.username && parceiro.status == 'S'
      );
      await popularParceiro(parceiro);

      const parceiroIDs = parceiro.map((parceiro: any) => parceiro.id);
      console.log('IDs do Parceiro', parceiroIDs);
    } catch (e: any) {
      registrarFalhaTabela('Parceiro', 'Falha ao carregar Parceiros.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await finalizarRecebimentoComResumo();
    }
  }

  async function GetTipoNegociacao() {
    console.log('entrou no receber dados para banco off');
    try {
      setSucess(20);
      sucess = 20;
      const msg = mensagemTabela('TipoNegociacao');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get(`/api/TipoNegociacao?pagina=1&totalpagina=999`);
      console.log('tipo nrgocio', response.data.data);
      await popularTipoNegociacao(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('TipoNegociacao', 'Falha ao carregar TipoNegociacao.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetGrupoProduto();
    }
  }

  async function GetGrupoProduto() {
    try {
      setSucess(40);
      sucess = 40;
      const msg = mensagemTabela('GrupoProduto');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get('/api/GrupoProduto?pagina=1&totalpagina=999');
      console.log('GrupoProduto', response.data.data);
      await popularGrupoProd(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('GrupoProduto', 'Falha ao carregar GrupoProduto.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetProduto();
    }
  }

  async function GetProduto() {
    try {
      setSucess(50);
      sucess = 50;
      const msg = mensagemTabela('Produto');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get('/api/Produto/total');
      console.log('Produto', response.data.data);
      await popularProduto(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('Produto', 'Falha ao carregar Produto.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetTabelaPreco();
    }
  }

  async function GetTabelaPreco() {
    try {
      setSucess(60);
      sucess = 60;
      const msg = mensagemTabela('TabelaPreco');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get('/api/TabelaPreco/total');
      console.log('TabelaPreco', response.data.data);
      await popularTabelaPreco(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('TabelaPreco', 'Falha ao carregar TabelaPreco.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetItemTabela();
    }
  }

  async function GetItemTabela() {
    try {
      setSucess(80);
      sucess = 80;
      const msg = mensagemTabela('ItemTabela');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get(
        `/api/ItemTabelaPreco/ItensTotais?vendedorId=${usuario.username}`
      );
      console.log('ItemTabela', response.data.data);
      console.log('quantidade ItemTabela....', response.data.data.length);
      console.log('quantidade total', response.data.total);
      await popularItemTabela(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('ItemTabela', 'Falha ao carregar Itens de Tabela de Preço.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetTabelaPrecoParceiro();
    }
  }

  async function GetTabelaPrecoParceiro() {
    try {
      setSucess(90);
      sucess = 90;
      const msg = mensagemTabela('TabelaPrecoParceiro');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get(`/api/TabelaPrecoParceiro/total`);
      console.log('TabelaPrecoParceiro', response.data.data);
      await popularTabelaPrecoParceiro(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('TabelaPrecoParceiro', 'Falha ao carregar TabelaPrecoParceiro.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetTitulo();
    }
  }

  async function GetCabecalho() {
    console.log('entrou no receber dados para banco off');
    try {
      const response = await api.get(
        `/api/CabecalhoPedidoVenda/ultimos/vendedor?codVendedor=${usuario.username}`
      );
      console.log('Cabecalhos', response.data.data);
      await popularCabecalho(response.data.cabecalho, response.data.itens);
    } catch (e: any) {
      registrarFalhaTabela('CabecalhoPedidoVenda', 'Falha ao carregar últimos pedidos.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetTabelaAdicional();
    }
  }

  async function GetItemPedido() {
    console.log('entrou no receber dados para banco off');
    await api
      .get(
        `/api/ItemPedidoVenda/filter/vendedorId?codVendedor=${usuario.username}`
      )
      .then((response) => {
        console.log('itens pedidos venda', response.data.data);
      })
      .catch((error) => {});
  }
  async function GetTabelaAdicional() {
    try {
      setSucess(70);
      sucess = 70;
      const msg = mensagemTabela('TabelaPrecoAdicional');
      setrespostaSank(msg);
      respostaSank = msg;
      const response = await api.get(
        `/api/ItemTabelaPreco/tabelaAdicional?vendedorId=${usuario.username}`
      );
      console.log('ItemPedidoVenda', response.data.data);
      await popularTabelaAdicional(response.data.data);
    } catch (e: any) {
      registrarFalhaTabela('TabelaPrecoAdicional', 'Falha ao carregar Tabela de Preço Adicional.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetParceiro();
    }
  }

  //=================== popular =================================//
  //==============popular pedidos ==========================================
  async function popularCabecalho(
    cabecalhoPedido: IcabecalhoPedido[],
    itemPedido: iItemPedido[]
  ) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('cabecalhoPedidoVenda', 'readwrite');
    const store = transaction.objectStore('cabecalhoPedidoVenda');

    let cursor = await store.openCursor();
    while (cursor) {
      if ((cursor.value as any)?.sincronizado === 'S') {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }

    const unsyncedIds = new Set<number>();
    cursor = await store.openCursor();
    while (cursor) {
      if ((cursor.value as any)?.sincronizado !== 'S') {
        unsyncedIds.add(Number(cursor.primaryKey));
      }
      cursor = await cursor.continue();
    }

    for (const cabecalho of cabecalhoPedido) {
      const id = Number((cabecalho as any)?.id);
      if (Number.isFinite(id) && unsyncedIds.has(id)) continue;
      (cabecalho as any).sincronizado = 'S';
      await store.put(cabecalho as any);
    }

    await finalizarTransacaoSemQuebrar(transaction);
    await fecharDbSemQuebrar(db);
    await popularItemPedido(itemPedido);
  }

  async function popularItemPedido(itemPedido: iItemPedido[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('itemPedidoVenda', 'readwrite');
    const store = transaction.objectStore('itemPedidoVenda');

    let cursor = await store.openCursor();
    while (cursor) {
      if ((cursor.value as any)?.sincronizado === 'S') {
        await cursor.delete();
      }
      cursor = await cursor.continue();
    }

    const unsyncedIds = new Set<number>();
    cursor = await store.openCursor();
    while (cursor) {
      if ((cursor.value as any)?.sincronizado !== 'S') {
        unsyncedIds.add(Number(cursor.primaryKey));
      }
      cursor = await cursor.continue();
    }

    for (const item of itemPedido) {
      const id = Number((item as any)?.id);
      if (Number.isFinite(id) && unsyncedIds.has(id)) continue;
      (item as any).sincronizado = 'S';
      await store.put(item as any);
    }

    await finalizarTransacaoSemQuebrar(transaction);
    await fecharDbSemQuebrar(db);
    await GetTabelaAdicional();
  }

  //========================================================================
  //=========== PARCEIRO ===================================
  interface iParceiro {
    id: number;
    codParceiro: number;
    nome: string;
    tipoPessoa: string;
    nomeFantasia: string;
    cnpj_Cpf: string;
    email: string;
    fone: string;
    canal: string;
    classificacao: string;
    tamanhoLoja: string;
    endereco: string;
    bairro: string;
    municipio: string;
    uf: string;
    lat: string;
    long: string;
    lc: number;
    sc: number;
    status: string;
    semVisita: boolean;
    primeiraSem: boolean;
    segundaSem: boolean;
    terceiraSem: boolean;
    quartaSem: boolean;
    quintaSem: boolean;
    segunda: boolean;
    terca: boolean;
    quarta: boolean;
    quinta: boolean;
    sexta: boolean;
    sabado: boolean;
    tipoNegociacao: string;
    empresa: string;
    vendedorId: number;
    vendedor: {
      id: number;
      nome: string;
      status: string;
      regiao: string;
      email: string;
      tipo: string;
      atuaCompras: boolean;
      atualizadoEm: string;
    };
    descTipoNegociacao: string;
    tabelaPrecoParceiro: [
      {
        id: number;
        empresaId: number;
        empresa: {
          id: number;
          descricao: string;
          atualizadoEm: string;
        };
        parceiroId: number;
        tabelaPrecoId: number;
        tabelaPreco: {
          id: number;
          codigo: number;
          descricao: string;
          dataInicial: string;
          dataFinal: string;
          itemTabela: [
            {
              id: number;
              tabelaPrecoId: number;
              idProd: number;
              preco: number;
              produtos: {
                id: number;
                nome: string;
                tipoUnid: string;
                tipoUnid2: string;
                conv: number;
                grupoProdutoId: number;
                ipi: number;
                grupoProduto: {
                  id: number;
                  nome: string;
                  atualizadoEm: string;
                };
                atualizadoEm: string;
              };
              atualizadoEm: string;
            }
          ];
          atualizadoEm: string;
        };
        atualizadoEm: string;
      }
    ];
    titulo: [
      {
        id: number;
        empresaId: number;
        parceiroId: number;
        nuUnico: number;
        parcela: number;
        dataEmissao: string;
        dataVencim: string;
        valor: number;
      }
    ];
    atualizadoEm: string;
  }
  async function replaceStoreInChunks(
    store: any,
    rows: any[],
    options?: { chunkSize?: number; beforeWrite?: (row: any, index: number) => void }
  ) {
    const chunkSize = Math.max(1, Number(options?.chunkSize ?? 500));
    await store.clear();
    for (let start = 0; start < rows.length; start += chunkSize) {
      const chunk = rows.slice(start, start + chunkSize);
      if (options?.beforeWrite) {
        for (let i = 0; i < chunk.length; i++) {
          options.beforeWrite(chunk[i], start + i);
        }
      }
      const concurrency = 50;
      for (let i = 0; i < chunk.length; i += concurrency) {
        const slice = chunk.slice(i, i + concurrency);
        await Promise.all(slice.map((row: any) => store.put(row)));
      }
    }
  }

  async function popularParceiro(parceiros: iParceiro[]) {
    const dataPedidoAtual = new Date();
    const ano = dataPedidoAtual.getFullYear();
    const mes = String(dataPedidoAtual.getMonth() + 1).padStart(2, '0');
    const dia = String(dataPedidoAtual.getDate()).padStart(2, '0');
    const horas = String(dataPedidoAtual.getHours()).padStart(2, '0');
    const minutos = String(dataPedidoAtual.getMinutes()).padStart(2, '0');
    const segundos = String(dataPedidoAtual.getSeconds()).padStart(2, '0');

    const dataPedidoNovo = `${ano}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('parceiro', 'readwrite');
    const store = transaction.objectStore('parceiro');

    try {
      await replaceStoreInChunks(store, parceiros as any[], {
        chunkSize: 500,
        beforeWrite: (parceiro) => {
          parceiro.atualizadoEm = dataPedidoNovo;
        },
      });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('Parceiro', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      const expected = Array.isArray(parceiros) ? parceiros.length : 0;
      const count = await contarRegistrosStore('parceiro');
      if (expected > 0 && count >= 0 && count < expected) {
        registrarFalhaTabela('Parceiro', `Incompleto (${count}/${expected}).`, {
          origem: 'IndexedDB',
        });
      }
      await finalizarRecebimentoComResumo();
    }
  }

  async function popularTipoNegociacao(tipos: iTipoNegociacao[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('tipoNegociacao', 'readwrite');
    const store = transaction.objectStore('tipoNegociacao');

    try {
      await replaceStoreInChunks(store, tipos as any[], { chunkSize: 500 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('TipoNegociacao', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetGrupoProduto();
    }
  }

  //============GRUPO PRODUTO ==============================//

  interface igrupoProduto {
    id: number;
    nome: string;
    atualizadoEm: string;
  }
  async function popularGrupoProd(grupoProduto: igrupoProduto[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('grupoProduto', 'readwrite');
    const store = transaction.objectStore('grupoProduto');

    try {
      await replaceStoreInChunks(store, grupoProduto as any[], { chunkSize: 500 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('GrupoProduto', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetProduto();
    }
  }

  //====== PRODUTO ===============================

  interface iproduto {
    id: number;
    codigo: string;
    nome: string;
    grupoProdutoId: number;
    ipi: number;
    grupoProduto: {
      id: number;
      nome: string;
      atualizadoEm: string;
    };
    atualizadoEm: string;
    conv: number;
    tipoUnid: string;
    tipoUnid2: string;
  }
  async function popularProduto(produto: iproduto[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('produto', 'readwrite');
    const store = transaction.objectStore('produto');
    try {
      await replaceStoreInChunks(store, produto as any[], { chunkSize: 500 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('Produto', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetTabelaPreco();
    }
  }
  //=========== TABELA PRECO ===================================
  interface iTabelaPreco {
    id: number;
    codigo: number;
    descricao: string;
    dataInicial: string;
    dataFinal: string;
    atualizadoEm: string;
    itemTabela: [
      {
        id: number;
        idTabelaPreco: number;
        idProd: number;
        atualizadoEm: string;
        produtos: {
          id: number;
          codigo: string;
          nome: string;
          idGrupo: string;
          nomeGrupo: string;
        };
        preco: number;
      }
    ];
  }
  async function popularTabelaPreco(tabelaPreco: iTabelaPreco[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('tabelaPreco', 'readwrite');
    const store = transaction.objectStore('tabelaPreco');

    try {
      await replaceStoreInChunks(store, tabelaPreco as any[], { chunkSize: 250 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('TabelaPreco', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetItemTabela();
    }
  }

  //=========== ITEM TABELA PRECO ===================================
  interface iItemTabela {
    id: number;
    tabelaPrecoId: number;
    idProd: number;
    preco: number;
    produtos: {
      id: number;
      nome: string;
      tipoUnid: string;
      tipoUnid2: string;
      conv: number;
      grupoProdutoId: number;
      ipi: number;
      grupoProduto: {
        id: number;
        nome: string;
        atualizadoEm: string;
      };
      atualizadoEm: string;
    };
    atualizadoEm: string;
  }
  async function popularItemTabela(itemTabela: iItemTabela[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('itemTabela', 'readwrite');
    const store = transaction.objectStore('itemTabela');

    try {
      await replaceStoreInChunks(store, itemTabela as any[], { chunkSize: 500 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('ItemTabela', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetTabelaPrecoParceiro();
    }
  }

  //=========== ITEM TABELA PRECO PARCEIRO ===================================
  interface iTabelaPrecoParceiro {
    id: number;
    empresaId: number;
    empresa: {
      id: number;
      descricao: string;
      atualizadoEm: string;
    };
    parceiroId: number;
    tabelaPrecoId: number;
    tabelaPreco: {
      id: number;
      codigo: number;
      descricao: string;
      dataInicial: string;
      dataFinal: string;
      itemTabela: [
        {
          id: number;
          tabelaPrecoId: number;
          idProd: number;
          preco: number;
          produtos: {
            id: number;
            nome: string;
            tipoUnid: string;
            tipoUnid2: string;
            conv: number;
            grupoProdutoId: number;
            ipi: number;
            grupoProduto: {
              id: number;
              nome: string;
              atualizadoEm: string;
            };
            atualizadoEm: string;
          };
          atualizadoEm: string;
        }
      ];
      atualizadoEm: string;
    };
    atualizadoEm: string;
  }
  async function popularTabelaPrecoParceiro(
    tabelaPrecoParceiro: iTabelaPrecoParceiro[]
  ) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('tabelaPrecoParceiro', 'readwrite');
    const store = transaction.objectStore('tabelaPrecoParceiro');

    try {
      await replaceStoreInChunks(store, tabelaPrecoParceiro as any[], { chunkSize: 250 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('TabelaPrecoParceiro', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetTitulo();
    }
  }

  interface iTitulo {
    id: number;
    empresaId: number;
    parceiroId: number;
    nuUnico: number;
    parcela: number;
    dataEmissao: string;
    dataVencim: string;
    valor: number;
  }

  async function GetTitulo() {
    try {
      setSucess(100);
      sucess = 100;
      const msg = mensagemTabela('Titulo');
      setrespostaSank(msg);
      respostaSank = msg;
      const codVend = usuario.username;
      const response = await api.get(`/api/Parceiro/titulos?codVendedor=${codVend}`);
      const data = (response as any)?.data?.data ?? [];
      prefixoMensagemTabelaRef.current = 'Inserindo';
      setrespostaSank('Preparando inclusão de dados no banco local...');
      respostaSank = 'Preparando inclusão de dados no banco local...';
      await popularTitulo(data);
    } catch (e: any) {
      registrarFalhaTabela('Titulo', 'Falha ao carregar Titulo.', {
        origem: 'API',
        detalhe: erroParaTexto(e),
      });
      await GetCabecalho();
    }
  }

  async function popularTitulo(titulo: iTitulo[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('titulo', 'readwrite');
    const store = transaction.objectStore('titulo');

    try {
      await replaceStoreInChunks(store, titulo as any[], {
        chunkSize: 500,
        beforeWrite: (t, index) => {
          t.id = index + 1;
        },
      });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('Titulo', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      const expected = Array.isArray(titulo) ? titulo.length : 0;
      const count = await contarRegistrosStore('titulo');
      if (expected > 0 && count >= 0 && count < expected) {
        registrarFalhaTabela('Titulo', `Incompleto (${count}/${expected}).`, {
          origem: 'IndexedDB',
        });
      }
      await GetCabecalho();
    }
  }

  //=========== POPULAR TABELA ADICIONAL ============================
  interface iTabelaAdicional {
    id: number;
    empresaId: number;
    idProd: number;
    parceiroId: number;
    preco: number;
    atualizadoem: string;
  }

  async function popularTabelaAdicional(tabelaAdicional: iTabelaAdicional[]) {
    const db = await openDB<PgamobileDB>('pgamobile', versao);
    const transaction = db.transaction('tabelaPrecoAdicional', 'readwrite');
    const store = transaction.objectStore('tabelaPrecoAdicional');

    try {
      await replaceStoreInChunks(store, tabelaAdicional as any[], { chunkSize: 500 });
    } catch (error) {
      console.error('Erro ao popular dados:', error);
      setrespostaSank('Erro ao popular dados.');
      respostaSank = 'Erro ao popular dados.';
      registrarFalhaTabela('TabelaPrecoAdicional', 'Erro ao popular dados.', {
        origem: 'IndexedDB',
        detalhe: erroParaTexto(error),
      });
    } finally {
      await finalizarTransacaoSemQuebrar(transaction);
      await fecharDbSemQuebrar(db);
      await GetParceiro();
    }
  }

  async function AtualizarDados() {
    setLoading(true);
    setShowupdate(true);
    setSucess(0);
    sucess = 0;
    Sucess();
    setAlertErroMensage(true);
    setMsgErro('Atualizando dados...');
    await api
      .post('/api/RestaurarMenu')
      .then((response) => {
        GetMontarMenu();
      })
      .catch((error) => {
        setLoading(false);
      });
  }

  //============usuario autenticado ==========================//
  async function GetUsuarioIdLog() {
    await api

      .get(`/api/Vendedor?pagina=1&totalpagina=99`)
      .then((response) => {
        console.log('token ok');
      })
      .catch((error) => {
        console.log('token expirou');
        if (error.response?.status === 401) {
          console.log('token expirou');
          setShowloading(true);
        }
      });
  }

  function VoltaRlogin(event: any) {
    event.preventDefault();
    localStorage.removeItem('@Portal/usuario');
    history('/');
  }
  //=============get usuario id ==========================================//

  function MenuMob() {
    if (!menuExpanded) {
      setmenuExpendState(true);
    } else {
      setmenuExpendState(false);
    }
  }

  function textVisual() {
    if (!isExpanded) {
      setTimeout(function () {
        setespand(true);
      }, 300);
    } else {
      setespand(false);
    }
  }

  function TextMenu() {
    if (!isExpanded) {
      setTimeout(function () {
        setespand(true);
      }, 300);
    } else {
    }
  }

  function sumirtexto() {
    if (menuBar) {
      settextMenu(true);
    } else {
      settextMenu(false);
    }
  }
  function Trade() {
    if (openTrade) {
      setOpenTrade(false);
    } else {
      setOpenTrade(true);
    }
  }

  return (
    <div
      id="menuLateral"
      className={menuExpanded ? 'menuEspand' : 'menuNoEspand'}
      ref={navbarRef}
    >
      <div
        style={
          usuario.id == 1
            ? { height: 960, maxHeight: 960 }
            : { height: 1020, maxHeight: 1020 }
        }
        className={
          isExpanded
            ? 'side-nav-container slad-nav-active'
            : 'side-nav-container side-nav-container-NX slad-nav-active '
        }
      >
        {isOnline ? (
          <>
            <label
              id="sidebarToggleTop "
              htmlFor="sidebar-toogle"
              className="btn btn-link menu-mobiledmin"
              onClick={() => {
                MenuMob();
                setExpendState(false);
                setespand(false);
                setOpenTrade(false);
                textVisual();
                setActiveAccordion(null);
                setActiveAccordionAdmin(null);
              }}
            >
              {menuExpanded ? (
                <>
                  {' '}
                  <IoIosClose fontSize={45} style={{ color: '#fff' }} />
                </>
              ) : (
                <>
                  <FaBars fontSize={30} style={{ color: '#000' }} />
                </>
              )}
            </label>
          </>
        ) : (
          <></>
        )}
        <div className="nav-upper">
          <div className="nav-heading">
            <label
              onClick={sumirtexto}
              htmlFor="sidebar-toogle"
              className="arrow-bar"
            >
              <MdArrowForwardIos fontSize={24} color={'#7A7A7A'} />
            </label>
            <button
              className={
                isExpanded
                  ? ' arrow-bar  hamburger-in'
                  : 'arrow-bar hamburger-out'
              }
              onClick={() => {
                setExpendState(!isExpanded);
                textVisual();
                setOpenTrade(false);
                setActiveAccordion(null);
                setActiveAccordionAdmin(null);
                if (isExpanded) {
                  localStorage.setItem('@Portal/barra', 'false');
                } else {
                  localStorage.setItem('@Portal/barra', 'true');
                }
              }}
            >
              <MdArrowForwardIos fontSize={24} color={'#7A7A7A'} />
            </button>
          </div>

          <div className="sidebar-menu">
            <ul>
              {usuario.grupoId == 3 ? (
                <>
                  <li className="menuInterativo">
                    <ul>
                      <li style={{ marginTop: 30 }}>
                        <Accordion
                          className={isExpanded ? 'menuAberto' : 'menuFechado'}
                          flush
                        >
                          <Accordion.Item eventKey="0">
                            <Accordion.Header
                              onClick={() => {
                                setExpendState(true);
                                TextMenu();
                              }}
                            >
                              <span className="menus-nav">
                                <FaCogs id="icon-menu" />
                                {espand && (
                                  <span className="nome-menu">
                                    Configurações
                                  </span>
                                )}
                              </span>
                            </Accordion.Header>
                            <Accordion.Body>
                              <div>
                                <Link
                                  style={{
                                    display: 'flex',
                                    marginLeft: 10,
                                  }}
                                  to="/atualizacao-sankhya"
                                >
                                  <span className="menus-nav">
                                    <span
                                      id="icon-menu-pages"
                                      className="fa fa-refresh"
                                    />
                                    {espand && (
                                      <span className="nome-menu-pages" style={{ marginLeft: 8 }}>
                                        Gerência Comercial
                                      </span>
                                    )}
                                  </span>
                                </Link>
                              </div>
                            </Accordion.Body>
                          </Accordion.Item>
                        </Accordion>
                      </li>
                    </ul>
                  </li>
                </>
              ) : usuario.grupoId == 1 && usuario.id != 1 ? (
                <>
                  <li className="menuInterativo">
                    <ul>
                      <li style={{ marginTop: 30 }}>
                        <Accordion
                          className={isExpanded ? 'menuAberto' : 'menuFechado'}
                          flush
                        >
                          <Accordion.Item eventKey="0">
                            <Accordion.Header
                              onClick={() => {
                                setExpendState(true);
                                TextMenu();
                              }}
                            >
                              <span className="menus-nav">
                                <FaCogs id="icon-menu" />
                                {espand && (
                                  <span className="nome-menu">
                                    Configurações
                                  </span>
                                )}
                              </span>
                            </Accordion.Header>
                            <Accordion.Body>
                              <div>
                                <Link
                                  style={{
                                    display: 'flex',
                                    marginLeft: 10,
                                  }}
                                  to="/atualizacao-sankhya"
                                >
                                  <span className="menus-nav">
                                    <span
                                      id="icon-menu-pages"
                                      className="fa fa-refresh"
                                    />
                                    {espand && (
                                      <span className="nome-menu-pages" style={{ marginLeft: 8 }}>
                                        Gerência Comercial
                                      </span>
                                    )}
                                  </span>
                                </Link>
                              </div>
                            </Accordion.Body>
                          </Accordion.Item>
                        </Accordion>
                      </li>
                    </ul>
                  </li>
                </>
              ) : usuario.id == 1 ? (
                <>
                  {/* ============inicio do menu ==================================================== */}

                  <li className="menuInterativo">
                    {menuPrincipalFinal?.length > 0 ? (
                      <>
                        {menuPrincipalFinal?.map((menu, index) => (
                          <>
                            {menu.id == 1 ? (
                              <>
                                <li style={{ marginTop: 30 }}>
                                  <Accordion
                                    className={
                                      isExpanded ? 'menuAberto' : 'menuFechado'
                                    }
                                    activeKey={
                                      activeAccordionAdmin === String(index)
                                        ? String(index)
                                        : null
                                    }
                                    flush
                                    key={index}
                                  >
                                    <Accordion.Item eventKey={String(index)}>
                                      <Accordion.Header
                                        onClick={() => {
                                          setExpendState(true);
                                          TextMenu();
                                          setActiveAccordionAdmin((prevIndex) =>
                                            prevIndex === String(index)
                                              ? null
                                              : String(index)
                                          );
                                          setActiveAccordion(null);
                                        }}
                                      >
                                        <span className="menus-nav">
                                          <AiTwotoneBank
                                            id="icon-menu"
                                            color="#fff"
                                          />
                                          {espand && (
                                            <span className="nome-menu">
                                              {menu?.nome}
                                            </span>
                                          )}
                                        </span>
                                      </Accordion.Header>

                                      <Accordion.Body>
                                        {/* ========================================== inicio subMenu =============================================== */}
                                        {menu.subMenu[0]?.codigo > 0 ? (
                                          <>
                                            {menu.subMenu?.map(
                                              (menu, index) => (
                                                <>
                                                  <Accordion
                                                    className={
                                                      isExpanded
                                                        ? 'menuAberto'
                                                        : 'menuFechado'
                                                    }
                                                    activeKey={
                                                      activeAccordion ===
                                                      String(index)
                                                        ? String(index)
                                                        : null
                                                    }
                                                    key={index}
                                                    flush
                                                  >
                                                    <Accordion.Item
                                                      eventKey={String(index)}
                                                    >
                                                      <Accordion.Header
                                                        onClick={() => {
                                                          setExpendState(true);
                                                          TextMenu();
                                                          setActiveAccordion(
                                                            (prevIndex) =>
                                                              prevIndex ===
                                                              String(index)
                                                                ? null
                                                                : String(index)
                                                          );
                                                        }}
                                                      >
                                                        <span className="menus-nav">
                                                          {menu?.id == 1 ? (
                                                            <>
                                                              <FaRegAddressCard id="icon-menu" />
                                                            </>
                                                          ) : menu?.id == 2 ? (
                                                            <>
                                                              <BsMap id="icon-menu" />
                                                            </>
                                                          ) : menu?.id == 3 ? (
                                                            <>
                                                              <FaSearchPlus id="icon-menu" />
                                                            </>
                                                          ) : menu?.id == 4 ? (
                                                            <>
                                                              <FaRegObjectUngroup id="icon-menu" />
                                                            </>
                                                          ) : menu?.id == 10 ? (
                                                            <>
                                                              <FaCogs id="icon-menu" />
                                                            </>
                                                          ) : (
                                                            <>
                                                              {menu?.icon ? (
                                                                <span
                                                                  id="icon-sub-menu"
                                                                  className={
                                                                    menu?.icon
                                                                  }
                                                                />
                                                              ) : (
                                                                <></>
                                                              )}
                                                            </>
                                                          )}
                                                          {espand && (
                                                            <span className="nome-menu">
                                                              {menu?.nome}
                                                            </span>
                                                          )}
                                                        </span>
                                                      </Accordion.Header>

                                                      <Accordion.Body>
                                                        <div>
                                                          {menu.pagina?.map(
                                                            (pagina, index) => (
                                                              <>
                                                                <Link
                                                                  style={{
                                                                    display:
                                                                      'flex',
                                                                    marginLeft: 10,
                                                                  }}
                                                                  to={
                                                                    pagina?.url
                                                                  }
                                                                  onClick={() => {
                                                                    if (
                                                                      pagina.codigo ==
                                                                      24
                                                                    ) {
                                                                      receberDadosSankhya();
                                                                    }
                                                                    if (
                                                                      pagina.codigo ==
                                                                      26
                                                                    ) {
                                                                      setShowMensageDelete(
                                                                        true
                                                                      );
                                                                      setAlertErroMensage(
                                                                        true
                                                                      );
                                                                      setMsgErro(
                                                                        'Deseja realmente atualizar os dados?'
                                                                      );
                                                                    }
                                                                    setExpendState(
                                                                      false
                                                                    );
                                                                    setespand(
                                                                      false
                                                                    );
                                                                    setActiveAccordion(
                                                                      null
                                                                    );
                                                                    setActiveAccordionAdmin(
                                                                      null
                                                                    );
                                                                    const urlParts =
                                                                      pagina.url.split(
                                                                        '/'
                                                                      );
                                                                    const moduloId =
                                                                      parseInt(
                                                                        urlParts[
                                                                          urlParts.length -
                                                                            1
                                                                        ],
                                                                        10
                                                                      );
                                                                    //   GetModulo(moduloId);
                                                                  }}
                                                                  key={index}
                                                                >
                                                                  <span className="menus-nav">
                                                                    {/* <span
                                                                      id="icon-sub-menu"
                                                                      className={
                                                                        pagina?.icon
                                                                      }
                                                                    />  */}
                                                                    {pagina?.id ==
                                                                    1 ? (
                                                                      <>
                                                                        <ImBriefcase id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      2 ? (
                                                                      <>
                                                                        <ImUserPlus id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      3 ? (
                                                                      <>
                                                                        <FaRegCreditCard id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      4 ? (
                                                                      <>
                                                                        <FaUserTie id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      5 ? (
                                                                      <>
                                                                        <HiShoppingBag id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      6 ? (
                                                                      <>
                                                                        <TiShoppingCart id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      7 ? (
                                                                      <>
                                                                        <FaUserTimes id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      8 ? (
                                                                      <>
                                                                        <FaUserTimes id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      9 ? (
                                                                      <>
                                                                        <BsCalculator id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      11 ? (
                                                                      <>
                                                                        <BsGraphUp id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      207 ? (
                                                                      <>
                                                                        <TbBusinessplan id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                                      <>
                                                                        <GrTableAdd id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      33 ? (
                                                                      <>
                                                                        <GoGraph id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      34 ? (
                                                                      <>
                                                                        <GoGraph id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      37 ? (
                                                                      <>
                                                                        <TbReportSearch id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      38 ? (
                                                                      <>
                                                                        <TbReportSearch id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      39 ? (
                                                                      <>
                                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      40 ? (
                                                                      <>
                                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      47 ? (
                                                                      <>
                                                                        <FaRegMoneyBillAlt id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      48 ? (
                                                                      <>
                                                                        <FaRegMoneyBillAlt id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      12 ? (
                                                                      <>
                                                                        <FaUserCheck id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      27 ? (
                                                                      <>
                                                                        <FaUserCheck id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      13 ? (
                                                                      <>
                                                                        <ImUsers id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      28 ? (
                                                                      <>
                                                                        <ImUsers id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      16 ? (
                                                                      <>
                                                                        <BsArrowUpRightSquareFill id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      31 ? (
                                                                      <>
                                                                        <BsArrowUpRightSquareFill id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      42 ? (
                                                                      <>
                                                                        <BiMessageSquareEdit id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      43 ? (
                                                                      <>
                                                                        <BiMessageSquareDots id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      44 ? (
                                                                      <>
                                                                        <BiMessageSquareDots id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      45 ? (
                                                                      <>
                                                                        <BiMessageDetail id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      46 ? (
                                                                      <>
                                                                        <BiMessageDetail id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      29 ? (
                                                                      <>
                                                                        <HiRefresh id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      32 ? (
                                                                      <>
                                                                        <HiRefresh id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      35 ? (
                                                                      <>
                                                                        <FaCogs id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      36 ? (
                                                                      <>
                                                                        <FaCogs id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.id ==
                                                                      49 ? (
                                                                      <>
                                                                        <GoFileSubmodule id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '1' ? (
                                                                      <>
                                                                        <FiUsers id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '2' ? (
                                                                      <>
                                                                        <BiMoney id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '3' ? (
                                                                      <>
                                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '4' ? (
                                                                      <>
                                                                        <BsNewspaper id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '5' ? (
                                                                      <>
                                                                        <ImNewspaper id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '6' ? (
                                                                      <>
                                                                        <BsSearch id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '7' ? (
                                                                      <>
                                                                        <FaIndustry id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '8' ? (
                                                                      <>
                                                                        <TiShoppingCart id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '9' ? (
                                                                      <>
                                                                        <ImUngroup id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '10' ? (
                                                                      <>
                                                                        <BsCoin id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.icon ==
                                                                      '11' ? (
                                                                      <>
                                                                        <BiIdCard id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      38 ? (
                                                                      <>
                                                                        <BiUserVoice id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      39 ? (
                                                                      <>
                                                                        <BiLogIn id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      37 ? (
                                                                      <>
                                                                        <TbReport id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      40 ? (
                                                                      <>
                                                                        <AiFillPrinter id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      42 ? (
                                                                      <>
                                                                        <MdOutlineRequestPage id="icon-menu" />
                                                                      </>
                                                                    ) : pagina?.codigo ==
                                                                      COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                                      <>
                                                                        <GrTableAdd id="icon-menu" />
                                                                      </>
                                                                    ) : (
                                                                    <>
                                                                      {pagina?.icon ? (
                                                                        <span
                                                                          id="icon-sub-menu"
                                                                          className={
                                                                            pagina?.icon
                                                                          }
                                                                        />
                                                                      ) : (
                                                                        <></>
                                                                      )}
                                                                    </>
                                                                    )}

                                                                    <span className="visivel">
                                                                      {
                                                                        pagina?.nome
                                                                      }
                                                                    </span>
                                                                  </span>
                                                                </Link>
                                                              </>
                                                            )
                                                          )}
                                                        </div>
                                                      </Accordion.Body>
                                                    </Accordion.Item>
                                                  </Accordion>
                                                </>
                                              )
                                            )}

                                            {/* ========================================== fim =============================================== */}
                                          </>
                                        ) : (
                                          <>
                                            {/* =================================inicio so paginas ============================================== */}
                                            {menu.pagina.map(
                                              (pagina, index) => (
                                                <Link
                                                  key={index}
                                                  style={{
                                                    display: 'flex',
                                                    marginLeft: 10,
                                                  }}
                                                  to={pagina?.url}
                                                  onClick={() => {
                                                    if (pagina.codigo == 24) {
                                                      receberDadosSankhya();
                                                    }
                                                    if (pagina.codigo == 26) {
                                                      setShowMensageDelete(
                                                        true
                                                      );
                                                      setAlertErroMensage(true);
                                                      setMsgErro(
                                                        'Deseja realmente atualizar os dados?'
                                                      );
                                                    }
                                                    setExpendState(false);
                                                    setespand(false);
                                                    setActiveAccordion(null);
                                                    setActiveAccordionAdmin(
                                                      null
                                                    );
                                                    const urlParts =
                                                      pagina.url.split('/');
                                                    const moduloId = parseInt(
                                                      urlParts[
                                                        urlParts.length - 1
                                                      ],
                                                      10
                                                    );
                                                  }}
                                                >
                                                  <span className="menus-nav">
                                                    {pagina?.id == 1 ? (
                                                      <>
                                                        <ImBriefcase id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 2 ? (
                                                      <>
                                                        <ImUserPlus id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 17 ? (
                                                      <>
                                                        <ImBriefcase id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 18 ? (
                                                      <>
                                                        <ImUserPlus id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 3 ? (
                                                      <>
                                                        <FaRegCreditCard id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 4 ? (
                                                      <>
                                                        <FaUserTie id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 5 ? (
                                                      <>
                                                        <HiShoppingBag id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 6 ? (
                                                      <>
                                                        <TiShoppingCart id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 7 ? (
                                                      <>
                                                        <FaUserTimes id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 8 ? (
                                                      <>
                                                        <FaUserTimes id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 9 ? (
                                                      <>
                                                        <BsCalculator id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 11 ? (
                                                      <>
                                                        <BsGraphUp id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 33 ? (
                                                      <>
                                                        <GoGraph id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 34 ? (
                                                      <>
                                                        <GoGraph id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 37 ? (
                                                      <>
                                                        <TbReportSearch id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 38 ? (
                                                      <>
                                                        <TbReportSearch id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 39 ? (
                                                      <>
                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 40 ? (
                                                      <>
                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 47 ? (
                                                      <>
                                                        <FaRegMoneyBillAlt id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 48 ? (
                                                      <>
                                                        <FaRegMoneyBillAlt id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 12 ? (
                                                      <>
                                                        <FaUserCheck id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 27 ? (
                                                      <>
                                                        <FaUserCheck id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 13 ? (
                                                      <>
                                                        <ImUsers id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 28 ? (
                                                      <>
                                                        <ImUsers id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 16 ? (
                                                      <>
                                                        <BsArrowUpRightSquareFill id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 31 ? (
                                                      <>
                                                        <BsArrowUpRightSquareFill id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 42 ? (
                                                      <>
                                                        <BiMessageSquareEdit id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 43 ? (
                                                      <>
                                                        <BiMessageSquareDots id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 44 ? (
                                                      <>
                                                        <BiMessageSquareDots id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 45 ? (
                                                      <>
                                                        <BiMessageDetail id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 46 ? (
                                                      <>
                                                        <BiMessageDetail id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 29 ? (
                                                      <>
                                                        <HiRefresh id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 32 ? (
                                                      <>
                                                        <HiRefresh id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 35 ? (
                                                      <>
                                                        <FaCogs id="icon-menu" />
                                                      </>
                                                    ) : pagina?.id == 36 ? (
                                                      <>
                                                        <FaCogs id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '1' ? (
                                                      <>
                                                        <FiUsers id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '2' ? (
                                                      <>
                                                        <BiMoney id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '3' ? (
                                                      <>
                                                        <HiOutlineDocumentChartBar id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '4' ? (
                                                      <>
                                                        <BsNewspaper id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '5' ? (
                                                      <>
                                                        <ImNewspaper id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '6' ? (
                                                      <>
                                                        <BsSearch id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '7' ? (
                                                      <>
                                                        <FaIndustry id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '8' ? (
                                                      <>
                                                        <TiShoppingCart id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '9' ? (
                                                      <>
                                                        <ImUngroup id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '10' ? (
                                                      <>
                                                        <BsCoin id="icon-menu" />
                                                      </>
                                                    ) : pagina?.icon == '11' ? (
                                                      <>
                                                        <BiIdCard id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo == 38 ? (
                                                      <>
                                                        <BiUserVoice id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo == 39 ? (
                                                      <>
                                                        <BiLogIn id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo == 37 ? (
                                                      <>
                                                        <TbReport id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo == 40 ? (
                                                      <>
                                                        <AiFillPrinter id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo == 42 ? (
                                                      <>
                                                        <MdOutlineRequestPage id="icon-menu" />
                                                      </>
                                                    ) : pagina?.codigo ==
                                                      COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                      <>
                                                        <GrTableAdd id="icon-menu" />
                                                      </>
                                                    ) : (
                                                      <></>
                                                    )}
                                                    <span
                                                      style={{ fontSize: 17 }}
                                                      className="visivel"
                                                    >
                                                      {pagina?.nome}
                                                    </span>
                                                  </span>
                                                </Link>
                                              )
                                            )}
                                            {/* ========================================== fim =============================================== */}
                                          </>
                                        )}
                                      </Accordion.Body>
                                    </Accordion.Item>
                                  </Accordion>
                                </li>
                              </>
                            ) : (
                              <></>
                            )}
                          </>
                        ))}
                      </>
                    ) : (
                      <></>
                    )}
                  </li>

                  {/* ======================================================================================= */}
                </>
              ) : (
                <>
                  {/* ============inicio do menu ==================================================== */}

                  <li className="menuInterativo">
                    {menuPrincipalFinal?.length > 0 ? (
                      <>
                        {menuPrincipalFinal?.map((menu, index) => {
                          return validMenu.includes(menu.codigo) ? (
                            <>
                              <ul>
                                <li style={{ marginTop: 30 }}>
                                  <Accordion
                                    className={
                                      isExpanded ? 'menuAberto' : 'menuFechado'
                                    }
                                    activeKey={
                                      activeAccordion === String(index)
                                        ? String(index)
                                        : null
                                    }
                                    flush
                                    key={index}
                                  >
                                    <Accordion.Item eventKey={String(index)}>
                                      <Accordion.Header
                                        onClick={() => {
                                          setExpendState(true);
                                          TextMenu();
                                          setActiveAccordion((prevIndex) =>
                                            prevIndex === String(index)
                                              ? null
                                              : String(index)
                                          );
                                        }}
                                      >
                                        <span className="menus-nav">
                                          {menu?.id == 1 ? (
                                            <>
                                              <AiTwotoneBank id="icon-menu" />
                                            </>
                                          ) : menu?.id == 2 ? (
                                            <>
                                              <FaRegAddressCard id="icon-menu" />
                                            </>
                                          ) : menu?.id == 3 ? (
                                            <>
                                              <BsMap id="icon-menu" />
                                            </>
                                          ) : menu?.id == 4 ? (
                                            <>
                                              <FaSearchPlus id="icon-menu" />
                                            </>
                                          ) : menu?.id == 5 ? (
                                            <>
                                              <FaRegObjectUngroup id="icon-menu" />
                                            </>
                                          ) : menu?.id == 10 ? (
                                            <>
                                              <FaCogs id="icon-menu" />
                                            </>
                                          ) : (
                                            <></>
                                          )}

                                          {espand && (
                                            <span className="nome-menu">
                                              {menu?.nome}
                                            </span>
                                          )}
                                        </span>
                                      </Accordion.Header>

                                      <Accordion.Body>
                                        {/* ========================================== inicio subMenu =============================================== */}
                                        {menu.subMenu[0]?.codigo > 0 ? (
                                          <>
                                            {menu.subMenu?.map((menu, index) =>
                                              validSubMenu.includes(
                                                menu.codigo
                                              ) ? (
                                                <>
                                                  <Accordion
                                                    className={
                                                      isExpanded
                                                        ? 'menuAberto'
                                                        : 'menuFechado'
                                                    }
                                                    defaultActiveKey="0"
                                                    key={index}
                                                    flush
                                                  >
                                                    <Accordion.Item eventKey="">
                                                      <Accordion.Header
                                                        onClick={() => {
                                                          setExpendState(true);
                                                          TextMenu();
                                                        }}
                                                      >
                                                        <span className="menus-nav">
                                                          <span
                                                            id="icon-sub-menu"
                                                            className={
                                                              menu?.icon
                                                            }
                                                          />
                                                          {espand && (
                                                            <span className="nome-menu">
                                                              {menu?.nome}
                                                            </span>
                                                          )}
                                                        </span>
                                                      </Accordion.Header>

                                                      <Accordion.Body>
                                                        <div>
                                                          {menu.pagina?.map(
                                                            (pagina, index) =>
                                                              validPaginaFinal.includes(
                                                                pagina.codigo
                                                              ) ? (
                                                                <>
                                                                  <Link
                                                                    style={{
                                                                      display:
                                                                        'flex',
                                                                      marginLeft: 10,
                                                                    }}
                                                                    to={
                                                                      pagina?.url
                                                                    }
                                                                    onClick={() => {
                                                                      if (
                                                                        pagina.codigo ==
                                                                        24
                                                                      ) {
                                                                        receberDadosSankhya();
                                                                      }
                                                                      if (
                                                                        pagina.codigo ==
                                                                        26
                                                                      ) {
                                                                        setShowMensageDelete(
                                                                          true
                                                                        );
                                                                        setAlertErroMensage(
                                                                          true
                                                                        );
                                                                        setMsgErro(
                                                                          'Deseja realmente atualizar os dados?'
                                                                        );
                                                                      }
                                                                      setExpendState(
                                                                        false
                                                                      );
                                                                      setespand(
                                                                        false
                                                                      );
                                                                      setActiveAccordion(
                                                                        null
                                                                      );
                                                                      setActiveAccordionAdmin(
                                                                        null
                                                                      );
                                                                      const urlParts =
                                                                        pagina.url.split(
                                                                          '/'
                                                                        );
                                                                      const moduloId =
                                                                        parseInt(
                                                                          urlParts[
                                                                            urlParts.length -
                                                                              1
                                                                          ],
                                                                          10
                                                                        );
                                                                    }}
                                                                    key={index}
                                                                  >
                                                                    <span className="menus-nav">
                                                                      {pagina?.id ==
                                                                      1 ? (
                                                                        <>
                                                                          <ImBriefcase id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        17 ? (
                                                                        <>
                                                                          <ImBriefcase id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        18 ? (
                                                                        <>
                                                                          <ImUserPlus id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        2 ? (
                                                                        <>
                                                                          <ImUserPlus id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        3 ? (
                                                                        <>
                                                                          <FaRegCreditCard id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        4 ? (
                                                                        <>
                                                                          <FaUserTie id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        5 ? (
                                                                        <>
                                                                          <HiShoppingBag id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        6 ? (
                                                                        <>
                                                                          <TiShoppingCart id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        7 ? (
                                                                        <>
                                                                          <FaUserTimes id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        8 ? (
                                                                        <>
                                                                          <FaUserTimes id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        9 ? (
                                                                        <>
                                                                          <BsCalculator id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        11 ? (
                                                                        <>
                                                                          <BsGraphUp id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        207 ? (
                                                                        <>
                                                                          <TbBusinessplan id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                                        <>
                                                                          <GrTableAdd id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        33 ? (
                                                                        <>
                                                                          <GoGraph id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        34 ? (
                                                                        <>
                                                                          <GoGraph id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        37 ? (
                                                                        <>
                                                                          <TbReportSearch id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        38 ? (
                                                                        <>
                                                                          <TbReportSearch id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        39 ? (
                                                                        <>
                                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        40 ? (
                                                                        <>
                                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        47 ? (
                                                                        <>
                                                                          <FaRegMoneyBillAlt id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        48 ? (
                                                                        <>
                                                                          <FaRegMoneyBillAlt id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        12 ? (
                                                                        <>
                                                                          <FaUserCheck id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        27 ? (
                                                                        <>
                                                                          <FaUserCheck id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        13 ? (
                                                                        <>
                                                                          <ImUsers id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        28 ? (
                                                                        <>
                                                                          <ImUsers id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        16 ? (
                                                                        <>
                                                                          <BsArrowUpRightSquareFill id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        31 ? (
                                                                        <>
                                                                          <BsArrowUpRightSquareFill id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        42 ? (
                                                                        <>
                                                                          <BiMessageSquareEdit id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        43 ? (
                                                                        <>
                                                                          <BiMessageSquareDots id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        44 ? (
                                                                        <>
                                                                          <BiMessageSquareDots id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        45 ? (
                                                                        <>
                                                                          <BiMessageDetail id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        46 ? (
                                                                        <>
                                                                          <BiMessageDetail id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        29 ? (
                                                                        <>
                                                                          <HiRefresh id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        32 ? (
                                                                        <>
                                                                          <HiRefresh id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        35 ? (
                                                                        <>
                                                                          <FaCogs id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.id ==
                                                                        36 ? (
                                                                        <>
                                                                          <FaCogs id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '1' ? (
                                                                        <>
                                                                          <FiUsers id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '2' ? (
                                                                        <>
                                                                          <BiMoney id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '3' ? (
                                                                        <>
                                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '4' ? (
                                                                        <>
                                                                          <BsNewspaper id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '5' ? (
                                                                        <>
                                                                          <ImNewspaper id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '6' ? (
                                                                        <>
                                                                          <BsSearch id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '7' ? (
                                                                        <>
                                                                          <FaIndustry id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '8' ? (
                                                                        <>
                                                                          <TiShoppingCart id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '9' ? (
                                                                        <>
                                                                          <ImUngroup id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '10' ? (
                                                                        <>
                                                                          <BsCoin id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.icon ==
                                                                        '11' ? (
                                                                        <>
                                                                          <BiIdCard id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.codigo ==
                                                                        37 ? (
                                                                        <>
                                                                          <TbReport id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.codigo ==
                                                                        40 ? (
                                                                        <>
                                                                          <AiFillPrinter id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.codigo ==
                                                                        42 ? (
                                                                        <>
                                                                          <MdOutlineRequestPage id="icon-menu" />
                                                                        </>
                                                                      ) : pagina?.codigo ==
                                                                        COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                                        <>
                                                                          <GrTableAdd id="icon-menu" />
                                                                        </>
                                                                      ) : (
                                                                        <>
                                                                          {pagina?.icon ? (
                                                                            <span
                                                                              id="icon-sub-menu"
                                                                              className={
                                                                                pagina?.icon
                                                                              }
                                                                            />
                                                                          ) : (
                                                                            <></>
                                                                          )}
                                                                        </>
                                                                      )}
                                                                      <span className="visivel">
                                                                        {
                                                                          pagina?.nome
                                                                        }
                                                                      </span>
                                                                    </span>
                                                                  </Link>
                                                                </>
                                                              ) : (
                                                                <></>
                                                              )
                                                          )}
                                                        </div>
                                                      </Accordion.Body>
                                                    </Accordion.Item>
                                                  </Accordion>
                                                </>
                                              ) : (
                                                <></>
                                              )
                                            )}
                                            {/* ========================================== fim =============================================== */}
                                          </>
                                        ) : (
                                          <>
                                            {/* =================================inicio so paginas ============================================== */}
                                            {menu.pagina.map((pagina, index) =>
                                              validPaginaFinal.includes(
                                                pagina.codigo
                                              ) ? (
                                                <>
                                                  <Link
                                                    style={{
                                                      display: 'flex',
                                                      marginLeft: 10,
                                                    }}
                                                    to={pagina?.url}
                                                    onClick={() => {
                                                      if (pagina.codigo == 24) {
                                                        receberDadosSankhya();
                                                      }
                                                      if (pagina.codigo == 26) {
                                                        setShowMensageDelete(
                                                          true
                                                        );
                                                        setAlertErroMensage(
                                                          true
                                                        );
                                                        setMsgErro(
                                                          'Deseja realmente atualizar os dados?'
                                                        );
                                                      }
                                                      setExpendState(false);
                                                      setespand(false);
                                                      setActiveAccordion(null);
                                                      setActiveAccordionAdmin(
                                                        null
                                                      );
                                                      const urlParts =
                                                        pagina.url.split('/');
                                                      const moduloId = parseInt(
                                                        urlParts[
                                                          urlParts.length - 1
                                                        ],
                                                        10
                                                      );
                                                    }}
                                                    key={index}
                                                  >
                                                    <span className="menus-nav">
                                                      {pagina?.id == 1 ? (
                                                        <>
                                                          <ImBriefcase id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 17 ? (
                                                        <>
                                                          <ImBriefcase id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 18 ? (
                                                        <>
                                                          <ImUserPlus id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 2 ? (
                                                        <>
                                                          <ImUserPlus id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 3 ? (
                                                        <>
                                                          <FaRegCreditCard id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 19 ? (
                                                        <>
                                                          <FaRegCreditCard id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 4 ? (
                                                        <>
                                                          <FaUserTie id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 20 ? (
                                                        <>
                                                          <FaUserTie id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 5 ? (
                                                        <>
                                                          <HiShoppingBag id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 21 ? (
                                                        <>
                                                          <HiShoppingBag id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 6 ? (
                                                        <>
                                                          <TiShoppingCart id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 22 ? (
                                                        <>
                                                          <TiShoppingCart id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 7 ? (
                                                        <>
                                                          <FaUserTimes id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 23 ? (
                                                        <>
                                                          <FaUserTimes id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 8 ? (
                                                        <>
                                                          <FaUserTimes id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 24 ? (
                                                        <>
                                                          <FaUserTimes id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 9 ? (
                                                        <>
                                                          <BsCalculator id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 25 ? (
                                                        <>
                                                          <BsCalculator id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 11 ? (
                                                        <>
                                                          <BsGraphUp id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 26 ? (
                                                        <>
                                                          <BsGraphUp id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 207 ? (
                                                        <>
                                                          <TbBusinessplan id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id ==
                                                        COD_PAGINA_LAYOUT_PEDIDOS ? (
                                                        <>
                                                          <GrTableAdd id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 33 ? (
                                                        <>
                                                          <GoGraph id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 34 ? (
                                                        <>
                                                          <GoGraph id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 37 ? (
                                                        <>
                                                          <TbReportSearch id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 38 ? (
                                                        <>
                                                          <TbReportSearch id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 39 ? (
                                                        <>
                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 40 ? (
                                                        <>
                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 47 ? (
                                                        <>
                                                          <FaRegMoneyBillAlt id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 48 ? (
                                                        <>
                                                          <FaRegMoneyBillAlt id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 12 ? (
                                                        <>
                                                          <FaUserCheck id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 27 ? (
                                                        <>
                                                          <FaUserCheck id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 13 ? (
                                                        <>
                                                          <ImUsers id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 28 ? (
                                                        <>
                                                          <ImUsers id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 16 ? (
                                                        <>
                                                          <BsArrowUpRightSquareFill id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 31 ? (
                                                        <>
                                                          <BsArrowUpRightSquareFill id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 42 ? (
                                                        <>
                                                          <BiMessageSquareEdit id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 43 ? (
                                                        <>
                                                          <BiMessageSquareDots id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 44 ? (
                                                        <>
                                                          <BiMessageSquareDots id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 45 ? (
                                                        <>
                                                          <BiMessageDetail id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 46 ? (
                                                        <>
                                                          <BiMessageDetail id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 29 ? (
                                                        <>
                                                          <HiRefresh id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 32 ? (
                                                        <>
                                                          <HiRefresh id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 35 ? (
                                                        <>
                                                          <FaCogs id="icon-menu" />
                                                        </>
                                                      ) : pagina?.id == 36 ? (
                                                        <>
                                                          <FaCogs id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '1' ? (
                                                        <>
                                                          <FiUsers id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '2' ? (
                                                        <>
                                                          <BiMoney id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '3' ? (
                                                        <>
                                                          <HiOutlineDocumentChartBar id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '4' ? (
                                                        <>
                                                          <BsNewspaper id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '5' ? (
                                                        <>
                                                          <ImNewspaper id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '6' ? (
                                                        <>
                                                          <BsSearch id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '7' ? (
                                                        <>
                                                          <FaIndustry id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '8' ? (
                                                        <>
                                                          <TiShoppingCart id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '9' ? (
                                                        <>
                                                          <ImUngroup id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '10' ? (
                                                        <>
                                                          <BsCoin id="icon-menu" />
                                                        </>
                                                      ) : pagina?.icon ==
                                                        '11' ? (
                                                        <>
                                                          <BiIdCard id="icon-menu" />
                                                        </>
                                                      ) : pagina?.codigo ==
                                                        37 ? (
                                                        <>
                                                          <TbReport id="icon-menu" />
                                                        </>
                                                      ) : pagina?.codigo ==
                                                        40 ? (
                                                        <>
                                                          <AiFillPrinter id="icon-menu" />
                                                        </>
                                                      ) : pagina?.codigo ==
                                                        42 ? (
                                                        <>
                                                          <MdOutlineRequestPage id="icon-menu" />
                                                        </>
                                                      ) : (
                                                        <></>
                                                      )}
                                                      <span
                                                        style={{
                                                          fontSize: 17,
                                                        }}
                                                        className="visivel"
                                                      >
                                                        {pagina?.nome}
                                                      </span>
                                                    </span>
                                                  </Link>
                                                </>
                                              ) : (
                                                <></>
                                              )
                                            )}
                                            {/* ========================================== fim =============================================== */}
                                          </>
                                        )}
                                      </Accordion.Body>
                                    </Accordion.Item>
                                  </Accordion>
                                </li>
                              </ul>
                            </>
                          ) : (
                            <></>
                          );
                        })}
                      </>
                    ) : (
                      <></>
                    )}
                  </li>

                  {usuario.grupoId == 2 &&
                  !(
                    funcaoUsuario === 'R' ||
                    funcaoUsuario === 'V' ||
                    ['R', 'V'].includes(
                      String(vendedorTipo || '').trim().toUpperCase()
                    )
                  ) ? (
                    <li className="menuInterativo">
                      <button
                        type="button"
                        onClick={() => setShowResetLocalData(true)}
                        style={{
                          width: '100%',
                          backgroundColor: 'transparent',
                          border: 'none',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '10px 0',
                        }}
                      >
                        <span className="menus-nav">
                          <FaCogs id="icon-menu" />
                        </span>
                      </button>
                    </li>
                  ) : (
                    <></>
                  )}

                  {podeVerAcompanhamentos ? (
                    <li className="menuInterativo" style={{ marginTop: 10 }}>
                      <Accordion
                        className={isExpanded ? 'menuAberto' : 'menuFechado'}
                        flush
                      >
                        <Accordion.Item eventKey="acompanhamentos">
                          <Accordion.Header
                            onClick={() => {
                              setExpendState(true);
                              TextMenu();
                            }}
                          >
                            <span className="menus-nav">
                              <FaSearchPlus id="icon-menu" />
                              {espand && (
                                <span className="nome-menu">
                                  Acompanhamentos
                                </span>
                              )}
                            </span>
                          </Accordion.Header>
                          <Accordion.Body>
                            <Link
                              style={{ display: 'flex', marginLeft: 10 }}
                              to={'/consulta-pendencias'}
                              onClick={() => {
                                setExpendState(false);
                                setespand(false);
                                setActiveAccordion(null);
                                setActiveAccordionAdmin(null);
                              }}
                            >
                              <span className="menus-nav">
                                <TbReportSearch id="icon-menu" />
                                <span className="visivel">
                                  Pedidos Pendentes de Envio
                                </span>
                              </span>
                            </Link>
                            <Link
                              style={{ display: 'flex', marginLeft: 10 }}
                              to={'/consulta-clientes-60d'}
                              onClick={() => {
                                setExpendState(false);
                                setespand(false);
                                setActiveAccordion(null);
                                setActiveAccordionAdmin(null);
                              }}
                            >
                              <span className="menus-nav">
                                <TbReportSearch id="icon-menu" />
                                <span className="visivel">
                                  Clientes sem Compra 60D
                                </span>
                              </span>
                            </Link>
                          </Accordion.Body>
                        </Accordion.Item>
                      </Accordion>
                    </li>
                  ) : (
                    <></>
                  )}

                  {/* ======================================================================================= */}
                </>
              )}

              {podeVerGestaoDocumentosForcado ? (
                <li className="menuInterativo">
                  <Link
                    style={{ display: 'flex', marginLeft: 10 }}
                    to={'/gestao-documentos'}
                    onClick={() => {
                      setExpendState(false);
                      setespand(false);
                      setActiveAccordion(null);
                      setActiveAccordionAdmin(null);
                    }}
                  >
                    <span className="menus-nav">
                      <span id="icon-sub-menu" className="fa fa-folder-open-o" />
                      {espand && (
                        <span className="nome-menu">Gestão de Documentos</span>
                      )}
                    </span>
                  </Link>
                </li>
              ) : (
                <></>
              )}

              {podeVerCadastroApiForcado ? (
                <li className="menuInterativo">
                  <Link
                    style={{ display: 'flex', marginLeft: 10 }}
                    to={'/cadastro-api'}
                    onClick={() => {
                      setExpendState(false);
                      setespand(false);
                      setActiveAccordion(null);
                      setActiveAccordionAdmin(null);
                    }}
                  >
                    <span className="menus-nav">
                      <span id="icon-sub-menu" className="fa fa-plug" />
                      {espand && (
                        <span className="nome-menu">Cadastro de Api</span>
                      )}
                    </span>
                  </Link>
                </li>
              ) : (
                <></>
              )}

              {(usuario?.id ?? 0) !== 1 &&
              usuario?.grupoId !== 3 &&
              !(usuario?.grupoId === 1 && usuario?.id !== 1) &&
              (funcaoUsuario === 'R' ||
                funcaoUsuario === 'V' ||
                ['R', 'V'].includes(
                  String(vendedorTipo || '').trim().toUpperCase()
                )) ? (
                <li className="menuInterativo">
                  <Link
                    style={{ display: 'flex', marginLeft: 10 }}
                    to={'/configuracao'}
                    onClick={() => {
                      setExpendState(false);
                      setespand(false);
                      setActiveAccordion(null);
                      setActiveAccordionAdmin(null);
                    }}
                  >
                    <span className="menus-nav">
                      <FaCogs id="icon-menu" />
                      {espand && <span className="nome-menu">Configuração</span>}
                    </span>
                  </Link>
                </li>
              ) : (
                <></>
              )}

              {/* ================Modal Cofirmação ============================================== */}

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
                  <button
                    style={{ width: 130 }}
                    className="btn btn-primary"
                    onClick={handleCloseMensage}
                  >
                    Ok
                  </button>
                </Modal.Body>
              </Modal>
            </ul>
          </div>
        </div>
        {/* =====================modal sankhya========================================================== */}
        <Modal
          className="modal-confirm"
          show={showMensageSankhya}
          onHide={handleCloseMensageSankhya}
          backdrop="static"
        >
          <Modal.Body>
            <div className="div-sankhya">
              <img id="logoSankhya" src={logoSankhya} alt="" />
              {modoRecebRapidoModal && (
                <h2 style={{ fontSize: 14, marginTop: 6, marginBottom: 0 }}>
                  Modo Recebimento Rápido
                </h2>
              )}

              {alertErroSankhya ? (
                <>
                  {alertErroSankhya && (
                    <div className="mt-3 mb-0">
                      <Alert msg={msgErro} setAlertErro={setAlertErroSankhya} />
                    </div>
                  )}
                  <button
                    style={{ width: 130, marginTop: 15 }}
                    className="btn btn-primary"
                    onClick={handleCloseMensageSankhya}
                  >
                    Ok
                  </button>
                </>
              ) : (
                <>
                  <h1>{respostaSank}</h1>
                  {dadosRecebidos ? (
                    <>
                      {mostrarRetryLocal && (
                        <>
                          <div className="mt-3 mb-0 respostaErroSankhya">
                            <h2 style={{ color: 'red' }} className="erroTabela">
                              Algumas tabelas ficaram incompletas/deram erro.
                            </h2>
                            <div style={{ textAlign: 'left', fontSize: 14 }}>
                              {tabelasComErroLocal.map((t) => (
                                <div key={t.tabela} style={{ marginBottom: 6 }}>
                                  <div style={{ fontWeight: 700 }}>{t.tabela}</div>
                                  <div style={{ color: '#c62828', fontWeight: 700 }}>
                                    Origem:{' '}
                                    {t.origem === 'IndexedDB'
                                      ? 'IndexedDB (banco local)'
                                      : t.origem === 'API'
                                        ? 'API (servidor)'
                                        : 'Desconhecido'}
                                  </div>
                                  <div style={{ color: '#c62828', opacity: 0.95 }}>{t.mensagem}</div>
                                  {t.detalhe ? (
                                    <div style={{ color: '#c62828', fontSize: 12, whiteSpace: 'pre-wrap' }}>
                                      {t.detalhe}
                                    </div>
                                  ) : (
                                    <></>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              gap: 10,
                              justifyContent: 'center',
                              marginTop: 12,
                            }}
                          >
                            <button
                              style={{ width: 200 }}
                              className="btn btn-dark"
                              disabled={retryLocalLoading}
                              onClick={tentarRecarregarTabelasComErro}
                            >
                              {retryLocalLoading ? 'Recarregando...' : 'Recarregar só essas'}
                            </button>
                            <button
                              style={{ width: 200 }}
                              className="btn btn-dark"
                              disabled={retryLocalLoading}
                              onClick={() => {
                                window.location.reload();
                              }}
                            >
                              Continuar (reload)
                            </button>
                          </div>
                          {retryLocalConcluido && (
                            <h2 style={{ fontSize: 14, marginTop: 10, marginBottom: 0 }}>
                              Tentativa concluída.
                            </h2>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <ProgressBar className="progress" animated now={sucess} />
                  )}
                </>
              )}
              {erroSankhya ? (
                <>
                  {alertErroSankhyaBD && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro}
                      </h2>
                      <Alert
                        msg={msgErroSakhya}
                        setAlertErro={setAlertErroSankhyaBD}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD2 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro2}
                      </h2>
                      <Alert
                        msg={msgErroSakhya2}
                        setAlertErro={setAlertErroSankhyaBD2}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD3 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro3}
                      </h2>
                      <Alert
                        msg={msgErroSakhya3}
                        setAlertErro={setAlertErroSankhyaBD3}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD4 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro4}
                      </h2>
                      <Alert
                        msg={msgErroSakhya4}
                        setAlertErro={setAlertErroSankhyaBD4}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD5 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro5}
                      </h2>
                      <Alert
                        msg={msgErroSakhya5}
                        setAlertErro={setAlertErroSankhyaBD5}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD6 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro6}
                      </h2>
                      <Alert
                        msg={msgErroSakhya6}
                        setAlertErro={setAlertErroSankhyaBD6}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD7 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro7}
                      </h2>
                      <Alert
                        msg={msgErroSakhya7}
                        setAlertErro={setAlertErroSankhyaBD7}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD8 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro8}
                      </h2>
                      <Alert
                        msg={msgErroSakhya8}
                        setAlertErro={setAlertErroSankhyaBD8}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}
                  {alertErroSankhyaBD9 && (
                    <div className="mt-3 mb-0 respostaErroSankhya">
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        {tabelarro9}
                      </h2>
                      <Alert
                        msg={msgErroSakhya9}
                        setAlertErro={setAlertErroSankhyaBD9}
                      />
                      <h2 style={{ color: 'red' }} className="erroTabela">
                        Favor entrar em contato com departamento de TI
                      </h2>
                    </div>
                  )}

                  <button
                    style={{ width: 130, marginTop: 15 }}
                    className="btn btn-primary"
                    onClick={() => {
                      handleCloseMensageSankhya();
                      setErroSankhya(false);
                      erroSankhya = false;
                      setAlertErroSankhyaBD(false);
                    }}
                  >
                    Ok
                  </button>
                </>
              ) : (
                <></>
              )}
            </div>
            <div style={{ width: 200 }}></div>
          </Modal.Body>
        </Modal>
        {/* =================modal confirma atualização ============================== */}
        <Modal
          className="modal-confirm"
          show={showMensageDelete}
          onHide={handleCloseMensageDelete}
          backdrop="static"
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
                className="btn btn-cadastrar"
                onClick={() => {
                  setAlertErroMensage(false);
                  AtualizarDados();
                  handleCloseMensageDelete();
                }}
              >
                Sim
              </button>
              <button
                style={{ width: 130 }}
                className="btn btn-cancelar"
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
          show={showResetLocalData}
          onHide={fecharResetLocalData}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <h1>Configurações</h1>
          </Modal.Header>
          <Modal.Body>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setShowResetLocalData(false);
                  setShowResetLocalDataConfirm(true);
                }}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  borderRadius: 16,
                  padding: '10px 14px',
                  border: '1px solid #000',
                  fontWeight: 600,
                }}
              >
                Resetar dados locais.
              </button>
            </div>
          </Modal.Body>
        </Modal>

        <Modal
          className="modal-confirm"
          show={showResetLocalDataConfirm}
          onHide={fecharResetLocalData}
          backdrop="static"
        >
          <Modal.Header closeButton />
          <Modal.Body>
            <h1 style={{ fontSize: 18, marginBottom: 0 }}>
              Deseja realmente apagar os dados locais? se existirem pedidos ainda
              nao sincronizados, poderão ser apagados., Salve todos os pedidos
              antes de resetar o banco
            </h1>
            {resetLocalDataLoading && (
              <h2 style={{ fontSize: 16, marginTop: 10, marginBottom: 0 }}>
                Resetando Banco Local...
              </h2>
            )}
            <div
              style={{
                display: 'flex',
                gap: 10,
                justifyContent: 'center',
                marginTop: 10,
              }}
            >
              <button
                type="button"
                onClick={resetarDadosLocais}
                disabled={resetLocalDataLoading}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  borderRadius: 16,
                  padding: '10px 18px',
                  border: '1px solid #000',
                  fontWeight: 700,
                  width: 120,
                }}
              >
                {resetLocalDataLoading ? 'Resetando...' : 'Sim'}
              </button>
              <button
                type="button"
                onClick={fecharResetLocalData}
                disabled={resetLocalDataLoading}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  borderRadius: 16,
                  padding: '10px 18px',
                  border: '1px solid #000',
                  fontWeight: 700,
                  width: 120,
                }}
              >
                Não
              </button>
            </div>
          </Modal.Body>
        </Modal>

        {/* =================== modal dados atualizados ================================= */}
        <Modal
          className="modal-confirm"
          show={showupdate}
          onHide={handleCloseupdate}
        >
          <Modal.Header closeButton>
            <h1>Status da solicitação</h1>
          </Modal.Header>
          <Modal.Body>
            <img id="logoSankhya" src={logoAlyne} alt="" />
            {alertErroMensage && (
              <div className="mt-3 mb-0">
                <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
              </div>
            )}
            <ProgressBar className="progress" animated now={sucess} />
            <button
              style={{ width: 130, marginTop: 15 }}
              className="btn btn-primary"
              onClick={handleCloseupdate}
            >
              Ok
            </button>
          </Modal.Body>
        </Modal>
        {/* ===================== Modal Comunicados ===================================== */}
        <Modal
          className="modal-comunicado"
          show={showComunicado}
          onHide={handleCloseComunicado}
          backdrop="static"
        >
          <Modal.Body>
            <div className="corpo comunic">
              {comunicadoLista.length > 0 ? (
                <>
                  {comunicadoLista?.map((comunicadoComImagem, index) => (
                    <div className="conteudoNovoComunicado " key={index}>
                      <img id="logoComunicado" src={logoComunicado} alt="" />
                      <div className="conteuDoComunica">
                        <h1>{comunicadoComImagem?.titulo}</h1>
                        <div
                          className="textoPostNovo"
                          style={{
                            textAlign: 'justify',
                            wordWrap: 'break-word',
                          }}
                          dangerouslySetInnerHTML={{
                            __html: comunicadoComImagem?.texto,
                          }}
                        />
                      </div>
                    </div>
                  ))}{' '}
                </>
              ) : (
                <></>
              )}
              <div></div>
            </div>
            <div className="comunicadoLidos">
              <input
                type="checkbox"
                name="grupo"
                id="postLido"
                onChange={handleMarcarComLidos}
              />
              <p>Comunicados lidos.</p>
            </div>
          </Modal.Body>
        </Modal>
        <Modal
          className="modalLoading"
          show={showloading}
          onHide={handleCloseloading}
          backdrop="static"
        >
          <Modal.Body>
            <div className="loadingModal">
              <img id="logoSankhya" src={logoAlyne} alt="" />
              <h1 style={{ marginTop: 25, color: 'red' }}>
                Seu Token expirou, favor fazer login novamente!
              </h1>
              <form onSubmit={VoltaRlogin}>
                <button
                  style={{ width: 130, marginTop: 20 }}
                  className="btn btn-primary"
                >
                  Ok
                </button>
              </form>
            </div>
          </Modal.Body>
        </Modal>

        {/* ================================================== */}
        <Modal
          className="modalLoading"
          show={showloadingApi}
          onHide={handleCloseloadingApi}
          backdrop="static"
        >
          <Modal.Body>
            <div className="loadingModal">
              <img id="logoSankhya" src={logoAlyne} alt="" />
              <h1 style={{ marginTop: 25, color: 'red' }}>
                Erro de conexão com a API,favor entrar em contato com
                departamento de TI!
              </h1>
              <div>
                <button
                  style={{ width: 130, marginTop: 20 }}
                  className="btn btn-primary"
                  onClick={handleCloseloadingApi}
                >
                  Ok
                </button>
              </div>
            </div>
          </Modal.Body>
        </Modal>

        {/* =================== modal dados atualizados ================================= */}
        <Modal
          className="modal-confirm"
          show={showupdatePromotor}
          onHide={handleCloseupdatePromotor}
          backdrop="static"
        >
          <Modal.Header closeButton>
            <h1>Aviso Importante!</h1>
          </Modal.Header>
          <Modal.Body>
            <img id="logoSankhya" src={logoAlyne} alt="" />
            <h1 className="h1Promotor">
              Você está sem conexão com a internet.
            </h1>
            <button
              style={{ width: 130, marginTop: 15 }}
              className="btn btn-primary"
              onClick={handleCloseupdatePromotor}
            >
              Ok
            </button>
          </Modal.Body>
        </Modal>
        <Modal
          className="modal-confirmerror"
          show={showMensageSankhyaErro}
          onHide={handleCloseMensageSankhyaErro}
          backdrop="static"
        >
          <Modal.Body>
            <img id="logoSankhya" src={logoSankhya} alt="" />
            <h1 style={{ marginTop: 15 }}></h1>
            <h1 style={{ marginTop: 15 }}>
              Erro de comunicação com servidor Sankhya!
            </h1>
            <h1 style={{ marginTop: 15 }}></h1>
            <button
              style={{ width: 130, marginTop: 15 }}
              className="btn btn-primary"
              onClick={handleCloseMensageSankhyaErro}
            >
              Ok
            </button>
          </Modal.Body>
        </Modal>
        <Modal
          className="modal-confirmerror"
          show={showMensageSankhyaErro2}
          onHide={handleCloseMensageSankhyaErro2}
          backdrop="static"
        >
          <Modal.Body>
            <img id="logoSankhya" src={logoSankhya} alt="" />
            <h1 style={{ marginTop: 15 }}></h1>
            <h1 style={{ marginTop: 15 }}>
              Erro de comunicação com servidor Sankhya!você receberá os últimos
              dados baixados nas nuvens.
            </h1>
            <h1 style={{ marginTop: 15 }}></h1>
            <button
              style={{ width: 130, marginTop: 15 }}
              className="btn btn-primary"
              onClick={handleCloseMensageSankhyaErro2}
            >
              Ok
            </button>
          </Modal.Body>
        </Modal>
      </div>
    </div>
  );
}
