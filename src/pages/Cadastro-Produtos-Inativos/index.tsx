import React, { useEffect, useState } from 'react';
import SideNavBar from '../../components/Navbar/SideNavBar';
import NavbarDashHeader from '../../components/Navbar/NavbarDashHeader';
import FooterMobile from '../../components/Footer/FooterMobile';
import Footer from '../../components/Footer/Footer';
import api from '../../services/api';
import Alert from '../../components/Alert';
import { iDadosUsuario, iProdutoInativo } from '../../@types';
import Table from 'react-bootstrap/Table';

export default function CadastroProdutosInativos() {
  const usuariolog: iDadosUsuario = JSON.parse(
    localStorage.getItem('@Portal/usuario') || '{}'
  );
  const [lista, setLista] = useState<iProdutoInativo[]>([]);
  const [codigo, setCodigo] = useState('');
  const [msgErro, setMsgErro] = useState('');
  const [alertErroMensage, setAlertErroMensage] = useState(false);
  const [loading, setLoading] = useState(false);

  async function carregar() {
    try {
      const resp = await api.get('/api/ProdutoInativo/v2/all');
      setLista(Array.isArray(resp?.data?.data) ? resp.data.data : []);
    } catch {
      setLista([]);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function salvar() {
    const cod = Number(codigo);
    if (!cod || cod <= 0) {
      setMsgErro('Informe um código válido.');
      setAlertErroMensage(true);
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/ProdutoInativo', { codigo: cod });
      setCodigo('');
      await carregar();
      setMsgErro('Produto inativo cadastrado com sucesso.');
      setAlertErroMensage(true);
    } catch (e: any) {
      setMsgErro(String(e?.response?.data || 'Erro ao cadastrar.'));
      setAlertErroMensage(true);
    } finally {
      setLoading(false);
    }
  }

  async function excluir(id: number) {
    setLoading(true);
    try {
      await api.delete(`/api/ProdutoInativo/${id}`);
      await carregar();
      setMsgErro('Produto inativo removido com sucesso.');
      setAlertErroMensage(true);
    } catch (e: any) {
      setMsgErro(String(e?.response?.data || 'Erro ao excluir.'));
      setAlertErroMensage(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="content-global">
        <div className="conteudo-cotainner">
          <SideNavBar />
          <div>
            <NavbarDashHeader />
            <div className="titulo-page">
              <h1>Cadastro de Produtos Inativos</h1>
            </div>
            <div className="contain d-flex" style={{ justifyContent: 'center' }}>
              <div className="conteudo" style={{ width: '100%', maxWidth: 980 }}>
                {alertErroMensage && (
                  <div className="mt-3 mb-0">
                    <Alert msg={msgErro} setAlertErro={setAlertErroMensage} />
                  </div>
                )}
                <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
                  <input
                    type="number"
                    className="form-control select inputparceiro"
                    placeholder="Código do produto"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                  />
                  <button className="btn btn-dark" disabled={loading} onClick={salvar}>
                    Salvar
                  </button>
                </div>
                <div className="table-responsive table-scroll tabela-responsiva" style={{ marginTop: 16 }}>
                  <Table responsive className="table-global table main-table">
                    <thead>
                      <tr className="tituloTab">
                        <th style={{ width: 120, textAlign: 'center' }}>ID</th>
                        <th style={{ textAlign: 'center' }}>Código</th>
                        <th style={{ width: 140, textAlign: 'center' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.length > 0 ? (
                        lista.map((item) => (
                          <tr key={item.id}>
                            <td style={{ textAlign: 'center' }}>{item.id}</td>
                            <td style={{ textAlign: 'center' }}>{item.codigo}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                className="btn btn-danger btn-sm"
                                disabled={loading}
                                onClick={() => excluir(item.id)}
                              >
                                Excluir
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} style={{ textAlign: 'center' }}>
                            Nenhum código cadastrado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <FooterMobile />
      <Footer />
    </>
  );
}
