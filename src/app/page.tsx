import DashboardContent from '@/components/DashboardContent';

export default function HomePage() {
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-[#64748b] mt-1">Visão geral do estoque e produtos cadastrados</p>
      </div>

      <DashboardContent />
    </div>
  );
}
