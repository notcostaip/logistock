'use client';

import { useEffect, useState } from 'react';

interface Produto {
  id_produto: number;
  nome: string;
  sku: string;
}

interface Lote {
  id_lote: number;
  id_produto: number;
  numero_lote: string;
  quantidade_atual: number;
  produto_nome: string;
}

interface MovimentacaoFormProps {
  onSuccess: () => void;
}

export default function MovimentacaoForm({ onSuccess }: MovimentacaoFormProps) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [lotes, setLotes] = useState<Lote[]>([]);
  const [lotesFiltrados, setLotesFiltrados] = useState<Lote[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    id_produto: '',
    id_lote: '',
    tipo_movimentacao: 'E',
    quantidade: '',
    motivo: '',
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, loteRes] = await Promise.all([
          fetch('/api/produtos'),
          fetch('/api/lotes'),
        ]);
        if (prodRes.ok) setProdutos(await prodRes.json());
        if (loteRes.ok) setLotes(await loteRes.json());
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.id_produto) {
      const filtered = lotes.filter(
        (l) => l.id_produto === Number(formData.id_produto)
      );
      setLotesFiltrados(filtered);
      setFormData((prev) => ({ ...prev, id_lote: '' }));
    } else {
      setLotesFiltrados([]);
    }
  }, [formData.id_produto, lotes]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/movimentacoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_produto: Number(formData.id_produto),
          id_lote: Number(formData.id_lote),
          id_usuario: 1,
          tipo_movimentacao: formData.tipo_movimentacao,
          quantidade: Number(formData.quantidade),
          motivo: formData.motivo || null,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        setFormData({
          id_produto: '',
          id_lote: '',
          tipo_movimentacao: 'E',
          quantidade: '',
          motivo: '',
        });
        onSuccess();
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch {
      setMessage({ type: 'error', text: 'Erro de conexão com o servidor.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[#111827] border border-[#1e293b] rounded-2xl overflow-hidden">
      <div className="px-6 py-5 border-b border-[#1e293b]">
        <h2 className="text-lg font-semibold text-white">Registrar Movimentação</h2>
        <p className="text-sm text-[#64748b] mt-0.5">Registre entradas e saídas de estoque</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Tipo de Movimentação */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Tipo de Movimentação</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, tipo_movimentacao: 'E' })}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-150 border ${
                formData.tipo_movimentacao === 'E'
                  ? 'bg-blue-600/12 border-blue-600/30 text-blue-400'
                  : 'bg-[#0f172a]/40 border-[#1e293b] text-[#94a3b8] hover:bg-[#1e293b]'
              }`}
            >
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, tipo_movimentacao: 'S' })}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-150 border ${
                formData.tipo_movimentacao === 'S'
                  ? 'bg-rose-600/12 border-rose-600/30 text-rose-400'
                  : 'bg-[#0f172a]/40 border-[#1e293b] text-[#94a3b8] hover:bg-[#1e293b]'
              }`}
            >
              Saída
            </button>
          </div>
        </div>

        {/* Produto */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Produto</label>
          <select
            required
            value={formData.id_produto}
            onChange={(e) => setFormData({ ...formData, id_produto: e.target.value })}
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors appearance-none cursor-pointer"
          >
            <option value="" className="bg-[#111827]">Selecione um produto...</option>
            {produtos.map((p) => (
              <option key={p.id_produto} value={p.id_produto} className="bg-[#111827]">
                {p.nome} ({p.sku})
              </option>
            ))}
          </select>
        </div>

        {/* Lote */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Lote</label>
          <select
            required
            value={formData.id_lote}
            onChange={(e) => setFormData({ ...formData, id_lote: e.target.value })}
            disabled={!formData.id_produto}
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <option value="" className="bg-[#111827]">
              {formData.id_produto ? 'Selecione um lote...' : 'Selecione um produto primeiro'}
            </option>
            {lotesFiltrados.map((l) => (
              <option key={l.id_lote} value={l.id_lote} className="bg-[#111827]">
                {l.numero_lote} (Qtd. atual: {l.quantidade_atual})
              </option>
            ))}
          </select>
        </div>

        {/* Quantidade */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Quantidade</label>
          <input
            type="number"
            required
            min="1"
            value={formData.quantidade}
            onChange={(e) => setFormData({ ...formData, quantidade: e.target.value })}
            placeholder="Ex: 50"
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors"
          />
        </div>

        {/* Motivo */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">
            Motivo <span className="text-[#475569]">(opcional)</span>
          </label>
          <textarea
            value={formData.motivo}
            onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
            placeholder="Descreva o motivo da movimentação..."
            rows={3}
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors resize-none"
          />
        </div>

        {/* Feedback */}
        {message && (
          <div
            className={`flex items-center gap-3 p-4 rounded-xl border text-sm ${
              message.type === 'success'
                ? 'bg-blue-500/10 border-blue-600/20 text-blue-400'
                : 'bg-red-500/10 border-red-600/20 text-red-400'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Registrando...
            </>
          ) : (
            'Registrar Movimentação'
          )}
        </button>
      </form>
    </div>
  );
}
