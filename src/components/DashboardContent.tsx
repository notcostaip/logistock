'use client';

import { useEffect, useState } from 'react';

interface Produto {
  id_produto: number;
  nome: string;
  sku: string;
  preco_venda: string;
  estoque_minimo: number;
  categoria: string | null;
  saldo_total: string;
  total_lotes: string;
}

export default function DashboardContent() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProdutos();
  }, []);

  async function fetchProdutos() {
    try {
      setLoading(true);
      const res = await fetch('/api/produtos');
      if (!res.ok) throw new Error('Erro ao carregar produtos');
      const data = await res.json();
      setProdutos(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }

  const totalProdutos = produtos.length;
  const produtosBaixoEstoque = produtos.filter(
    (p) => Number(p.saldo_total) < p.estoque_minimo
  ).length;
  const totalItensEstoque = produtos.reduce(
    (acc, p) => acc + Number(p.saldo_total),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#1e293b] border-t-blue-400 rounded-full animate-spin" />
          <p className="text-[#64748b] text-sm">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="bg-[#111827] border border-red-500/20 rounded-2xl p-8 text-center max-w-md">
          <h3 className="text-red-400 font-semibold mb-2">Erro de Conexão</h3>
          <p className="text-[#64748b] text-sm">{error}</p>
          <button
            onClick={fetchProdutos}
            className="mt-4 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {/* Total de Produtos */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/12 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                <line x1="12" y1="22.08" x2="12" y2="12"></line>
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{totalProdutos}</p>
          <p className="text-sm text-[#64748b]">Produtos cadastrados</p>
        </div>

        {/* Itens em Estoque */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-600/12 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                <polyline points="2 12 12 17 22 12"></polyline>
                <polyline points="2 17 12 22 22 17"></polyline>
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{totalItensEstoque.toLocaleString('pt-BR')}</p>
          <p className="text-sm text-[#64748b]">Total de itens em estoque</p>
        </div>

        {/* Estoque Baixo */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-600/12 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 17 13.5 8.5 8.5 13.5 2 7"></polyline>
                <polyline points="16 17 22 17 22 11"></polyline>
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-white mb-1">{produtosBaixoEstoque}</p>
          <p className="text-sm text-[#64748b]">Produtos com estoque baixo</p>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-[#111827] border border-[#1e293b] rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-[#1e293b]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Produtos e Saldos</h2>
              <p className="text-sm text-[#64748b] mt-0.5">Visão geral de todos os produtos cadastrados</p>
            </div>
            <button
              onClick={fetchProdutos}
              className="px-3 py-1.5 bg-[#1e293b] hover:bg-[#334155] border border-[#334155] rounded-lg text-sm text-[#94a3b8] hover:text-white transition-colors duration-150 flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 4 23 10 17 10" />
                <polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
              Atualizar
            </button>
          </div>
        </div>

        {produtos.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-[#94a3b8] font-medium">Nenhum produto cadastrado</p>
            <p className="text-[#475569] text-sm mt-1">Os produtos aparecerão aqui quando forem adicionados ao banco.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e293b]">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Produto</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">SKU</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Categoria</th>
                  <th className="text-right px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Preço</th>
                  <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Lotes</th>
                  <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Saldo</th>
                  <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]/60">
                {produtos.map((produto) => {
                  const saldo = Number(produto.saldo_total);
                  const isBaixo = saldo < produto.estoque_minimo;
                  const isZero = saldo === 0;
                  return (
                    <tr key={produto.id_produto} className="hover:bg-[#1e293b]/40 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-white">{produto.nome}</p>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-xs bg-[#0f172a] px-2 py-1 rounded text-[#94a3b8] font-mono">{produto.sku}</code>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-[#94a3b8]">{produto.categoria || '—'}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm text-white font-medium">
                          R$ {Number(produto.preco_venda).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm text-[#94a3b8]">{produto.total_lotes}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-sm font-semibold ${
                          isZero ? 'text-red-400' : isBaixo ? 'text-amber-400' : 'text-blue-400'
                        }`}>
                          {saldo}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {isZero ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                            Sem estoque
                          </span>
                        ) : isBaixo ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Estoque baixo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
