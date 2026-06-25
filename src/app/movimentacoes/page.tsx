'use client';

import { useState } from 'react';
import MovimentacaoForm from '@/components/MovimentacaoForm';
import MovimentacaoList from '@/components/MovimentacaoList';

export default function MovimentacoesPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSuccess() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">Movimentações</h1>
        <p className="text-[#64748b] mt-1">Registre entradas e saídas e acompanhe o histórico</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form (1/3) */}
        <div className="xl:col-span-1">
          <MovimentacaoForm onSuccess={handleSuccess} />
        </div>

        {/* History (2/3) */}
        <div className="xl:col-span-2">
          <MovimentacaoList refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  );
}
