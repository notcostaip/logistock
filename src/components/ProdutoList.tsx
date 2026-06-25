'use client';

import { useEffect, useState, useCallback } from 'react';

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

interface ProdutoListProps {
  refreshKey: number;
}

export default function ProdutoList({ refreshKey }: ProdutoListProps) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchProdutos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/produtos');
      if (res.ok) setProdutos(await res.json());
    } catch (err) {
      console.error('Erro ao carregar produtos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProdutos();
  }, [refreshKey, fetchProdutos]);

  async function handleDelete(id: number, nome: string) {
    if (!confirm(`Tem certeza que deseja excluir o produto "${nome}"?`)) return;

    setDeletingId(id);
    setMessage(null);

    try {
      const res = await fetch(`/api/produtos/${id}`, { method: 'DELETE' });
      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        fetchProdutos();
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch {
      setMessage({ type: 'error', text: 'Erro de conexão com o servidor.' });
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-8">
        <div className="flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-[#1e293b] border-t-blue-400 rounded-full animate-spin" />
          <p className="text-[#64748b] text-sm">Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-2xl overflow-hidden">
      <div className="px-6 py-5 border-b border-[#1e293b]">
        <h2 className="text-lg font-semibold text-white">Produtos Cadastrados</h2>
        <p className="text-sm text-[#64748b] mt-0.5">Gerencie os produtos do sistema</p>
      </div>

      {/* Feedback */}
      {message && (
        <div className={`mx-6 mt-4 flex items-center gap-3 p-4 rounded-xl border text-sm ${
          message.type === 'success'
            ? 'bg-blue-500/10 border-blue-600/20 text-blue-400'
            : 'bg-red-500/10 border-red-600/20 text-red-400'
        }`}>
          {message.text}
        </div>
      )}

      {produtos.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-[#94a3b8] font-medium">Nenhum produto cadastrado</p>
          <p className="text-[#475569] text-sm mt-1">Use o formulário ao lado para adicionar produtos.</p>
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
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Saldo</th>
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e293b]/60">
              {produtos.map((produto) => (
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
                    <span className={`text-sm font-semibold ${
                      Number(produto.saldo_total) === 0 ? 'text-red-400' :
                      Number(produto.saldo_total) < produto.estoque_minimo ? 'text-amber-400' : 'text-blue-400'
                    }`}>
                      {produto.saldo_total}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleDelete(produto.id_produto, produto.nome)}
                      disabled={deletingId === produto.id_produto}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                    >
                      {deletingId === produto.id_produto ? 'Excluindo...' : 'Excluir'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
