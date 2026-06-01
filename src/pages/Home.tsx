import Toolbar from '@/components/Toolbar';
import StatCards from '@/components/StatCards';
import AuditPanel from '@/components/AuditPanel';
import OptimizerPanel from '@/components/OptimizerPanel';
import ResourceTable from '@/components/ResourceTable';

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <Toolbar />
      <main className="max-w-[1600px] mx-auto px-6 py-6 space-y-6">
        <StatCards />
        <AuditPanel />
        <OptimizerPanel />
        <ResourceTable />
      </main>
    </div>
  );
}
