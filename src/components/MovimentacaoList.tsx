'use client';

import { useEffect, useState, useCallback } from 'react';

interface Movimentacao {
  id_movimentacao: number;
  tipo_movimentacao: string;
  quantidade: number;
  data_hora: string;
  motivo: string | null;
  produto_nome: string;
  produto_sku: string;
  numero_lote: string;
  usuario_nome: string;
}

interface MovimentacaoListProps {
  refreshKey: number;
}

export default function MovimentacaoList({ refreshKey }: MovimentacaoListProps) {
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMovimentacoes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/movimentacoes');
      if (res.ok) {
        setMovimentacoes(await res.json());
      }
    } catch (err) {
      console.error('Erro ao carregar movimentações:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMovimentacoes();
  }, [refreshKey, fetchMovimentacoes]);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="bg-[#111827] border border-[#1e293b] rounded-2xl p-8">
        <div className="flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-[#1e293b] border-t-blue-400 rounded-full animate-spin" />
          <p className="text-[#64748b] text-sm">Carregando movimentações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-2xl overflow-hidden">
      <div className="px-6 py-5 border-b border-[#1e293b]">
        <h2 className="text-lg font-semibold text-white">Histórico de Movimentações</h2>
        <p className="text-sm text-[#64748b] mt-0.5">Últimas 50 movimentações registradas</p>
      </div>

      {movimentacoes.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-[#94a3b8] font-medium">Nenhuma movimentação registrada</p>
          <p className="text-[#475569] text-sm mt-1">Use o formulário ao lado para registrar entradas e saídas.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1e293b]">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Tipo</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Produto</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Lote</th>
                <th className="text-center px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Qtd.</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Data/Hora</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Usuário</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-[#475569] uppercase tracking-wider">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e293b]/60">
              {movimentacoes.map((mov) => (
                <tr key={mov.id_movimentacao} className="hover:bg-[#1e293b]/40 transition-colors">
                  <td className="px-6 py-4">
                    {mov.tipo_movimentacao === 'E' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400">
                        Entrada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400">
                        Saída
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-white">{mov.produto_nome}</p>
                    <p className="text-xs text-[#64748b] font-mono">{mov.produto_sku}</p>
                  </td>
                  <td className="px-6 py-4">
                    <code className="text-xs bg-[#0f172a] px-2 py-1 rounded text-[#94a3b8] font-mono">{mov.numero_lote}</code>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`text-sm font-semibold ${
                      mov.tipo_movimentacao === 'E' ? 'text-blue-400' : 'text-rose-400'
                    }`}>
                      {mov.tipo_movimentacao === 'E' ? '+' : '-'}{mov.quantidade}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#94a3b8]">{formatDate(mov.data_hora)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#94a3b8]">{mov.usuario_nome}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#64748b] truncate max-w-[200px] block">{mov.motivo || '—'}</span>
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
