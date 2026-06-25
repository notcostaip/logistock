'use client';

import { useEffect, useState } from 'react';

interface Categoria {
  id_categoria: number;
  nome: string;
}

interface ProdutoFormProps {
  onSuccess: () => void;
}

export default function ProdutoForm({ onSuccess }: ProdutoFormProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    nome: '',
    sku: '',
    id_categoria: '',
    preco_venda: '',
    estoque_minimo: '10',
  });

  function handlePrecoChange(e: React.ChangeEvent<HTMLInputElement>) {
    let value = e.target.value.replace(/\D/g, '');
    if (!value) {
      setFormData({ ...formData, preco_venda: '' });
      return;
    }
    const num = parseInt(value, 10) / 100;
    const formatted = num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    setFormData({ ...formData, preco_venda: formatted });
  }

  useEffect(() => {
    async function fetchCategorias() {
      try {
        const res = await fetch('/api/categorias');
        if (res.ok) setCategorias(await res.json());
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
      }
    }
    fetchCategorias();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const rawPreco = formData.preco_venda.replace(/\./g, '').replace(',', '.');

      const res = await fetch('/api/produtos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, preco_venda: rawPreco }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
        setFormData({
          nome: '',
          sku: '',
          id_categoria: '',
          preco_venda: '',
          estoque_minimo: '10',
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
        <h2 className="text-lg font-semibold text-white">Cadastrar Produto</h2>
        <p className="text-sm text-[#64748b] mt-0.5">Adicione novos produtos ao estoque</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Nome */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Nome do Produto</label>
          <input
            type="text"
            required
            value={formData.nome}
            onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            placeholder="Ex: iPhone 15 Pro Max"
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors"
          />
        </div>

        {/* SKU */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">SKU</label>
          <input
            type="text"
            required
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            placeholder="Ex: IPH15PM-256"
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors"
          />
        </div>

        {/* Categoria */}
        <div>
          <label className="block text-sm font-medium text-[#94a3b8] mb-2">Categoria</label>
          <select
            required
            value={formData.id_categoria}
            onChange={(e) => setFormData({ ...formData, id_categoria: e.target.value })}
            className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors appearance-none cursor-pointer"
          >
            <option value="" className="bg-[#111827]">Selecione uma categoria...</option>
            {categorias.map((c) => (
              <option key={c.id_categoria} value={c.id_categoria} className="bg-[#111827]">
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        {/* Preço e Estoque Mínimo */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-2">Preço de Venda (R$)</label>
            <input
              type="text"
              required
              value={formData.preco_venda}
              onChange={handlePrecoChange}
              placeholder="0,00"
              className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#94a3b8] mb-2" title="Apenas para alerta. O saldo real (estoque) é atualizado na tela de Movimentações.">Estoque Mínimo (Alerta)</label>
            <input
              type="number"
              required
              min="0"
              value={formData.estoque_minimo}
              onChange={(e) => setFormData({ ...formData, estoque_minimo: e.target.value })}
              className="w-full bg-[#0f172a] border border-[#1e293b] rounded-xl px-4 py-3 text-sm text-white placeholder-[#475569] focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600/50 transition-colors"
            />
          </div>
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
        <div className="pt-2">
          <p className="text-xs text-[#64748b] mb-4 text-center">
            Nota: Para adicionar o saldo em estoque, utilize a guia <strong className="text-[#94a3b8]">Movimentações</strong> após cadastrar.
          </p>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Cadastrando...
              </>
            ) : (
              'Cadastrar Produto'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
