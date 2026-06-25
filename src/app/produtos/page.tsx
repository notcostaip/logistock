'use client';

import { useState } from 'react';
import ProdutoForm from '@/components/ProdutoForm';
import ProdutoList from '@/components/ProdutoList';

export default function ProdutosPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  function handleSuccess() {
    setRefreshKey((prev) => prev + 1);
  }

  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">Produtos</h1>
        <p className="text-[#64748b] mt-1">Cadastre e gerencie os produtos do sistema</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form (1/3) */}
        <div className="xl:col-span-1">
          <ProdutoForm onSuccess={handleSuccess} />
        </div>

        {/* List (2/3) */}
        <div className="xl:col-span-2">
          <ProdutoList refreshKey={refreshKey} />
        </div>
      </div>
    </div>
  );
}
